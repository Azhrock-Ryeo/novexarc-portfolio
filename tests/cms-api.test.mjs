// Runs the content manager's server code against a real Postgres engine that lives in memory (PGlite).
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test, before } from "node:test";
import { PGlite } from "@electric-sql/pglite";

const db = new PGlite();
globalThis.__cmsDb = async (text, params) => (await db.query(text, params)).rows;
const { hashPassword } = await import("../api/_lib/core.js");
const auth = (await import("../api/auth.js")).default;
const admin = (await import("../api/admin.js")).default;
const content = (await import("../api/content.js")).default;
const { uploadTicket } = await import("../api/_lib/upload.js");

const HOST = "www.novexarc.com";
/** Calls a handler the way Vercel would and returns {status, body, cookie}. */
async function call(handler, { method = "GET", url, body, cookie, origin = `https://${HOST}`, header = true, ip = "1.1.1.1" }) {
  const req = { method, url, headers: { host: HOST, "x-real-ip": ip, ...(cookie ? { cookie } : {}), ...(method !== "GET" ? { origin, ...(header ? { "x-cms-request": "1" } : {}) } : {}) }, body: body ?? (method === "GET" ? undefined : {}) };
  const headers = {}; let text = "";
  const res = { statusCode: 200, setHeader: (k, v) => { headers[k.toLowerCase()] = v; }, end: (t) => { text = t; } };
  await handler(req, res);
  return { status: res.statusCode, body: JSON.parse(text), cookie: headers["set-cookie"]?.split(";")[0], headers };
}
const project = (extra = {}) => ({ kind: "creation", slug: "demo", title: "Demo", tagline: "T", summary: "S", tags: ["a", "b"], featured: true, published: true, cover: { src: "images/portfolio/x.webp", alt: "x", width: 100, height: 50 }, ...extra });

before(async () => {
  await db.exec(await readFile(new URL("../db/schema.sql", import.meta.url), "utf8"));
  await db.query("insert into cms_users (email, pass_hash) values ($1, $2)", ["owner@example.com", await hashPassword("correct horse battery")]);
});

