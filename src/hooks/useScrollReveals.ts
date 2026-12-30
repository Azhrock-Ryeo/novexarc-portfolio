import { useEffect } from "react";
import type { RefObject } from "react";

// How far up the screen a block must rise before its entrance starts:
// 0.25 = a quarter of the screen height above the bottom edge. Raise it to
// start entrances later (higher on screen), lower it to start them sooner.
const REVEAL_LINE = 0.25;

// Content waits, hidden, until it scrolls into view, then animates in.
// The hiding (HomeMotion.css) only applies while this hook has marked the page
// data-reveals="ready", so a JS error, an unsupported browser, or a visitor
// who prefers reduced motion never gets an invisible page.
//   enabled  start revealing (false while the loading screen is up)
//   armed    motion is on at all; content is kept hidden from the first paint
export function useScrollReveals(rootRef: RefObject<HTMLDivElement | null>, enabled: boolean, armed = enabled) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root || !armed || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!("IntersectionObserver" in window) || !("animate" in Element.prototype)) return;
    root.dataset.reveals = "ready";
    return () => { delete root.dataset.reveals; };
  }, [rootRef, armed]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || !enabled || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!("IntersectionObserver" in window) || !("animate" in Element.prototype)) return;
    const animations = new Set<Animation>();
    const reveal = (element: HTMLElement) => {
      observer.unobserve(element);
      if (element.dataset.revealed === "true") return;
      element.dataset.revealed = "true";
      // A "group" only starts its children (letters, staggered items); it does not move itself.
      if (element.dataset.reveal === "group") return;
      // Don't animate something the keyboard user is already interacting with.
      if (element.contains(document.activeElement)) return;
      const animation = element.animate(
        [{ opacity: 0, transform: "translateY(18px)" }, { opacity: 1, transform: "translateY(0)" }],
        { duration: 650, delay: Number(element.dataset.revealDelay || 0), easing: "cubic-bezier(.22,1,.36,1)", fill: "backwards" },
      );
      animations.add(animation);
      animation.onfinish = () => animations.delete(animation);
    };
    // An entrance starts once the block has risen a quarter of the way up the
    // screen (REVEAL_LINE), not the instant its edge appears at the bottom,
    // so the animation plays where it can be seen.
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) if (entry.isIntersecting) reveal(entry.target as HTMLElement);
    }, { rootMargin: `0px 0px -${REVEAL_LINE * 100}% 0px`, threshold: 0 });
    // "manual" items are revealed by their pinned slide (useSlideFade.ts), not by scrolling.
    const pending = "[data-reveal]:not([data-reveal='manual']):not([data-revealed='true'])";
    root.querySelectorAll<HTMLElement>(pending).forEach((element) => observer.observe(element));
    // Also watch for sections that are added or replaced after the first scan
    // (a hot update while developing, or content that renders late). Without
    // this, such content would never be told to appear.
    const additions = new MutationObserver((records) => {
      for (const record of records) {
        for (const node of record.addedNodes) {
          if (!(node instanceof HTMLElement)) continue;
          if (node.matches(pending)) observer.observe(node);
          node.querySelectorAll<HTMLElement>(pending).forEach((element) => observer.observe(element));
        }
      }
    });
    additions.observe(root, { childList: true, subtree: true });
    // Content near the very end of the page can never rise a quarter of the
    // way up, because the page stops scrolling first. When the bottom of the
    // page is reached, reveal whatever is on screen and still waiting.
    const revealAtPageEnd = () => {
      if (window.innerHeight + window.scrollY < document.documentElement.scrollHeight - 4) return;
      root.querySelectorAll<HTMLElement>(pending).forEach((element) => {
        const rect = element.getBoundingClientRect();
        if (rect.top < window.innerHeight && rect.bottom > 0) reveal(element);
      });
    };
    window.addEventListener("scroll", revealAtPageEnd, { passive: true });
    window.addEventListener("resize", revealAtPageEnd);
    revealAtPageEnd();
    // The same goes for the top: on a page that has just opened, everything in
    // the first screen appears without waiting for a scroll.
    if (window.scrollY < 4) {
      root.querySelectorAll<HTMLElement>(pending).forEach((element) => {
        if (element.getBoundingClientRect().top < window.innerHeight) reveal(element);
      });
    }
    // Keyboard focus never lands on something still hidden: show it at once.
    const showForFocus = (event: FocusEvent) => {
      animations.forEach((a) => a.finish()); animations.clear();
      for (let node = event.target as HTMLElement | null; node && node !== root; node = node.parentElement) {
        if (node.matches(pending)) reveal(node);
      }
    };
    root.addEventListener("focusin", showForFocus);
    return () => {
      observer.disconnect(); additions.disconnect(); animations.forEach((a) => a.cancel());
      root.removeEventListener("focusin", showForFocus);
      window.removeEventListener("scroll", revealAtPageEnd);
      window.removeEventListener("resize", revealAtPageEnd);
    };
  }, [rootRef, enabled]);
}
