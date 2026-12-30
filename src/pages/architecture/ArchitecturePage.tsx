import type { CSSProperties } from "react";
import { Link } from "react-router-dom";
import { MotionPage } from "../../components/motion/MotionPage";
import { SplitText, stagger } from "../../components/motion/SplitText";
import { PageHero } from "../../components/page/PageHero";
import { PageQuestion } from "../../components/page/PageQuestion";
import { PageCTA } from "../../components/page/PageCTA";
import { architecturePage as builtInCopy } from "../../data/pages";
import { useContent, useText } from "../../lib/content";
import { edit } from "../../lib/editable";
import styles from "./ArchitecturePage.module.css";
import { mediaBase } from "../../lib/media";

// Pictures uploaded through the content manager already carry their full address.
const assetUrl = (src: string) => (/^https?:\/\//.test(src) ? src : `${mediaBase}${src.replace(/^\/+/, "")}`);

/**
 * The UI/UX portfolio. Every design in designs.ts becomes one full-width row:
 * its desktop screen with the phone screen overlapping, beside a text panel.
 * Rows alternate sides, and each takes its colours from that design's own
 * `theme`, so adding a design to designs.ts is all it takes to add a row.
 */
export function ArchitecturePage() {
  const { designs, architecturePreviews } = useContent();
  const architecturePage = useText("architecture", builtInCopy);
  return (
    <MotionPage>
      <PageHero name="architecture.hero" copy={architecturePage.hero} headingId="architecture-heading" listId="designs" />

      <section id="designs" className={styles.section} aria-labelledby="designs-heading">
        <header className={styles.header}>
          <h2 id="designs-heading" className={styles.heading} data-reveal="group" {...edit("architecture.hero.listLabel")}>
            <SplitText parts={[{ text: architecturePage.hero.listLabel }]} />
          </h2>
          <p className={styles.count} data-reveal data-reveal-delay="400">
            {String(designs.length).padStart(2, "0")} {designs.length === 1 ? "design" : "designs"}
          </p>
        </header>

        <div className={styles.list}>
          {designs.map((design, index) => {
            const images = architecturePreviews[design.slug];
            const theme = { "--surface": design.theme.surface, "--ink": design.theme.ink, "--soft": design.theme.soft } as CSSProperties;
            return (
              <article key={design.slug} className={styles.row} style={theme} data-flip={index % 2 === 1 ? "true" : undefined}
                data-reveal="group" aria-labelledby={`design-${design.slug}`}>
                <div className={styles.media}>
                  {images?.desktop && (
                    <div className={styles.desktop} data-stagger style={stagger(0)}>
                      <img src={assetUrl(images.desktop.src)} alt={images.desktop.alt}
                        width={images.desktop.width} height={images.desktop.height} loading="lazy" decoding="async" />
                    </div>
                  )}
                  {images?.mobile && (
                    <div className={styles.phone} data-stagger style={stagger(3)}>
                      <img src={assetUrl(images.mobile.src)} alt={images.mobile.alt}
                        width={images.mobile.width} height={images.mobile.height} loading="lazy" decoding="async" />
                    </div>
                  )}
                </div>
                <div className={styles.text}>
                  <p className={styles.index} data-stagger style={stagger(2)}>
                    {String(index + 1).padStart(2, "0")} / Interface exploration
                  </p>
                  <h3 id={`design-${design.slug}`} className={styles.title} data-stagger style={stagger(3)}>{design.title}</h3>
                  <p className={styles.tagline} data-stagger style={stagger(4)}>{design.tagline}</p>
                  <p className={styles.summary} data-stagger style={stagger(5)}>{design.summary}</p>
                  <ul className={styles.tags} aria-label={`${design.title} design disciplines`} data-stagger style={stagger(6)}>
                    {design.disciplines.map((discipline) => <li key={discipline}>{discipline}</li>)}
                  </ul>
                  {design.study && (
                    <Link to={`/architecture/${design.slug}`} className={styles.explore} data-stagger style={stagger(7)}>
                      Explore the design <span aria-hidden="true">↗</span>
                    </Link>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <PageQuestion name="architecture.question" copy={architecturePage.question} id="architecture-question" />
      <PageCTA name="architecture.cta" copy={architecturePage.cta} />
    </MotionPage>
  );
}
