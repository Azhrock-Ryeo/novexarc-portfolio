# Home portfolio: editing guide

## Section order

Services → existing moving ribbon → Creation → Architecture → existing moving
ribbon → existing Contact CTA → approved name-origin section.

## Responsibilities

| File | Responsibility |
|---|---|
| src/pages/home/HomePage.tsx | Section order and existing global motion state |
| src/pages/home/sections/PortfolioSection.tsx | Creation / Architecture markup and category links |
| src/pages/home/sections/PortfolioSection.module.css | Layout and responsive spacing |
| src/data/homePortfolioMedia.ts | Approved image paths; null until each export is available |
| src/data/projects.ts (unchanged) | Project names, summaries, featured selection |
| src/data/designs.ts (unchanged) | Design names and summaries |

Only projects whose existing featured field is true appear on Home. Premium
Coffee remains in the project catalog; this patch does not promote or delete it.

## Connect the original artwork

1. Export the clean source images from Figma. Do not export the whole browser
   window or include Figma handles, annotations, toolbars, or text that the
   component already renders.
2. Save them inside public/images/portfolio/. Suggested names are:
   agora-cover.png, stockkernel-cover.png, seoulform-desktop.png,
   seoulform-mobile.png. Those files are NOT bundled in this patch.
3. In src/data/homePortfolioMedia.ts, replace the corresponding null entry.

Example for a real exported AGORA file:

```ts
export const creationCovers: Record<string, PortfolioImage | null> = {
  agora: {
    src: "images/portfolio/agora-cover.png",
    alt: "AGORA project cover",
  },
  stockkernel: null,
};
```

Example when both actual SEOULFORM exports are available:

```ts
export const architecturePreviews: Record<string, DesignPreview> = {
  seoulform: {
    desktop: {
      src: "images/portfolio/seoulform-desktop.png",
      alt: "SEOULFORM desktop e-commerce interface",
    },
    mobile: {
      src: "images/portfolio/seoulform-mobile.png",
      alt: "SEOULFORM mobile e-commerce interface",
    },
  },
};
```

Keep missing exports null. Missing keys also display the pending state; they do
not cause 404 image requests. A configured image that fails displays an explicit
load-error message instead of a broken-image icon. Paths are local to public/;
the component adds the existing Vite BASE_URL. No external image host is used.

The image slots currently use object-fit: contain so supplied artwork is not
silently cropped or stretched. Exact crop and geometry should be checked against
the design once the actual exports can be inspected.

## Layout rules

The local `.section > .container` rule uses width: 100%, max-width: none,
and padding-inline: 6.1%. It does not change the shared Container component.
There is no fixed 1446px-wide ceiling, no 100vw sizing, and no absolute-positioned
text. Cards use a two-column split at 60rem and stack below it. Narrow layouts
and enlarged text may wrap; the desktop canvas is not shrunk into a phone.

## Known visual gaps

The connected Figma account could not read the design file (access denied).
The uploaded new-source filenames for the covers/SEOULFORM were absent from the
available archives. The old novex.zip contains real software screenshots, but
they were not substituted for the new black-hole covers or fashion-design UI.
This patch implements the available source content and a responsive initial
layout, not a verified pixel-for-pixel copy of the missing PortfolioSection.

## References used for implementation

- Vite public assets: https://vite.dev/guide/assets#the-public-directory
- React Router Link: https://reactrouter.com/api/components/Link

No dependency version or build configuration was changed.
