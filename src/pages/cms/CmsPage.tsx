import { useEffect, useRef, useState, type FormEvent } from "react";
import { builtInAsCms, loadContent, type CmsProject } from "../../lib/content";
import { hideLoaderWhenReady } from "../../lib/pageLoader";
import styles from "./CmsPage.module.css";

/**
 * The content manager, at /azhrock-cms.
 *
 * This file is only the screen. It holds no secrets and grants nothing by
 * itself: every request it makes is checked on the server (see /api), which
 * refuses anything without a valid sign-in.
 */
type AdminProject = CmsProject & { id: number; published: boolean };
type Draft = Omit<AdminProject, "id"> & { id: number | null };
type Picture = NonNullable<CmsProject["cover"]>;

async function api<T>(path: string, method = "GET", body?: unknown): Promise<T> {
  const response = await fetch(path, {
    method, credentials: "same-origin",
    headers: { "Content-Type": "application/json", "X-CMS-Request": "1" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw Object.assign(new Error(data.error || "The server could not be reached."), { status: response.status });
  return data as T;
}
const message = (error: unknown) => (error instanceof Error ? error.message : "Something went wrong.");
const slugify = (text: string) => text.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);
const blank = (kind: Draft["kind"]): Draft => ({ id: null, kind, slug: "", title: "", tagline: "", summary: "", tags: [], featured: true, published: true,
  cover: null, mobile: null, theme: kind === "architecture" ? { surface: "#15131f", ink: "#f4f1ff", soft: "#b4aecb" } : null });

/** Shrinks a chosen picture to web size and converts it to WebP in the browser, so uploads stay small and fast to load. */
async function prepare(file: File, maxWidth: number): Promise<{ blob: Blob; width: number; height: number }> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxWidth / bitmap.width), width = Math.round(bitmap.width * scale), height = Math.round(bitmap.height * scale);
  const canvas = document.createElement("canvas"); canvas.width = width; canvas.height = height;
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, width, height);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/webp", 0.82));
  if (!blob) throw new Error("This browser could not convert the picture.");
  return { blob, width, height };
}

export function CmsPage() {
  const pageRef = useRef<HTMLDivElement>(null);
  const [user, setUser] = useState<{ email: string } | null | undefined>(undefined); // undefined = still checking

  useEffect(() => {
    document.title = "Sign in";
    // Keep this address out of search engines.
    const robots = document.createElement("meta"); robots.name = "robots"; robots.content = "noindex, nofollow"; document.head.append(robots);
    void hideLoaderWhenReady(pageRef.current);
    api<{ user: { email: string } | null }>("/api/auth?action=me").then((data) => setUser(data.user), () => setUser(null));
    return () => robots.remove();
  }, []);

  return (
    <div ref={pageRef} className={styles.page}>
      {user === undefined ? <p className={styles.wait}>Checking…</p>
        : user === null ? <SignIn onDone={setUser} />
        : <Manager user={user} onSignedOut={() => setUser(null)} />}
    </div>
  );
}

function SignIn({ onDone }: { onDone: (user: { email: string }) => void }) {
  const [error, setError] = useState(""), [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true); setError("");
    try { onDone((await api<{ user: { email: string } }>("/api/auth?action=login", "POST", { email: form.get("email"), password: form.get("password") })).user); }
    catch (reason) { setError(message(reason)); setBusy(false); }
  }
  return (
    <form className={styles.signIn} onSubmit={submit}>
      <h1>Sign in</h1>
      <label htmlFor="cms-email">Email</label>
      <input id="cms-email" name="email" type="email" autoComplete="username" required autoFocus />
      <label htmlFor="cms-password">Password</label>
      <input id="cms-password" name="password" type="password" autoComplete="current-password" required />
      {error && <p className={styles.error} role="alert">{error}</p>}
      <button type="submit" className={styles.primary} disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
    </form>
  );
}

