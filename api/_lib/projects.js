// Checking and shaping project data. Nothing from the browser is trusted until it has passed through clean().
import { fail } from "./core.js";

const text = (value, max, name, required = false) => {
  const out = String(value ?? "").trim();
  if (required && !out) throw fail(400, `${name} is required.`);
  if (out.length > max) throw fail(400, `${name} is too long (limit ${max} characters).`);
  return out;
};
// Pictures may only come from the site's own folders or its own media address, never from an arbitrary website.
const MEDIA_HOSTS = () => [new URL(process.env.CMS_MEDIA_URL || "https://assets.novexarc.com").host];
function picture(value, name) {
  if (value === null || value === undefined || value === "") return null;
  if (typeof value !== "object") throw fail(400, `${name} is not valid.`);
  const src = text(value.src, 500, `${name} address`, true);
  const local = /^(images|videos)\/[\w./-]+$/.test(src) && !src.includes("..");
  let remote = false;
  try { const url = new URL(src); remote = url.protocol === "https:" && MEDIA_HOSTS().includes(url.host); } catch { /* not a full address */ }
  if (!local && !remote) throw fail(400, `${name} must be an uploaded picture or one of the site's own files.`);
  const size = (n) => { const v = Math.round(Number(n)); if (!(v >= 1 && v <= 20000)) throw fail(400, `${name} has no valid size.`); return v; };
  const out = { src, alt: text(value.alt, 300, `${name} description`), width: size(value.width), height: size(value.height) };
  if (value.small) { const small = text(value.small, 500, `${name} small copy`); if (/^(images)\/[\w./-]+$/.test(small) && !small.includes("..")) out.small = small; }
  return out;
}
const colour = (value, name) => { const v = String(value ?? "").trim(); if (!/^#[0-9a-fA-F]{6}$/.test(v)) throw fail(400, `${name} must be a colour like #1a2b3c.`); return v.toLowerCase(); };

/** A store or download address. Only ordinary secure web addresses are allowed. */
function webLink(value) {
  const out = text(value, 500, "Download link");
  if (!out) return "";
  let ok = false;
  try { ok = new URL(out).protocol === "https:"; } catch { /* not an address */ }
  if (!ok) throw fail(400, "The download link must start with https://");
  return out;
}

/** Turns whatever the browser sent into a safe, complete project record (or throws a clear message). */
export function clean(input) {
  const kind = input.kind === "architecture" ? "architecture" : ["creation", "orbit"].includes(input.kind) ? input.kind : null;
  if (!kind) throw fail(400, "Choose Creation, Architecture or Orbit.");
  const slug = text(input.slug, 60, "Address name", true).toLowerCase();
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) throw fail(400, "The address name may only use lowercase letters, numbers and hyphens.");
  const tags = Array.isArray(input.tags) ? input.tags.map((tag) => text(tag, 40, "A tag")).filter(Boolean).slice(0, 8) : [];
  return {
    kind, slug,
    title: text(input.title, 80, "Title", true),
    tagline: text(input.tagline, 140, "Tagline"),
    summary: text(input.summary, 600, "Summary"),
    tags,
    featured: Boolean(input.featured),
    published: Boolean(input.published),
    cover: picture(input.cover, "Cover picture"),
    mobile: kind === "architecture" ? picture(input.mobile, "Phone picture") : null,
    screens: kind === "orbit" && Array.isArray(input.screens)
      ? input.screens.slice(0, 3).map((screen, i) => picture(screen, `Phone screenshot ${i + 1}`)).filter(Boolean) : [],
    platform: kind === "orbit" ? text(input.platform, 40, "Platform") : "",
    link: kind === "orbit" ? webLink(input.link) : "",
    theme: kind === "architecture" && input.theme
      ? { surface: colour(input.theme.surface, "Background colour"), ink: colour(input.theme.ink, "Text colour"), soft: colour(input.theme.soft, "Quiet text colour") }
      : null,
  };
}
const json = (value) => (typeof value === "string" ? JSON.parse(value) : value);
/** What the public website receives. */
export const toPublic = (row) => ({
  kind: row.kind, slug: row.slug, title: row.title, tagline: row.tagline, summary: row.summary,
  tags: json(row.tags) ?? [], featured: row.featured, cover: json(row.cover), mobile: json(row.mobile), theme: json(row.theme),
  screens: json(row.screens) ?? [], platform: row.platform ?? "", link: row.link ?? "",
});
/** What the content manager receives: the same, plus what only the owner needs. */
export const toAdmin = (row) => ({ id: Number(row.id), published: row.published, position: row.position, updatedAt: row.updated_at, ...toPublic(row) });
