import type { CaseStudy } from "./types";
import { agora } from "./agora";
import { premium } from "./premium";
import { stockkernel } from "./stockkernel";

export type { CaseStudy } from "./types";

/** Keyed by the same slug as projects.ts, so /creation/<slug> finds its case study. */
export const caseStudies: Record<string, CaseStudy | undefined> = { agora, premium, stockkernel };
