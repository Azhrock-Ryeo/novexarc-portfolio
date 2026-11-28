import { useEffect, useRef } from "react";

/**
 * Fades a normally scrolling section in from black as it enters the screen.
 * Writes --curtain (1 = fully dark, 0 = fully visible) on the section; the
 * section's stylesheet decides what that darkens.
 */
const START = 0.95; // Section top at 95% of the screen height: still dark.
const END = 0.3;    // Section top at 30% of the screen height: fully visible.

export function useScrollCurtain<T extends HTMLElement>(enabled: boolean) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const section = ref.current;
    if (!section) return;
    if (!enabled) { section.style.removeProperty("--curtain"); return; }
    let frame = 0;
    let shown = -1;
    const update = () => {
      frame = 0;
      const top = section.getBoundingClientRect().top / window.innerHeight;
      const curtain = Math.min(Math.max((top - END) / (START - END), 0), 1);
      if (curtain !== shown) {
        shown = curtain;
        section.style.setProperty("--curtain", curtain.toFixed(4));
      }
    };
    const request = () => { if (!frame) frame = requestAnimationFrame(update); };
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    update();
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
      section.style.removeProperty("--curtain");
    };
  }, [enabled]);
  return ref;
}
