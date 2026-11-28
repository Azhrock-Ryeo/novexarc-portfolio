import { useEffect } from "react";
import type { RefObject } from "react";

/**
 * Feeds the pointer position to whichever [data-space-card] the mouse is over
 * (as --sx / --sy), for the soft light that follows the pointer across cards.
 * One listener for the whole page, instead of one per card.
 */
export function usePointerLight(rootRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const follow = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || !(event.target instanceof Element)) return;
      const card = event.target.closest<HTMLElement>("[data-space-card]");
      if (!card) return;
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--sx", `${event.clientX - rect.left}px`);
      card.style.setProperty("--sy", `${event.clientY - rect.top}px`);
    };
    root.addEventListener("pointermove", follow, { passive: true });
    return () => root.removeEventListener("pointermove", follow);
  }, [rootRef]);
}
