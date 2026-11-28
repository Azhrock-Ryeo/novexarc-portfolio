# Validation — homepage artwork update

## Passed

- TypeScript syntax/transpilation checks for changed TS/TSX files.
- Strict TypeScript semantic checks for the three changed data modules.
- PostCSS syntax parsing and CSS-module class-reference checks.
- Relative source import resolution against a reconstructed copy of the supplied
  starter plus all patches up through Creation & Architecture.
- All seven new image files match the uploads byte-for-byte (SHA-256).
- Three unique featured project slugs in order: agora, premium, stockkernel.
- All five project/design image paths resolve to real local assets.
- Existing project/overview route patterns are used; no new route or fake live demo.
- Source comparisons confirm the astronaut, Earth rotation hook/physics, ribbon,
  HomePage, company data, How We Build, Services, icon mapping, and navigation
  files were not changed.

## Isolated browser layout checks

Chromium rendered HTML directly from the changed TSX with its actual CSS Modules.
To make this possible without dependency packages, the fixture renderer stubs React
hooks and renders Router Links as anchors. **It is not a running React application.**

Network navigation is blocked by this environment. Only test-fixture images were
embedded from the real local bytes; production code uses normal local asset paths.
The fixture shows the Earth poster. No Earth playback or input-physics claim is
made by this browser test.

Three fixtures (portfolio, Purpose, introduction) were checked at 15 widths:
320, 360, 390, 540, 700, 767, 768, 960, 1024, 1280, 1446, 1649, 1920, 2560, 3440.
Each was checked with 16px and 20px root text: 90 layout cases.

Passed checks: expected styles applied, images loaded, no horizontal page overflow,
no text outside the viewport, and both portfolio sections share 6.1% left alignment.
Desktop and mobile screenshots were visually inspected, including the mobile
SEOULFORM artwork, the project ordering, and the Earth/galaxy composite.

The original Purpose heading intentionally extends slightly past its paragraph
column on desktop but stays within the section/viewport. This existing typography
was not changed. The test distinguishes that from actual clipped text.

## Not verified / remaining local checks

The complete React/Vite typecheck, production build, client-side navigation,
existing animation controls, and runtime integration were NOT run. Node dependency
packages are absent and registry.npmjs.org cannot be resolved in this environment.
No dependency versions were changed to work around that restriction.

Run locally, separately:

```powershell
npm run typecheck
npm run build
```

Then check the homepage at desktop and mobile widths, all project links, Earth
pause/drag/release, the astronaut video, and ribbon motion. The existing project
route pages still mark their full case studies as pending migration.
