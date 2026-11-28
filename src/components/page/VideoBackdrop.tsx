import { useEffect, useRef, useState } from "react";
import styles from "./PageSections.module.css";

/**
 * The moving version of a page's opening picture: a short, silent video loop
 * laid exactly over the still (PageHero.tsx). Its first frame is the still
 * itself, so the swap cannot be seen; from there the picture slowly turns.
 *
 * A video is used (not live graphics code) because playing one costs the
 * visitor's graphics chip almost nothing, even on an old computer.
 *
 * - The still shows until the video is actually playing, or if it never loads.
 * - It only plays while it is on screen, and stops when motion is paused.
 * - The loading screen does not wait for it.
 *
 * The files are in public/videos/pages/ and were made by slowly rotating the
 * still picture; see README.md ("Hero videos") to replace or re-make one.
 */
export function VideoBackdrop({ src, enabled }: { src: string; enabled: boolean }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (!enabled) { video.pause(); setReady(false); return; }

    let onScreen = false;
    const sync = () => {
      if (onScreen && !document.hidden) void video.play().catch(() => { /* Autoplay refused: the still stays. */ });
      else video.pause();
    };
    const watcher = new IntersectionObserver(([entry]) => { onScreen = entry?.isIntersecting ?? false; sync(); });
    watcher.observe(video);
    const playing = () => setReady(true);
    video.addEventListener("playing", playing);
    document.addEventListener("visibilitychange", sync);
    return () => {
      watcher.disconnect();
      video.removeEventListener("playing", playing);
      document.removeEventListener("visibilitychange", sync);
      video.pause();
    };
  }, [enabled]);

  return (
    <video ref={videoRef} className={styles.heroLive} data-ready={ready ? "true" : undefined}
      src={enabled ? src : undefined} muted loop playsInline preload="auto" disablePictureInPicture
      tabIndex={-1} aria-hidden="true" />
  );
}
