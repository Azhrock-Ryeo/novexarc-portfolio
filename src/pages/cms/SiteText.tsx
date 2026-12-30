import { useEffect, useMemo, useRef, useState } from "react";
import { capabilities } from "../../data/capabilities";
import { company } from "../../data/company";
import { contactContent } from "../../data/contact";
import { home } from "../../data/home";
import { architecturePage, creationPage, orbitPage } from "../../data/pages";
import { services } from "../../data/services";
import { overlay } from "../../lib/overlay";
import styles from "./CmsPage.module.css";

/**
 * The site editor in the content manager: the wording of the homepage and of
 * the Creation, Architecture and Orbit pages, edited beside a live view of the page.
 *
 * The lists below say which pieces of wording can be edited and how each is
 * typed in. The wording itself starts as what is written in src/data; only
 * what the owner changes is saved, so anything left alone keeps following the
 * code. Layout, pictures and animation are not editable here.
 *
 * To make another piece of wording editable: put it in a file in src/data,
 * read it on the page with useText(), and add a line for it below.
 */
type Json = string | Json[] | { [key: string]: Json };
type Field = { key: string; label: string; hint?: string } & (
  | { kind: "line" | "long" | "paragraphs" }
  | { kind: "lines"; names: string[] } // a heading with a fixed number of lines
  | { kind: "part"; fields: Field[] }
  | { kind: "list"; fields: Field[]; one: string; grow?: boolean } // grow: entries can be added, removed and reordered
);
const line = (key: string, label: string, hint?: string): Field => ({ key, label, hint, kind: "line" });
const long = (key: string, label: string, hint?: string): Field => ({ key, label, hint, kind: "long" });
const paragraphs = (key: string, label: string): Field => ({ key, label, hint: "leave an empty line between paragraphs", kind: "paragraphs" });
const lines = (key: string, label: string, names: string[]): Field => ({ key, label, kind: "lines", names });
const part = (key: string, label: string, fields: Field[]): Field => ({ key, label, kind: "part", fields });
const list = (key: string, label: string, one: string, fields: Field[], grow = false): Field => ({ key, label, kind: "list", one, fields, grow });

const TWO_LINES = ["First line", "Second line"];
/** Creation, Architecture and Orbit share one layout, so they share one list of fields. */
const pageFields: Field[] = [
  part("hero", "Opening screen", [
    line("index", "Small label, left"), line("trail", "Small label, right"),
    line("title", "Title", "the large word"), lines("tagline", "Tagline", TWO_LINES),
    long("description", "Description"), line("action", "Button"),
    line("listLabel", "Heading above the list", "also shown small at the bottom of the opening screen"),
  ]),
  part("question", "Questions and answers", [
    line("eyebrow", "Small label"), line("heading", "Heading"), line("intro", "Hint under the heading"),
    list("items", "Questions", "question", [line("q", "Question"), paragraphs("a", "Answer")], true),
  ]),
  part("cta", "Closing band", [
    line("eyebrow", "Small label"), lines("heading", "Heading", TWO_LINES),
    line("label", "Label above the email address"), line("note", "Note under the email address"),
  ]),
];
const showcase = (key: string, label: string, extra: Field[] = []): Field =>
  part(key, label, [line("eyebrow", "Small label"), line("heading", "Heading"), ...extra, line("link", "Link to the page")]);
const homeFields: Field[] = [
  part("introduction", "Introduction", [
    part("heading", "Heading", [
      line("before", "First line, before the coloured word"), line("highlight", "First line, the coloured word"),
      line("after", "First line, after the coloured word"), line("second", "Second line"), line("third", "Third line"),
    ]),
    line("spoken", "The heading as one sentence", "read aloud to people who cannot see the page"),
    long("description", "Description"),
  ]),
  part("purpose", "Purpose", [line("heading", "Heading"), line("highlightedWord", "Heading, the coloured word"), paragraphs("paragraphs", "Paragraphs")]),
  part("nameOrigin", "Why the name", [
    line("heading", "Heading"), line("introduction", "Line under the heading"), long("foundation", "First paragraph"),
    line("meaningLabel", "Label above the meaning"),
    line("extendedMeaning", "The meaning", "the letters N, O, V, E and X are picked out in order, so keep them in the words"),
    paragraphs("paragraphs", "Closing paragraphs"),
  ]),
  part("services", "Services", [line("heading", "Heading"), list("items", "Services", "service", [line("title", "Title"), long("description", "Description")])]),
  part("build", "How we build", [
    line("heading", "Heading"), line("highlightedWord", "Heading, the coloured word"), long("introduction", "Introduction"),
    list("cards", "Cards", "card", [line("title", "Title"), long("description", "Description")]),
  ]),
  part("portfolio", "Selected work", [
    showcase("creation", "Creation"),
    showcase("architecture", "Architecture", [line("subtitle", "Line under the heading"), line("cardEyebrow", "Small label on each design")]),
    showcase("orbit", "Orbit", [line("subtitle", "Line under the heading")]),
  ]),
  part("contact", "Contact", [
    line("eyebrow", "Small label"), lines("heading", "Heading", ["First line", "Second line (accent colour)"]), long("introduction", "Introduction"),
    list("steps", "Steps", "step", [line("title", "Title"), line("description", "Description")]),
    line("formTitle", "Form title"), line("formIntroduction", "Line under the form title"), line("closing", "Line under the form"),
  ]),
];

