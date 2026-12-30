import type { CSSProperties } from "react";
import { home } from "../../../data/home";
import { useSlideFade } from "../../../hooks/useSlideFade";
import { useText } from "../../../lib/content";
import { edit } from "../../../lib/editable";
import styles from "./BrandIntroductionSection.module.css";
import { mediaBase } from "../../../lib/media";

// The clean source photo is now supplied. Keep it static and unmodified.
const introductionBackground = "purpose-galaxy";

/** One heading line, split into letters so each can animate in on its own. */
type Part = { text: string; className?: string };
type Copy = typeof home.introduction;

function Heading({ copy }: { copy: Copy }) {
  const { heading } = copy;
  const lines: { className?: string; parts: Part[] }[] = [
    { parts: [{ text: `${heading.before} ` }, { text: heading.highlight, className: styles.earth }, { text: heading.after }] },
    { className: styles.designed, parts: [{ text: heading.second }] },
    { parts: [{ text: heading.third }] },
  ];
  let index = 0; // Running letter count; CSS turns it into a start delay.
  return (
    <>
      <span className="sr-only">{copy.spoken}</span>
      {lines.map((line, lineIndex) => (
        <span key={lineIndex} className={`${styles.line} ${line.className ?? ""}`} aria-hidden="true">
          {line.parts.map((part) =>
            // Words stay whole so a line never breaks in the middle of one.
            part.text.split(/(\s+)/).map((word, wordIndex) =>
              word.trim() === "" ? word : (
                <span key={`${part.text}-${wordIndex}`} className={`${styles.word} ${part.className ?? ""}`}>
                  {Array.from(word).map((letter) => {
                    const style = { "--i": index } as CSSProperties;
                    index += 1;
                    return <span key={index} className={styles.letter} style={style}>{letter}</span>;
                  })}
                </span>
              ),
            ),
          )}
        </span>
      ))}
    </>
  );
}

/**
 * The second "slide". While motion is playing it is pinned: it fades in from
 * the black the hero zoom ends on, its letters arrive one by one, and it fades
 * back to black as it scrolls away. Paused, it is a plain static section.
 */
export function BrandIntroductionSection({ motionEnabled = true }: { motionEnabled?: boolean }) {
  const { sceneRef, stageRef } = useSlideFade(motionEnabled);
  const copy = useText("home.introduction", home.introduction);
  return (
    <div ref={sceneRef} className={styles.scene} data-motion={motionEnabled ? "playing" : "paused"}>
      <div ref={stageRef} className={styles.stage}>
        <div className={styles.slide}>
          <section id="introduction" aria-labelledby="introduction-heading" className={styles.section}>
            {introductionBackground && (
              <img
                src={`${mediaBase}images/home/${introductionBackground}-2047.webp`}
                srcSet={`${mediaBase}images/home/${introductionBackground}-1024.webp 1024w, ${mediaBase}images/home/${introductionBackground}-2047.webp 2047w`}
                sizes="100vw"
                width={2047}
                height={1265}
                loading="lazy"
                decoding="async"
                alt=""
                aria-hidden="true"
                className={styles.background}
              />
            )}
            <div className={styles.content}>
              <h2 id="introduction-heading" className={styles.heading} {...edit("home.introduction.heading", "home.introduction.spoken")}><Heading copy={copy} /></h2>
              <p className={styles.description} {...edit("home.introduction.description")}>{copy.description}</p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
