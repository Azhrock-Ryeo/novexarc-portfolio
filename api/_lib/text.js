// Checking the website's wording (headings, paragraphs, questions) before it is saved.
// Saved wording is stored per page in cms_settings, under the key "text:<page>".
import { fail, query } from "./core.js";

/** The pages whose wording can be edited. */
export const PAGES = ["home", "creation", "architecture", "orbit"];
/** Names of things in the site's data that are not wording. Keep in step with NOT_WORDING in src/lib/overlay.ts. */
const NOT_WORDING = ["image", "id", "number", "tools"];
const MAX_TOTAL = 60_000, MAX_TEXT = 2000, MAX_LIST = 60, MAX_DEPTH = 7;

/**
 * Wording is a tree of named parts, lists and text, and nothing else: no
 * numbers, no pictures, no code. The website only ever shows it as plain text,
 * and only in the places its own code already has wording (never a file
 * name, an id or a tool list), so nothing saved here can add markup or change
 * the layout.
 */
function walk(value, depth) {
  if (depth > MAX_DEPTH) throw fail(400, "That wording is nested too deeply.");
  if (typeof value === "string") {
    // Line breaks and tabs become spaces; other control characters are dropped.
    const out = value.replace(/[\r\n\t]+/g, " ").replace(/[\u0000-\u001f\u007f]/g, "").trim();
    if (out.length > MAX_TEXT) throw fail(400, `One of the texts is too long (limit ${MAX_TEXT} characters).`);
    return out;
  }
  if (Array.isArray(value)) {
    if (value.length > MAX_LIST) throw fail(400, `A list is too long (limit ${MAX_LIST} entries).`);
    return value.map((item) => walk(item, depth + 1));
  }
  if (value && typeof value === "object") {
    const out = {};
    for (const [key, part] of Object.entries(value)) {
      if (!/^[a-zA-Z][a-zA-Z0-9]{0,39}$/.test(key) || NOT_WORDING.includes(key)) throw fail(400, "That wording has a part with an invalid name.");
      out[key] = walk(part, depth + 1);
    }
    return out;
  }
  throw fail(400, "Wording may only contain text.");
}

/** Turns whatever the browser sent into safe wording for one page (or throws a clear message). */
export function cleanText(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw fail(400, "Nothing to save.");
  const out = walk(value, 0);
  if (JSON.stringify(out).length > MAX_TOTAL) throw fail(400, "That is too much text for one page.");
  return out;
}
export const page = (name) => { if (!PAGES.includes(name)) throw fail(400, "Which page?"); return name; };

/** All saved wording, as { home: {...}, creation: {...} }. Pages never edited are simply absent. */
export async function savedText() {
  const out = {};
  for (const row of await query("select key, value from cms_settings where key like 'text:%'")) {
    const name = row.key.slice(5);
    if (PAGES.includes(name)) out[name] = typeof row.value === "string" ? JSON.parse(row.value) : row.value;
  }
  return out;
}