function Manager({ user, onSignedOut }: { user: { email: string }; onSignedOut: () => void }) {
  const [projects, setProjects] = useState<AdminProject[] | null>(null);
  const [seeded, setSeeded] = useState(true);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [note, setNote] = useState(""), [error, setError] = useState("");

  /** Runs a request, shows the result, and signs out cleanly if the session has ended. */
  async function run<T>(work: () => Promise<T>, done?: string): Promise<T | undefined> {
    setError(""); setNote("");
    try { const result = await work(); if (done) setNote(done); void loadContent(true); return result; }
    catch (reason) { if ((reason as { status?: number }).status === 401) onSignedOut(); else setError(message(reason)); return undefined; }
  }
  useEffect(() => { void run(async () => { const data = await api<{ projects: AdminProject[]; seeded: boolean }>("/api/admin?resource=projects"); setProjects(data.projects); setSeeded(data.seeded); }); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);

  const importBuiltIn = () => run(async () => { const data = await api<{ projects: AdminProject[] }>("/api/admin?resource=seed", "POST", { projects: builtInAsCms() }); setProjects(data.projects); setSeeded(true); }, "Imported. The website now shows this list.");
  async function save(next: Draft) {
    const { id, ...body } = next;
    const data = await run(() => api<{ projects: AdminProject[] }>(id === null ? "/api/admin?resource=projects" : `/api/admin?resource=projects&id=${id}`, id === null ? "POST" : "PUT", body), "Saved. It is live on the website within a few seconds.");
    if (data) { setProjects(data.projects); setSeeded(true); setDraft(null); }
  }
  async function remove(id: number) {
    const data = await run(() => api<{ projects: AdminProject[] }>(`/api/admin?resource=projects&id=${id}`, "DELETE"), "Removed.");
    if (data) { setProjects(data.projects); setDraft(null); }
  }
  async function move(index: number, by: number, group: AdminProject[]) {
    if (!projects) return;
    const swapped = [...group]; const [item] = swapped.splice(index, 1); swapped.splice(index + by, 0, item);
    const others = projects.filter((p) => p.kind !== item.kind);
    const order = item.kind === "creation" ? [...swapped, ...others] : [...others, ...swapped];
    setProjects(order);
    const data = await run(() => api<{ projects: AdminProject[] }>("/api/admin?resource=reorder", "POST", { ids: order.map((p) => p.id) }));
    if (data) setProjects(data.projects);
  }
  const toggle = (p: AdminProject) => save({ ...p, published: !p.published });
  const signOut = () => api("/api/auth?action=logout", "POST").finally(onSignedOut);

  return (
    <div className={styles.manager}>
      <header className={styles.bar}>
        <strong>NOVEXARC content</strong>
        <a href="/" target="_blank" rel="noreferrer">View website ↗</a>
        <span className={styles.who}>{user.email}</span>
        <button type="button" onClick={signOut}>Sign out</button>
      </header>
      {(note || error) && <p className={error ? styles.error : styles.note} role="status">{error || note}</p>}

      {draft ? <Editor draft={draft} onCancel={() => setDraft(null)} onSave={save} onDelete={remove} taken={(projects ?? []).filter((p) => p.id !== draft.id).map((p) => p.slug)} />
        : projects === null ? <p className={styles.wait}>Loading…</p>
        : !seeded && projects.length === 0 ? (
          <section className={styles.empty}>
            <h1>Projects</h1>
            <p>The website is still showing the {builtInAsCms().length} projects written into its code. Import them here to start editing them, or start from an empty list by adding a new project.</p>
            <div className={styles.row}>
              <button type="button" className={styles.primary} onClick={importBuiltIn}>Import the current projects</button>
              <button type="button" onClick={() => setDraft(blank("creation"))}>Add a new project</button>
            </div>
          </section>
        ) : (
          <>
            {(["creation", "architecture"] as const).map((kind) => {
              const group = projects.filter((p) => p.kind === kind);
              return (
                <section key={kind} className={styles.group}>
                  <div className={styles.groupHead}>
                    <h1>{kind === "creation" ? "Creation" : "Architecture"} <small>{kind === "creation" ? "software and products" : "interface designs"}</small></h1>
                    <button type="button" className={styles.primary} onClick={() => setDraft(blank(kind))}>Add {kind === "creation" ? "a project" : "a design"}</button>
                  </div>
                  {group.length === 0 && <p className={styles.wait}>Nothing here yet.</p>}
                  <ol className={styles.list}>
                    {group.map((p, index) => (
                      <li key={p.id} data-hidden={!p.published || undefined}>
                        <span className={styles.thumb}>{p.cover && <img src={/^https?:/.test(p.cover.src) ? p.cover.src : `/${p.cover.small ?? p.cover.src}`} alt="" loading="lazy" />}</span>
                        <span className={styles.name}><b>{p.title}</b><small>/{kind}/{p.slug}{p.featured && kind === "creation" ? " · on homepage" : ""}{p.published ? "" : " · hidden"}</small></span>
                        <button type="button" onClick={() => move(index, -1, group)} disabled={index === 0} aria-label={`Move ${p.title} up`}>↑</button>
                        <button type="button" onClick={() => move(index, 1, group)} disabled={index === group.length - 1} aria-label={`Move ${p.title} down`}>↓</button>
                        <button type="button" onClick={() => toggle(p)}>{p.published ? "Hide" : "Show"}</button>
                        <button type="button" onClick={() => setDraft(p)}>Edit</button>
                      </li>
                    ))}
                  </ol>
                </section>
              );
            })}
          </>
        )}
    </div>
  );
}

function Editor({ draft, taken, onSave, onCancel, onDelete }: { draft: Draft; taken: string[]; onSave: (d: Draft) => Promise<void>; onCancel: () => void; onDelete: (id: number) => Promise<void> }) {
  const [d, setD] = useState(draft);
  const [slugTouched, setSlugTouched] = useState(draft.id !== null);
  const [busy, setBusy] = useState(false), [confirming, setConfirming] = useState(false);
  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => setD((current) => ({ ...current, [key]: value }));
  const isDesign = d.kind === "architecture";
  const clash = taken.includes(d.slug);

  async function submit(event: FormEvent) { event.preventDefault(); setBusy(true); await onSave(d); setBusy(false); }
  return (
    <form className={styles.editor} onSubmit={submit}>
      <div className={styles.groupHead}>
        <h1>{d.id === null ? "New" : "Edit"} {isDesign ? "design" : "project"}</h1>
        <button type="button" onClick={onCancel}>Back to the list</button>
      </div>
      <div className={styles.fields}>
        <label htmlFor="p-title">Title</label>
        <input id="p-title" value={d.title} maxLength={80} required onChange={(e) => { const title = e.target.value; setD((c) => ({ ...c, title, slug: slugTouched ? c.slug : slugify(title) })); }} />
        <label htmlFor="p-slug">Address name <small>the last part of the page's web address; lowercase letters, numbers and hyphens</small></label>
        <input id="p-slug" value={d.slug} maxLength={60} required pattern="[a-z0-9]+(-[a-z0-9]+)*" aria-invalid={clash || undefined}
          onChange={(e) => { setSlugTouched(true); set("slug", e.target.value); }} />
        {clash && <p className={styles.error}>Another project already uses this name.</p>}
        <label htmlFor="p-tagline">Tagline <small>one short line under the title</small></label>
        <input id="p-tagline" value={d.tagline} maxLength={140} onChange={(e) => set("tagline", e.target.value)} />
        <label htmlFor="p-summary">Summary</label>
        <textarea id="p-summary" value={d.summary} maxLength={600} rows={4} onChange={(e) => set("summary", e.target.value)} />
        <label htmlFor="p-tags">{isDesign ? "Disciplines" : "Features"} <small>up to 8, separated by commas</small></label>
        <input id="p-tags" value={d.tags.join(", ")} onChange={(e) => set("tags", e.target.value.split(",").map((t) => t.trimStart()).slice(0, 8))}
          onBlur={() => set("tags", d.tags.map((t) => t.trim()).filter(Boolean))} />

        <PictureField id="p-cover" label={isDesign ? "Desktop picture" : "Cover picture"} value={d.cover} maxWidth={1920} onChange={(v) => set("cover", v)} />
        {isDesign && <PictureField id="p-mobile" label="Phone picture" value={d.mobile} maxWidth={900} onChange={(v) => set("mobile", v)} />}
        {isDesign && d.theme && (
          <fieldset className={styles.colours}>
            <legend>Colours of the design's own website <small>its row on the Architecture page is shown on these</small></legend>
            {([["surface", "Background"], ["ink", "Text"], ["soft", "Quiet text"]] as const).map(([key, label]) => (
              <label key={key} htmlFor={`p-${key}`}>{label}
                <input id={`p-${key}`} type="color" value={d.theme![key]} onChange={(e) => set("theme", { ...d.theme!, [key]: e.target.value })} />
              </label>
            ))}
          </fieldset>
        )}
        {!isDesign && <label className={styles.check} htmlFor="p-featured"><input id="p-featured" type="checkbox" checked={d.featured} onChange={(e) => set("featured", e.target.checked)} /> Show on the homepage</label>}
        <label className={styles.check} htmlFor="p-published"><input id="p-published" type="checkbox" checked={d.published} onChange={(e) => set("published", e.target.checked)} /> Visible on the website</label>
      </div>
      <div className={styles.row}>
        <button type="submit" className={styles.primary} disabled={busy || clash}>{busy ? "Saving…" : "Save"}</button>
        <button type="button" onClick={onCancel}>Cancel</button>
        {d.id !== null && (confirming
          ? <><span className={styles.error}>Remove “{draft.title}” for good?</span><button type="button" className={styles.danger} onClick={() => onDelete(d.id!)}>Yes, remove it</button><button type="button" onClick={() => setConfirming(false)}>Keep it</button></>
          : <button type="button" className={styles.danger} onClick={() => setConfirming(true)}>Remove…</button>)}
      </div>
    </form>
  );
}

function PictureField({ id, label, value, maxWidth, onChange }: { id: string; label: string; value: Picture | null; maxWidth: number; onChange: (value: Picture | null) => void }) {
  const [state, setState] = useState("");
  async function choose(file: File | undefined) {
    if (!file) return;
    try {
      setState("Preparing…");
      const { blob, width, height } = await prepare(file, maxWidth);
      setState("Uploading…");
      const ticket = await api<{ uploadUrl: string; publicUrl: string; contentType: string }>("/api/admin?resource=upload", "POST", { contentType: "image/webp" });
      const put = await fetch(ticket.uploadUrl, { method: "PUT", headers: { "Content-Type": ticket.contentType }, body: blob });
      if (!put.ok) throw new Error("The storage bucket refused the upload.");
      onChange({ src: ticket.publicUrl, alt: value?.alt ?? "", width, height });
      setState(`Uploaded (${Math.round(blob.size / 1024)} KB).`);
    } catch (reason) { setState(message(reason)); }
  }
  return (
    <fieldset className={styles.picture}>
      <legend>{label}</legend>
      {value && <img src={/^https?:/.test(value.src) ? value.src : `/${value.small ?? value.src}`} alt="" />}
      <div>
        <input id={id} type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => void choose(e.target.files?.[0])} />
        {state && <p role="status">{state}</p>}
        {value && <>
          <label htmlFor={`${id}-alt`}>Description <small>read aloud to people who cannot see the picture</small></label>
          <input id={`${id}-alt`} value={value.alt} maxLength={300} onChange={(e) => onChange({ ...value, alt: e.target.value })} />
          <button type="button" onClick={() => onChange(null)}>Remove picture</button>
        </>}
      </div>
    </fieldset>
  );
}
