import { useEffect, useRef, useState, type FormEvent } from "react";
import { builtInAppsAsCms, builtInAsCms, loadContent, type CmsProject } from "../../lib/content";
import { hideLoaderWhenReady } from "../../lib/pageLoader";
import { SiteText } from "./SiteText";
import styles from "./CmsPage.module.css";
const KINDS = {
  creation: { name: "Creation", add: "Add a project", one: "project", about: "Software and products. They appear on the Creation page, and on the homepage when marked for it." },
  architecture: { name: "Architecture", add: "Add a design", one: "design", about: "Interface designs. They appear on the Architecture page and on the homepage." },
  orbit: { name: "Orbit", add: "Add an app", one: "app", about: "Mobile apps. They appear on the Orbit page, and on the homepage when marked for it." },
} as const;

/**
 * The content manager, at /azhrock-cms.
 *
 * This file is only the screen. It holds no secrets and grants nothing by
 * itself: every request it makes is checked on the server (see /api), which
 * refuses anything without a valid sign-in.
 */
/** What the workspace shows: the site editor, or one kind of project. */
type View = "text" | Draft["kind"];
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
  cover: null, mobile: null, theme: kind === "architecture" ? { surface: "#15131f", ink: "#f4f1ff", soft: "#b4aecb" } : null,
  screens: [], platform: kind === "orbit" ? "Android" : "", link: "" });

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
    // Keep this address out of search engines.
    const robots = document.createElement("meta"); robots.name = "robots"; robots.content = "noindex, nofollow"; document.head.append(robots);
    void hideLoaderWhenReady(pageRef.current);
    api<{ user: { email: string } | null }>("/api/auth?action=me").then((data) => setUser(data.user), () => setUser(null));
    return () => robots.remove();
  }, []);

  // The browser tab says what is on screen.
  useEffect(() => { document.title = user ? "NOVEXARC content" : "Sign in"; }, [user]);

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
  const [orbit, setOrbit] = useState(true); // false until the Orbit apps have been imported
  const [draft, setDraft] = useState<Draft | null>(null);
  const [note, setNote] = useState(""), [error, setError] = useState("");
  const [view, setView] = useState<View>("text");
  const [textDirty, setTextDirty] = useState(false);

  /** Runs a request, shows the result, and signs out cleanly if the session has ended. */
  async function run<T>(work: () => Promise<T>, done?: string): Promise<T | undefined> {
    setError(""); setNote("");
    try { const result = await work(); if (done) setNote(done); void loadContent(true); return result; }
    catch (reason) { if ((reason as { status?: number }).status === 401) onSignedOut(); else setError(message(reason)); return undefined; }
  }
  useEffect(() => { void run(async () => { const data = await api<{ projects: AdminProject[]; seeded: boolean; orbit: boolean }>("/api/admin?resource=projects"); setProjects(data.projects); setSeeded(data.seeded); setOrbit(data.orbit); }); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);

  const importBuiltIn = () => run(async () => { const data = await api<{ projects: AdminProject[] }>("/api/admin?resource=seed", "POST", { projects: builtInAsCms() }); setProjects(data.projects); setSeeded(true); setOrbit(true); }, "Imported. The website now shows this list.");
  const importApps = () => run(async () => { const data = await api<{ projects: AdminProject[] }>("/api/admin?resource=orbit", "POST", { projects: builtInAppsAsCms() }); setProjects(data.projects); setOrbit(true); }, "Imported. You can now edit the Orbit apps here.");
  async function save(next: Draft) {
    const { id, ...body } = next;
    const data = await run(() => api<{ projects: AdminProject[] }>(id === null ? "/api/admin?resource=projects" : `/api/admin?resource=projects&id=${id}`, id === null ? "POST" : "PUT", body), "Saved. It is live on the website within a few seconds.");
    if (data) { setProjects(data.projects); setSeeded(true); if (next.kind === "orbit") setOrbit(true); setDraft(null); }
  }
  async function remove(id: number) {
    const data = await run(() => api<{ projects: AdminProject[] }>(`/api/admin?resource=projects&id=${id}`, "DELETE"), "Removed.");
    if (data) { setProjects(data.projects); setDraft(null); }
  }
  async function move(index: number, by: number, group: AdminProject[]) {
    if (!projects) return;
    const swapped = [...group]; const [item] = swapped.splice(index, 1); swapped.splice(index + by, 0, item);
    const order = (Object.keys(KINDS) as Draft["kind"][]).flatMap((kind) => (kind === item.kind ? swapped : projects.filter((p) => p.kind === kind)));
    setProjects(order);
    const data = await run(() => api<{ projects: AdminProject[] }>("/api/admin?resource=reorder", "POST", { ids: order.map((p) => p.id) }));
    if (data) setProjects(data.projects);
  }
  const toggle = (p: AdminProject) => save({ ...p, published: !p.published });
  const signOut = () => {
    if (view === "text" && textDirty && !window.confirm("Sign out? Wording you have not published will be lost.")) return;
    void api("/api/auth?action=logout", "POST").finally(onSignedOut);
  };

  // Leaving the site editor with wording typed but not published asks first.
  const go = (next: View) => {
    if (next === view && !draft) return;
    if (view === "text" && textDirty && !window.confirm("Leave the site editor? Wording you have not published will be lost.")) return;
    setDraft(null); setError(""); setNote(""); setView(next);
  };
  const kind = view === "text" ? null : view;
  const group = kind && projects ? projects.filter((p) => p.kind === kind) : [];

  return (
    <div className={styles.studio}>
      <a className={styles.skip} href="#studio-main">Skip to workspace</a>
      <aside className={styles.sidebar}>
        <a className={styles.brand} href="/azhrock-cms" onClick={(event) => { event.preventDefault(); go("text"); }}>NOVEXARC<span>.</span></a>
        <nav className={styles.nav} aria-label="Content manager">
          <button type="button" aria-current={view === "text" ? "page" : undefined} onClick={() => go("text")}>Site editor</button>
          <p>Projects</p>
          {(Object.keys(KINDS) as Draft["kind"][]).map((key) => (
            <button key={key} type="button" aria-current={view === key ? "page" : undefined} onClick={() => go(key)}>{KINDS[key].name}</button>
          ))}
        </nav>
        <div className={styles.person}>
          <strong>{user.email}</strong><small>Owner</small>
          <a href="/" target="_blank" rel="noreferrer">← Visit website</a>
          <button type="button" onClick={signOut}>Sign out</button>
        </div>
      </aside>
      <div className={styles.body}>
        <header className={styles.top}><span>NOVEXARC / {kind ? `Projects / ${KINDS[kind].name}` : "Site editor"}</span><span>Changes are live within a few seconds</span></header>
        <main id="studio-main" className={styles.main}>
          {(note || error) && <p className={error ? styles.error : styles.note} role="status">{error || note}</p>}
          {kind === null ? <SiteText api={api} run={run} onDirty={setTextDirty} />
            : draft ? <Editor draft={draft} onCancel={() => setDraft(null)} onSave={save} onDelete={remove} taken={(projects ?? []).filter((p) => p.id !== draft.id).map((p) => p.slug)} />
            : projects === null ? <p className={styles.wait}>Loading…</p>
            : (
              <>
                <div className={styles.heading}>
                  <div><p className={styles.eyebrow}>PROJECTS</p><h1>{KINDS[kind].name}</h1><p>{KINDS[kind].about}</p></div>
                  {(seeded || projects.length > 0) && (kind !== "orbit" || orbit) && <button type="button" className={styles.primary} onClick={() => setDraft(blank(kind))}>{KINDS[kind].add}</button>}
                </div>
                {!seeded && projects.length === 0 ? (
                  <section className={styles.card}>
                    <h2>Start from the current projects</h2>
                    <p>The website is still showing the {builtInAsCms().length} projects written into its code. Import them here to start editing them, or start from an empty list by adding a new project.</p>
                    <div className={styles.row}>
                      <button type="button" className={styles.primary} onClick={importBuiltIn}>Import the current projects</button>
                      <button type="button" onClick={() => setDraft(blank(kind))}>{KINDS[kind].add}</button>
                    </div>
                  </section>
                ) : kind === "orbit" && !orbit ? (
                  <section className={styles.card}>
                    <h2>Import the Orbit apps</h2>
                    <p>The Orbit page is showing the {builtInAppsAsCms().length} apps written into its code. Import them to edit them here. An app you already saved under Creation is moved here with its own text. Do this after the new version of the website is deployed.</p>
                    <div className={styles.row}><button type="button" className={styles.primary} onClick={importApps}>Import the Orbit apps</button></div>
                  </section>
                ) : (
                  <section className={styles.card}>
                    <h2>{group.length} {group.length === 1 ? KINDS[kind].one : `${KINDS[kind].one}s`}</h2>
                    {group.length === 0 && <p className={styles.wait}>Nothing here yet.</p>}
                    <ol className={styles.list}>
                      {group.map((p, index) => (
                        <li key={p.id} data-hidden={!p.published || undefined}>
                          <span className={styles.thumb}><Thumb picture={p.cover ?? p.screens[0] ?? null} /></span>
                          <span className={styles.name}><b>{p.title}</b><small>{kind === "orbit" ? `/orbit · ${p.slug}` : `/${kind}/${p.slug}`}</small></span>
                          <span className={styles.badges}>
                            {p.featured && kind !== "architecture" && <span className={styles.badge}>On homepage</span>}
                            <span className={styles.badge} data-tone={p.published ? "good" : "warn"}>{p.published ? "Visible" : "Hidden"}</span>
                          </span>
                          <button type="button" onClick={() => move(index, -1, group)} disabled={index === 0} aria-label={`Move ${p.title} up`}>↑</button>
                          <button type="button" onClick={() => move(index, 1, group)} disabled={index === group.length - 1} aria-label={`Move ${p.title} down`}>↓</button>
                          <button type="button" onClick={() => toggle(p)}>{p.published ? "Hide" : "Show"}</button>
                          <button type="button" onClick={() => setDraft(p)}>Edit</button>
                        </li>
                      ))}
                    </ol>
                  </section>
                )}
              </>
            )}
        </main>
        <footer className={styles.foot}>Every change is recorded. Sign-in is required for all of it.</footer>
      </div>
    </div>
  );
}

