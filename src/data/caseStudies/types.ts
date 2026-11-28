/**
 * One case study. The text in agora.ts, premium.ts and stockkernel.ts is
 * carried over from the original NOVEx case-study files; the page layout is in
 * src/pages/project/. Image paths are relative to public/.
 */
export type CaseStudy = {
  slug: string;
  /** This project's own accent colours, used for labels, numbers and highlights on its page. */
  accent: { primary: string; secondary: string; tertiary: string };
  hero: {
    kicker: string;
    name: string;
    subtitle: string;
    tagline: string;
    lead: string;
    description: string;
    status: string;
    image: string;
    imageAlt: string;
  };
  metaCards: { label: string; value: string; lines?: string[]; tags?: string[] }[];
  techStack: string[];
  problem: {
    title: string;
    body: string;
    painPoints: string[];
    goalsIntro: string;
    goals: { title: string; body: string }[];
  };
  architecture: {
    title: string;
    lead: string;
    tiers: { num: string; title: string; body: string; stack: string[]; hosted: string }[];
    pipeline: string[];
    realtime: { title: string; body: string; events: string[]; footnote: string };
  };
  dataModel: {
    title: string;
    lead: string;
    domains: { num: string; title: string; body: string; facts: string[]; rule: string; wide?: boolean }[];
  };
  modules: {
    title: string;
    lead: string;
    /** Leave `image` out when there is no screenshot of that module yet. */
    items: { num: string; title: string; body: string; tag: string; image?: string }[];
  };
  security: { title: string; lead: string; items: { label: string; body: string }[] };
  /** Sprint roadmap, or the decisions/standards that took its place. */
  process: {
    eyebrow: string;
    title: string;
    lead: string;
    items: { name: string; desc: string; when?: string; tickets?: number }[];
  };
  postMortem: {
    eyebrow: string;
    title: string;
    lead: string;
    incidents: { num: string; title: string; symptom: string; cause: string; fix: string; resolved: string }[];
  };
  outcome: {
    tag: string;
    title: string;
    body: string;
    checks: string[];
    statLabel: string;
    statValue: string;
    statSub: string;
  };
};