const PAGES = [
  { id: "home", name: "Homepage", address: "/", fields: homeFields,
    builtIn: { introduction: home.introduction, purpose: company.purpose, nameOrigin: company.nameOrigin, services: { ...home.services, items: services },
      build: { ...home.build, cards: capabilities }, portfolio: home.portfolio, contact: contactContent } as unknown },
  { id: "creation", name: "Creation", address: "/creation", fields: pageFields, builtIn: creationPage as unknown },
  { id: "architecture", name: "Architecture", address: "/architecture", fields: pageFields, builtIn: architecturePage as unknown },
  { id: "orbit", name: "Orbit", address: "/orbit", fields: pageFields, builtIn: orbitPage as unknown },
];

const text = (value: unknown) => (typeof value === "string" ? value : "");
const record = (value: unknown) => (typeof value === "object" && value !== null && !Array.isArray(value) ? (value as Record<string, unknown>) : {});
const array = (value: unknown) => (Array.isArray(value) ? value : []);

/** Only the editable pieces of some wording, in the shape the form works with. */
function pick(fields: Field[], value: unknown): { [key: string]: Json } {
  const from = record(value), out: { [key: string]: Json } = {};
  for (const field of fields) {
    const v = from[field.key];
    out[field.key] = field.kind === "part" ? pick(field.fields, v)
      : field.kind === "list" ? array(v).map((entry) => pick(field.fields, entry))
      : field.kind === "lines" ? field.names.map((_, index) => text(array(v)[index]))
      : field.kind === "paragraphs" ? array(v).map(text).join("\n\n") // typed as one text, split when tidied
      : text(v);
  }
  return out;
}
/** An added entry counts once every field of it is filled in. */
const complete = (entry: { [key: string]: Json }) => Object.values(entry).every((piece) => (typeof piece === "string" || Array.isArray(piece)) && piece.length > 0);
/**
 * What is typed, tidied for saving: spaces trimmed, paragraphs split, unfinished
 * new entries left out. `original` is the built-in wording in the same shape:
 * an emptied field takes its original wording, which is what the page will show
 * (and an emptied line of a heading keeps its place).
 */
function tidy(fields: Field[], value: { [key: string]: Json }, original?: { [key: string]: Json }): { [key: string]: Json } {
  const out: { [key: string]: Json } = {};
  for (const field of fields) {
    const v = value[field.key], base = original?.[field.key];
    if (field.kind === "part") out[field.key] = tidy(field.fields, v as { [key: string]: Json }, base as { [key: string]: Json } | undefined);
    else if (field.kind === "list") {
      const entries = (v as { [key: string]: Json }[]).map((entry, index) => tidy(field.fields, entry, field.grow ? undefined : (array(base)[index] as { [key: string]: Json } | undefined)));
      out[field.key] = field.grow ? entries.filter(complete) : entries;
    }
    else if (field.kind === "lines") out[field.key] = (v as string[]).map((item, index) => item.trim() || text(array(base)[index])).filter(Boolean);
    else if (field.kind === "paragraphs") {
      const typed = (v as string).split(/\n\s*\n/).map((item) => item.replace(/\s+/g, " ").trim()).filter(Boolean);
      out[field.key] = typed.length || !Array.isArray(base) ? typed : base;
    }
    else out[field.key] = (v as string).replace(/\s+/g, " ").trim() || text(base);
  }
  return out;
}
/** Whether an added entry has something typed in it but is not finished, so it is not saved yet. */
function unfinished(fields: Field[], value: { [key: string]: Json }): boolean {
  return fields.some((field) => {
    const v = value[field.key];
    if (field.kind === "part") return unfinished(field.fields, v as { [key: string]: Json });
    if (field.kind !== "list" || !field.grow) return false;
    return (v as { [key: string]: Json }[]).some((entry) => { const tidied = tidy(field.fields, entry); return !complete(tidied) && Object.values(tidied).some((piece) => (piece as string | Json[]).length > 0); });
  });
}
/**
 * The pieces that differ from the built-in wording (both tidied); this is what is saved.
 * A list that can grow is kept whole if any of it changed. A list fixed by the
 * code keeps only its changed entries, by position ({ at1: {...} }), so the
 * rest of it goes on following the code. See src/lib/overlay.ts.
 */
