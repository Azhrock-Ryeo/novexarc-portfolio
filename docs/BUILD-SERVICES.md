# How We Build & Our Services — implementation notes

## What was used

The wording, grouping, ordering, palette, and hierarchy come from the Figma code supplied in this conversation. The latest starter and its supplied patches were reopened before editing. This patch changes only the capability data IDs and the two requested section components/styles; it does not rebuild the page or touch the interactive Earth.

### How We Build

1. Web & Product — React, Next.js, Vue.js, Svelte, TypeScript, Flutter.
2. Backend & APIs — Node.js, Python, Java, PHP, Laravel, Go.
3. Data & Databases — PostgreSQL, MySQL, MongoDB.
4. Cloud & Delivery — Docker, Kubernetes, Git, GitHub, Linux, npm.
5. Design & Prototyping — Figma, VS Code, Android Studio, Unity, Godot, Photoshop.

All five descriptions and all 27 technology names are preserved. These represent advertised capabilities, not packages to install in the portfolio. No tools were silently recategorized.

### Our Services

1. Websites & Web Apps.
2. UI/UX & Product Design.
3. Deployment & Maintenance.

The three descriptions are read from the existing `src/data/services.ts`. No new service claims, links, or submission behavior are introduced. The first row's purple emphasis is visual only; it is not a selected or clickable accordion panel.

## Responsibilities

| File | Responsibility |
| --- | --- |
| `src/data/capabilities.ts` | Capability titles, descriptions, stable IDs, and technology labels. |
| `src/data/services.ts` (unchanged) | Service numbers, titles, descriptions. |
| `BuildProcessSection.tsx` | Section heading, data-driven capability cards and technology lists. |
| `BuildProcessSection.module.css` | Capability grid, card styling, and responsive design row. |
| `ServicesSection.tsx` | Accessible numbered service list. |
| `ServicesSection.module.css` | Service rows, dividers, emphasis, and responsive stacking. |
| `HomePage.tsx` (unchanged) | Places both sections directly after Purpose/Earth. |

Keep capability IDs stable when editing visible titles. `design-prototyping` is the ID used to make the design card span both desktop columns. This does not depend on the visible card title or its position in the array.

## Layout

The existing shared Container is reused. Its padding/width is overridden only inside these sections so other pages do not change. At a 1446px viewport the inner content width is 1270px with 88px side gutters, following the reference. Larger viewports keep a centered reading width. The full-width hero is not changed.

At 60rem (960px with the default root size), the capability grid has two equal columns and the design card spans both. Service rows use a number/title/description layout with vertical dividers. Below that, both sections use one-column content flow. On small phones, service descriptions sit beneath the title and number, separated by a horizontal divider.

The desktop cards have minimum heights (264px capability cards, 220px design card, 176px services), not fixed clipping heights. Text can grow and wrap. Technology lists wrap onto additional lines. No section uses `100vh`, nested scrolling, or absolute positions.

The original color values are local to the module CSS. Notable values: background `#000`, capability surface `#151020`, magenta `#cb30e0`, and first service surface `#24163d`.

## Animation scope

The previous starter attached `data-reveal` and `data-space-card` to these sections. Those hooks are omitted here because the agreed focus is completing the Home page without adding polish. This does not modify the shared effects stylesheet, the page's global motion toggle, or effects elsewhere.

## Assets and typography

Exact Figma technology logo PNGs remain unavailable. This patch intentionally uses existing text labels, with no external logo requests or invented icon files. The font stack remains the existing `Space Grotesk`, Arial, Helvetica, sans-serif. No font asset is distributed. The previews use Arial fallback and are not claimed to be pixel-perfect Figma renders.

## Validation performed

- Transpiled the actual two section components, their shared Container, and data modules with locally installed TypeScript 5.8.3; no syntax diagnostics.
- Parsed both CSS modules with PostCSS.
- Ran strict TypeScript checks on the two data modules.
- Rendered the actual section code in an isolated browser harness using locally available React 16.0.0/ReactDOM 16.0.1, with the current fallback font and normalized page styles. This test harness is not shipped or added to project dependencies.
- Verified 13 widths: 320, 360, 390, 430, 600, 768, 959, 960, 1024, 1280, 1446, 1920, 2560px.
- At each width: no horizontal page overflow, no text clipping, five capability cards, 27 labels, three services, valid unique heading references, correct first-row emphasis, and no new active animations.
- At desktop widths: two rows of paired cards and one full-width design row.
- At narrow widths: one-column layout.
- At 390px with a 24px root font size: no page overflow or clipped text.
- Verified the existing Home source places Purpose before Build before Services.
- Compared source/assets against the supplied patch baseline: all paths outside this patch are unchanged.

## Not verified here

The complete React 19/Vite application build and its integrated browser rendering could not be run because the npm registry hostname was unreachable and project dependencies were not installed. The isolated test is not a substitute for `npm run typecheck` and `npm run build` in the real project. No claim of deployment, remote Git changes, or exact Figma pixel matching is made.

## Reference documentation

Vite CSS modules: https://vite.dev/guide/features#css-modules
CSS grid sizing: https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/minmax

These references informed implementation mechanics only. Company copy and visual values were not replaced with web research.
