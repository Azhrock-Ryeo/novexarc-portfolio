import type { CSSProperties } from "react";
import { company } from "../../../data/company";
import { SplitText, stagger } from "../../../components/motion/SplitText";
import { useText } from "../../../lib/content";
import { edit } from "../../../lib/editable";
import styles from "./BrandOriginSection.module.css";

/**
 * Marks the letters that spell NOVEX inside the extended meaning, in order:
 * Next, Optimization, Versatile, Engineering, eXcellence. Nothing is hardcoded
 * to positions, so the highlight follows the wording in company.ts.
 */
function spellOut(meaning: string, initials: string) {
  let next = 0;
  return meaning.split(" ").map((word) => {
    const at = next < initials.length ? word.indexOf(initials[next]) : -1;
    if (at === -1) return { word, at, order: -1 };
    next += 1;
    return { word, at, order: next - 1 };
  });
}

export function BrandOriginSection() {
  const nameOrigin = useText("home.nameOrigin", company.nameOrigin);
  const words = spellOut(nameOrigin.extendedMeaning, "NOVEX");

  return (
    <section id="brand-origin" aria-labelledby="brand-origin-heading" className={styles.section}>
      <div className={styles.layout}>
        <div className={styles.lead}>
          <h2 id="brand-origin-heading" className={styles.heading} data-reveal="group" {...edit("home.nameOrigin.heading")}>
            <SplitText parts={[{ text: nameOrigin.heading }]} />
          </h2>
          <p className={styles.introduction} data-reveal data-reveal-delay="600" {...edit("home.nameOrigin.introduction")}>{nameOrigin.introduction}</p>
        </div>

        <div className={styles.body} data-reveal="group">
          <p className={styles.text} data-stagger style={stagger(0)} {...edit("home.nameOrigin.foundation")}>{nameOrigin.foundation}</p>
          <p className={styles.label} data-stagger style={stagger(1)} {...edit("home.nameOrigin.meaningLabel")}>{nameOrigin.meaningLabel}</p>
          <p className={styles.meaning} data-stagger style={stagger(2)} {...edit("home.nameOrigin.extendedMeaning")}>
            {/* Screen readers get the sentence once; the styled letters below are for the eye. */}
            <span className="sr-only">{nameOrigin.extendedMeaning}</span>
            {words.map(({ word, at, order }, index) => (
              <span key={`${word}-${index}`} aria-hidden="true" className={styles.word}>
                {at === -1 ? word : (
                  <>
                    {word.slice(0, at)}
                    <span className={styles.initial} style={{ "--n": order } as CSSProperties}>{word[at]}</span>
                    {word.slice(at + 1)}
                  </>
                )}
              </span>
            ))}
          </p>
          {nameOrigin.paragraphs.map((paragraph, index) => (
            <p key={index} className={styles.text} data-stagger style={stagger(index + 4)} {...edit("home.nameOrigin.paragraphs")}>{paragraph}</p>
          ))}
        </div>
      </div>
    </section>
  );
}