function changes(fields: Field[], builtIn: { [key: string]: Json } | undefined, value: { [key: string]: Json }): { [key: string]: Json } | undefined {
  const out: { [key: string]: Json } = {};
  for (const field of fields) {
    const v = value[field.key], base = builtIn?.[field.key];
    let changed: Json | undefined;
    if (field.kind === "part") changed = changes(field.fields, base as { [key: string]: Json } | undefined, v as { [key: string]: Json });
    else if (field.kind === "list" && !field.grow) {
      const entries: { [key: string]: Json } = {};
      (v as { [key: string]: Json }[]).forEach((entry, index) => {
        const piece = changes(field.fields, array(base)[index] as { [key: string]: Json } | undefined, entry);
        if (piece) entries[`at${index}`] = piece;
      });
      changed = Object.keys(entries).length ? entries : undefined;
    }
    else if (typeof v === "string") changed = v === "" || v === base ? undefined : v;
    else changed = (v as Json[]).length === 0 || JSON.stringify(v) === JSON.stringify(base) ? undefined : v;
    if (changed !== undefined) out[field.key] = changed;
  }
  return Object.keys(out).length ? out : undefined;
}
/**
 * A list that can grow is shown on the page without its unfinished entries, so
 * an entry's position on the page and in the form can differ. This turns a
 * path from one into the other. An entry that is not on the page gives the path of its list.
 */
function reindex(fields: Field[], value: { [key: string]: Json }, path: string[], toForm: boolean): string[] {
  const [key, ...rest] = path, field = fields.find((candidate) => candidate.key === key);
  if (!field || !rest.length) return path;
  if (field.kind === "part") return [key, ...reindex(field.fields, value[key] as { [key: string]: Json }, rest, toForm)];
  if (field.kind !== "list" || !field.grow || !/^\d+$/.test(rest[0])) return path;
  const entries = value[key] as { [key: string]: Json }[];
  const shown = entries.map((_, index) => index).filter((index) => complete(tidy(field.fields, entries[index])));
  const index = toForm ? shown[Number(rest[0])] : shown.indexOf(Number(rest[0]));
  return index === undefined || index < 0 ? [key] : [key, String(index), ...rest.slice(1)];
}

type Value = { [key: string]: Json };
/** Steps that can be undone and redone, for one page. */
type History = { past: Value[]; now: Value; future: Value[] };
const DEVICES = [["Desktop", 1440], ["Tablet", 820], ["Phone", 390]] as const;
// A field's input carries its place in the wording as its id: "home.purpose.heading" is #t-home-purpose-heading.
const idOf = (path: string) => `t-${path.replaceAll(".", "-")}`;
const pathOf = (id: string) => id.slice(2).replaceAll("-", ".");
/** How many pieces of wording differ. A list counts once. */
function count(before: Json | undefined, after: Json): number {
  if (typeof after === "string" || Array.isArray(after)) return JSON.stringify(before) === JSON.stringify(after) ? 0 : 1;
  const base = record(before) as Value;
  return Object.entries(after).reduce((total, [key, piece]) => total + count(base[key], piece), 0);
}

type Props = {
  api: <T>(path: string, method?: string, body?: unknown) => Promise<T>;
  /** Runs a request; on failure it shows the reason at the top of the screen (see Manager in CmsPage.tsx). */
  run: <T>(work: () => Promise<T>, done?: string) => Promise<T | undefined>;
  /** Told whether anything is typed but not published, so leaving can be confirmed. */
  onDirty: (dirty: boolean) => void;
};
type Saved = { text: Record<string, unknown> };
type FromPreview = { app?: string; type?: string; path?: string };

