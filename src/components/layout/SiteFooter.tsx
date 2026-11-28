import { Link } from "react-router-dom";
import { site } from "../../data/site";
import styles from "./SiteFooter.module.css";
import { mediaBase } from "../../lib/media";

// Reuse the original PNG already used by the Home hero. BASE_URL also supports
// deployments under a subdirectory. No remote image or font service is needed.
const wordmark = `${mediaBase}images/home/novexarc-wordmark.png`;

export function SiteFooter() {
  const year = new Date().getFullYear();
  const taglineLines = site.tagline.split(". ");

  const handleBackToTop = () => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let motionPaused = document.documentElement.dataset.novexMotion === "paused";

    // The Home motion setting persists when the visitor opens another route.
    // Storage may be unavailable in private or restricted browsing contexts.
    try {
      motionPaused ||= window.sessionStorage.getItem("novexarc-motion") === "paused";
    } catch { /* The current page setting and OS preference still apply. */ }

    // Move keyboard focus to the start, not just the visual scroll position.
    const target = document.querySelector<HTMLElement>("header a[href]")
      ?? document.getElementById("main-content");
    target?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: reducedMotion || motionPaused ? "instant" : "smooth" });
  };

  return (
    <footer className={styles.footer} aria-label="Site footer">
      <div className={styles.container}>
        <div className={styles.information}>
          <div className={styles.identity}>
            <p className={styles.tagline}>
              {taglineLines.map((line, index) => (
                <span key={`${index}-${line}`}>
                  {line}{index < taglineLines.length - 1 ? "." : ""}
                </span>
              ))}
            </p>
            <a className={styles.email} href={`mailto:${site.email}`}>
              {site.email}
            </a>
          </div>

          <div className={styles.explore}>
            <h2 id="footer-explore-heading" className={styles.label}>Explore</h2>
            <nav aria-labelledby="footer-explore-heading">
              <ul className={styles.links}>
                {site.navigation.map((item) => (
                  <li key={item.to}>
                    <Link className={styles.link} to={item.to}>{item.label}</Link>
                  </li>
                ))}
              </ul>
            </nav>
            <p className={styles.caption}>Digital products. Thoughtful experiences.</p>
          </div>
        </div>

        <div className={styles.utilities}>
          <p className={styles.copyright}>
            © {year} {site.name} Systems. All rights reserved.
          </p>
          <button type="button" className={styles.backToTop} onClick={handleBackToTop}>
            Back to top <span aria-hidden="true">↑</span>
          </button>
        </div>
      </div>

      {/* A CSS window removes only the export's empty margins. The actual
          wordmark pixels, including the galaxy-filled X, remain unchanged. */}
      <div className={styles.wordmark}>
        <img
          className={styles.wordmarkImage}
          src={wordmark}
          alt={site.name}
          width={1756}
          height={661}
          loading="lazy"
          decoding="async"
          draggable={false}
        />
      </div>
    </footer>
  );
}
