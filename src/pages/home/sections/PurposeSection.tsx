import { company } from "../../../data/company";
import { useEarthGlobe } from "./earth/useEarthGlobe";
import { useScrollCurtain } from "../../../hooks/useScrollCurtain";
import { useSlideFade } from "../../../hooks/useSlideFade";
import { useMediaQuery } from "../../../hooks/useMediaQuery";
import { useText } from "../../../lib/content";
import { edit } from "../../../lib/editable";
import { SplitText, stagger } from "../../../components/motion/SplitText";
import styles from "./PurposeSection.module.css";
import { mediaBase } from "../../../lib/media";

type Props = { motionEnabled: boolean; onToggleMotion: () => void };
const assets = mediaBase;

// From this width up, the section is a pinned slide that fades in on top of
// "Built on Earth". Below it (phones) the layout is taller than the screen, so
// it scrolls normally and fades in as it arrives.
// Keep in step with the media query in BrandIntroductionSection.module.css.
const PINNED_QUERY = "(min-width: 768px)";

export function PurposeSection({ motionEnabled, onToggleMotion }: Props) {
  const wide = useMediaQuery(PINNED_QUERY);
  const pinned = motionEnabled && wide;
  const { canvasRef, dragRef, status } = useEarthGlobe(motionEnabled);
  const { sceneRef, stageRef } = useSlideFade(pinned, { fadeOut: false });
  const sectionRef = useScrollCurtain<HTMLElement>(motionEnabled && !pinned);
  const purpose = useText("home.purpose", company.purpose);

  return (
    <div ref={sceneRef} className={styles.scene} data-mode={pinned ? "pinned" : "flow"}>
      <div ref={stageRef} className={styles.stage}>
        <div className={styles.slide}>
          <section ref={sectionRef} id="purpose" className={styles.section} aria-labelledby="purpose-heading">
            <img className={styles.background}
              src={`${assets}images/home/purpose-galaxy-2047.webp`}
              srcSet={`${assets}images/home/purpose-galaxy-1024.webp 1024w, ${assets}images/home/purpose-galaxy-2047.webp 2047w`}
              sizes="100vw"
              width={2047} height={1265} loading="lazy" decoding="async" alt="" aria-hidden="true" />
            <div className={styles.backgroundShade} aria-hidden="true" />
            {/* The Earth is drawn live (see earth/createGlobe.ts). The still image is only a fallback. */}
            <div className={styles.earthLayer} data-earth={status} aria-hidden="true">
              {status === "error" && (
                <img className={styles.fallback} src={`${assets}images/home/purple-earth-poster.webp`} alt="" />
              )}
              <canvas ref={canvasRef} className={styles.globe} hidden={status === "error"} />
            </div>
            <div className={styles.vignette} aria-hidden="true" />
            {/* Pinned: the slide starts this text once it has faded in. Otherwise: when it scrolls into view. */}
            <div className={styles.copy} data-reveal={pinned ? "manual" : "group"}>
              <h2 id="purpose-heading" {...edit("home.purpose.heading", "home.purpose.highlightedWord")}><SplitText parts={[{ text: `${purpose.heading} ` }, { text: purpose.highlightedWord, className: styles.highlight }]} /></h2>
              {purpose.paragraphs.map((paragraph, index) => (
                <p key={index} data-stagger style={stagger(index + 5)} {...edit("home.purpose.paragraphs")}>{paragraph}</p>
              ))}
            </div>
            <button ref={dragRef} type="button" className={styles.dragSurface} disabled={status === "error"}
              aria-label="Drag to rotate · Release to spin. Rotates Earth in any direction. Arrow keys turn and tilt Earth; Enter or Space toggles page motion."
              onClick={(event) => { if (event.detail === 0) onToggleMotion(); }}>
              <span className={styles.dragHint} aria-hidden="true">
                <span className={styles.restHint}>↔ &nbsp; Drag to rotate · Release to spin</span>
                <span className={styles.holdHint}>Release to spin</span>
              </span>
            </button>
            <div className={styles.curtain} aria-hidden="true" />
            {status === "error" && <p className={styles.error} role="status">Interactive Earth unavailable. Showing its still image.</p>}
          </section>
        </div>
      </div>
    </div>
  );
}
