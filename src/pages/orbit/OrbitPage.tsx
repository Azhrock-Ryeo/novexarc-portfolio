import { MotionPage } from "../../components/motion/MotionPage";
import { SplitText, stagger } from "../../components/motion/SplitText";
import { PageHero } from "../../components/page/PageHero";
import { PageQuestion } from "../../components/page/PageQuestion";
import { PageCTA } from "../../components/page/PageCTA";
import { PhoneScreens } from "../../components/apps/PhoneScreens";
import { orbitPage as builtInCopy } from "../../data/pages";
import { useContent, useText } from "../../lib/content";
import { edit } from "../../lib/editable";
// The list is the Creation page's list, with phones in place of the wide picture.
import styles from "../creation/CreationPage.module.css";

/** The mobile portfolio: every app, one wide card each. */
export function OrbitPage() {
  const { apps } = useContent();
  const orbitPage = useText("orbit", builtInCopy);
  return (
    <MotionPage>
      <PageHero name="orbit.hero" copy={orbitPage.hero} headingId="orbit-heading" listId="apps" />

      <section id="apps" className={styles.section} aria-labelledby="apps-heading">
        <div className={styles.backdrop} aria-hidden="true" />
        <header className={styles.header}>
          <h2 id="apps-heading" className={styles.heading} data-reveal="group" {...edit("orbit.hero.listLabel")}>
            <SplitText parts={[{ text: orbitPage.hero.listLabel }]} />
          </h2>
          <p className={styles.count} data-reveal data-reveal-delay="400">
            {String(apps.length).padStart(2, "0")} {apps.length === 1 ? "app" : "apps"}
          </p>
        </header>

        <div className={styles.list}>
          {apps.map((app, index) => (
            <article key={app.slug} className={styles.project} data-space-card data-reveal="group" aria-labelledby={`app-${app.slug}`}>
              <PhoneScreens app={app} />
              <div className={styles.copy}>
                <p className={styles.index} data-stagger style={stagger(1)}>
                  {String(index + 1).padStart(2, "0")} <span>/ {app.platform ? `Mobile app for ${app.platform}` : "Mobile app"}</span>
                </p>
                <h3 id={`app-${app.slug}`} className={styles.title} data-stagger style={stagger(2)}>{app.title}</h3>
                <p className={styles.tagline} data-stagger style={stagger(3)}>{app.tagline}</p>
                <p className={styles.summary} data-stagger style={stagger(4)}>{app.summary}</p>
                <ul className={styles.tags} aria-label={`${app.title} features`} data-stagger style={stagger(5)}>
                  {app.highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}
                </ul>
                {app.link && (
                  <a href={app.link} target="_blank" rel="noreferrer" className={styles.link} data-stagger style={stagger(6)}>
                    Get the app <span aria-hidden="true">↗</span>
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>

      <PageQuestion name="orbit.question" copy={orbitPage.question} id="orbit-question" />
      <PageCTA name="orbit.cta" copy={orbitPage.cta} />
    </MotionPage>
  );
}
