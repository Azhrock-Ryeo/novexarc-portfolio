// Everything the signed-in owner can change. /api/admin?resource=projects|reorder|seed|orbit|upload|text
// Every request is checked for a valid session; every change is also checked to have come from this site.
import { audit, fail, param, query, readJson, requireUser, route, sameSite, send } from "./_lib/core.js";
import { clean, toAdmin } from "./_lib/projects.js";
import { ensureSchema } from "./_lib/schema.js";
import { cleanText, page, savedText } from "./_lib/text.js";
import { uploadTicket } from "./_lib/upload.js";

const COLUMNS = "kind, slug, title, tagline, summary, tags, featured, published, cover, mobile, theme, screens, platform, link";
const values = (p) => [p.kind, p.slug, p.title, p.tagline, p.summary, JSON.stringify(p.tags), p.featured, p.published,
  p.cover && JSON.stringify(p.cover), p.mobile && JSON.stringify(p.mobile), p.theme && JSON.stringify(p.theme),
  JSON.stringify(p.screens), p.platform, p.link];
const PLACEHOLDERS = "$1, $2, $3, $4, $5, $6::jsonb, $7, $8, $9::jsonb, $10::jsonb, $11::jsonb, $12::jsonb, $13, $14";
const list = async () => (await query("select * from cms_projects order by position, id")).map(toAdmin);
const isSeeded = async () => (await query("select 1 from cms_settings where key = 'seeded'")).length > 0;
const markSeeded = () => query("insert into cms_settings (key, value) values ('seeded', 'true'::jsonb) on conflict (key) do nothing");
const isOrbit = async () => (await query("select 1 from cms_settings where key = 'orbit'")).length > 0;
const markOrbit = () => query("insert into cms_settings (key, value) values ('orbit', 'true'::jsonb) on conflict (key) do nothing");
const duplicate = (error) => (error.code === "23505" ? fail(409, "Another project already uses that address name.") : error);

export default route(async (req, res) => {
  const user = await requireUser(req);
  if (req.method !== "GET") sameSite(req);
  await ensureSchema();
  const resource = param(req, "resource"), id = Number(param(req, "id"));

  if (resource === "projects") {
    if (req.method === "GET") return send(res, 200, { projects: await list(), seeded: await isSeeded(), orbit: await isOrbit() });
    if (req.method === "POST") {
      const p = clean(await readJson(req));
      const [{ next }] = await query("select coalesce(max(position), 0) + 1 as next from cms_projects");
      try { await query(`insert into cms_projects (${COLUMNS}, position) values (${PLACEHOLDERS}, $15)`, [...values(p), next]); } catch (error) { throw duplicate(error); }
      await markSeeded(); if (p.kind === "orbit") await markOrbit();
      await audit(user.id, "project-create", { slug: p.slug });
      return send(res, 201, { projects: await list() });
    }
    if (!Number.isInteger(id) || id < 1) throw fail(400, "Which project?");
    if (req.method === "PUT") {
      const p = clean(await readJson(req));
      let rows;
      try { rows = await query(`update cms_projects set (${COLUMNS}, updated_at) = (${PLACEHOLDERS}, now()) where id = $15 returning id`, [...values(p), id]); } catch (error) { throw duplicate(error); }
      if (!rows.length) throw fail(404, "That project no longer exists.");
      await audit(user.id, "project-update", { id, slug: p.slug });
      return send(res, 200, { projects: await list() });
    }
    if (req.method === "DELETE") {
      const rows = await query("delete from cms_projects where id = $1 returning slug", [id]);
      if (!rows.length) throw fail(404, "That project no longer exists.");
      await audit(user.id, "project-delete", { id, slug: rows[0].slug });
      return send(res, 200, { projects: await list() });
    }
  }

  if (resource === "reorder" && req.method === "POST") {
    const { ids } = await readJson(req);
    if (!Array.isArray(ids) || ids.length > 500 || ids.some((n) => !Number.isInteger(n))) throw fail(400, "The new order is not valid.");
    for (let i = 0; i < ids.length; i++) await query("update cms_projects set position = $1 where id = $2", [i + 1, ids[i]]);
    await audit(user.id, "project-reorder", { ids });
    return send(res, 200, { projects: await list() });
  }

  // One-time import of the projects that were built into the website's code.
  if (resource === "seed" && req.method === "POST") {
    if (await isSeeded()) throw fail(409, "The projects have already been imported.");
    const { projects } = await readJson(req);
    if (!Array.isArray(projects) || projects.length > 50) throw fail(400, "Nothing to import.");
    const cleaned = projects.map(clean);
    for (let i = 0; i < cleaned.length; i++) await query(`insert into cms_projects (${COLUMNS}, position) values (${PLACEHOLDERS}, $15) on conflict (slug) do nothing`, [...values(cleaned[i]), i + 1]);
    await markSeeded(); if (cleaned.some((p) => p.kind === "orbit")) await markOrbit();
    await audit(user.id, "project-import", { count: cleaned.length });
    return send(res, 201, { projects: await list(), seeded: true, orbit: await isOrbit() });
  }

  // One-time handover of the Orbit apps. An app already saved as another kind of
  // project (Squrail started under Creation) is moved, keeping its own words.
  if (resource === "orbit" && req.method === "POST") {
    if (await isOrbit()) throw fail(409, "The Orbit apps have already been imported.");
    const { projects } = await readJson(req);
    if (!Array.isArray(projects) || projects.length > 20) throw fail(400, "Nothing to import.");
    const cleaned = projects.map(clean);
    if (cleaned.some((p) => p.kind !== "orbit")) throw fail(400, "Only mobile apps can be imported here.");
    const [{ next }] = await query("select coalesce(max(position), 0) + 1 as next from cms_projects");
    for (let i = 0; i < cleaned.length; i++) {
      const p = cleaned[i];
      const moved = await query(`update cms_projects set kind = 'orbit', screens = $1::jsonb, platform = $2, updated_at = now() where slug = $3 returning id`, [JSON.stringify(p.screens), p.platform, p.slug]);
      if (!moved.length) await query(`insert into cms_projects (${COLUMNS}, position) values (${PLACEHOLDERS}, $15)`, [...values(p), next + i]);
    }
    await markSeeded(); await markOrbit(); await audit(user.id, "orbit-import", { count: cleaned.length });
    return send(res, 201, { projects: await list(), seeded: true, orbit: true });
  }

  if (resource === "upload" && req.method === "POST") {
    const { contentType } = await readJson(req);
    const ticket = uploadTicket(String(contentType || ""));
    await audit(user.id, "upload", { to: ticket.publicUrl });
    return send(res, 200, ticket);
  }
  // The website's wording, one page at a time. Removing a page's saved wording puts back what is written in the code.
  if (resource === "text") {
    if (req.method === "GET") return send(res, 200, { text: await savedText() });
    const name = page(param(req, "page"));
    if (req.method === "PUT") {
      const value = cleanText((await readJson(req)).value);
      await query("insert into cms_settings (key, value) values ($1, $2::jsonb) on conflict (key) do update set value = excluded.value", [`text:${name}`, JSON.stringify(value)]);
      await audit(user.id, "text-update", { page: name });
      return send(res, 200, { text: await savedText() });
    }
    if (req.method === "DELETE") {
      await query("delete from cms_settings where key = $1", [`text:${name}`]);
      await audit(user.id, "text-reset", { page: name });
      return send(res, 200, { text: await savedText() });
    }
  }
  throw fail(404, "Unknown request.");
});
