import { useSyncExternalStore } from "react";
import { designs as builtInDesigns, type Design } from "../data/designs";
import { architecturePreviews as builtInPreviews, creationCovers as builtInCovers, type PortfolioImage } from "../data/homePortfolioMedia";
import { projects as builtInProjects, type Project } from "../data/projects";

/**
 * The project lists the website shows.
 *
 * They start as the lists built into the code (src/data), so the site always
 * has something to show. Once the content manager (/azhrock-cms) has taken
 * over, the lists saved there replace them a moment after the page opens.
 *
 * Pages read them with `useContent()` and redraw by themselves when they change.
 */
export type CmsProject = {
  kind: "creation" | "architecture";
  slug: string;
  title: string;
  tagline: string;
  summary: string;
  tags: string[];
  featured: boolean;
  cover: PortfolioImage | null;
  mobile: PortfolioImage | null;
  theme: Design["theme"] | null;
};
type DesignPreview = { desktop: PortfolioImage | null; mobile: PortfolioImage | null };
export type Content = {
  projects: Project[];
  designs: Design[];
  creationCovers: Record<string, PortfolioImage | null>;
  architecturePreviews: Record<string, DesignPreview>;
};

const builtIn: Content = { projects: builtInProjects, designs: builtInDesigns, creationCovers: builtInCovers, architecturePreviews: builtInPreviews };
const DEFAULT_THEME: Design["theme"] = { surface: "#15131f", ink: "#f4f1ff", soft: "#b4aecb" };

/** The built-in lists in the shape the content manager stores, used for its one-time import. */
export function builtInAsCms(): (CmsProject & { published: boolean })[] {
  return [
    ...builtInProjects.map((p) => ({ kind: "creation" as const, slug: p.slug, title: p.title, tagline: p.tagline, summary: p.summary, tags: p.highlights,
      featured: p.featured, published: true, cover: builtInCovers[p.slug] ?? null, mobile: null, theme: null })),
    ...builtInDesigns.map((d) => ({ kind: "architecture" as const, slug: d.slug, title: d.title, tagline: d.tagline, summary: d.summary, tags: d.disciplines,
      featured: true, published: true, cover: builtInPreviews[d.slug]?.desktop ?? null, mobile: builtInPreviews[d.slug]?.mobile ?? null, theme: d.theme })),
  ];
}

/** Turns the saved list into the shapes the pages already understand. */
export function fromCms(list: CmsProject[]): Content {
  const content: Content = { projects: [], designs: [], creationCovers: {}, architecturePreviews: {} };
  for (const item of list) {
    if (item.kind === "creation") {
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
function set(next: Content) { current = next; listeners.forEach((listener) => listener()); }

let loading: Promise<void> | null = null;
/** Fetches the saved lists. Safe to call more than once; a failure simply leaves the built-in lists in place. */
export function loadContent(force = false): Promise<void> {
  if (loading && !force) return loading;
  loading = fetch("/api/content", { headers: { Accept: "application/json" } })
    .then((response) => (response.ok ? response.json() : null))
    .then((data: { projects: CmsProject[] | null } | null) => { if (data && Array.isArray(data.projects)) set(fromCms(data.projects)); })
    .catch(() => { /* Offline, or no server on this address: keep what is built in. */ });
  return loading;
}

export function useContent(): Content {
  return useSyncExternalStore((listener) => { listeners.add(listener); return () => listeners.delete(listener); }, () => current);
}