/**
 * Edit the site by looking at it: the real page in the middle, the fields of
 * whatever is selected at the side. Click wording on the page to open its field.
 */
export function SiteText({ api, run, onDirty }: Props) {
  const [saved, setSaved] = useState<Record<string, unknown> | null>(null);
  const [pageId, setPageId] = useState(PAGES[0].id);
  // What has been typed but not published, by page, so changing page does not lose it.
  const [histories, setHistories] = useState<Record<string, History>>({});
  const [section, setSection] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null), [scroll, setScroll] = useState(false);
  const [device, setDevice] = useState<number>(1440), [ready, setReady] = useState(false);
  const [room, setRoom] = useState({ width: 900, height: 700 });
  const [busy, setBusy] = useState<"" | "publish" | "reset">(""), [confirming, setConfirming] = useState(false), [message, setMessage] = useState("");
  const [focusing, setFocusing] = useState(0); // goes up each time the cursor has to be put somewhere in the side panel
  const frame = useRef<HTMLIFrameElement>(null), stage = useRef<HTMLDivElement>(null), side = useRef<HTMLElement>(null);
  const last = useRef({ key: "", at: 0 }), toFocus = useRef<string | null>(null), fromPage = useRef(false);

  useEffect(() => { void run(async () => setSaved((await api<Saved>("/api/admin?resource=text")).text)); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);

  const page = PAGES.find((candidate) => candidate.id === pageId)!;
  const builtIn = useMemo(() => pick(page.fields, page.builtIn), [page]);
  const current = useMemo(() => pick(page.fields, overlay(page.builtIn, saved?.[page.id])), [page, saved]);
  const value = histories[page.id]?.now ?? current;
  // What publishing would save: only the pieces that differ from the wording in the code.
  const unpublished = useMemo(() => changes(page.fields, tidy(page.fields, builtIn), tidy(page.fields, value, builtIn)), [page, builtIn, value]);
  const changed = useMemo(() => count(tidy(page.fields, current), tidy(page.fields, value, builtIn)), [page, current, builtIn, value]);
  const dirtyPages = useMemo(() => PAGES.filter((candidate) => {
    const now = histories[candidate.id]?.now;
    const original = pick(candidate.fields, candidate.builtIn);
    if (now === undefined) return false;
    // A question still being typed is not saved yet, but leaving would lose it.
    return unfinished(candidate.fields, now) || count(tidy(candidate.fields, pick(candidate.fields, overlay(candidate.builtIn, saved?.[candidate.id]))), tidy(candidate.fields, now, original)) > 0;
  }).map((candidate) => candidate.id), [histories, saved]);
  const dirty = dirtyPages.length > 0;

  useEffect(() => { onDirty(dirty); }, [dirty, onDirty]);
  useEffect(() => () => onDirty(false), [onDirty]);
  useEffect(() => {
    if (!dirty) return;
    const leave = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", leave);
    return () => window.removeEventListener("beforeunload", leave);
  }, [dirty]);

  // The preview frame: send it the wording as typed, and hear what was clicked in it.
  const sending = useMemo(() => JSON.stringify(unpublished ?? {}), [unpublished]);
  const onPage = useMemo(() => (selected ? [page.id, ...reindex(page.fields, value, selected.split(".").slice(1), false)].join(".") : null), [selected, page, value]);
  const latest = useRef({ page, value, busy }); latest.current = { page, value, busy };
  useEffect(() => {
    if (!ready) return;
    frame.current?.contentWindow?.postMessage({ app: "novexarc-editor", type: "state", text: { [page.id]: JSON.parse(sending) }, selected: onPage, scroll }, window.location.origin);
    if (scroll) setScroll(false); // Bring it into view once, not again on every letter typed.
  }, [ready, page.id, sending, onPage, scroll]);
  useEffect(() => {
    const receive = (event: MessageEvent) => {
      if (event.origin !== window.location.origin || event.source !== frame.current?.contentWindow) return;
      const heard = event.data as FromPreview;
      if (heard?.app !== "novexarc-preview") return;
      if (heard.type === "ready") setReady(true);
      else if (heard.type === "select" && typeof heard.path === "string" && /^[a-zA-Z0-9.]+$/.test(heard.path)) {
        const [where, ...rest] = heard.path.split(".");
        if (where !== pageId || !rest.length || latest.current.busy) return;
        const path = [where, ...reindex(latest.current.page.fields, latest.current.value, rest, true)].join(".");
        toFocus.current = path;
        setSection(rest[0]); setSelected(path); setScroll(false); setConfirming(false); setFocusing((n) => n + 1);
      }
    };
    window.addEventListener("message", receive);
    return () => window.removeEventListener("message", receive);
  }, [pageId]);
  // After a click on the page, put the cursor in that field. After choosing a
  // part (or going back to the list) with the keyboard, keep the focus in the panel.
  useEffect(() => {
    const path = toFocus.current;
    if (!path || !side.current) return;
    toFocus.current = null;
    if (path === "#back") { if (document.activeElement === document.body) side.current.querySelector<HTMLElement>("h2")?.focus(); return; } // after the panel was locked
    if (path.startsWith("#")) { side.current.querySelector<HTMLElement>(path === "#" ? "h2" : `[data-part="${path.slice(1)}"]`)?.focus(); return; }
    const id = idOf(path);
    const input = side.current.querySelector<HTMLElement>(`[id="${id}"], [id^="${id}-"]`);
    if (!input) return;
    fromPage.current = true;
    input.focus({ preventScroll: true }); input.scrollIntoView({ block: "center" });
    fromPage.current = false;
  }, [focusing]);
  useEffect(() => {
    const box = stage.current; if (!box) return;
    const watch = new ResizeObserver(() => setRoom({ width: box.clientWidth, height: box.clientHeight }));
    watch.observe(box); return () => watch.disconnect();
  }, [saved === null]);

  if (saved === null) return <p className={styles.wait}>Loading…</p>;

  /** key: typing in one field is one step to undo, however many letters it took. */
  function change(next: Value, key: string) {
    const at = Date.now(), joined = key !== "" && last.current.key === key && at - last.current.at < 1500;
    last.current = { key, at };
    setMessage("");
    setHistories((all) => {
      const history = all[page.id] ?? { past: [], now: current, future: [] };
      return { ...all, [page.id]: { past: joined && history.past.length ? history.past : [...history.past.slice(-59), history.now], now: next, future: [] } };
    });
  }
  const history = histories[page.id];
  const step = (make: (h: History) => History) => { last.current.key = ""; setHistories((all) => (all[page.id] ? { ...all, [page.id]: make(all[page.id]) } : all)); };
  const undo = () => step((h) => (h.past.length ? { past: h.past.slice(0, -1), now: h.past[h.past.length - 1], future: [h.now, ...h.future] } : h));
  const redo = () => step((h) => (h.future.length ? { past: [...h.past, h.now], now: h.future[0], future: h.future.slice(1) } : h));
  const forget = () => setHistories(({ [page.id]: _gone, ...rest }) => rest);
  const edited = page.id in saved;

  function open(id: string) { setPageId(id); setSection(null); setSelected(null); setReady(false); setConfirming(false); setMessage(""); }
  /** Choosing something in the side panel also brings it into view on the page. */
  function choose(part: string | null) {
    toFocus.current = part ? "#" : `#${section}`;
    setSection(part); setConfirming(false); setSelected(part ? `${page.id}.${part}` : null); setScroll(true); setFocusing((n) => n + 1);
  }

  // While a request is running the fields are locked, so nothing typed meanwhile can be lost.
  const unlock = () => { setBusy(""); toFocus.current = "#back"; setFocusing((n) => n + 1); };
  async function publish() {
    setBusy("publish");
    // Nothing differs from the code any more: remove the saved copy instead of storing an empty one.
    const data = await run(() => (unpublished === undefined
      ? api<Saved>(`/api/admin?resource=text&page=${page.id}`, "DELETE")
      : api<Saved>(`/api/admin?resource=text&page=${page.id}`, "PUT", { value: unpublished })));
    if (data) {
      setSaved(data.text); setMessage("Published. Visitors see it within a few seconds.");
      // A question still being typed stays in the form; otherwise the form starts again from what is now saved.
      if (unfinished(page.fields, value)) setHistories((all) => ({ ...all, [page.id]: { past: [], now: value, future: [] } })); else forget();
    }
    unlock();
  }
  async function reset() {
    setBusy("reset");
    const data = await run(() => api<Saved>(`/api/admin?resource=text&page=${page.id}`, "DELETE"));
    if (data) { setSaved(data.text); forget(); setConfirming(false); setMessage("The original wording is back."); }
    unlock();
  }

  const scale = Math.min(1, room.width / device), high = room.height / scale;
  const shown = page.fields.find((field) => field.key === section);
  return (
    <div className={styles.ve}>
      <div className={styles.veBar}>
        <label className={styles.vePage}><span className={styles.srOnly}>Page</span>
          <select value={page.id} onChange={(event) => open(event.target.value)}>
            {PAGES.map((candidate) => <option key={candidate.id} value={candidate.id}>{candidate.name}{dirtyPages.includes(candidate.id) ? " (unpublished changes)" : ""}</option>)}
          </select>
        </label>
        <div className={styles.veDevices} role="group" aria-label="Screen size">
          {DEVICES.map(([name, width]) => <button key={name} type="button" aria-pressed={device === width} onClick={() => setDevice(width)}>{name}</button>)}
        </div>
        <div className={styles.veSteps}>
          <button type="button" onClick={undo} disabled={!history?.past.length || busy !== ""}>Undo</button>
          <button type="button" onClick={redo} disabled={!history?.future.length || busy !== ""}>Redo</button>
        </div>
        <p className={styles.veState} role="status">{message || (changed ? `${changed} unpublished ${changed === 1 ? "change" : "changes"}` : "Everything is published")}</p>
        <button type="button" className={styles.primary} disabled={!changed || busy !== ""} onClick={() => void publish()}>{busy === "publish" ? "Publishing…" : "Publish"}</button>
      </div>
      <div className={styles.veBody}>
        <div className={styles.veStage} ref={stage}>
          {!ready && <p className={styles.veWait} role="status">Opening the page…</p>}
          <iframe key={page.id} ref={frame} src={`${page.address}?cms-preview=1`} title={`${page.name} page. Click any wording to edit it.`}
            style={{ width: device, height: high, transform: `scale(${scale})`, left: Math.max(0, (room.width - device * scale) / 2), visibility: ready ? "visible" : "hidden" }} />
        </div>
        <aside className={styles.veSide} aria-label="Details" ref={side} inert={busy !== ""}
          onFocus={(event) => { const id = (event.target as HTMLElement).id; if (id.startsWith("t-")) { setSelected(pathOf(id)); setScroll(!fromPage.current); } }}>
          {shown && shown.kind === "part" ? (
            <section>
              <button type="button" className={styles.veBack} onClick={() => choose(null)}><span aria-hidden="true">←</span> All parts of this page</button>
              <h2 tabIndex={-1}>{shown.label}</h2>
              <Inputs fields={shown.fields} id={`t-${page.id}-${shown.key}`} value={value[shown.key] as Value} builtIn={builtIn[shown.key] as Value}
                onChange={(next, key) => change({ ...value, [shown.key]: next }, key)} />
            </section>
          ) : (
            <section>
              <p className={styles.veHint}>Click any wording on the page to edit it here, or choose a part below. A field left empty shows the original wording.</p>
              <div className={styles.veList}>
                <h2 tabIndex={-1}>{page.name}</h2>
                <ul>{page.fields.map((field) => (
                  <li key={field.key}><button type="button" data-part={field.key} onClick={() => choose(field.key)}><span>{field.label}</span>
                    {count(tidy([field], current), tidy([field], value, builtIn)) > 0 && <small>changed</small>}</button></li>
                ))}</ul>
              </div>
              <p className={styles.veHint}>{edited ? "This page shows wording you have edited." : "This page shows its original wording."} Layout, pictures and animation stay as they are; the page is shown still here so every part can be reached.</p>
              <div className={styles.row}>
                {changed > 0 && <button type="button" onClick={forget}>Discard unpublished changes</button>}
                {edited && (confirming
                  ? <><span className={styles.error}>Put back the original wording of this whole page?</span><button type="button" className={styles.danger} onClick={() => void reset()}>Yes, put it back</button><button type="button" onClick={() => setConfirming(false)}>Keep my wording</button></>
                  : <button type="button" className={styles.danger} onClick={() => setConfirming(true)}>Original wording…</button>)}
              </div>
            </section>
          )}
        </aside>
      </div>
    </div>
  );
}