function Thumb({ picture }: { picture: Picture | null }) {
  return picture && <img src={/^https?:/.test(picture.src) ? picture.src : `/${picture.small ?? picture.src}`} alt="" loading="lazy" />;
}

function Editor({ draft, taken, onSave, onCancel, onDelete }: { draft: Draft; taken: string[]; onSave: (d: Draft) => Promise<void>; onCancel: () => void; onDelete: (id: number) => Promise<void> }) {
  const [d, setD] = useState(draft);
  const [slugTouched, setSlugTouched] = useState(draft.id !== null);
  const [busy, setBusy] = useState(false), [confirming, setConfirming] = useState(false);
  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => setD((current) => ({ ...current, [key]: value }));
  const isDesign = d.kind === "architecture", isApp = d.kind === "orbit";
  const setScreen = (index: number, value: Picture | null) => setD((c) => {
    const slots = [0, 1, 2].map((i) => (i === index ? value : c.screens[i] ?? null));
    return { ...c, screens: slots.filter((slot): slot is Picture => slot !== null) };
  });
  const clash = taken.includes(d.slug);

  async function submit(event: FormEvent) { event.preventDefault(); setBusy(true); await onSave(d); setBusy(false); }
  return (
    <form className={styles.editor} onSubmit={submit}>
      <div className={styles.heading}>
        <div><p className={styles.eyebrow}>{KINDS[d.kind].name.toUpperCase()}</p><h1>{d.id === null ? `New ${KINDS[d.kind].one}` : d.title || `Edit ${KINDS[d.kind].one}`}</h1></div>
        <button type="button" onClick={onCancel}>← Back to the list</button>
      </div>
      <div className={`${styles.card} ${styles.fields}`}>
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

        {isApp && <>
          <label htmlFor="p-platform">Platform <small>for example Android, iOS, or Android and iOS</small></label>
          <input id="p-platform" value={d.platform} maxLength={40} onChange={(e) => set("platform", e.target.value)} />
          <label htmlFor="p-link">Download or store link <small>optional; adds a “Get the app” button</small></label>
          <input id="p-link" type="url" value={d.link} maxLength={500} placeholder="https://" onChange={(e) => set("link", e.target.value)} />
          {/* The next empty slot appears once the one before it is filled. */}
          {[0, 1, 2].filter((i) => i <= d.screens.length).map((i) => (
            <PictureField key={d.screens[i]?.src ?? `empty-${i}`} id={`p-screen-${i}`} label={`Phone screenshot ${i + 1} of 3`} value={d.screens[i] ?? null} maxWidth={900} onChange={(v) => setScreen(i, v)} />
          ))}
        </>}
        {!isApp && <PictureField id="p-cover" label={isDesign ? "Desktop picture" : "Cover picture"} value={d.cover} maxWidth={1920} onChange={(v) => set("cover", v)} />}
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
