# Footer implementation

## File responsibilities

| File | Responsibility |
| --- | --- |
| `src/components/layout/SiteFooter.tsx` | Copy, navigation, original logo, current year, and back-to-top behavior |
| `src/components/layout/SiteFooter.module.css` | Footer-only alignment, spacing, responsive layout and image positioning |
| `src/data/site.ts` (unchanged) | Existing name, tagline, email and page destinations |
| `public/images/home/novexarc-wordmark.png` | Exact supplied original wordmark; also used by the hero |
| `tests/site-footer.test.cjs` | Targeted unit/source checks using the project's existing TypeScript dependency |

## Reference and scope

The implementation uses the supplied footer code/reference: “Built on Earth.
Designed to stand out.” on the left; Explore, three page links and “Digital
products. Thoughtful experiences.” on the right; copyright, Back to top, and the
large original wordmark below. The original fixed absolute coordinates are replaced
with normal document flow so content can wrap without overlapping the wordmark.
The footer remains static. Only an explicit Back-to-top activation can scroll smoothly.

No fresh Figma inspection was performed. This is grounded in the footer code and
reference images already supplied in the conversation, plus the original uploaded
wordmark. The environment preview uses the same system font fallback as the starter;
no additional font was bundled or installed.

## Alignment

`.container` has `width: 100%`, `max-width: none`, and `padding-inline: 6.1%`.
This follows the corrected How We Build, Services and Contact alignment rather
than reusing the starter Container with a 1446px maximum width.

At less than 768px, the information columns stack. Links and the copyright/control
row wrap independently. No fixed content height hides enlarged text.

The wordmark is intentionally wider than the text gutter, as in the footer reference.
It has a small outer safety gap instead of inheriting the text column padding.

## Original artwork

The uploaded PNG is 1756 × 661. Its visible alpha bounding box is x=17..1427,
y=109..382 (1411 × 274). The CSS displays that visible region without the large
transparent export margins. The original file itself is not cropped, edited,
retyped, split, or redrawn. All the visible lettering is retained.

The wrapper uses aspect ratio 1411/274. The image width is scaled by 1756/1411;
its offsets account for the transparent x/y margins. This keeps the image's
original aspect ratio. Do not reuse these offsets with a differently exported PNG.
The source URL uses `import.meta.env.BASE_URL` instead of a temporary asset host.

## Links and behavior

The routes and email are taken from `site.ts`; no new routing or service is added.
The label “Explore” is a navigation heading, not a dead link. The wordmark is an
image, not a button. The email is a `mailto:` link; no message is sent automatically.

Back to top focuses the first header link with `preventScroll: true` and then
scrolls to top=0. If no header link exists, it focuses `#main-content` instead.
It scrolls instantly when the OS requests reduced motion, the current page motion
setting is paused, or the saved `novexarc-motion` session value is paused. Otherwise
it uses smooth scrolling. Storage exceptions are caught, leaving OS/page settings
in effect. It does not clear form fields, change the URL, or toggle the videos.

## Existing items intentionally left unchanged

`SiteLayout.tsx` already mounts one footer outside the main landmark. No HomePage
edit is required. The name-origin section before the footer retains its existing
component, content and styling. The remaining development banner on non-Home pages
is owned by SiteLayout and is NOT removed by this footer patch.

Full case-study migration, completion of other pages, final font sourcing, and
project-wide redesign remain separate tasks.

## Platform reference documentation

These references informed the implementation, not the company copy:

- https://developer.mozilla.org/en-US/docs/Web/API/Window/scrollTo
- https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/focus
- https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion
