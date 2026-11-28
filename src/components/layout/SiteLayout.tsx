import { Suspense, useEffect, useLayoutEffect, useRef } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { site } from "../../data/site";
import { projects } from "../../data/projects";
import { designs } from "../../data/designs";
import { setPageMeta } from "../../lib/seo";
import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";
import { hideLoaderWhenReady, showLoader } from "../../lib/pageLoader";

export function SiteLayout() {
  const { pathname, hash } = useLocation();
  const previousPath = useRef<string | null>(null);

  // Loading screen: already up on first arrival (it is in index.html); on a
  // move to another page it is raised before the new page is painted. Either
  // way it lifts once that page's first screen has loaded.
  const firstPage = useRef(true);
  const mainRef = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    if (firstPage.current) firstPage.current = false;
    else showLoader();
    void hideLoaderWhenReady(mainRef.current);
  }, [pathname]);

  useEffect(() => {
    // A case study uses its project's name; other pages use their navigation label.
    const project = projects.find((item) => pathname === `/creation/${item.slug}` || pathname === `/projects/${item.slug}`);
    const design = designs.find((item) => pathname === `/architecture/${item.slug}`);
    const label = project?.title ?? design?.title ?? site.navigation.find((item) => item.to === pathname)?.label ?? "Portfolio";
    // What Google shows under the link, and what appears when the page is shared.
    const description = project?.summary ?? design?.summary
      ?? site.pageDescriptions[pathname as keyof typeof site.pageDescriptions] ?? site.description;
    setPageMeta({
      title: pathname === "/" ? `NOVEXARC — ${site.tagline}` : `${label} — NOVEXARC`,
      description,
      url: `${site.url}${pathname === "/" ? "/" : pathname.replace(/\/$/, "")}`,
    });

    // Animate only a deliberate same-page anchor. Route changes still open instantly at the top.
    const samePage = previousPath.current === pathname;
    previousPath.current = pathname;
    const frame = requestAnimationFrame(() => {
      let id = hash.slice(1);
      try { id = decodeURIComponent(id); } catch { /* Ignore malformed URL encoding. */ }
      const target = id ? document.getElementById(id) : null;
      if (target) {
        target.focus({ preventScroll: true });
        const gentle = samePage && !window.matchMedia("(prefers-reduced-motion: reduce)").matches && document.documentElement.dataset.novexMotion !== "paused";
        target.scrollIntoView({ behavior: gentle ? "smooth" : "instant", block: "start" });
      } else {
        document.getElementById("main-content")?.focus({ preventScroll: true });
        window.scrollTo({ top: 0, behavior: "instant" });
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [pathname, hash]);

  return (
    <>
      <a href="#main-content" className="sr-only focus:not-sr-only focus:block focus:p-4">Skip to content</a>
      <SiteHeader />
      <main ref={mainRef} id="main-content" tabIndex={-1} className="focus:outline-none">
        {/* While a page's code is still arriving, the loading screen stays up (see pageLoader.ts). */}
        <Suspense fallback={<div data-route-loading style={{ minHeight: "100vh" }} />}>
          <Outlet />
        </Suspense>
      </main>
      <SiteFooter />
    </>
  );
}
