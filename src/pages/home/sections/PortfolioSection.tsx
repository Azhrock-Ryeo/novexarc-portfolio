import { useState } from "react";
import { Link } from "react-router-dom";
import { PhoneScreens } from "../../../components/apps/PhoneScreens";
import { Container } from "../../../components/ui/Container";
import { caseStudySlugs } from "../../../data/caseStudies/slugs";
import { home } from "../../../data/home";
import { useContent, useText } from "../../../lib/content";
import { edit } from "../../../lib/editable";
import {
  portfolioBackground,
} from "../../../data/homePortfolioMedia";
import type { PortfolioImage } from "../../../data/homePortfolioMedia";
import { SplitText, stagger } from "../../../components/motion/SplitText";
import styles from "./PortfolioSection.module.css";
import { mediaBase } from "../../../lib/media";

// Pictures uploaded through the content manager already carry their full address.
const assetUrl = (src: string) => (/^https?:\/\//.test(src) ? src : `${mediaBase}${src.replace(/^\/+/, "")}`);

type ArtworkProps = {
  image: PortfolioImage | null | undefined;
  label: string;
  className?: string;
};

/** A real screenshot, never a recreation of the interface inside it. */
function Artwork({ image, label, className = "" }: ArtworkProps) {
  const [failedSource, setFailedSource] = useState<string | null>(null);
  const canShowImage = Boolean(image && failedSource !== image.src);

  return (
    <div className={`${styles.artwork} ${className}`} data-wipe data-artwork-state={canShowImage ? "connected" : "unavailable"}>
      {image && canShowImage ? (
        <img
          src={assetUrl(image.src)}
          // Ordinary screens draw the picture at under 960 pixels, so they get the lighter copy.
          srcSet={image.small ? `${assetUrl(image.small)} 960w, ${assetUrl(image.src)} ${image.width}w` : undefined}
          sizes={image.small ? "(min-width: 48rem) 50vw, 85vw" : undefined}
          alt={image.alt}
          width={image.width}
          height={image.height}
          loading="lazy"
          decoding="async"
          className={styles.image}
          onError={() => setFailedSource(image.src)}
        />
      ) : (
        <div className={styles.assetNote}>
          <p className={styles.assetLabel}>{label}</p>
          <p className={styles.assetStatus}>Preview unavailable. The project description remains below.</p>
        </div>
      )}
    </div>
  );
}

/** Homepage showcase only. The separate route pages remain a later step. */
export function PortfolioSection() {
  const { projects, designs, apps, creationCovers, architecturePreviews } = useContent();
  const copy = useText("home.portfolio", home.portfolio);
  const featuredApps = apps.filter((app) => app.featured);
  const featuredProjects = projects.filter((project) => project.featured);

  return (
    <div id="selected-work" className={styles.portfolio}>
      <div className={styles.backdrop} aria-hidden="true">
        <img
          src={assetUrl(portfolioBackground.src)}
          width={portfolioBackground.width}
          height={portfolioBackground.height}
          alt=""
          loading="lazy"
          decoding="async"
          className={styles.nebula}
        />
        <div className={`${styles.stars} ${styles.starsFar}`} />
        <div className={`${styles.stars} ${styles.starsMid}`} />
        <div className={`${styles.stars} ${styles.starsNear}`} />
        <div className={styles.tint} />
      </div>

      <section id="home-creation" className={styles.section} aria-labelledby="home-creation-heading">
        <Container className={styles.container}>
          <header className={styles.header}>
            <div className={styles.headingGroup}>
              <p className={styles.eyebrow} {...edit("home.portfolio.creation.eyebrow")}>{copy.creation.eyebrow}</p>
              <h2 id="home-creation-heading" className={styles.heading} data-reveal="group" {...edit("home.portfolio.creation.heading")}><SplitText parts={[{ text: copy.creation.heading }]} /></h2>
            </div>
            <Link to="/creation" className={styles.sectionLink} {...edit("home.portfolio.creation.link")}>
              {copy.creation.link} <span aria-hidden="true">↗</span>
            </Link>
          </header>

          {/* One featured project above two supporting cards, as in the Home reference. */}
          <div className={styles.projectList}>
            {featuredProjects.map((project, index) => (
              <article
                key={project.slug}
                className={`${styles.project} ${index === 0 ? styles.featuredProject : ""}`}
                aria-labelledby={`home-project-${project.slug}`}
                data-space-card
                data-reveal="group"
              >
                <Artwork image={creationCovers[project.slug]} label={project.title} className={styles.projectArtwork} />
                <div className={styles.projectCopy}>
                  <h3 id={`home-project-${project.slug}`} className={styles.projectTitle} data-stagger style={stagger(2)}>{project.title}</h3>
                  <p className={styles.tagline} data-stagger style={stagger(3)}>{project.tagline}</p>
                  <p className={styles.summary} data-stagger style={stagger(4)}>{project.summary}</p>
                  <ul className={styles.disciplines} aria-label={`${project.title} features`} data-stagger style={stagger(5)}>
                    {project.highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}
                  </ul>
                  <Link to={caseStudySlugs.includes(project.slug) ? `/creation/${project.slug}` : "/creation"} className={styles.projectLink} aria-label={`View ${project.title} project`} data-stagger style={stagger(6)}>
                    View project <span aria-hidden="true">↗</span>
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </Container>
      </section>

      <section id="home-architecture" className={`${styles.section} ${styles.architectureSection}`} aria-labelledby="home-architecture-heading">
        <Container className={styles.container}>
          <header className={styles.header}>
            <div className={styles.headingGroup}>
              <p className={styles.eyebrow} {...edit("home.portfolio.architecture.eyebrow")}>{copy.architecture.eyebrow}</p>
              <h2 id="home-architecture-heading" className={styles.heading} data-reveal="group" {...edit("home.portfolio.architecture.heading")}><SplitText parts={[{ text: copy.architecture.heading }]} /></h2>
              <p className={styles.subtitle} {...edit("home.portfolio.architecture.subtitle")}>{copy.architecture.subtitle}</p>
            </div>
            <Link to="/architecture" className={styles.sectionLink} {...edit("home.portfolio.architecture.link")}>
              {copy.architecture.link} <span aria-hidden="true">↗</span>
            </Link>
          </header>
          <div className={styles.designList}>
            {designs.map((design) => {
              const images = architecturePreviews[design.slug];
              return (
                <article key={design.slug} className={`${styles.project} ${styles.designProject}`} aria-labelledby={`home-design-${design.slug}`} data-space-card data-reveal="group">
                  <div className={styles.designPreviews}>
                    <Artwork image={images?.desktop} label={`${design.title} desktop`} className={styles.desktopArtwork} />
                    <Artwork image={images?.mobile} label={`${design.title} mobile`} className={styles.mobileArtwork} />
                  </div>
                  <div className={styles.projectCopy}>
                    <p className={styles.eyebrow} {...edit("home.portfolio.architecture.cardEyebrow")}>{copy.architecture.cardEyebrow}</p>
                    <h3 id={`home-design-${design.slug}`} className={styles.projectTitle} data-stagger style={stagger(2)}>{design.title}</h3>
                    <p className={styles.summary} data-stagger style={stagger(3)}>{design.summary}</p>
                    {design.disciplines.length > 0 && (
                      <ul className={styles.disciplines} aria-label={`${design.title} design disciplines`} data-stagger style={stagger(4)}>
                        {design.disciplines.map((discipline) => <li key={discipline}>{discipline}</li>)}
                      </ul>
                    )}
                    <Link to="/architecture" className={styles.projectLink} aria-label={`Explore ${design.title} in Architecture`} data-stagger style={stagger(5)}>
                      Explore the design <span aria-hidden="true">↗</span>
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </Container>
      </section>

      {featuredApps.length > 0 && (
        <section id="home-orbit" className={`${styles.section} ${styles.architectureSection}`} aria-labelledby="home-orbit-heading">
          <Container className={styles.container}>
            <header className={styles.header}>
              <div className={styles.headingGroup}>
                <p className={styles.eyebrow} {...edit("home.portfolio.orbit.eyebrow")}>{copy.orbit.eyebrow}</p>
                <h2 id="home-orbit-heading" className={styles.heading} data-reveal="group" {...edit("home.portfolio.orbit.heading")}><SplitText parts={[{ text: copy.orbit.heading }]} /></h2>
                <p className={styles.subtitle} {...edit("home.portfolio.orbit.subtitle")}>{copy.orbit.subtitle}</p>
              </div>
              <Link to="/orbit" className={styles.sectionLink} {...edit("home.portfolio.orbit.link")}>
                {copy.orbit.link} <span aria-hidden="true">↗</span>
              </Link>
            </header>
            <div className={styles.projectList}>
              {featuredApps.map((app) => (
                <article key={app.slug} className={styles.project} aria-labelledby={`home-app-${app.slug}`} data-space-card data-reveal="group">
                  <PhoneScreens app={app} />
                  <div className={styles.projectCopy}>
                    <h3 id={`home-app-${app.slug}`} className={styles.projectTitle} data-stagger style={stagger(2)}>{app.title}</h3>
                    <p className={styles.tagline} data-stagger style={stagger(3)}>{app.tagline}</p>
                    <p className={styles.summary} data-stagger style={stagger(4)}>{app.summary}</p>
                    <Link to="/orbit" className={styles.projectLink} aria-label={`View ${app.title} in Orbit`} data-stagger style={stagger(5)}>
                      View app <span aria-hidden="true">↗</span>
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </Container>
        </section>
      )}
    </div>
  );
}
