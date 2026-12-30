// Shared server code for the content manager: database, requests, sign-in.
// Secrets come only from environment variables (Vercel > Settings > Environment Variables).
import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";

// ---------- Database ----------
let driver;
/** Runs one SQL statement and returns its rows. Values always travel as parameters, never inside the SQL text. */
export async function query(text, params = []) {
  if (globalThis.__cmsDb) return globalThis.__cmsDb(text, params); // tests and local tools plug in here
  if (!driver) {
    if (!process.env.DATABASE_URL) throw Object.assign(new Error("DATABASE_URL is not set."), { status: 503 });
    const { neon } = await import("@neondatabase/serverless");
    driver = neon(process.env.DATABASE_URL);
  }
  return driver.query(text, params);
}

// ---------- Requests and replies ----------
export function send(res, status, body, headers = {}) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("X-Content-Type-Options", "nosniff");
  if (!("Cache-Control" in headers)) res.setHeader("Cache-Control", "no-store");
  for (const [name, value] of Object.entries(headers)) res.setHeader(name, value);
  res.end(JSON.stringify(body));
}
export const fail = (status, message) => Object.assign(new Error(message), { status });

const MAX_BODY = 200_000; // bytes; content is text, pictures are uploaded separately
export async function readJson(req) {
  if (req.body !== undefined && req.body !== null) { // Vercel has already parsed it
    if (typeof req.body === "string") return JSON.parse(req.body || "{}");
    if (Buffer.isBuffer(req.body)) return JSON.parse(req.body.toString("utf8") || "{}");
    return req.body;
  }
  const chunks = []; let size = 0;
  for await (const chunk of req) { size += chunk.length; if (size > MAX_BODY) throw fail(413, "That is too much data."); chunks.push(chunk); }
  try { return JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}"); } catch { throw fail(400, "The request was not valid JSON."); }
}
export const param = (req, name) => new URL(req.url, "http://x").searchParams.get(name) ?? "";
export const clientIp = (req) => String(req.headers["x-real-ip"] || String(req.headers["x-forwarded-for"] || "").split(",")[0] || req.socket?.remoteAddress || "unknown").trim();

/** Wraps a handler so an error becomes a tidy reply and never leaks internals. */
export function route(handler) {
  return async (req, res) => {
    try { await handler(req, res); }
    catch (error) {
      const status = error.status ?? 500;
      if (status === 500) console.error(error);
      // Only an unexpected failure (500) hides its details. Deliberate messages, such as "not set up yet", are shown.
      send(res, status, { error: status === 500 ? "Something went wrong on the server." : error.message });
    }
  };
}

/**
 * Blocks requests that another website tries to make with the visitor's cookies.
 * Every changing request must come from this site's own pages and carry a header
 * that only this site's code adds.
 */
export function sameSite(req) {
  const host = String(req.headers["x-forwarded-host"] || req.headers.host || "");
  const origin = String(req.headers.origin || "");
  let originHost = "";
  try { originHost = new URL(origin).host; } catch { /* missing or malformed */ }
  if (!origin || originHost !== host || req.headers["x-cms-request"] !== "1") throw fail(403, "This request did not come from the content manager.");
}

// ---------- Passwords ----------
const N = 32768, R = 8, P = 1, KEYLEN = 64;
const derive = (password, salt, n = N) => new Promise((resolve, reject) =>
  scrypt(password, salt, KEYLEN, { N: n, r: R, p: P, maxmem: 256 * n * R }, (error, key) => (error ? reject(error) : resolve(key))));
/** Passwords are never stored. Only this slow, salted fingerprint is. */
export async function hashPassword(password) {
  const salt = randomBytes(16);
  return `scrypt$${N}$${salt.toString("base64")}$${(await derive(password, salt)).toString("base64")}`;
}
export async function verifyPassword(password, stored) {
  const [scheme, n, salt, hash] = String(stored).split("$");
  if (scheme !== "scrypt") return false;
  const expected = Buffer.from(hash, "base64");
  const actual = await derive(password, Buffer.from(salt, "base64"), Number(n));
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}
// Checked when the email is unknown, so a wrong email takes as long as a wrong password.
const decoy = hashPassword(randomBytes(12).toString("hex"));

// ---------- Sessions ----------
const COOKIE = "__Host-nx_cms"; // "__Host-" makes browsers refuse it unless it is secure and bound to this exact site
const SESSION_DAYS = 7;
const sha = (value) => createHash("sha256").update(value).digest("hex");
const cookieHeader = (value, maxAge) => `${COOKIE}=${value}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${maxAge}`;
function readCookie(req) {
  for (const part of String(req.headers.cookie || "").split(";")) {
    const [name, ...rest] = part.trim().split("=");
    if (name === COOKIE) return rest.join("=");
  }
  return "";
}
/** The signed-in user for this request, or null. */
export async function currentUser(req) {
  const token = readCookie(req);
  if (!/^[A-Za-z0-9_-]{40,}$/.test(token)) return null;
  const rows = await query(
    "select u.id, u.email from cms_sessions s join cms_users u on u.id = s.user_id where s.token_hash = $1 and s.expires_at > now()", [sha(token)]);
  return rows[0] ?? null;
}
export async function requireUser(req) {
  const user = await currentUser(req);
  if (!user) throw fail(401, "Please sign in.");
  return user;
}

const WINDOW_MIN = 15, MAX_PER_EMAIL = 5, MAX_PER_IP = 20;
export async function signIn(req, res, email, password) {
  email = String(email || "").trim().toLowerCase(); password = String(password || "");
  if (!email || !password || email.length > 200 || password.length > 500) throw fail(400, "Enter your email and password.");
  const ip = clientIp(req);
  // Too many wrong tries: stop checking for a while, whoever is asking.
  const [counts] = await query(
    `select count(*) filter (where email = $1)::int as by_email, count(*) filter (where ip = $2)::int as by_ip
       from cms_login_attempts where ok = false and at > now() - make_interval(mins => $3)`, [email, ip, WINDOW_MIN]);
  if (counts.by_email >= MAX_PER_EMAIL || counts.by_ip >= MAX_PER_IP) throw fail(429, `Too many attempts. Try again in ${WINDOW_MIN} minutes.`);

  const [user] = await query("select id, email, pass_hash from cms_users where email = $1", [email]);
  const ok = await verifyPassword(password, user ? user.pass_hash : await decoy) && Boolean(user);
  await query("insert into cms_login_attempts (email, ip, ok) values ($1, $2, $3)", [email, ip, ok]);
  if (!ok) throw fail(401, "Wrong email or password.");

  const token = randomBytes(32).toString("base64url");
  await query(`insert into cms_sessions (token_hash, user_id, expires_at) values ($1, $2, now() + make_interval(days => $3))`, [sha(token), user.id, SESSION_DAYS]);
  // Housekeeping: old sessions and old attempt records are no longer needed.
  await query("delete from cms_sessions where expires_at < now()");
  await query("delete from cms_login_attempts where at < now() - interval '7 days'");
  await audit(user.id, "sign-in", { ip });
  res.setHeader("Set-Cookie", cookieHeader(token, SESSION_DAYS * 86400));
  return { email: user.email };
}
export async function signOut(req, res) {
  const token = readCookie(req);
  if (token) await query("delete from cms_sessions where token_hash = $1", [sha(token)]);
  res.setHeader("Set-Cookie", cookieHeader("", 0));
}
export const audit = (userId, action, detail = {}) =>
  query("insert into cms_audit (user_id, action, detail) values ($1, $2, $3::jsonb)", [userId, action, JSON.stringify(detail)]);