/** onChange also names the field that changed, so typing in one field is one step to undo. */
type InputsProps = { fields: Field[]; id: string; value: { [key: string]: Json }; builtIn: { [key: string]: Json } | undefined; onChange: (next: { [key: string]: Json }, key: string) => void };

/** The inputs for a set of fields. Parts and lists nest the same component. */
function Inputs({ fields, id, value, builtIn, onChange }: InputsProps) {
  const set = (key: string, next: Json, typed = `${id}-${key}`) => onChange({ ...value, [key]: next }, typed);
  return (
    <>
      {fields.map((field) => {
        const name = `${id}-${field.key}`, v = value[field.key], original = builtIn?.[field.key];
        const label = <>{field.label}{field.hint && <> <small>{field.hint}</small></>}</>;
        if (field.kind === "line") return (
          <div key={field.key}><label htmlFor={name}>{label}</label>
            <input id={name} value={v as string} maxLength={300} placeholder={text(original)} onChange={(e) => set(field.key, e.target.value)} /></div>
        );
        if (field.kind === "long") return (
          <div key={field.key}><label htmlFor={name}>{label}</label>
            <textarea id={name} value={v as string} maxLength={2000} rows={3} placeholder={text(original)} onChange={(e) => set(field.key, e.target.value)} /></div>
        );
        if (field.kind === "paragraphs") {
          const typed = v as string;
          return (
            <div key={field.key}><label htmlFor={name}>{label}</label>
              <textarea id={name} value={typed} rows={Math.min(14, Math.max(3, Math.ceil(typed.length / 40) + typed.split("\n").length))}
                onChange={(e) => set(field.key, e.target.value)} /></div>
          );
        }
        if (field.kind === "lines") return (
          <fieldset key={field.key} className={styles.part}>
            <legend>{label}</legend>
            {field.names.map((lineName, index) => (
              <div key={lineName}><label htmlFor={`${name}-${index}`}>{lineName}</label>
                <input id={`${name}-${index}`} value={(v as string[])[index]} maxLength={200} placeholder={text(array(original)[index])}
                  onChange={(e) => set(field.key, (v as string[]).map((item, at) => (at === index ? e.target.value : item)), `${name}-${index}`)} /></div>
            ))}
          </fieldset>
        );
        if (field.kind === "part") return (
          <fieldset key={field.key} className={styles.part}>
            <legend>{label}</legend>
            <Inputs fields={field.fields} id={name} value={v as { [key: string]: Json }} builtIn={original as { [key: string]: Json } | undefined} onChange={(next, typed) => set(field.key, next, typed)} />
          </fieldset>
        );
        if (field.kind !== "list") return null;
        const entries = v as { [key: string]: Json }[];
        const move = (index: number, by: number) => { const next = [...entries]; const [entry] = next.splice(index, 1); next.splice(index + by, 0, entry); set(field.key, next, ""); };
        return (
          <div key={field.key} className={styles.entries}>
            {entries.map((entry, index) => (
              <fieldset key={index} className={styles.part}>
                <legend>{field.one[0].toUpperCase() + field.one.slice(1)} {index + 1}</legend>
                <Inputs fields={field.fields} id={`${name}-${index}`} value={entry}
                  // A reordered or added entry has no original of its own to fall back on.
                  builtIn={field.grow ? undefined : (array(original)[index] as { [key: string]: Json } | undefined)}
                  onChange={(next, typed) => set(field.key, entries.map((item, at) => (at === index ? next : item)), typed)} />
                {field.grow && (
                  <div className={styles.row}>
                    <button type="button" onClick={() => move(index, -1)} disabled={index === 0} aria-label={`Move ${field.one} ${index + 1} up`}>↑</button>
                    <button type="button" onClick={() => move(index, 1)} disabled={index === entries.length - 1} aria-label={`Move ${field.one} ${index + 1} down`}>↓</button>
                    <button type="button" className={styles.danger} disabled={entries.length <= 1} title={entries.length <= 1 ? `The page always has at least one ${field.one}.` : undefined}
                      onClick={() => set(field.key, entries.filter((_, at) => at !== index), "")}>Remove this {field.one}</button>
                  </div>
                )}
              </fieldset>
            ))}
            {field.grow && (
              <div className={styles.row}>
                <button type="button" disabled={entries.length >= 40} onClick={() => set(field.key, [...entries, pick(field.fields, {})], "")}>Add a {field.one}</button>
                <small>A {field.one} is saved once all of its fields are filled in.</small>
              </div>
            )}
          </div>
        );
      })}
    </>
  );
}
