// Checks that every picture and video in public/images and public/videos is
// also in the Cloudflare R2 bucket, and that the bucket lets the live site use
// them in graphics code. Run after uploading:   node scripts/check-media.mjs
import { readdir } from "node:fs/promises";
import { join } from "node:path";

const MEDIA = "https://assets.novexarc.com";
const SITE = "https://www.novexarc.com";

async function list(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await list(path)));
    else out.push(path);
  }
  return out;
}

const files = [...(await list("public/images")), ...(await list("public/videos"))]
  .map((path) => path.replaceAll("\\", "/").replace(/^public\//, ""));

let missing = 0, blocked = 0;
for (const file of files) {
  try {
    const response = await fetch(`${MEDIA}/${file}`, { method: "HEAD", headers: { Origin: SITE } });
    if (!response.ok) { missing++; console.log(`MISSING (${response.status})  ${file}`); continue; }
    if (response.headers.get("access-control-allow-origin") !== SITE) { blocked++; console.log(`NOT ALLOWED FOR THE SITE  ${file}`); }
  } catch (error) {
    missing++; console.log(`COULD NOT REACH  ${file}  (${error.message})`);
  }
}
console.log(`\nChecked ${files.length} files: ${missing} missing, ${blocked} without permission for ${SITE}.`);
if (missing) console.log("Upload the missing files to the bucket, keeping the same folders.");
if (blocked) console.log("Check the bucket's CORS Policy: it must list " + SITE + ".");
if (!missing && !blocked) console.log("Everything is in place.");
process.exitCode = missing || blocked ? 1 : 0;
