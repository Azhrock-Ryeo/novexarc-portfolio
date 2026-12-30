// The Orbit handover, starting from a database made before Orbit existed.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { PGlite } from "@electric-sql/pglite";

const db = new PGlite();
globalThis.__cmsDb = async (text, params) => (await db.query(text, params)).rows;
const { hashPassword } = await import("../api/_lib/core.js");
const auth = (await import("../api/auth.js")).default;
const admin = (await import("../api/admin.js")).default;
const content = (await import("../api/content.js")).default;

const HOST = "www.novexarc.com";
async function call(handler, method, url, body, cookie) {
  const req = { method, url, headers: { host: HOST, "x-real-ip": "1.1.1.1", origin: `https://${HOST}`, "x-cms-request": "1", ...(cookie ? { cookie } : {}) }, body: body ?? (method === "GET" ? undefined : {}) };
  const headers = {}; let text = "";
  const res = { statusCode: 200, setHeader: (k, v) => { headers[k.toLowerCase()] = v; }, end: (t) => { text = t; } };
  await handler(req, res);
  return { status: res.statusCode, body: JSON.parse(text), cookie: headers["set-cookie"]?.split(";")[0] };
}
const app = (extra) => ({ kind: "orbit", slug: "squrail", title: "Built-in title", tags: [], featured: true, published: true, platform: "Android", link: "",
  screens: [{ src: "images/work/squrail/home.webp", alt: "Home", width: 600, height: 1333 }], ...extra });

test("an older database is upgraded and the Orbit apps are handed over", async () => {
  const schema = (await readFile(new URL("../db/schema.sql", import.meta.url), "utf8")).replace(",'orbit'", "").replace(/^ {2}(screens|platform|link) .*\n/gm, "");
  assert.ok(!schema.includes("orbit")); await db.exec(schema);
  await db.query("insert into cms_users (email, pass_hash) values ($1, $2)", ["owner@example.com", await hashPassword("correct horse battery")]);
  await db.query("insert into cms_settings values ('seeded', 'true')");
  await db.query("insert into cms_projects (kind, slug, title, summary, position) values ('creation','agora','AGORA','a',1), ('creation','squrail','Squrail','My own words',2)");

  let r = await call(content, "GET", "/api/content");
  assert.equal(r.body.orbit, false); assert.deepEqual(r.body.projects[0].screens, [], "visitors are served before the upgrade");

  const { cookie } = await call(auth, "POST", "/api/auth?action=login", { email: "owner@example.com", password: "correct horse battery" });
  r = await call(admin, "GET", "/api/admin?resource=projects", undefined, cookie);
  assert.equal(r.status, 200); assert.equal(r.body.orbit, false);

  assert.equal((await call(admin, "POST", "/api/admin?resource=orbit", { projects: [app()] })).status, 401);
  r = await call(admin, "POST", "/api/admin?resource=orbit", { projects: [app(), app({ slug: "nomosfit", title: "NoMoSFit", screens: [] })] }, cookie);
  assert.equal(r.status, 201);
  assert.equal((await call(admin, "POST", "/api/admin?resource=orbit", { projects: [app()] }, cookie)).status, 409);

  r = await call(content, "GET", "/api/content");
  assert.equal(r.body.orbit, true);
  assert.deepEqual(r.body.projects.map((p) => [p.kind, p.slug]), [["creation", "agora"], ["orbit", "squrail"], ["orbit", "nomosfit"]]);
  const squrail = r.body.projects[1];
  assert.equal(squrail.summary, "My own words"); assert.equal(squrail.screens.length, 1); assert.equal(squrail.platform, "Android");

  const post = (extra) => call(admin, "POST", "/api/admin?resource=projects", app(extra), cookie);
  assert.equal((await post({ slug: "a1", link: "javascript:alert(1)" })).status, 400);
  assert.equal((await post({ slug: "a2", link: "http://example.com/app" })).status, 400);
  assert.equal((await post({ slug: "a3", screens: [{ src: "https://evil.example/x.png", width: 1, height: 1 }] })).status, 400);
  assert.equal((await post({ slug: "a4", link: "https://expo.dev/x" })).status, 201);
});
