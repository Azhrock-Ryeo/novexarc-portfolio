# NOVEXARC — Company Content Update

This small patch applies the company wording approved in the conversation.
It does not redesign the homepage or add effects.

## What it does

- Replaces the old Built with Purpose paragraphs with the approved mission-led copy.
- Replaces the brand-origin placeholder with a readable name-explanation section.
- Keeps company wording together in src/data/company.ts.
- Retains the approved mission, vision, seven values, and six commitments in that
  data file for future use. Those supporting items are not extra homepage panels.

## Compatibility

This patch is based on the previously supplied novexarc-space-polish.zip, applied
after the earlier hero and interactive Earth updates. It is not based on a live
copy of your local computer or GitHub repository.

Save any newer local work before replacing files. If you have changed HomePage.tsx
or PurposeSection.tsx since that patch, use the manual merge instructions below
instead of replacing your changes.

## Installation

1. Open the extracted novexarc-company-content-update folder.
2. Merge its src and docs folders into your existing novexarc-portfolio folder.
3. Replace matching files; do not delete any existing folders.
4. Leave public, package.json, the lockfile, and .git untouched.
5. Refresh your existing Vite preview.
6. In a second terminal in the project directory, run:
   npm run typecheck
   npm run build

No dependencies or media are included in this patch.

## Source files

REPLACED:
- src/pages/home/HomePage.tsx
- src/pages/home/sections/PurposeSection.tsx

ADDED:
- src/data/company.ts
- src/pages/home/sections/BrandOriginSection.tsx

All other source files, styles, videos, image assets, animation hooks, and
interactions remain unchanged.

## Manual merge when you have newer edits

Copy company.ts and BrandOriginSection.tsx first.

In HomePage.tsx, add:
  import { BrandOriginSection } from "./sections/BrandOriginSection";

Replace only the SectionPlaceholder with id="brand-origin" with:
  <BrandOriginSection />

Do not remove the other placeholders or their import while they are still used.

In PurposeSection.tsx, add:
  import { company } from "../../../data/company";

Inside the existing copy div, replace its heading and five paragraphs with:
  <h2 id="purpose-heading">
    {company.purpose.heading} <span>{company.purpose.highlightedWord}</span>
  </h2>
  {company.purpose.paragraphs.map((paragraph) => (
    <p key={paragraph}>{paragraph}</p>
  ))}

Keep all existing video markup, hooks, buttons, class names, props, and events.

## Content boundaries

Source: the Company Foundation / Week 1 Planning Document dated June 27, 2026,
pasted by the user in the conversation, and the subsequent approved website copy.

- NOVEXARC remains the website display name.
- The source uses several company-name variants; this patch does not determine
  the formal company name or change footer/legal naming.
- The source explains NOVEx as "Next Generation Optimization through Versatile
  Engineering eXcellence". It does not establish a separate expansion for ARC,
  so the section does not invent one.
- The vision is presented as an aspiration, not an achieved recognition.
- Commitments are approved website wording, not verified delivery guarantees.

## Verification completed

- TypeScript/TSX syntax transpilation: all four patch source files passed.
- Relative import checks: 18 imports resolved against the assembled supplied source.
- Six content assertions passed, including paragraph count, extended meaning,
  the seven values in the approved order, six commitments, and aspirational vision.
- Confirmed that the existing Earth control markup is unchanged.
- Confirmed only HomePage.tsx and PurposeSection.tsx differ among existing source
  files; all existing styles and animation logic are unchanged.

Not performed: full dependency-based typecheck, Vite build, or browser rendering.
This patch has not been applied to your local working tree or pushed to GitHub.
Run the commands above and check both sections locally.

## Remaining homepage work

Selected Work, remaining lower ribbons, contact, and footer completion are not
part of this patch. Redesign and additional effects remain deferred.
