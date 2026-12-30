import type { CaseStudy } from "./types";
import { agora } from "./agora";
import { premium } from "./premium";
import { stockkernel } from "./stockkernel";
import { tindahra } from "./tindahra";

export type { CaseStudy } from "./types";

/** Keyed by the same slug as projects.ts, so /creation/<slug> finds its case study. */
export const caseStudies: Record<string, CaseStudy | undefined> = { tindahra, agora, premium, stockkernel };
