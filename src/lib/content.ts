import { useMemo, useSyncExternalStore } from "react";
import { apps as builtInApps, type MobileApp } from "../data/apps";
import { designs as builtInDesigns, type Design } from "../data/designs";
import { architecturePreviews as builtInPreviews, creationCovers as builtInCovers, type PortfolioImage } from "../data/homePortfolioMedia";
import { projects as builtInProjects, type Project } from "../data/projects";
import { at, overlay } from "./overlay";

/**
 * The project lists the website shows.
 *
 * They start as the lists built into the code (src/data), so the site always
 * has something to show. Once the content manager (/azhrock-cms) has taken
 * over, the lists saved there replace them a moment after the page opens.
 *
 * Pages read them with `useContent()` and redraw by themselves when they change.
 *
 * The same goes for wording (headings, paragraphs, questions): each page reads
 * its own with `useText()`, which lays what was saved in the content manager
 * over what is written in src/data.
 */
export type CmsProject = {
  kind: "creation" | "architecture" | "orbit";
  slug: string;
  title: string;
  tagline: string;
  summary: string;
  tags: string[];
  featured: boolean;
  cover: PortfolioImage | null;
  mobile: PortfolioImage | null;
  theme: Design["theme"] | null;
  /** Mobile apps only: phone screenshots, the platform, and a download address. */
  screens: PortfolioImage[];
  platform: string;
  link: string;
};
type DesignPreview = { desktop: PortfolioImage | null; mobile: PortfolioImage | null };
export type Content = {
  projects: Project[];
  designs: Design[];
  apps: MobileApp[];
  creationCovers: Record<string, PortfolioImage | null>;
  architecturePreviews: Record<string, DesignPreview>;
  /** Wording saved in the content manager, by page. Empty until something has been edited. */
  text: Record<string, unknown>;
};

const builtIn: Content = { projects: builtInProjects, designs: builtInDesigns, apps: builtInApps, creationCovers: builtInCovers, architecturePreviews: builtInPreviews, text: {} };
const DEFAULT_THEME: Design["theme"] = { surface: "#15131f", ink: "#f4f1ff", soft: "#b4aecb" };

const NOT_AN_APP = { screens: [], platform: "", link: "" };
/** The built-in apps in the shape the content manager stores. */
export function builtInAppsAsCms(): (CmsProject & { published: boolean })[] {
  return builtInApps.map((a) => ({ kind: "orbit" as const, slug: a.slug, title: a.title, tagline: a.tagline, summary: a.summary, tags: a.highlights,
    featured: a.featured, published: true, cover: null, mobile: null, theme: null, screens: a.screens, platform: a.platform, link: a.link }));
}

/** The built-in lists in the shape the content manager stores, used for its one-time import. */
export function builtInAsCms(): (CmsProject & { published: boolean })[] {
  return [
    ...builtInProjects.map((p) => ({ kind: "creation" as const, slug: p.slug, title: p.title, tagline: p.tagline, summary: p.summary, tags: p.highlights,
      featured: p.featured, published: true, cover: builtInCovers[p.slug] ?? null, mobile: null, theme: null, ...NOT_AN_APP })),
    ...builtInDesigns.map((d) => ({ kind: "architecture" as const, slug: d.slug, title: d.title, tagline: d.tagline, summary: d.summary, tags: d.disciplines,
      featured: true, published: true, cover: builtInPreviews[d.slug]?.desktop ?? null, mobile: builtInPreviews[d.slug]?.mobile ?? null, theme: d.theme, ...NOT_AN_APP })),
    ...builtInAppsAsCms(),
  ];
}

/** Turns the saved list into the shapes the pages already understand. */
export function fromCms(list: CmsProject[], orbitManaged: boolean): Content {
  const content: Content = { projects: [], designs: [], apps: orbitManaged ? [] : builtInApps, creationCovers: {}, architecturePreviews: {}, text: {} };
  for (const item of list) {
    if (item.kind === "orbit") {
      if (orbitManaged) content.apps.push({ slug: item.slug, title: item.title, tagline: item.tagline, summary: item.summary, highlights: item.tags,
        platform: item.platform, link: item.link, featured: item.featured, screens: item.screens });
    } else if (item.kind === "creation") {
      // Before the handover, an app that is also saved under Creation is shown once, on Orbit.
      if (!orbitManaged && builtInApps.some((app) => app.slug === item.slug)) continue;
      content.projects.push({ slug: item.slug, title: item.title, tagline: item.tagline, summary: item.summary, featured: item.featured, highlights: item.tags });
      content.creationCovers[item.slug] = item.cover;
    } else {
      // A design that also exists in the code keeps its design study (the long page at /architecture/<name>).
      const original = builtInDesigns.find((d) => d.slug === item.slug);
      content.designs.push({ slug: item.slug, title: item.title, tagline: item.tagline, summary: item.summary, disciplines: item.tags,
        theme: item.theme ?? original?.theme ?? DEFAULT_THEME, study: original?.study });
      content.architecturePreviews[item.slug] = { desktop: item.cover, mobile: item.mobile };
    }
  }
  return content;
}

let current = builtIn;
const listeners = new Set<() => void>();
// Wording being typed in the content manager's editor, shown in its preview frame instead of what is saved.
let unpublished: Record<string, unknown> | null = null;
function set(next: Content) { current = unpublished ? { ...next, text: unpublished } : next; listeners.forEach((listener) => listener()); }
/** Shows wording that has not been published yet. Only the editor's preview frame calls this (src/lib/preview.ts). */
export function previewText(text: Record<string, unknown>) { unpublished = text; set(current); }

let loading: Promise<void> | null = null;
/** Fetches the saved lists. Safe to call more than once; a failure simply leaves the built-in lists in place. */
export function loadContent(force = false): Promise<void> {
  if (loading && !force) return loading;
  loading = fetch("/api/content", { headers: { Accept: "application/json" } })
    .then((response) => (response.ok ? response.json() : null))
    .then((data: { projects: CmsProject[] | null; orbit?: boolean; text?: unknown } | null) => {
      if (!data) return;
      // The lists and the wording are handed over separately: either can be saved while the other is still built in.
      const lists = Array.isArray(data.projects) ? fromCms(data.projects, Boolean(data.orbit)) : builtIn;
      set({ ...lists, text: typeof data.text === "object" && data.text !== null ? (data.text as Record<string, unknown>) : {} });
    })
    .catch(() => { /* Offline, or no server on this address: keep what is built in. */ });
  return loading;
}

export function useContent(): Content {
  return useSyncExternalStore((listener) => { listeners.add(listener); return () => listeners.delete(listener); }, () => current);
}

/** Resolves once the saved content has arrived (or could not be fetched). The loading screen waits briefly for this. */
export const contentSettled = () => loading ?? Promise.resolve();

/**
 * The wording for one part of a page: what was saved in the content manager,
 * laid over the built-in wording. `path` is the page and the part, such as
 * "creation" or "home.purpose".
 */
export function useText<T>(path: string, builtInText: T): T {
  const saved = at(useContent().text, path);
  return useMemo(() => overlay(builtInText, saved), [builtInText, saved]);
}
