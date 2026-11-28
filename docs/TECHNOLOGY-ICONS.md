# Technology icons — scope and source notes

## Scope
Adds all 27 technology logos to the existing How We Build badges. Uses the
same category/label order, 16px logo boxes (17px for Photoshop) and a 7px
logo-to-label gap from the supplied Figma code. Existing card layout remains;
badges wrap naturally to accommodate the added icon width. Services and all
other sections, videos, animation logic, and content files are unchanged.

## Source distinction
The Figma code lists PNG imports, but those PNG bytes were not supplied.
The connected Figma account could not access the design. These are therefore
Devicon SVG versions of the same brands, not verified identical PNG exports.
Twenty-six logo paths were copied from novex/frontend/src/utils/constants.js
inside the supplied novex.zip. Photoshop was added from Devicon and its SVG
was inspected. No brand identities or capability labels have been invented.

https://github.com/devicons/devicon
https://devicon.dev

This patch uses online images, not bundled local image files. Requests first
use jsDelivr and retry the same file path on raw.githubusercontent.com once
when needed. These sources follow Devicon's default branch, as in the old
project, rather than a pinned revision. Both hosts require network access.
A blocked host or site Content Security Policy can prevent loading. If both
requests fail the text label remains and the broken-image marker is hidden.

GitHub and Unity's dark monochrome marks are shown as light silhouettes using
CSS on the dark cards; the rest retain the SVG colors. Logos are decorative
because the adjacent text already names each technology.

## Later switch to exact Figma artwork
In src/data/technologyIcons.ts, replace an icon's src and fallbackSrc with
the local approved asset path. The component, content list and layout need no
other changes. Keep aspect ratios with object-fit: contain.

## Ownership
Devicon identifies these product names and logos as property of their
respective owners, provided for identification. Display does not imply
endorsement. Observe each brand's applicable usage guidelines.
