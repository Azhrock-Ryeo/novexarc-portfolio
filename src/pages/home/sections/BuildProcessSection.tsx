import type { SyntheticEvent } from "react";
import { technologyIcons } from "../../../data/technologyIcons";
import { capabilities as builtInCapabilities } from "../../../data/capabilities";
import { home } from "../../../data/home";
import { useText } from "../../../lib/content";
import { edit } from "../../../lib/editable";
import { Container } from "../../../components/ui/Container";
import { StarBackdrop } from "../../../components/effects/StarBackdrop";
import { SplitText, stagger } from "../../../components/motion/SplitText";
import styles from "./BuildProcessSection.module.css";

// Try a second host once if the primary logo request fails. If both fail,
// retain the text label and its spacing instead of displaying a broken image.
function handleIconError(event: SyntheticEvent<HTMLImageElement>, fallbackSrc: string) {
  const image = event.currentTarget;
  if (image.dataset.fallbackTried !== "true") {
    image.dataset.fallbackTried = "true";
    image.src = fallbackSrc;
    return;
  }
  image.style.visibility = "hidden";
}

// Cards rise in as they scroll into view and their tool badges follow in turn.
// The five cards share one template; only the Design card spans the full row.
export function BuildProcessSection() {
  const copy = useText("home.build", home.build);
  // Only the titles and descriptions are wording; the tool lists stay as written in capabilities.ts.
  const capabilities = useText("home.build.cards", builtInCapabilities);
  return (
    <section
      id="how-we-build"
      aria-labelledby="build-heading"
      className={styles.section}
    >
      <StarBackdrop />
      <Container className={styles.container}>
        <header className={styles.header}>
          <h2 id="build-heading" className={styles.heading} data-reveal="group" {...edit("home.build.heading", "home.build.highlightedWord")}>
            <SplitText parts={[{ text: `${copy.heading} ` }, { text: copy.highlightedWord, className: styles.accent }]} />
          </h2>
          <p className={styles.introduction} data-reveal data-reveal-delay="350" {...edit("home.build.introduction")}>{copy.introduction}</p>
        </header>

        <div className={styles.grid}>
          {capabilities.map((capability, cardIndex) => {
            const isDesign = capability.id === "design-prototyping";
            const headingId = `capability-${capability.id}`;

            return (
              <article
                key={capability.id}
                aria-labelledby={headingId}
                className={`${styles.card} ${isDesign ? styles.designCard : ""}`}
                data-space-card
                data-reveal
                data-reveal-delay={isDesign ? 0 : (cardIndex % 2) * 120}
              >
                <div className={styles.copy}>
                  <h3 id={headingId} className={styles.cardTitle} {...edit(`home.build.cards.${cardIndex}.title`)}>
                    {capability.title}
                  </h3>
                  <p className={styles.description} {...edit(`home.build.cards.${cardIndex}.description`)}>
                    {capability.description}
                  </p>
                </div>

                <ul
                  className={styles.tools}
                  aria-label={`${capability.title} technologies`}
                  role="list"
                >
                  {capability.tools.map((tool, toolIndex) => {
                    const logo = technologyIcons[tool];

                    return (
                      <li key={tool} className={styles.tool} data-stagger style={stagger(toolIndex + 3)}>
                        {logo && (
                          <img
                            src={logo.src}
                            alt=""
                            aria-hidden="true"
                            width={logo.size}
                            height={logo.size}
                            loading="lazy"
                            decoding="async"
                            draggable={false}
                            className={`${styles.toolIcon} ${logo.lightenOnDark ? styles.lightIcon : ""} ${logo.size === 17 ? styles.photoshopIcon : ""}`}
                            onError={(event) => handleIconError(event, logo.fallbackSrc)}
                          />
                        )}
                        <span className={styles.toolName}>{tool}</span>
                      </li>
                    );
                  })}
                </ul>
              </article>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
