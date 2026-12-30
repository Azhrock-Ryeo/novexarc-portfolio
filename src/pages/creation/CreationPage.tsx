import { useState } from "react";
import { Link } from "react-router-dom";
import { MotionPage } from "../../components/motion/MotionPage";
import { SplitText, stagger } from "../../components/motion/SplitText";
import { PageHero } from "../../components/page/PageHero";
import { PageQuestion } from "../../components/page/PageQuestion";
import { PageCTA } from "../../components/page/PageCTA";
import { creationPage as builtInCopy } from "../../data/pages";
import { caseStudySlugs } from "../../data/caseStudies/slugs";
import { useContent, useText } from "../../lib/content";
import { edit } from "../../lib/editable";
import styles from "./CreationPage.module.css";
import { mediaBase } from "../../lib/media";

// Pictures uploaded through the content manager already carry their full address.
const assetUrl = (src: string) => (/^https?:\/\//.test(src) ? src : `${mediaBase}${src.replace(/^\/+/, "")}`);

/** The software portfolio: every project in projects.ts, one wide card each. */
export function CreationPage() {
  const { projects, creationCovers } = useContent();
  const creationPage = useText("creation", builtInCopy);
  const [failed, setFailed] = useState<Record<string, boolean>>({});
  return (
    <MotionPage>
      <PageHero name="creation.hero" copy={creationPage.hero} headingId="creation-heading" listId="creations" />

      <section id="creations" className={styles.section} aria-labelledby="creations-heading">
        <div className={styles.backdrop} aria-hidden="true" />
        <header className={styles.header}>
          <h2 id="creations-heading" className={styles.heading} data-reveal="group" {...edit("creation.hero.listLabel")}>
            <SplitText parts={[{ text: creationPage.hero.listLabel }]} />
          </h2>
          <p className={styles.count} data-reveal data-reveal-delay="400">
            {String(projects.length).padStart(2, "0")} projects
          </p>
        </header>

        <div className={styles.list}>
          {projects.map((project, index) => {
            const cover = creationCovers[project.slug];
            const showCover = cover && !failed[project.slug];
            return (
              <article key={project.slug} className={styles.project} data-space-card data-reveal="group"
                aria-labelledby={`creation-${project.slug}`}>
                <div className={styles.artwork} data-wipe>
                  {showCover ? (
                    <img src={assetUrl(cover.src)} alt={cover.alt} width={cover.width} height={cover.height}
                      srcSet={cover.small ? `${assetUrl(cover.small)} 960w, ${assetUrl(cover.src)} ${cover.width}w` : undefined}
                      sizes={cover.small ? "(min-width: 48rem) 50vw, 85vw" : undefined}
                      loading="lazy" decoding="async"
                      onError={() => setFailed((current) => ({ ...current, [project.slug]: true }))} />
                  ) : (
                    <p className={styles.missing}>Preview unavailable.</p>
                  )}
                </div>
                <div className={styles.copy}>
                  <p className={styles.index} data-stagger style={stagger(1)}>
                    {String(index + 1).padStart(2, "0")} <span>/ {String(projects.length).padStart(2, "0")}</span>
                  </p>
                  <h3 id={`creation-${project.slug}`} className={styles.title} data-stagger style={stagger(2)}>{project.title}</h3>
                  <p className={styles.tagline} data-stagger style={stagger(3)}>{project.tagline}</p>
                  <p className={styles.summary} data-stagger style={stagger(4)}>{project.summary}</p>
                  <ul className={styles.tags} aria-label={`${project.title} features`} data-stagger style={stagger(5)}>
                    {project.highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}
                  </ul>
                  {/* Only projects with a written case study (src/data/caseStudies) get the link. */}
                  {caseStudySlugs.includes(project.slug) && (
                    <Link to={`/creation/${project.slug}`} className={styles.link} data-stagger style={stagger(6)}
                      aria-label={`View the ${project.title} case study`}>
                      View case study <span aria-hidden="true">↗</span>
                    </Link>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <PageQuestion name="creation.question" copy={creationPage.question} id="creation-question" />
      <PageCTA name="creation.cta" copy={creationPage.cta} />
    </MotionPage>
  );
}
