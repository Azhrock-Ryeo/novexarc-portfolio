import { useEffect, useRef } from "react";

/**
 * Scroll-linked fades for a pinned "slide". The scene is taller than one
 * screen; its stage stays pinned in place while it:
 *   1. fades in from black over the first FADE_IN of a screen of scrolling,
 *   2. holds, fully visible, while its text animates in,
 *   3. (optional) fades back to black, still in place, at the end of its hold.
 * The visitor never sees the slide slide: it only appears and disappears.
 *
 * Written to the stage as --o (0 to 1). Attributes set on the scene:
 *   data-pinned   the stage has reached the top and is pinned
 *   data-visible  the slide is at least slightly visible
 *   data-entered  the slide is mostly visible; this starts its text animation
 * Text marked data-reveal="manual" inside the scene is revealed at that moment
 * (and reset at the top, so it replays on a second visit).
 */
const FADE_IN = 0.4;
const FADE_OUT = 0.4;

type Options = { fadeOut?: boolean };

export function useSlideFade(enabled: boolean, { fadeOut = true }: Options = {}) {
  const sceneRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const scene = sceneRef.current;
    const stage = stageRef.current;
    if (!scene || !stage) return;
    const manual = () => scene.querySelectorAll<HTMLElement>("[data-reveal='manual']");
    const reset = () => {
      stage.style.removeProperty("--o");
      delete scene.dataset.entered; delete scene.dataset.pinned; delete scene.dataset.visible;
    };
    if (!enabled) { reset(); return; }

    let frame = 0;
    let shown = -1;
    let entered = false;
    const update = () => {
      frame = 0;
      const rect = scene.getBoundingClientRect();
      const screen = stage.offsetHeight || window.innerHeight;
      const scrolled = -rect.top;                 // Distance scrolled since the stage was pinned.
      const hold = rect.height - screen;          // Total distance the stage stays pinned.
      const enter = Math.min(Math.max(scrolled / (screen * FADE_IN), 0), 1);
      const exit = fadeOut
        ? Math.min(Math.max((scrolled - (hold - screen * FADE_OUT)) / (screen * FADE_OUT), 0), 1)
        : 0;
      const opacity = Math.min(enter, 1 - exit);
      if (opacity !== shown) {
        shown = opacity;
        stage.style.setProperty("--o", opacity.toFixed(4));
        // While fully faded out the slide is not drawn at all.
        if (opacity > 0) scene.dataset.visible = "true"; else delete scene.dataset.visible;
      }
      // Until it reaches the top, the slide is an invisible layer over the one before it.
      if (rect.top <= 0) scene.dataset.pinned = "true"; else delete scene.dataset.pinned;
      if (enter > 0.7 && !entered) {
        entered = true;
        scene.dataset.entered = "true";
        manual().forEach((element) => { element.dataset.revealed = "true"; });
      } else if (enter < 0.02 && entered) {
        entered = false;
        delete scene.dataset.entered;
        manual().forEach((element) => { delete element.dataset.revealed; });
      }
    };
    const request = () => { if (!frame) frame = requestAnimationFrame(update); };
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    // Start with the text hidden; update() reveals it straight away if the
    // slide is already on screen. (Without this, text left visible by an
    // earlier clean-up, as happens in the dev server, would never animate.)
    manual().forEach((element) => { delete element.dataset.revealed; });
    update();
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
      reset();
      // Leave the text visible if the slide stops being pinned (pause, or a narrow window).
      manual().forEach((element) => { element.dataset.revealed = "true"; });
    };
  }, [enabled, fadeOut]);

  return { sceneRef, stageRef };
}
