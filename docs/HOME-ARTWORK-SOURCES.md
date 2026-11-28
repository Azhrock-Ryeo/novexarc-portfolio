# Source map — homepage descriptions and assets

## Description basis

These are editorial summaries of the supplied historical case studies, not an
independent audit of the products or a claim that they are deployed today.

| Project | Original source in novex.zip | Fields used |
| --- | --- | --- |
| AGORA | `novex/frontend/configs/work/agora.content.js` | `hero.subtitle/description`, `problem.goals`, `modules.items` (POS, Inventory Catalog, Stock Management, Payments, Reports, User/RBAC, Audit Trail) |
| Premium Coffee Experience | `novex/frontend/configs/work/premium.content.js` | `hero.description`, `problem.goals`, `modules.items` (storefront, dual checkout, fulfillment, support inbox) |
| StockKernel | `novex/frontend/configs/work/stockkernel.content.js` | `hero.description`, `modules.items` (product/category management, stock, POS, scanner, payments, reports, audit) |
| SEOULFORM | Uploaded desktop/mobile exports and the user's Figma text | Fashion e-commerce interface exploration; editorial typography/photography; collection navigation; desktop/mobile layouts |

The old `.content.js` files were extracted and opened directly for this patch.
Neither the generated mockup nor the previous assistant's project summary was used
as the source of the product descriptions.

AGORA is described as a retail POS/inventory workspace with reporting, **not merely
an analytics dashboard**. Premium includes pickup/delivery and ordering features,
not just a coffee-themed visual design. StockKernel includes stock operations,
checkout, reporting, and audit history. No duplicate fourth project is created.

The historical sources contain technology and deployment claims that need separate
review. They were not copied into the new summary cards. We have not resolved the
previous conflict between the Figma tags and old project stacks in this patch.

## Asset mapping

| Uploaded image | Installed path | Usage |
| --- | --- | --- |
| Vivid Central Milky Way Column.png | `public/images/portfolio/milky-way-column.png` | One continuous Creation + Architecture background |
| pexels-renato-calsavara-51671778-8148893.jpg | `public/images/home/purpose-galaxy.jpg` | Purpose background; also fills the original Introduction image slot |
| agora-reports.png | `public/images/portfolio/agora-reports.png` | Featured AGORA card |
| Premium-Coffee-Experience.png | `public/images/portfolio/premium-coffee.png` | Premium lower card |
| stockkernel-POS.png | `public/images/portfolio/stockkernel-pos.png` | StockKernel lower card |
| SEOULFORM_Website (1)(1).png | `public/images/portfolio/seoulform-desktop.png` | Architecture desktop preview |
| SEOULFORM_MOBILE(1).png | `public/images/portfolio/seoulform-mobile.png` | Architecture mobile preview |

All seven image copies are byte-identical to the uploads. SHA-256 verification is
in `ASSET-INTEGRITY.json`. No font files or generated design mockups are included.

## Layout interpretation

The homepage reference shows a large featured project with two lower card slots.
The repeated StockKernel copies describe that layout; the three distinct uploaded
project screenshots now fill it as AGORA / Premium Coffee / StockKernel. This patch
does not adopt the four alternating rows from the mistakenly generated mockup.

The user called the second image the Purpose background, while its source name and appearance
also correspond to the original BrandIntroductionSection image slot. The same photo is wired
to both, explicitly, rather than silently changing the requested section or deleting
the interactive Earth. To use a different photo for either section later, change
only that component's image `src`.

## Implementation references

CSS masking blends the existing video foreground with the new photo; it does not
modify the MP4 or replace its mouse/keyboard interactions.
- https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/mask-image
- https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/object-fit
