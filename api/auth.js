// Sign in, sign out, and "who am I". /api/auth?action=login|logout|me
import { currentUser, fail, param, readJson, route, sameSite, send, signIn, signOut } from "./_lib/core.js";

export default route(async (req, res) => {
  const action = param(req, "action");
  if (action === "me" && req.method === "GET") {
    const user = await currentUser(req);
    return send(res, 200, { user: user ? { email: user.email } : null });
  }
  if (req.method !== "POST") throw fail(405, "Method not allowed.");
  sameSite(req);
  if (action === "login") {
    const body = await readJson(req);
    return send(res, 200, { user: await signIn(req, res, body.email, body.password) });
  }
  if (action === "logout") { await signOut(req, res); return send(res, 200, { ok: true }); }
  throw fail(404, "Unknown action.");
});
