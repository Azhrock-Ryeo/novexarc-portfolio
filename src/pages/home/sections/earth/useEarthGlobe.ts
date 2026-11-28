import { useEffect, useRef, useState } from "react";
import type { GlobeHandle } from "./createGlobe";
import { mediaBase } from "../../../../lib/media";
import { landMapSize } from "./landMap";

export type EarthStatus = "loading" | "ready" | "error";

const imagesUrl = `${mediaBase}images/home/`;

/**
 * Connects the WebGL Earth to React, in steps arranged so none is ever felt:
 *   1. Download: on the visitor's first movement, scroll, tap or key press,
 *      the 3D code and the map image are fetched in the background. Fetching
 *      does not run the code, so it costs the page nothing.
 *   2. Start the 3D code: running a large 3D library for the first time takes
 *      a fraction of a second during which the page cannot respond. That
 *      happens either in a quiet moment before the visitor starts scrolling,
 *      or while the screen is fully dark at the end of the hero's dive. It
 *      never happens during the zoom itself.
 *   3. Setup: building the globe, in short steps (see createGlobe.ts), also
 *      while the screen is dark.
 * If the visitor reaches the section some other way (motion paused, a phone,
 * a direct link), setup simply runs when the section is about a screen away.
 */
export function useEarthGlobe(motionEnabled: boolean) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dragRef = useRef<HTMLButtonElement>(null);
  const handleRef = useRef<GlobeHandle | null>(null);
  const motionRef = useRef(motionEnabled);
  const [status, setStatus] = useState<EarthStatus>("loading");

  useEffect(() => {
    motionRef.current = motionEnabled;
    handleRef.current?.setMotion(motionEnabled);
  }, [motionEnabled]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const surface = dragRef.current;
    if (!canvas || !surface) return;
    let cancelled = false;
    let code: Promise<typeof import("./createGlobe")> | null = null;
    let settingUp = false;
    let fetched = false;

    /** Run the 3D code (once). This is the step that briefly blocks the page. */
    const start = () => (code ??= import("./createGlobe"));

    /** Fetch the 3D code and the map without running anything. */
    const download = (event?: Event) => {
      if (fetched) return;
      fetched = true;
      signals.forEach((name) => window.removeEventListener(name, download));
      // The build records the 3D code's address (vite.config.ts). A
      // "modulepreload" link fetches and prepares it but does not run it.
      const address = (window as Window & { __novexarcEarthCode?: string }).__novexarcEarthCode;
      if (address) {
        const link = document.createElement("link");
        link.rel = "modulepreload"; link.href = address; link.crossOrigin = "";
        document.head.appendChild(link);
      }
      // Warm the browser cache so the map is already there when setup asks for it.
      void fetch(`${imagesUrl}earth-land-${landMapSize()}.png`).catch(() => { /* Setup reports real failures. */ });
      // If the visitor is only moving the pointer and has not started
      // scrolling, use a quiet moment now to start the 3D code, so nothing is
      // left to do during the dive.
      if (event?.type === "pointermove" && "requestIdleCallback" in window) {
        window.setTimeout(() => window.requestIdleCallback(() => { if (window.scrollY < 4 && !cancelled) void start(); }, { timeout: 3000 }), 600);
      }
    };

    const setUp = async () => {
      if (settingUp) return;
      settingUp = true;
      nearby.disconnect();
      onScreen.disconnect();
      window.removeEventListener("novexarc:hero-dark", setUp);
      try {
        download();
        const { createGlobe } = await start();
        if (cancelled) return;
        const handle = await createGlobe(canvas, surface, {
          imagesUrl,
          motionEnabled: motionRef.current,
          onReady: () => { if (!cancelled) setStatus("ready"); },
        });
        if (cancelled) { handle.dispose(); return; }
        handle.setMotion(motionRef.current);
        handleRef.current = handle;
      } catch (error) {
        // No WebGL, a blocked request, or an old browser: the still image takes over.
        if (!cancelled) setStatus("error");
        console.warn("Interactive Earth unavailable; showing the still image.", error);
      }
    };

    const signals = ["scroll", "pointerdown", "pointermove", "keydown", "touchstart", "wheel"] as const;
    signals.forEach((name) => window.addEventListener(name, download, { passive: true }));
    window.addEventListener("novexarc:hero-dark", setUp);
    // "About a screen away" is reached while the hero is still zooming, so
    // during the zoom this waits for the darkness instead. The second, plain
    // check is the safety net: if the globe is actually on screen, set it up.
    const zooming = () => document.documentElement.dataset.heroDive === "zooming";
    const nearby = new IntersectionObserver(([entry]) => { if (entry?.isIntersecting && !zooming()) void setUp(); }, { rootMargin: "100% 0px" });
    const onScreen = new IntersectionObserver(([entry]) => { if (entry?.isIntersecting) void setUp(); });
    nearby.observe(canvas);
    onScreen.observe(canvas);

    return () => {
      cancelled = true;
      nearby.disconnect();
      onScreen.disconnect();
      signals.forEach((name) => window.removeEventListener(name, download));
      window.removeEventListener("novexarc:hero-dark", setUp);
      handleRef.current?.dispose();
      handleRef.current = null;
    };
  }, []);

  return { canvasRef, dragRef, status };
}
