import { useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import { Link, useParams } from "react-router-dom";
import { MotionPage } from "../../components/motion/MotionPage";
import { SplitText, stagger } from "../../components/motion/SplitText";
import { PageCTA } from "../../components/page/PageCTA";
import { useContent, useText } from "../../lib/content";
import { architecturePage } from "../../data/pages";
import { NotFoundPage } from "../NotFoundPage";
import styles from "./DesignPage.module.css";
import { mediaBase } from "../../lib/media";

const assetUrl = (src: string) => `${mediaBase}${src.replace(/^\/+/, "")}`;

function Section({ id, number, eyebrow, title, lead, children }: { id: string; number: string; eyebrow: string; title: string; lead?: string; children: ReactNode }) {
  return (
    <section id={id} className={styles.section} aria-labelledby={`${id}-heading`}>
      <header className={styles.sectionHeader} data-reveal="group">
        <p className={styles.eyebrow} data-stagger style={stagger(0)}><span>{number}</span> / {eyebrow}</p>
        <h2 id={`${id}-heading`} className={styles.sectionTitle} data-stagger style={stagger(1)}>{title}</h2>
        {lead && <p className={styles.sectionLead} data-stagger style={stagger(2)}>{lead}</p>}
      </header>
      {children}
    </section>
  );
}

/** Dark text on light swatches, light text on dark ones. */
function readableOn(hex: string) {
  const [r, g, b] = [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16));
  return (r * 299 + g * 587 + b * 114) / 1000 > 140 ? "#141312" : "#ffffff";
}

/**
 * A design study, at /architecture/<slug>: typography, colour, layout, and
 * every screen of one design. The words and image paths come from the
 * design's `study` in src/data/designs.ts. The opening and the screen
 * galleries sit on the design's own colours (its `theme`).
 */