let cookie;
test("the admin endpoints refuse anyone who is not signed in", async () => {
  assert.equal((await call(admin, { url: "/api/admin?resource=projects" })).status, 401);
  assert.equal((await call(admin, { method: "POST", url: "/api/admin?resource=projects", body: project() })).status, 401);
  assert.equal((await call(admin, { url: "/api/admin?resource=projects", cookie: "__Host-nx_cms=" + "a".repeat(43) })).status, 401);
});
test("a wrong password and an unknown email give the same answer", async () => {
  const wrong = await call(auth, { method: "POST", url: "/api/auth?action=login", body: { email: "owner@example.com", password: "nope" }, ip: "2.2.2.2" });
  const unknown = await call(auth, { method: "POST", url: "/api/auth?action=login", body: { email: "ghost@example.com", password: "nope" }, ip: "2.2.2.3" });
  assert.equal(wrong.status, 401); assert.deepEqual(wrong.body, unknown.body); assert.equal(wrong.cookie, undefined);
});
test("signing in from another website is refused", async () => {
  const body = { email: "owner@example.com", password: "correct horse battery" };
  assert.equal((await call(auth, { method: "POST", url: "/api/auth?action=login", body, origin: "https://evil.example" })).status, 403);
  assert.equal((await call(auth, { method: "POST", url: "/api/auth?action=login", body, header: false })).status, 403);
});
test("the right password signs in with a locked-down cookie", async () => {
  const r = await call(auth, { method: "POST", url: "/api/auth?action=login", body: { email: "Owner@Example.com ", password: "correct horse battery" } });
  assert.equal(r.status, 200); cookie = r.cookie;
  assert.match(r.headers["set-cookie"], /^__Host-nx_cms=[\w-]{43}; Path=\/; HttpOnly; Secure; SameSite=Strict; Max-Age=604800$/);
  const stored = await db.query("select token_hash from cms_sessions");
  assert.ok(!r.headers["set-cookie"].includes(stored.rows[0].token_hash), "the database must not hold the cookie's value");
  assert.equal((await call(auth, { url: "/api/auth?action=me", cookie })).body.user.email, "owner@example.com");
});
test("before the import, the public site is told to keep its built-in projects", async () => {
  assert.equal((await call(content, { url: "/api/content" })).body.projects, null);
});
test("import, create, edit, reorder, hide, delete", async () => {
  let r = await call(admin, { method: "POST", url: "/api/admin?resource=seed", cookie, body: { projects: [project({ slug: "agora", title: "AGORA" }), project({ slug: "seoulform", kind: "architecture", title: "SEOULFORM", theme: { surface: "#d9d4cb", ink: "#191816", soft: "#55504a" } })] } });
  assert.equal(r.status, 201); assert.equal(r.body.projects.length, 2);
  assert.equal((await call(admin, { method: "POST", url: "/api/admin?resource=seed", cookie, body: { projects: [] } })).status, 409);
  r = await call(admin, { method: "POST", url: "/api/admin?resource=projects", cookie, body: project({ slug: "new-one", title: "New one" }) });
  assert.equal(r.status, 201); const created = r.body.projects.find((p) => p.slug === "new-one");
  assert.equal((await call(admin, { method: "POST", url: "/api/admin?resource=projects", cookie, body: project({ slug: "new-one" }) })).status, 409);
  r = await call(admin, { method: "PUT", url: `/api/admin?resource=projects&id=${created.id}`, cookie, body: project({ slug: "new-one", title: "Renamed", published: false }) });
  assert.equal(r.body.projects.find((p) => p.id === created.id).title, "Renamed");
  let pub = (await call(content, { url: "/api/content" })).body.projects;
  assert.deepEqual(pub.map((p) => p.slug), ["agora", "seoulform"], "a hidden project is not sent to visitors");
  assert.equal(pub[0].id, undefined);
  r = await call(admin, { method: "POST", url: "/api/admin?resource=reorder", cookie, body: { ids: r.body.projects.map((p) => p.id).reverse() } });
  assert.deepEqual(r.body.projects.map((p) => p.slug), ["new-one", "seoulform", "agora"]);
  r = await call(admin, { method: "DELETE", url: `/api/admin?resource=projects&id=${created.id}`, cookie });
  assert.equal(r.body.projects.length, 2);
  assert.equal((await call(admin, { method: "DELETE", url: `/api/admin?resource=projects&id=${created.id}`, cookie })).status, 404);
});
test("bad input is rejected with a clear message, and SQL in a field is stored as plain text", async () => {
  const post = (body) => call(admin, { method: "POST", url: "/api/admin?resource=projects", cookie, body });
  assert.equal((await post(project({ slug: "Bad Slug!" }))).status, 400);
  assert.equal((await post(project({ slug: "x1", title: "" }))).status, 400);
  assert.equal((await post(project({ slug: "x2", cover: { src: "https://evil.example/a.png", alt: "", width: 1, height: 1 } }))).status, 400);
  assert.equal((await post(project({ slug: "x3", cover: { src: "images/../../secret", alt: "", width: 1, height: 1 } }))).status, 400);
  assert.equal((await post(project({ slug: "x4", cover: { src: "https://assets.novexarc.com/cms/2026-12/a.webp", alt: "", width: 10, height: 10 } }))).status, 201);
  const r = await post(project({ slug: "x5", title: "'); drop table cms_projects; --" }));
  assert.equal(r.status, 201); assert.ok(r.body.projects.some((p) => p.title === "'); drop table cms_projects; --"));
  assert.equal((await call(admin, { method: "POST", url: "/api/admin?resource=projects", cookie, body: project({ slug: "x6" }), origin: "https://evil.example" })).status, 403);
});
test("uploads need the bucket keys, and tickets are signed for one file type", async () => {
  assert.equal((await call(admin, { method: "POST", url: "/api/admin?resource=upload", cookie, body: { contentType: "image/webp" } })).status, 501);
  Object.assign(process.env, { R2_ACCOUNT_ID: "acc", R2_ACCESS_KEY_ID: "key", R2_SECRET_ACCESS_KEY: "secret", R2_BUCKET: "novexarc-assets" });
  const t = uploadTicket("image/webp", new Date("2026-12-29T00:00:00Z"));
  assert.match(t.uploadUrl, /^https:\/\/acc\.r2\.cloudflarestorage\.com\/novexarc-assets\/cms\/2026-12\/[\w-]+\.webp\?X-Amz-Algorithm=AWS4-HMAC-SHA256&.*X-Amz-Signature=[0-9a-f]{64}$/);
  assert.ok(!t.uploadUrl.includes("secret")); assert.match(t.publicUrl, /^https:\/\/assets\.novexarc\.com\/cms\/2026-12\//);
  assert.throws(() => uploadTicket("image/svg+xml"), /Only WebP/);
});
test("signing out ends the session", async () => {
  await call(auth, { method: "POST", url: "/api/auth?action=logout", cookie });
  assert.equal((await call(admin, { url: "/api/admin?resource=projects", cookie })).status, 401);
});
test("five wrong passwords lock the account for a while, even with the right one", async () => {
  for (let i = 0; i < 5; i++) await call(auth, { method: "POST", url: "/api/auth?action=login", body: { email: "owner@example.com", password: "wrong" + i }, ip: "9.9.9." + i });
  const r = await call(auth, { method: "POST", url: "/api/auth?action=login", body: { email: "owner@example.com", password: "correct horse battery" }, ip: "8.8.8.8" });
  assert.equal(r.status, 429);
});
