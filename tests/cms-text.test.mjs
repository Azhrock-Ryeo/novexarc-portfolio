// The website's wording: saving it in the content manager, serving it to the website, and putting the original back.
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
async function call(handler, method, url, body, cookie, origin = `https://${HOST}`) {
  const req = { method, url, headers: { host: HOST, "x-real-ip": "1.1.1.1", origin, "x-cms-request": "1", ...(cookie ? { cookie } : {}) }, body: body ?? (method === "GET" ? undefined : {}) };
  const headers = {}; let text = "";
  const res = { statusCode: 200, setHeader: (k, v) => { headers[k.toLowerCase()] = v; }, end: (t) => { text = t; } };
  await handler(req, res);
  return { status: res.statusCode, body: JSON.parse(text), cookie: headers["set-cookie"]?.split(";")[0] };
}
const put = (page, value, cookie, origin) => call(admin, "PUT", `/api/admin?resource=text&page=${page}`, { value }, cookie, origin);

test("wording is saved by the owner, served to the website, and can be put back", async () => {
  await db.exec(await readFile(new URL("../db/schema.sql", import.meta.url), "utf8"));
  await db.query("insert into cms_users (email, pass_hash) values ($1, $2)", ["owner@example.com", await hashPassword("correct horse battery")]);

  // Nothing saved yet: the website gets no wording and keeps its own. The project list is untouched.
  let r = await call(content, "GET", "/api/content");
  assert.deepEqual(r.body.text, {}); assert.equal(r.body.projects, null);

  // Nobody else can read or change it.
  assert.equal((await call(admin, "GET", "/api/admin?resource=text")).status, 401);
  assert.equal((await put("creation", { hero: { title: "HACKED" } })).status, 401);

  const { cookie } = await call(auth, "POST", "/api/auth?action=login", { email: "owner@example.com", password: "correct horse battery" });
  assert.equal((await put("creation", { hero: { title: "X" } }, cookie, "https://evil.example")).status, 403, "another website cannot use the owner's sign-in");

  r = await put("creation", { hero: { title: "  MAKING  ", tagline: ["One.", "Two."] }, question: { items: [{ q: "Why?", a: ["Because.\nReally."] }] } }, cookie);
  assert.equal(r.status, 200);
  assert.deepEqual(r.body.text.creation.hero, { title: "MAKING", tagline: ["One.", "Two."] }, "text is trimmed");
  assert.equal(r.body.text.creation.question.items[0].a[0], "Because. Really.", "line breaks become spaces");
  assert.equal((await put("home", { purpose: { heading: "MADE WITH" } }, cookie)).status, 200);

  r = await call(content, "GET", "/api/content");
  assert.equal(r.body.text.creation.hero.title, "MAKING"); assert.equal(r.body.text.home.purpose.heading, "MADE WITH");
  assert.equal(r.body.projects, null, "editing wording does not hand over the project list");

  // Saving again replaces that page only.
  r = await put("creation", { hero: { title: "CREATION 2" } }, cookie);
  assert.deepEqual(r.body.text.creation, { hero: { title: "CREATION 2" } }); assert.ok(r.body.text.home);

  // Only text, only for known pages, and only so much of it.
  assert.equal((await put("footer", { a: "b" }, cookie)).status, 400);
  assert.equal((await put("creation", "just a string", cookie)).status, 400);
  assert.equal((await put("creation", ["a"], cookie)).status, 400);
  assert.equal((await put("creation", { hero: { title: 5 } }, cookie)).status, 400);
  assert.equal((await put("creation", { hero: { show: true } }, cookie)).status, 400);
  assert.equal((await put("creation", { "bad key!": "x" }, cookie)).status, 400);
  // File names, ids and tool lists are not wording.
  assert.equal((await put("creation", { hero: { image: { name: "nope" } } }, cookie)).status, 400);
  assert.equal((await put("home", { build: { cards: { at0: { tools: ["Anything"] } } } }, cookie)).status, 400);
  assert.equal((await put("creation", { hero: { title: "x".repeat(2001) } }, cookie)).status, 400);
  assert.equal((await put("creation", { list: Array(61).fill("x") }, cookie)).status, 400);
  assert.equal((await put("creation", { a: { b: { c: { d: { e: { f: { g: { h: "deep" } } } } } } } }, cookie)).status, 400);
  assert.equal((await put("creation", { list: Array(40).fill("x".repeat(1900)) }, cookie)).status, 400);
  assert.deepEqual((await call(admin, "GET", "/api/admin?resource=text", undefined, cookie)).body.text.creation, { hero: { title: "CREATION 2" } }, "a refused save changes nothing");

  // Putting the original back removes the saved copy.
  r = await call(admin, "DELETE", "/api/admin?resource=text&page=creation", undefined, cookie);
  assert.equal(r.status, 200); assert.equal(r.body.text.creation, undefined);
  r = await call(content, "GET", "/api/content");
  assert.deepEqual(Object.keys(r.body.text), ["home"]);

  const log = await db.query("select action from cms_audit where action like 'text-%' order by id");
  assert.deepEqual(log.rows.map((row) => row.action), ["text-update", "text-update", "text-update", "text-reset"]);
});
