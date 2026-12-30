import { Link } from "react-router-dom";
import { site } from "../../data/site";
import { stagger } from "../motion/SplitText";
import type { PageCopy } from "../../data/pages";
import styles from "./PageSections.module.css";
import { edit } from "../../lib/editable";

/** The lavender band that closes a page. The email link opens the visitor's email app. */
export function PageCTA({ copy, name }: { copy: PageCopy["cta"]; name: string }) {
  return (
    <section id="contact" tabIndex={-1} className={styles.cta} aria-labelledby="page-cta-heading">
      <div className={styles.ctaLayout} data-reveal="group">
        <div>
          <p className={styles.ctaEyebrow} data-stagger style={stagger(0)} {...edit(`${name}.eyebrow`)}>{copy.eyebrow}</p>
          <h2 id="page-cta-heading" className={styles.ctaHeading} data-stagger style={stagger(1)} {...edit(`${name}.heading`)}>
            {copy.heading.map((line) => <span key={line}>{line}</span>)}
          </h2>
        </div>
        <div className={styles.ctaContact}>
          <p className={styles.ctaEyebrow} data-stagger style={stagger(2)} {...edit(`${name}.label`)}>{copy.label}</p>
          <a className={styles.ctaEmail} href={`mailto:${site.email}`} data-stagger style={stagger(3)}>
            {site.email} <span aria-hidden="true">↗</span>
          </a>
          <p className={styles.ctaNote} data-stagger style={stagger(4)} {...edit(`${name}.note`)}>{copy.note}</p>
          {/* The full project form lives on the homepage. */}
          <Link to="/#contact" className={styles.ctaForm} data-stagger style={stagger(5)}>
            Fill in the project form <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
