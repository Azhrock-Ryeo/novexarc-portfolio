import { useEffect, useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import { Link, useParams } from "react-router-dom";
import { MotionPage } from "../../components/motion/MotionPage";
import { SplitText, stagger } from "../../components/motion/SplitText";
import { PageCTA } from "../../components/page/PageCTA";
import { caseStudies } from "../../data/caseStudies";
import { useContent, useText } from "../../lib/content";
import { creationPage } from "../../data/pages";
import { NotFoundPage } from "../NotFoundPage";
import styles from "./ProjectPage.module.css";
import { mediaBase } from "../../lib/media";

const assetUrl = (src: string) => `${mediaBase}${src.replace(/^\/+/, "")}`;

// The sections of a case study, in order. `id` is the in-page address (#architecture).
const sections = [
  { id: "problem", label: "Problem" },
  { id: "architecture", label: "Architecture" },
  { id: "data", label: "Data" },
  { id: "modules", label: "Modules" },
  { id: "security", label: "Security" },
  { id: "process", label: "Process" },
  { id: "lessons", label: "Lessons" },
  { id: "outcome", label: "Outcome" },
] as const;

type SectionId = (typeof sections)[number]["id"];

function Section({ id, eyebrow, title, lead, children }: { id: SectionId; eyebrow: string; title: string; lead?: string; children: ReactNode }) {
  const number = String(sections.findIndex((section) => section.id === id) + 1).padStart(2, "0");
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

/** A full case study, at /creation/<slug>. The words come from src/data/caseStudies/. */
export function ProjectPage() {
  const { slug } = useParams();
  const { projects } = useContent();
  const cta = useText("creation.cta", creationPage.cta);
  const project = projects.find((item) => item.slug === slug);
  const study = slug ? caseStudies[slug] : undefined;
  const [zoomed, setZoomed] = useState<{ src: string; title: string } | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  // The enlarged screenshot uses the browser's own dialog: Esc closes it and focus returns.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (zoomed && !dialog.open) dialog.showModal();
    if (!zoomed && dialog.open) dialog.close();
  }, [zoomed]);

  if (!project || !study) return <NotFoundPage />;

  const position = projects.findIndex((item) => item.slug === project.slug);
  const next = projects[(position + 1) % projects.length];
  const accent = { "--a1": study.accent.primary, "--a2": study.accent.secondary, "--a3": study.accent.tertiary } as CSSProperties;
  const { hero } = study;

  return (
    <MotionPage>
      <article className={styles.page} style={accent}>
        {/* ---- Opening ---- */}
        <header className={styles.hero}>
          <div className={styles.heroGlow} aria-hidden="true" />
          <div className={styles.heroTop} data-reveal>
            <Link to="/creation" className={styles.back}><span aria-hidden="true">←</span> Creation</Link>
            <p className={styles.status}>{hero.status}</p>
          </div>
          <p className={styles.kicker} data-reveal data-reveal-delay="100">{hero.kicker}</p>
          <h1 tabIndex={-1} className={styles.name} data-reveal="group"><SplitText parts={[{ text: hero.name }]} /></h1>
          <p className={styles.subtitle} data-reveal data-reveal-delay="350">{hero.subtitle}</p>
          <div className={styles.heroColumns}>
            <div data-reveal data-reveal-delay="450">
              <p className={styles.tagline}>{hero.tagline}</p>
              <p className={styles.lead}>{hero.lead}</p>
            </div>
            <div data-reveal data-reveal-delay="550">
              <p className={styles.description}>{hero.description}</p>
            </div>
          </div>

          <div data-reveal="group">
            <button type="button" className={styles.heroShot} data-wipe
              onClick={() => setZoomed({ src: hero.image, title: hero.name })} aria-label={`Enlarge the ${hero.name} screenshot`}>
              <img src={assetUrl(hero.image)} alt={hero.imageAlt} width={1600} height={900} fetchPriority="high" />
            </button>
          </div>

          <ul className={styles.stack} aria-label="Technology stack" data-reveal="group">
            {study.techStack.map((tool, index) => <li key={tool} data-stagger style={stagger(index)}>{tool}</li>)}
          </ul>

          <dl className={styles.meta}>
            {study.metaCards.map((card, index) => (
              <div key={card.label} className={styles.metaCard} data-space-card data-reveal data-reveal-delay={index * 90}>
                <dt>{card.label}</dt>
                <dd>
                  <strong>{card.value}</strong>
                  {card.lines?.map((line) => <span key={line}>{line}</span>)}
                  {card.tags && <span className={styles.metaTags}>{card.tags.map((tag) => <em key={tag}>{tag}</em>)}</span>}
                </dd>
              </div>
            ))}
          </dl>
        </header>

        {/* ---- Section links, pinned while reading ---- */}
        <nav className={styles.toc} aria-label="Case study sections">
          <ul>
            {sections.map((section) => <li key={section.id}><a href={`#${section.id}`}>{section.label}</a></li>)}
          </ul>
        </nav>

        <Section id="problem" eyebrow="The problem" title={study.problem.title} lead={study.problem.body}>
          <div className={styles.split}>
            <ul className={styles.pains} data-reveal="group">
              {study.problem.painPoints.map((pain, index) => <li key={pain} data-stagger style={stagger(index)}>{pain}</li>)}
            </ul>
            <p className={styles.intro} data-reveal>{study.problem.goalsIntro}</p>
          </div>
          <div className={styles.grid4}>
            {study.problem.goals.map((goal, index) => (
              <div key={goal.title} className={styles.card} data-space-card data-reveal data-reveal-delay={index * 90}>
                <p className={styles.cardNumber}>{String(index + 1).padStart(2, "0")}</p>
                <h3>{goal.title}</h3>
                <p>{goal.body}</p>
              </div>
            ))}
          </div>
        </Section>

        <Section id="architecture" eyebrow="System architecture" title={study.architecture.title} lead={study.architecture.lead}>
          <div className={study.architecture.tiers.length === 3 ? styles.grid3 : styles.grid4}>
            {study.architecture.tiers.map((tier, index) => (
              <div key={tier.num} className={styles.card} data-space-card data-reveal="group">
                <p className={styles.cardNumber} data-stagger style={stagger(index)}>{tier.num}</p>
                <h3 data-stagger style={stagger(index + 1)}>{tier.title}</h3>
                <p data-stagger style={stagger(index + 2)}>{tier.body}</p>
                <ul className={styles.facts} data-stagger style={stagger(index + 3)}>
                  {tier.stack.map((item) => <li key={item}>{item}</li>)}
                </ul>
                <p className={styles.rule} data-stagger style={stagger(index + 4)}>Hosted: {tier.hosted}</p>
              </div>
            ))}
          </div>
          <div className={styles.flow}>
            <div data-reveal="group">
              <p className={styles.label}>Every request passes through</p>
              <ol className={styles.pipeline}>
                {study.architecture.pipeline.map((step, index) => (
                  <li key={step} data-stagger style={stagger(index * 2)}><span>{index + 1}</span>{step}</li>
                ))}
              </ol>
            </div>
            <div className={styles.realtime} data-reveal>
              <p className={styles.label}>Real time</p>
              <h3>{study.architecture.realtime.title}</h3>
              <p>{study.architecture.realtime.body}</p>
              <pre><code>{study.architecture.realtime.events.join("\n")}</code></pre>
              <p className={styles.rule}>{study.architecture.realtime.footnote}</p>
            </div>
          </div>
        </Section>

        <Section id="data" eyebrow="Data architecture" title={study.dataModel.title} lead={study.dataModel.lead}>
          <div className={styles.grid2}>
            {study.dataModel.domains.map((domain, index) => (
              <div key={domain.num} className={`${styles.card} ${domain.wide ? styles.wide : ""}`} data-space-card data-reveal data-reveal-delay={(index % 2) * 100}>
                <p className={styles.cardNumber}>{domain.num}</p>
                <h3>{domain.title}</h3>
                <p>{domain.body}</p>
                <ul className={styles.facts}>{domain.facts.map((fact) => <li key={fact}>{fact}</li>)}</ul>
                <p className={styles.rule}>{domain.rule}</p>
              </div>
            ))}
          </div>
        </Section>

        <Section id="modules" eyebrow="Core modules" title={study.modules.title} lead={study.modules.lead}>
          <div className={styles.modules}>
            {study.modules.items.map((module) => (
              <div key={module.num} className={styles.module} data-space-card data-reveal="group">
                {module.image && (
                  <button type="button" className={styles.shot} data-wipe
                    onClick={() => setZoomed({ src: module.image!, title: module.title })} aria-label={`Enlarge the ${module.title} screenshot`}>
                    <img src={assetUrl(module.image)} alt={`${hero.name}: ${module.title}`} loading="lazy" decoding="async" />
                  </button>
                )}
                <div className={styles.moduleCopy}>
                  <p className={styles.cardNumber} data-stagger style={stagger(2)}>{module.num}</p>
                  <h3 data-stagger style={stagger(3)}>{module.title}</h3>
                  <p data-stagger style={stagger(4)}>{module.body}</p>
                  <p className={styles.tag} data-stagger style={stagger(5)}>{module.tag}</p>
                </div>
              </div>
            ))}
          </div>
        </Section>

        <Section id="security" eyebrow="Security" title={study.security.title} lead={study.security.lead}>
          <ul className={styles.security} data-reveal="group">
            {study.security.items.map((item, index) => (
              <li key={item.label} data-stagger style={stagger(index)}><strong>{item.label}</strong><span>{item.body}</span></li>
            ))}
          </ul>
        </Section>

        <Section id="process" eyebrow={study.process.eyebrow} title={study.process.title} lead={study.process.lead}>
          <ol className={styles.timeline}>
            {study.process.items.map((item, index) => (
              <li key={item.name} data-reveal data-reveal-delay={index * 70}>
                <span className={styles.dot} aria-hidden="true" />
                <div>
                  <h3>{item.name}</h3>
                  <p>{item.desc}</p>
                </div>
                {(item.when || item.tickets !== undefined) && (
                  <p className={styles.when}>
                    {item.when && <span>{item.when}</span>}
                    {item.tickets !== undefined && <strong>{item.tickets} tickets</strong>}
                  </p>
                )}
              </li>
            ))}
          </ol>
        </Section>

        <Section id="lessons" eyebrow={study.postMortem.eyebrow} title={study.postMortem.title} lead={study.postMortem.lead}>
          <div className={styles.grid3}>
            {study.postMortem.incidents.map((incident, index) => (
              <div key={incident.num} className={styles.card} data-space-card data-reveal data-reveal-delay={index * 90}>
                <p className={styles.cardNumber}>{incident.num}</p>
                <h3>{incident.title}</h3>
                <dl className={styles.incident}>
                  <dt>Symptom</dt><dd>{incident.symptom}</dd>
                  <dt>Cause</dt><dd>{incident.cause}</dd>
                  <dt>Fix</dt><dd>{incident.fix}</dd>
                </dl>
                <p className={styles.rule}>{incident.resolved}</p>
              </div>
            ))}
          </div>
        </Section>

        <section id="outcome" className={styles.outcome} aria-labelledby="outcome-heading">
          <div className={styles.outcomeCard} data-reveal="group">
            <div>
              <p className={styles.eyebrow} data-stagger style={stagger(0)}>{study.outcome.tag}</p>
              <h2 id="outcome-heading" className={styles.sectionTitle} data-stagger style={stagger(1)}>{study.outcome.title}</h2>
              <p className={styles.sectionLead} data-stagger style={stagger(2)}>{study.outcome.body}</p>
              <ul className={styles.checks} data-stagger style={stagger(3)}>
                {study.outcome.checks.map((check) => <li key={check}>{check}</li>)}
              </ul>
            </div>
            <div className={styles.stat} data-stagger style={stagger(4)}>
              <p>{study.outcome.statLabel}</p>
              <strong>{study.outcome.statValue}</strong>
              <p>{study.outcome.statSub}</p>
            </div>
          </div>
        </section>

        <Link to={`/creation/${next.slug}`} className={styles.next} data-reveal>
          <span>Next case study</span>
          <strong>{next.title} <span aria-hidden="true">→</span></strong>
          <em>{next.tagline}</em>
        </Link>
      </article>

      <PageCTA name="creation.cta" copy={cta} />

      <dialog ref={dialogRef} className={styles.zoom} onClose={() => setZoomed(null)}
        onClick={(event) => { if (event.target === event.currentTarget) setZoomed(null); }} aria-label={zoomed ? `${zoomed.title} screenshot` : undefined}>
        {zoomed && (
          <>
            <img src={assetUrl(zoomed.src)} alt={`${hero.name}: ${zoomed.title}`} />
            <button type="button" onClick={() => setZoomed(null)}>Close <span aria-hidden="true">✕</span></button>
          </>
        )}
      </dialog>
    </MotionPage>
  );
}
