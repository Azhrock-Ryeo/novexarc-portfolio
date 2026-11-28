import { useState } from "react";
import { SplitText, stagger } from "../motion/SplitText";
import type { PageCopy } from "../../data/pages";
import styles from "./PageSections.module.css";

/**
 * The Q&A block. The heading sits on the left; on the right each question is
 * a button that opens its answer. One answer is open at a time.
 */
export function PageQuestion({ copy, id }: { copy: PageCopy["question"]; id: string }) {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <section className={styles.question} aria-labelledby={id}>
      <div className={styles.questionLayout}>
        <div className={styles.questionIntro}>
          <p className={styles.questionEyebrow} data-reveal>{copy.eyebrow}</p>
          <h2 id={id} className={styles.questionHeading} data-reveal="group">
            <SplitText parts={[{ text: copy.heading }]} />
          </h2>
          <p className={styles.questionHint} data-reveal data-reveal-delay="400">{copy.intro}</p>
        </div>
        <ul className={styles.questionList} data-reveal="group">
          {copy.items.map((item, index) => {
            const isOpen = open === index;
            return (
              <li key={item.q} className={styles.questionItem} data-open={isOpen} data-stagger style={stagger(Math.min(index, 8))}>
                <h3>
                  <button type="button" id={`${id}-q${index}`} aria-expanded={isOpen} aria-controls={`${id}-a${index}`}
                    onClick={() => setOpen(isOpen ? null : index)}>
                    <span className={styles.questionNumber} aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                    <span>{item.q}</span>
                    <span className={styles.questionSign} aria-hidden="true" />
                  </button>
                </h3>
                <div id={`${id}-a${index}`} role="region" aria-labelledby={`${id}-q${index}`} className={styles.questionAnswer}>
                  <div inert={!isOpen}>
                    {item.a.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
