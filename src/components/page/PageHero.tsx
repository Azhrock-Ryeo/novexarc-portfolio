import { useEffect, useRef } from "react";
import { useHomeMotion } from "../../hooks/useHomeMotion";
import { SplitText } from "../motion/SplitText";
import { VideoBackdrop } from "./VideoBackdrop";
import type { PageCopy } from "../../data/pages";
import styles from "./PageSections.module.css";
import { mediaBase } from "../../lib/media";
import { edit } from "../../lib/editable";

/** `name` is where this wording lives in the content manager, such as "creation.hero". */
type Props = { copy: PageCopy["hero"]; headingId: string; listId: string; name: string };
const images = `${mediaBase}images/pages/`;

/** The opening screen of the Creation and Architecture pages. */
export function PageHero({ copy, headingId, listId, name }: Props) {
  const { motionEnabled } = useHomeMotion();
  const sectionRef = useRef<HTMLElement>(null);

  // The picture drifts a little slower than the page, for depth.
  useEffect(() => {
    const section = sectionRef.current;
    if (!section || !motionEnabled) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const offset = Math.min(Math.max(window.scrollY, 0), section.offsetHeight);
      section.style.setProperty("--drift", `${(offset * 0.22).toFixed(1)}px`);
    };
    const request = () => { if (!frame) frame = requestAnimationFrame(update); };
    window.addEventListener("scroll", request, { passive: true });
    update();
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", request);
      section.style.removeProperty("--drift");
    };
  }, [motionEnabled]);

  const { image } = copy;
  const largest = image.widths[image.widths.length - 1];
  return (
    <section ref={sectionRef} className={styles.hero} aria-labelledby={headingId}>
      <img
        className={styles.heroImage}
        src={`${images}${image.name}-${largest}.webp`}
        srcSet={image.widths.map((width) => `${images}${image.name}-${width}.webp ${width}w`).join(", ")}
        sizes="100vw"
        width={image.width}
        height={image.height}
        fetchPriority="high"
        alt=""
        aria-hidden="true"
      />
      {/* The same picture, slowly turning. The still above shows until (or unless) the video is playing. */}
      <VideoBackdrop src={`${mediaBase}videos/pages/${image.name}.mp4`} enabled={motionEnabled} />
      <div className={styles.heroShade} aria-hidden="true" />
      <div className={styles.heroInner}>
        <div className={styles.heroTrail} data-reveal>
          <span className={styles.heroIndex} {...edit(`${name}.index`)}>{copy.index}</span>
          <span {...edit(`${name}.trail`)}>{copy.trail}</span>
        </div>
        <div className={styles.heroBody}>
          <h1 id={headingId} tabIndex={-1} className={styles.heroTitle} data-reveal="group" {...edit(`${name}.title`)}>
            <SplitText parts={[{ text: copy.title }]} />
          </h1>
          <p className={styles.heroTagline} data-reveal data-reveal-delay="450" {...edit(`${name}.tagline`)}>
            {copy.tagline.map((line) => <span key={line}>{line}</span>)}
          </p>
          <p className={styles.heroDescription} data-reveal data-reveal-delay="600" {...edit(`${name}.description`)}>{copy.description}</p>
          <a className={styles.heroAction} href={`#${listId}`} data-reveal data-reveal-delay="750" {...edit(`${name}.action`)}>
            {copy.action} <span aria-hidden="true">↓</span>
          </a>
        </div>
        <div className={styles.heroFoot} aria-hidden="true">
          <span>Scroll to explore</span>
          <span>{copy.listLabel}</span>
        </div>
      </div>
    </section>
  );
}
