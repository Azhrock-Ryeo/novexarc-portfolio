// One-time setup for the content manager. Run on your own computer:
//
//   node scripts/cms-setup.mjs
//
// It creates the database tables and your owner account. It needs the Neon
// connection string, which it reads from a file named .env.local in the
// project folder (never committed to GitHub), from a line like:
//
//   DATABASE_URL=postgresql://...
//
// Run it again at any time to change your password.
import { readFile } from "node:fs/promises";
import { createInterface } from "node:readline";
import { neon } from "@neondatabase/serverless";
import { hashPassword } from "../api/_lib/core.js";

let url = process.env.DATABASE_URL;
if (!url) {
  try {
    const line = (await readFile(new URL("../.env.local", import.meta.url), "utf8")).split(/\r?\n/).find((l) => l.trim().startsWith("DATABASE_URL="));
    url = line?.slice(line.indexOf("=") + 1).trim().replace(/^["']|["']$/g, "");
  } catch { /* no file */ }
}
if (!url) { console.error("No DATABASE_URL found. Create a file named .env.local in the project folder with a line:\nDATABASE_URL=postgresql://..."); process.exit(1); }
const sql = neon(url);

const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: true });
const ask = (question, hidden = false) => new Promise((resolve) => {
  if (hidden) rl._writeToOutput = (text) => { if (text.includes(question)) rl.output.write(question); }; // do not echo the password
  rl.question(question, (answer) => { rl._writeToOutput = (text) => rl.output.write(text); if (hidden) rl.output.write("\n"); resolve(answer); });
});

console.log("Creating tables...");
const schema = await readFile(new URL("../db/schema.sql", import.meta.url), "utf8");
for (const statement of schema.replace(/--.*$/gm, "").split(";").map((s) => s.trim()).filter(Boolean)) await sql.query(statement);

const email = (await ask("Your sign-in email: ")).trim().toLowerCase();
if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { console.error("That does not look like an email address."); process.exit(1); }
const password = await ask("Choose a password (at least 12 characters, not shown as you type): ", true);
if (password.length < 12) { console.error("Too short. Use at least 12 characters; a few random words work well."); process.exit(1); }
if (password !== await ask("Type it again: ", true)) { console.error("The two passwords did not match. Nothing was changed."); process.exit(1); }
rl.close();

await sql.query("insert into cms_users (email, pass_hash) values ($1, $2) on conflict (email) do update set pass_hash = excluded.pass_hash", [email, await hashPassword(password)]);
// Changing the password signs every browser out.
await sql.query("delete from cms_sessions where user_id = (select id from cms_users where email = $1)", [email]);
const [{ count }] = await sql.query("select count(*)::int as count from cms_users");
console.log(`Done. ${email} can now sign in at /azhrock-cms.` + (count > 1 ? ` (There are ${count} accounts in total.)` : ""));
