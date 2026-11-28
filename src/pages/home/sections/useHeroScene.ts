import { useEffect, useRef } from "react";

/**
 * Drives the hero's two live inputs and writes them as CSS variables on the stage:
 *   --p        scroll progress through the pinned hero, 0 to 1
 *   --pe       the same value eased (slow start, fast finish) for the wordmark and glow
 *   --zoom     camera zoom, sized so the black hole ends up covering the whole screen
 *   --pc       how far the hole has slid to the middle of the screen (0 to 1)
 *   --spin     degrees of roll during the fall
 *   --warp     strength of the light streaks
 *   --mx/--my  pointer position, -1 to 1, smoothed, for the depth parallax
 * All visual decisions stay in HeroSection.module.css. Nothing here intercepts
 * the wheel or changes how the page scrolls.
 */
export function useHeroScene(motionEnabled: boolean) {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    if (!section || !stage) return;
    const reset = () => {
      for (const name of ["--p", "--pe", "--zoom", "--pc", "--spin", "--warp", "--mx", "--my"]) stage.style.removeProperty(name);
      delete stage.dataset.dark; delete stage.dataset.warp;
    };
    if (!motionEnabled) { reset(); return; }

    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    let frame = 0, last = 0;
    let progress = -1;
    const aim = { x: 0, y: 0 };
    const now = { x: 0, y: 0 };

    // The zoom runs for the whole time the stage is pinned.
    const measure = () => {
      const rect = section.getBoundingClientRect();
      const distance = rect.height - stage.offsetHeight;
      return distance > 1 ? Math.min(Math.max(-rect.top / distance, 0), 1) : 0;
    };

    // The hole is this fraction of the astronaut artwork's width (27px of 1440).
    const HOLE_RADIUS = 27 / 1440;
    const ZOOM_END = 0.9; // The hole fills the screen by 90% of the scroll; the rest is darkness.
    const rig = stage.querySelector<HTMLElement>("[data-hero-rig]");
    const dive = (p: number) => {
      // How much zoom is needed for the hole to reach the screen's corners.
      const artWidth = rig?.offsetWidth || stage.offsetWidth * 0.5;
      const reach = Math.hypot(stage.offsetWidth, stage.offsetHeight) / 2;
      const fullZoom = (reach / (HOLE_RADIUS * artWidth)) * 1.2;
      // Raising the full zoom to a growing power gives a steady-feeling fall
      // (each bit of scrolling multiplies the size by the same amount).
      const fall = Math.pow(Math.min(p / ZOOM_END, 1), 1.45);
      const centre = Math.min(p / 0.5, 1);
      stage.style.setProperty("--zoom", Math.pow(fullZoom, fall).toFixed(4));
      stage.style.setProperty("--pc", (centre * centre * (3 - 2 * centre)).toFixed(4));
      stage.style.setProperty("--spin", (-22 * p * p).toFixed(3));
      // Streaks swell in the middle of the fall and are gone before the darkness.
      const streak = Math.max(0, 1 - Math.abs(p - 0.62) / 0.26);
      stage.style.setProperty("--warp", (streak * streak * 0.5).toFixed(4));
      if (streak > 0) stage.dataset.warp = "true"; else delete stage.dataset.warp;
    };

    const tick = (time: number) => {
      frame = 0;
      const dt = last ? Math.min((time - last) / 1000, 0.05) : 0.016;
      last = time;
      const next = measure();
      if (next !== progress) {
        progress = next;
        stage.style.setProperty("--p", progress.toFixed(4));
        stage.style.setProperty("--pe", (progress * progress * progress).toFixed(4));
        dive(progress);
        const dark = progress >= 0.995;
        // Tells the Earth (useEarthGlobe.ts) whether the zoom is on screen right
        // now, so it never starts its heavy one-off setup in the middle of it.
        document.documentElement.dataset.heroDive = dark ? "dark" : "zooming";
        if (dark !== (stage.dataset.dark === "true")) {
          if (dark) stage.dataset.dark = "true"; else delete stage.dataset.dark;
          // Nothing is visible behind the darkness: stop decoding the astronaut video,
          // and tell the Earth it can do its one-off setup now, unseen.
          const video = stage.querySelector("video");
          if (dark) { video?.pause(); window.dispatchEvent(new Event("novexarc:hero-dark")); }
          else void video?.play().catch(() => { /* Autoplay rules; the hero retries on its own. */ });
        }
      }
      // Past the hero there is nothing to update; skip the pointer work too.
      if (progress >= 0.995) { last = 0; return; }
      const ease = 1 - Math.exp(-dt * 5);
      now.x += (aim.x - now.x) * ease;
      now.y += (aim.y - now.y) * ease;
      stage.style.setProperty("--mx", now.x.toFixed(4));
      stage.style.setProperty("--my", now.y.toFixed(4));
      // Keep running only while the pointer is still easing toward its target.
      if (Math.abs(aim.x - now.x) > 0.002 || Math.abs(aim.y - now.y) > 0.002) request();
      else last = 0;
    };
    const request = () => { if (!frame) frame = requestAnimationFrame(tick); };

    const point = (event: PointerEvent) => {
      if (!finePointer.matches || event.pointerType !== "mouse") return;
      const rect = stage.getBoundingClientRect();
      aim.x = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
      aim.y = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
      request();
    };
    const leave = () => { aim.x = 0; aim.y = 0; request(); };

    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    stage.addEventListener("pointermove", point, { passive: true });
    stage.addEventListener("pointerleave", leave);
    request();

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
      stage.removeEventListener("pointermove", point);
      stage.removeEventListener("pointerleave", leave);
      delete document.documentElement.dataset.heroDive;
      reset();
    };
  }, [motionEnabled]);

  return { sectionRef, stageRef };
}
