import { useEffect, useRef } from "react";
import styles from "./SpaceAtmosphere.module.css";

type Props = { enabled: boolean; variant?: "hero" | "nebula" };
type Star = { x: number; y: number; radius: number; alpha: number; phase: number; depth: number };

// Decorative only: no pointer interception, React updates per frame, or extra library.
// Change these two limits to make the sky denser; keep them modest for laptops.
const DESKTOP_STARS = 170;
const MOBILE_STARS = 70;
const FRAME_INTERVAL = 1000 / 30;

export function SpaceAtmosphere({ enabled, variant = "hero" }: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d", { alpha: true });
    if (!host || !canvas || !ctx) return;
    const section = host.parentElement;
    if (!section) return;
    let width = 1, height = 1, frame = 0, last = 0, elapsed = 0;
    let visible = false;
    let stars: Star[] = [];
    const aim = { x: 0, y: 0 };
    const offset = { x: 0, y: 0 };
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const canAnimate = () => enabled && !reduce.matches && visible && !document.hidden;

    const paint = (dt: number) => {
      elapsed += dt;
      const ease = 1 - Math.exp(-dt * 4);
      offset.x += (aim.x - offset.x) * ease;
      offset.y += (aim.y - offset.y) * ease;
      ctx.clearRect(0, 0, width, height);
      for (const star of stars) {
        // Slow drift, never a star tunnel or a flashing effect.
        const x = ((star.x * width + elapsed * (0.65 + star.depth) + offset.x * star.depth) % (width + 20) + width + 20) % (width + 20) - 10;
        const y = ((star.y * height - elapsed * 0.2 + offset.y * star.depth) % (height + 20) + height + 20) % (height + 20) - 10;
        const twinkle = 0.88 + Math.sin(elapsed * 0.45 + star.phase) * 0.12;
        ctx.globalAlpha = star.alpha * twinkle;
        ctx.fillStyle = star.depth > 0.65 ? "#d9c8ff" : "#bee8ee";
        ctx.beginPath();
        ctx.arc(x, y, star.radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };
    const resize = () => {
      const rect = host.getBoundingClientRect();
      width = Math.max(rect.width, 1); height = Math.max(rect.height, 1);
      const dpr = 1; // Stars are single soft dots; a sharper canvas only costs more to clear.
      canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // Seeded positions prevent the entire sky jumping on each resize.
      let seed = 92;
      const random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
      stars = Array.from({ length: width < 700 ? MOBILE_STARS : DESKTOP_STARS }, () => ({
        x: random(), y: random(), radius: 0.35 + random() * 0.85,
        alpha: 0.14 + random() * (variant === "nebula" ? 0.55 : 0.4),
        phase: random() * Math.PI * 2, depth: 0.2 + random() * 0.8,
      }));
      paint(0);
    };
    const loop = (now: number) => {
      if (!canAnimate()) { frame = 0; return; }
      // Skip the drawing (but keep the loop alive) while something covers the sky.
      const hidden = "checkVisibility" in host && !host.checkVisibility({ visibilityProperty: true, opacityProperty: true });
      if (!hidden && now - last >= FRAME_INTERVAL) {
        const dt = last ? Math.min((now - last) / 1000, 0.08) : 0;
        last = now;
        paint(dt);
      }
      frame = requestAnimationFrame(loop);
    };
    const sync = () => {
      host.dataset.active = canAnimate() ? "true" : "false";
      if (canAnimate()) {
        if (!frame) { last = 0; frame = requestAnimationFrame(loop); }
      } else {
        cancelAnimationFrame(frame); frame = 0;
      }
    };
    const point = (event: PointerEvent) => {
      if (!canAnimate() || !finePointer.matches || event.pointerType !== "mouse") return;
      const rect = host.getBoundingClientRect();
      aim.x = ((event.clientX - rect.left) / width - 0.5) * 12;
      aim.y = ((event.clientY - rect.top) / height - 0.5) * 8;
    };
    const reset = () => { aim.x = 0; aim.y = 0; };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? false; sync();
    });
    const sizeObserver = new ResizeObserver(resize);
    observer.observe(host); sizeObserver.observe(host); resize();
    section.addEventListener("pointermove", point, { passive: true });
    section.addEventListener("pointerleave", reset);
    document.addEventListener("visibilitychange", sync);
    reduce.addEventListener("change", sync);
    return () => {
      cancelAnimationFrame(frame); observer.disconnect(); sizeObserver.disconnect();
      section.removeEventListener("pointermove", point); section.removeEventListener("pointerleave", reset);
      document.removeEventListener("visibilitychange", sync); reduce.removeEventListener("change", sync);
    };
  }, [enabled, variant]);

  return (
    <div ref={hostRef} className={`${styles.atmosphere} ${variant === "nebula" ? styles.nebula : ""}`} aria-hidden="true">
      <div className={styles.haze} />
      <canvas ref={canvasRef} className={styles.stars} />
    </div>
  );
}
