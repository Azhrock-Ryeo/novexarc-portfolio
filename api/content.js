// Public, read-only: the content the website shows. Only published items are included.
import { query, route, send } from "./_lib/core.js";
import { toPublic } from "./_lib/projects.js";
import { savedText } from "./_lib/text.js";

export default route(async (req, res) => {
  if (req.method !== "GET") return send(res, 405, { error: "Method not allowed." });
  // "seeded" is set once the content manager has taken over the project list.
  // Until then the website keeps using the projects built into its code.
  const seeded = (await query("select 1 from cms_settings where key = 'seeded'")).length > 0;
  const projects = seeded
    ? (await query("select * from cms_projects where published order by position, id")).map(toPublic)
    : null;
  // The Orbit apps are handed over separately; until then the site shows the ones built into its code.
  const orbit = seeded && (await query("select 1 from cms_settings where key = 'orbit'")).length > 0;
  // Wording edited in the content manager. Independent of the project list: it works before any import.
  const text = await savedText();
  // Cached for a few seconds at Vercel's edge: visitors get a fast reply, and an edit still shows up almost at once.
  send(res, 200, { projects, orbit, text }, { "Cache-Control": "public, max-age=0, s-maxage=5, stale-while-revalidate=30" });
});
