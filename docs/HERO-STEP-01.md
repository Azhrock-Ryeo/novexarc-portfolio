# Home hero — implementation notes

## Scope

This step implements the shared navigation, the layered Home hero, and the first
brand ribbon. The Home page no longer starts with a structure-preview heading or
banner. Other pages retain a development-status notice. The rest of Home, all
project data, the footer, route definitions, dependencies, and Git history are
unchanged.

The supplied Figma reference is desktop-only. The phone arrangement is an
implementation adaptation, not an approved mobile Figma design. Full visual
parity is not claimed: final fonts and the rest of the page are still pending.

## Small component map

```text
SiteLayout.tsx
  SiteHeader.tsx             Shared navigation; no menu library or extra state
  HomePage.tsx
    HeroSection.tsx         Wordmark + static astronaut
      HeroSection.module.css
    BrandRibbon.tsx         First ribbon only; no marquee
    ...existing sections
  SiteFooter.tsx             Unchanged in this step
```

`HomePage.tsx` decides the section order. `HeroSection.tsx` decides which images
are used. `HeroSection.module.css` owns the layered composition. `BrandRibbon.tsx`
displays the ribbon. Shared styles and the navigation continue to use the
starter's Tailwind setup.

## New files

- `src/components/BrandRibbon.tsx`
- `src/pages/home/sections/HeroSection.tsx`
- `src/pages/home/sections/HeroSection.module.css`
- `public/images/home/novexarc-wordmark.png`
- `public/images/home/novexarc-ribbon.png`
- `public/images/home/astronaut-poster.webp`
- This document.

## Supplied assets and their treatment

| Supplied file | Use in this step |
| --- | --- |
| `Frame 7.png` | Copied byte-for-byte to `novexarc-wordmark.png`. Contains the complete wordmark, including the galaxy-filled X. |
| `Hero.png` | Copied byte-for-byte to `novexarc-ribbon.png`. This is the narrow ribbon, not the main hero image. |
| `novexarc_astronaut_blackhole_transparent.webm` | Its first video frame was decoded to RGBA and saved as the static, lossless `astronaut-poster.webp`. |
| `novexarc_astronaut_blackhole_20s.mp4` | Inspected as a supplied alternative video, but not used or included in this static step. |

Both supplied videos report 1440 x 1080 pixels, 30 fps, and a 20-second duration.
The WebM contains an alpha-mode flag; decoding with libvpx-vp9 also verified an
actual non-constant alpha channel. The MP4 reports H.264/yuv420p. No video format
compatibility or loop quality claim is made here, because playback is outside
this step's scope.

The original videos remain available in the conversation and should be retained
for the later animation stage. They are not copied into this patch, fetched by
the page, or added to Git automatically. There is no video element, autoplay,
marquee, parallax, scroll reveal, keyframe, or timed transition in the patch.

The wordmark PNG is 1756 x 661, but its visible content occupies x=17, y=109,
w=1411, h=274. CSS accounts for its asymmetric transparent padding. The image
itself is not cropped, redrawn, recolored, or stretched. Do not add separate NOVE
and ARC text layers: the uploaded image already contains those letters.

The static astronaut is 1440 x 1080. The WebP was saved losslessly and verified
pixel-for-pixel against the decoded RGBA frame. No artwork was generated or
retouched. The first ribbon is 1448 x 59. On narrow screens, the decorative ribbon
is centered and clipped horizontally rather than squashed to unreadable height.

Source-copy SHA-256 checks:

```text
novexarc-wordmark.png
489516815d9415c1039faa9354ced59a4d1d155b51193fcc5e059f2e55ab7cec

novexarc-ribbon.png
c9aac6be7af473cca74c3215223db56c1ae642025078722e633a56ee4f2c5376
```

## Layout controls

`HeroSection.module.css` is the only new custom stylesheet. It is a small scoped
CSS Module for the image layers, not a new styling framework or dependency.

| Setting | Where | Meaning |
| --- | --- | --- |
| Desktop stage | `.stage` | Max width 1446px and aspect ratio 1446 / 910 from the supplied desktop code. |
| Wordmark height on page | `.wordmark` `top` | Vertical position of the visible wordmark. |
| Astronaut size | `.astronaut` `width` | 57.68% on desktop, approximately the supplied 834 / 1446 ratio. |
| Phone composition | Final media query | Taller stage and larger astronaut; keeps the wordmark readable. |

The `translateX(-50%)` in the stylesheet centers the astronaut. It is a static
positioning transform, not animation.

Navigation links remain visible on phones on a second row; no hamburger-menu
state is needed. The layout allows wrapping when text is enlarged. The Contact us
link uses the existing Home contact section and route/hash handling. The existing
focus outline remains on interactive controls. Route changes focus the main
content rather than drawing an outline around the large image heading.

The CSS image paths use `import.meta.env.BASE_URL` and files under
`public/images/home`. The source keeps image paths and displayed names simple.
The starter's font fallback remains unchanged; no font files are bundled or
external font requests introduced.

## Validation performed

- 23 TS/TSX source files in the patched starter passed syntax transpilation with
  the available TypeScript 5.8.3 compiler. This is not a full typecheck.
- New relative component/CSS imports and public image paths were checked locally.
- Both original PNG copies matched their sources byte-for-byte.
- The derived WebP matched the decoded source frame pixel-for-pixel.
- A static HTML fixture was rendered directly from the new Header, Hero, Ribbon,
  and existing Container component markup, using the available Tailwind 4.1.10
  compiler and the actual hero CSS. Link components were represented as ordinary
  anchors; React Router was not running in that fixture.
- Chromium layout checks passed at 320, 375, 390, 640, 768, 1024, 1446, and 1920
  pixels wide: images decoded, links stayed within the viewport, one h1 was
  present, no horizontal page overflow, no video elements, and no running
  animations.
- A separate 320px-width check with 200% root font size found no horizontal
  overflow or overlapping brand/contact links.

## Validation not performed

The npm registry hostname could not be resolved from the authoring environment.
The actual declared React/Vite dependencies could not be installed here, so a
full `npm run typecheck`, `npm run build`, live React navigation check, and
production bundle check were not completed. The static preview is not a Vite
application test. The available fixture compiler may differ from the user's
installed Tailwind version. Run the project checks locally before committing.

No live local files or GitHub files were changed by the assistant. This patch
must be applied to the user's existing project. Other page styling, footer
artwork, additional ribbon assets, the Home introduction/planet, project facts,
and animations are deliberately outside this update.

## References

- Vite: Static Asset Handling — https://vite.dev/guide/assets
- Vite: Public Base Path — https://vite.dev/guide/build#public-base-path
- Tailwind: Responsive Design — https://tailwindcss.com/docs/responsive-design