export function DesignPage() {
  const { slug } = useParams();
  const { designs } = useContent();
  const cta = useText("architecture.cta", architecturePage.cta);
  const design = designs.find((item) => item.slug === slug);
  const [copied, setCopied] = useState("");
  if (!design?.study) return <NotFoundPage />;
  const { study } = design;
  const theme = { "--surface": design.theme.surface, "--ink": design.theme.ink, "--soft": design.theme.soft } as CSSProperties;
  const totalShare = study.colour.swatches.reduce((sum, swatch) => sum + swatch.share, 0);

  async function copyHex(hex: string) {
    try {
      await navigator.clipboard.writeText(hex);
      setCopied(hex);
      window.setTimeout(() => setCopied((current) => (current === hex ? "" : current)), 1600);
    } catch { /* Clipboard blocked: the value is still readable on the swatch. */ }
  }

  return (
    <MotionPage>
      <article className={styles.page} style={theme}>
        {/* ---- Opening, on the design's own colours ---- */}
        <header className={styles.hero}>
          <div className={styles.heroTop} data-reveal>
            <Link to="/architecture" className={styles.back}><span aria-hidden="true">←</span> Architecture</Link>
            <p className={styles.kind}>Design study</p>
          </div>
          <h1 tabIndex={-1} className={styles.name} data-reveal="group"><SplitText parts={[{ text: design.title }]} /></h1>
          <div className={styles.heroColumns}>
            <p className={styles.tagline} data-reveal data-reveal-delay="300">{design.tagline}</p>
            <div data-reveal data-reveal-delay="400">
              {study.overview.map((paragraph) => <p key={paragraph} className={styles.overview}>{paragraph}</p>)}
            </div>
          </div>
          <dl className={styles.facts} data-reveal="group">
            {study.facts.map((fact, index) => (
              <div key={fact.label} data-stagger style={stagger(index)}><dt>{fact.label}</dt><dd>{fact.value}</dd></div>
            ))}
          </dl>
          <div className={styles.heroShot} data-reveal="group">
            <img data-wipe src={assetUrl(study.desktop.sections[0].image)} alt={`${design.title} desktop home page, opening screen.`}
              width={study.desktop.sections[0].width} height={study.desktop.sections[0].height} fetchPriority="high" />
          </div>
        </header>

        <Section id="typography" number="01" eyebrow="Typography" title="The typefaces, and the job each one does." lead={study.typography.lead}>
          <div className={styles.faces}>
            {study.typography.faces.map((face, index) => (
              <div key={face.role + face.style} className={styles.face} data-space-card data-reveal data-reveal-delay={(index % 2) * 100}>
                <div className={styles.specimen} data-dark={face.dark ? "true" : undefined}>
                  <img src={assetUrl(face.sample)} alt={face.sampleAlt} loading="lazy" decoding="async" />
                </div>
                <div className={styles.faceCopy}>
                  <p className={styles.role}>{face.role}</p>
                  <h3>{face.face}</h3>
                  <p className={styles.style}>{face.style}</p>
                  <dl>
                    <dt>Used for</dt><dd>{face.usedFor}</dd>
                    <dt>Why it works</dt><dd>{face.why}</dd>
                  </dl>
                </div>
              </div>
            ))}
          </div>
        </Section>

        <Section id="colour" number="02" eyebrow="Colour" title="A palette with almost no colour in it." lead={study.colour.lead}>
          <div className={styles.proportion} role="img" aria-label="Roughly how much of the page each colour covers" data-reveal>
            {study.colour.swatches.map((swatch) => (
              <span key={swatch.hex} style={{ flexGrow: swatch.share / totalShare, background: swatch.hex }} />
            ))}
          </div>
          <ul className={styles.swatches}>
            {study.colour.swatches.map((swatch, index) => (
              <li key={swatch.hex} data-reveal data-reveal-delay={(index % 4) * 70}>
                <button type="button" className={styles.chip} style={{ background: swatch.hex, color: readableOn(swatch.hex) }}
                  onClick={() => copyHex(swatch.hex)} aria-label={`Copy ${swatch.name}, ${swatch.hex}`}>
                  <span>{copied === swatch.hex ? "Copied" : swatch.hex.toUpperCase()}</span>
                </button>
                <h3>{swatch.name}</h3>
                <p>{swatch.role}</p>
              </li>
            ))}
          </ul>
          <p className={styles.status} role="status" aria-live="polite">{copied && `${copied.toUpperCase()} copied.`}</p>
        </Section>

        <Section id="layout" number="03" eyebrow="Layout" title="Six decisions that shape every screen.">
          <div className={styles.principles}>
            {study.principles.map((principle, index) => (
              <div key={principle.title} className={styles.principle} data-space-card data-reveal data-reveal-delay={(index % 3) * 90}>
                <p className={styles.number}>{String(index + 1).padStart(2, "0")}</p>
                <h3>{principle.title}</h3>
                <p>{principle.body}</p>
              </div>
            ))}
          </div>
        </Section>

        {/* ---- The screens, back on the design's own colours ---- */}
        <section id="desktop" className={styles.gallery} aria-labelledby="desktop-heading">
          <header className={styles.sectionHeader} data-reveal="group">
            <p className={styles.eyebrow} data-stagger style={stagger(0)}><span>04</span> / Desktop</p>
            <h2 id="desktop-heading" className={styles.sectionTitle} data-stagger style={stagger(1)}>The home page, band by band.</h2>
            <p className={styles.sectionLead} data-stagger style={stagger(2)}>{study.desktop.lead}</p>
          </header>
          <ol className={styles.bands}>
            {study.desktop.sections.map((band, index) => (
              <li key={band.title} data-reveal="group">
                <div className={styles.bandCopy}>
                  <p className={styles.number} data-stagger style={stagger(0)}>{String(index + 1).padStart(2, "0")}</p>
                  <h3 data-stagger style={stagger(1)}>{band.title}</h3>
                  <p data-stagger style={stagger(2)}>{band.note}</p>
                </div>
                <img data-wipe src={assetUrl(band.image)} alt={`${design.title} desktop: ${band.title}.`} width={band.width} height={band.height} loading="lazy" decoding="async" />
              </li>
            ))}
          </ol>
          <a className={styles.fullLink} href={assetUrl(study.desktop.full)} target="_blank" rel="noreferrer" data-reveal>
            Open the full page as one image <span aria-hidden="true">↗</span>
          </a>
        </section>

        <section id="mobile" className={styles.gallery} aria-labelledby="mobile-heading">
          <header className={styles.sectionHeader} data-reveal="group">
            <p className={styles.eyebrow} data-stagger style={stagger(0)}><span>05</span> / Mobile</p>
            <h2 id="mobile-heading" className={styles.sectionTitle} data-stagger style={stagger(1)}>One purchase, eight screens.</h2>
            <p className={styles.sectionLead} data-stagger style={stagger(2)}>{study.mobile.lead} <span className={styles.swipeHint}>Swipe sideways to follow it.</span></p>
          </header>
          <ol className={styles.phones} tabIndex={0} aria-label="Mobile screens, in order" data-reveal>
            {study.mobile.screens.map((screen, index) => (
              <li key={screen.title}>
                <img src={assetUrl(screen.image)} alt={`${design.title} mobile: ${screen.title} screen.`} width={563} height={1150} loading="lazy" decoding="async" />
                <p className={styles.number}>{String(index + 1).padStart(2, "0")}</p>
                <h3>{screen.title}</h3>
                <p>{screen.note}</p>
              </li>
            ))}
          </ol>
        </section>

        <div className={styles.end}>
          <Link to="/architecture" className={styles.endLink} data-reveal>
            <span>Back to</span>
            <strong><span aria-hidden="true">←</span> All designs</strong>
          </Link>
        </div>
      </article>
      <PageCTA name="architecture.cta" copy={cta} />
    </MotionPage>
  );
}
