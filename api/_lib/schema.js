// Database changes made after the first release. They only add room for new
// information, never remove any, and are safe to run again.
import { query } from "./core.js";

const CHANGES = [
  "alter table cms_projects add column if not exists screens jsonb not null default '[]'",
  "alter table cms_projects add column if not exists platform text not null default ''",
  "alter table cms_projects add column if not exists link text not null default ''",
  "alter table cms_projects drop constraint if exists cms_projects_kind_check",
  "alter table cms_projects add constraint cms_projects_kind_check check (kind in ('creation','architecture','orbit'))",
];
let ready;
/** Brings an older database up to date. Runs once per server start, and only for the signed-in owner. */
export function ensureSchema() {
  ready ??= (async () => {
    const [{ done }] = await query("select count(*)::int as done from cms_settings where key = 'schema-orbit'");
    if (done) return;
    for (const change of CHANGES) await query(change);
    await query("insert into cms_settings (key, value) values ('schema-orbit', 'true'::jsonb) on conflict (key) do nothing");
  })().catch((error) => { ready = undefined; throw error; });
  return ready;
}
