import { useEffect, useRef, useState } from "react";
import { coastStep, releaseVelocity, SECONDS_PER_DRAG, wrapTime } from "./earthMotion";
import type { PointerSample } from "./earthMotion";

// Forward coasting uses normal video playback. Reverse motion uses one seek at
// a time, because negative playbackRate is not consistently supported.
export function useEarthRotation(motionEnabled: boolean) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const dragRef = useRef<HTMLButtonElement>(null);
  const retryRef = useRef<() => void>(() => {});
  const [status, setStatus] = useState<"ready" | "blocked" | "error">("ready");

  useEffect(() => {
    const video = videoRef.current;
    const surface = dragRef.current;
    if (!video || !surface) return;
    let mode: "idle" | "drag" | "coast" = "idle";
    let pointer: number | null = null;
    let frame = 0, lastFrame = 0, target = video.currentTime, speed = 1;
    let visible = false, disposed = false, failed = false, playPending = false;
    let native = false, nativePending = false, settleOnly = false;
    let lastX = 0, secondsPerPixel = 1, distance = 0;
    let samples: PointerSample[] = [];
    const ready = () => !failed && Number.isFinite(video.duration) && video.duration > 0;
    const allowed = () => motionEnabled && visible && !document.hidden && !failed;
    const state = (value: string) => { surface.dataset.rotationState = value; };
    const stopFrame = () => { cancelAnimationFrame(frame); frame = 0; };
    const distanceToTarget = () => {
      if (!ready()) return 0;
      const difference = Math.abs(video.currentTime - wrapTime(target, video.duration));
      return Math.min(difference, video.duration - difference);
    };
    const seekLatest = () => {
      if (!ready() || video.seeking || distanceToTarget() < 1 / 60) return;
      try { video.currentTime = Math.min(wrapTime(target, video.duration), video.duration - 0.001); }
      catch { /* Metadata may be replaced while a route is leaving. */ }
    };
    const play = () => {
      if (!allowed() || playPending || !video.paused) return;
      video.muted = true;
      playPending = true;
      void video.play().then(() => {
        if (disposed) return;
        setStatus("ready");
        if (!allowed() || mode === "drag") video.pause();
      }).catch((error: unknown) => {
        if (disposed) return;
        if (error instanceof DOMException && error.name === "AbortError") return;
        setStatus("blocked"); state("paused"); stopFrame();
      }).finally(() => { playPending = false; });
    };
    const releaseCapture = () => {
      const old = pointer; pointer = null;
      delete surface.dataset.dragging;
      if (old !== null && surface.hasPointerCapture(old)) surface.releasePointerCapture(old);
    };
    const normal = () => {
      stopFrame(); mode = "idle"; native = false; nativePending = false; speed = 1;
      video.playbackRate = 1;
      state(allowed() ? "idle" : "paused");
      if (allowed()) play(); else video.pause();
    };
    const beginNativeCoast = () => {
      if (!nativePending || video.seeking || !allowed()) return;
      if (distanceToTarget() >= 1 / 60) { seekLatest(); return; }
      try {
        video.playbackRate = speed;
        native = true; nativePending = false; target = video.currentTime;
        play();
      } catch {
        // Browsers with a smaller allowed playback-rate range keep using seeking.
        native = false; nativePending = false;
      }
    };
    const tick = (now: number) => {
      frame = 0;
      if (!visible || document.hidden) return;
      const dt = Math.min(Math.max((now - lastFrame) / 1000, 0), 0.05);
      lastFrame = now;
      if (mode === "drag") seekLatest();
      if (mode === "coast") {
        const next = coastStep(speed, dt);
        speed = next.speed;
        if (native) {
          // No repeated seeking on the normal forward path.
          video.playbackRate = speed;
          target = video.currentTime;
          play();
        } else {
          if (!nativePending) target += next.advance;
          // Let the final seek finish before switching back to real playback.
          if (speed >= 0.25) nativePending = true;
          seekLatest(); beginNativeCoast();
        }
        if (native && Math.abs(speed - 1) < 0.025) { normal(); return; }
      }
      if (mode !== "idle") frame = requestAnimationFrame(tick);
    };
    const startFrame = () => {
      stopFrame(); lastFrame = performance.now(); frame = requestAnimationFrame(tick);
    };
    const recordMove = (x: number, now: number) => {
      const delta = x - lastX;
      distance += Math.abs(delta);
      target += delta * secondsPerPixel;
      lastX = x;
      samples.push({ x, time: now });
      samples = samples.filter((sample) => now - sample.time <= 160);
    };
    const down = (event: PointerEvent) => {
      if (event.button !== 0 || !event.isPrimary || pointer !== null || !ready()) return;
      stopFrame(); video.pause();
      mode = "drag"; native = false; nativePending = false; settleOnly = false;
      target = video.currentTime; pointer = event.pointerId; lastX = event.clientX; distance = 0;
      secondsPerPixel = SECONDS_PER_DRAG / Math.max(surface.getBoundingClientRect().width, 1);
      samples = [{ x: lastX, time: performance.now() }];
      surface.setPointerCapture(pointer); surface.dataset.dragging = "true"; state("dragging");
      startFrame();
    };
    const move = (event: PointerEvent) => {
      if (event.pointerId !== pointer) return;
      recordMove(event.clientX, performance.now());
      seekLatest();
    };
    const finish = (event: PointerEvent) => {
      if (event.pointerId !== pointer) return;
      const now = performance.now();
      if (event.type === "pointerup" && event.clientX !== lastX) recordMove(event.clientX, now);
      releaseCapture();
      if (event.type !== "pointerup" || distance < 3) { normal(); return; }
      if (!allowed()) {
        stopFrame(); mode = "idle"; settleOnly = true; state("paused"); seekLatest(); return;
      }
      speed = releaseVelocity(samples, now, secondsPerPixel);
      mode = "coast"; nativePending = speed >= 0.25; state("coasting");
      seekLatest(); beginNativeCoast(); startFrame();
    };
    const seeked = () => {
      if (mode === "drag" || settleOnly) {
        seekLatest();
        if (!video.seeking) {
          settleOnly = false;
          if (mode === "idle" && allowed()) normal();
        }
      } else if (mode === "coast" && nativePending) beginNativeCoast();
    };
    const keyboard = (event: KeyboardEvent) => {
      if (!ready() || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
      event.preventDefault();
      stopFrame(); video.pause(); mode = "idle"; native = false; nativePending = false;
      target = video.currentTime + (event.key === "ArrowRight" ? 2 : -2);
      settleOnly = true; seekLatest();
      if (!video.seeking) { settleOnly = false; normal(); }
    };
    const sync = () => {
      if (!visible || document.hidden) {
        releaseCapture(); stopFrame(); mode = "idle"; native = false; nativePending = false;
        video.pause(); state("paused");
      } else if (mode === "idle") normal();
    };
    const error = () => { failed = true; stopFrame(); releaseCapture(); video.pause(); state("paused"); setStatus("error"); };
    const metadata = () => { if (mode === "idle") { target = video.currentTime; sync(); } };
    const observer = new IntersectionObserver(([entry]) => { visible = entry?.isIntersecting ?? false; sync(); });
    observer.observe(surface);
    retryRef.current = () => { if (!failed) { normal(); play(); } };
    document.addEventListener("visibilitychange", sync);
    surface.addEventListener("pointerdown", down);
    surface.addEventListener("pointermove", move);
    surface.addEventListener("pointerup", finish);
    surface.addEventListener("pointercancel", finish);
    surface.addEventListener("lostpointercapture", finish);
    surface.addEventListener("keydown", keyboard);
    video.addEventListener("seeked", seeked);
    video.addEventListener("loadedmetadata", metadata);
    video.addEventListener("error", error);
    return () => {
      disposed = true; stopFrame(); video.pause(); observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      surface.removeEventListener("pointerdown", down); surface.removeEventListener("pointermove", move);
      surface.removeEventListener("pointerup", finish); surface.removeEventListener("pointercancel", finish);
      surface.removeEventListener("lostpointercapture", finish); surface.removeEventListener("keydown", keyboard);
      video.removeEventListener("seeked", seeked); video.removeEventListener("loadedmetadata", metadata); video.removeEventListener("error", error);
      releaseCapture(); delete surface.dataset.rotationState; retryRef.current = () => {};
    };
  }, [motionEnabled]);

  return { videoRef, dragRef, status, retryPlayback: () => retryRef.current() };
}
