import { SpaceAtmosphere } from "../../../components/effects/SpaceAtmosphere";
import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { useHeroScene } from "./useHeroScene";
import styles from "./HeroSection.module.css";
import { mediaBase } from "../../../lib/media";

const images = `${mediaBase}images/home/`;
const astronautVideo = `${mediaBase}videos/home/astronaut-blackhole-pull.mp4`;

// The same picture in three sizes, so phones do not download the desktop file.
const posterSizes = [720, 1080, 1440];
// The poster and wordmark are the first things painted, so they are loaded from
// the site's own address (which the browser is already connected to), not the
// media bucket. index.html starts fetching the same files before the app loads.
const firstPaint = `${import.meta.env.BASE_URL}images/home/`;
const posterSrcSet = posterSizes.map((width) => `${firstPaint}astronaut-poster-${width}.webp ${width}w`).join(", ");
// On phones the astronaut is drawn wider than this says; the smaller figure
// makes a phone pick the 1080 file, which is sharp enough and much lighter.
// index.html preloads with the same value: keep the two identical.
const posterWidths = "(max-width: 639px) 120vw, 58vw";
// The wordmark as lossless WebP: the same pixels as the PNG in a smaller file.
const wordmarkSrcSet = `${firstPaint}novexarc-wordmark-878.webp 878w, ${firstPaint}novexarc-wordmark-1756.webp 1756w`;
const wordmarkWidths = "110vw";

type HeroSectionProps = { motionEnabled: boolean };

export function HeroSection({ motionEnabled }: HeroSectionProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoFailed, setVideoFailed] = useState(false);
  const { sectionRef, stageRef } = useHeroScene(motionEnabled);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    let onScreen = true;
    let blocked = false;
    // The video starts only after the page itself has finished loading, so it
    // never competes with the first picture. The still shows until then.
    let pageLoaded = document.readyState === "complete";

    const syncPlayback = () => {
      if (pageLoaded && motionEnabled && onScreen && !document.hidden && !videoFailed) {
        video.muted = true;
        void video.play().then(() => { blocked = false; }).catch((error: unknown) => {
          // Pausing while a play request is pending can produce AbortError.
          if (!(error instanceof DOMException && error.name === "AbortError")) blocked = true;
        });
      } else {
        video.pause();
      }
    };
    // If the browser blocked autoplay, the visitor's first tap or key press starts it.
    const retry = () => { if (blocked) syncPlayback(); };
    const loaded = () => { pageLoaded = true; syncPlayback(); };
    if (!pageLoaded) window.addEventListener("load", loaded, { once: true });

    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry?.isIntersecting ?? false;
      syncPlayback();
    });
    observer.observe(video);
    document.addEventListener("visibilitychange", syncPlayback);
    window.addEventListener("pointerdown", retry);
    window.addEventListener("keydown", retry);
    syncPlayback();

    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", syncPlayback);
      window.removeEventListener("pointerdown", retry);
      window.removeEventListener("keydown", retry);
      window.removeEventListener("load", loaded);
      video.pause();
    };
  }, [motionEnabled, videoFailed]);

  // BASE_URL keeps the mask working when the site is deployed under a sub-folder.
  const maskStyle = { "--astronaut-mask": `url("${images}astronaut-silhouette.webp")` } as CSSProperties;

  return (
    <section ref={sectionRef} id="hero" aria-labelledby="home-heading" className={styles.hero}
      data-motion={motionEnabled ? "playing" : "paused"}>
      <div ref={stageRef} className={styles.stage}>
        <div className={styles.frame}>
        <div className={styles.sky}><SpaceAtmosphere enabled={motionEnabled} /></div>
        <div className={styles.glow} aria-hidden="true" />

        <h1 id="home-heading" tabIndex={-1} className={styles.wordmark}>
          <span className="sr-only">NOVEXARC</span>
          {/* Two CSS windows into your ORIGINAL PNG. No retyped or redrawn letters. */}
          <span className={styles.nove} aria-hidden="true">
            <img src={`${firstPaint}novexarc-wordmark-1756.webp`} srcSet={wordmarkSrcSet} sizes={wordmarkWidths} alt="" width={1756} height={661} fetchPriority="high" draggable={false} />
          </span>
          <span className={styles.xarc} aria-hidden="true">
            <img src={`${firstPaint}novexarc-wordmark-1756.webp`} srcSet={wordmarkSrcSet} sizes={wordmarkWidths} alt="" width={1756} height={661} fetchPriority="high" draggable={false} />
          </span>
        </h1>

        {/* rig: scroll zoom + pointer depth. astronaut: entrance + idle float + silhouette mask. */}
        <div className={styles.rig} data-hero-rig aria-hidden="true">
          <div className={styles.astronaut} style={maskStyle}>
            {/* The still remains underneath while loading, or if playback fails. */}
            {/* Phones get one light file: the video covers this still within moments. */}
            <picture>
            <source media="(max-width: 639px)" srcSet={`${firstPaint}astronaut-poster-phone.webp`} />
            <img
              src={`${firstPaint}astronaut-poster-1440.webp`}
              srcSet={posterSrcSet}
              sizes={posterWidths}
              alt=""
              width={1440}
              height={1080}
              fetchPriority="high"
              draggable={false}
              className={styles.poster}
            />
            </picture>
            <video
              ref={videoRef}
              src={astronautVideo}
              width={1440}
              height={1080}
              muted
              loop
              playsInline
              preload="none"
              tabIndex={-1}
              onError={() => setVideoFailed(true)}
              className={styles.video}
              hidden={videoFailed}
            />
          </div>
        </div>

        <div className={styles.warp} aria-hidden="true" />

        <div className={styles.veil} aria-hidden="true" />
        <p className={styles.scrollCue} aria-hidden="true"><span />Scroll</p>
        </div>
      </div>
    </section>
  );
}
