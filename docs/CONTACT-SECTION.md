# Contact section — implementation notes

## Source and scope

Visual basis: the contact-area screenshot supplied with the latest request (black background, purple heading accent, numbered steps, right-hand dark-purple form). This is a code implementation, not a newly generated design. The screenshot is a reference only; it is not used as a page image.

Copy preserved from that reference:

- CONTACT US; LET’S BUILD / WHAT’S NEXT.
- The introduction sentence and the three Share / Shape / Bring process steps.
- Tell us about your project; A few details are enough to get started.
- Your name; Email address; What can we help with?; Project brief.
- Website / Web app; UI/UX design; Something else.
- Send inquiry; Let’s turn a good conversation into a great project.

The email-delivery note, validation errors, and draft fallback messaging are functional additions. The section keeps 6.1% side insets with no 1446px max-width, following the approved alignment fix. Desktop uses two columns, stacking below 64rem. Content controls the height; long errors or drafts do not overlay the following section.

No new font file is included. The section uses the existing global font stack. Its browser preview uses the system fallback if Space Grotesk is not available. A mobile reference was not supplied; the phone layout is a responsive adaptation.

## File responsibilities

- `contact.ts`: words and choices; content is separate from form behavior.
- `ContactSection.tsx`: fields, service selection, validation feedback, email-app handoff, view/copy/download fallback.
- `ContactSection.module.css`: proportions, spacing, labels, borders, focus and selected states. No new animation declarations.
- `contactInquiry.ts`: pure validation and draft preparation, independently testable.
- `HomePage.tsx`: only the import and rendered contact component change.

## Form behavior

All four fields/groups are required. Visitors may select more than one service. Names and briefs are trimmed for validation without destroying entered text. Email validation checks syntax, not deliverability. Field limits are 100 characters for name, 254 for email, and 3,000 for the brief. Native checkbox behavior is retained for mouse, keyboard, and touch.

Invalid submission focuses the first invalid control. Errors have explicit relationships to their inputs; status messages use a live region. A visitor can expand a read-only draft, copy it, or download a text copy. Editing any field clears the old prepared draft so outdated details are not presented as current.

Nothing is automatically stored in localStorage or sent to a server. No analytics, third-party form service, hidden tracking field, credential, or new npm package is introduced. Draft downloads happen only after a visitor clicks Download draft.

The mailto handoff includes the visitor’s supplied address in the body; it cannot set the email app’s actual From address. The visitor chooses the sending account in their app.

## Before turning on direct delivery later

This implementation deliberately keeps the existing frontend-only architecture. Direct email sending requires a separately configured server/provider, server-side validation, abuse controls, and honest handling of success/failure. Client-side validation alone is not a security boundary.

## Verification performed

- 18 focused unit tests passed for validation, encoding, length limits, service selection, line endings, recipient handling, Unicode, and fallback decisions.
- Source transpilation and CSS parsing passed.
- 28 isolated layout cases passed: 14 widths from 320 to 3440px, each with 16px and 32px root text. No horizontal overflow; all measured outer insets followed 6.1%.
- 13 browser interaction checks passed: empty/invalid submission, first-error focus, keyboard and pointer selection, multiple services, encoded mailto handoff, preserved inputs, draft toggling, clipboard success/failure, complete text download preparation, stale-draft clearing, long-message fallback, accessible ID relationships, and reduced-motion operation. Expanded drafts also passed at seven widths.
- No uncaught JavaScript exceptions in the isolated harness.

### What was not verified

The full application’s React 19 / Vite build was not run. Its dependencies are not installed in this environment and the npm registry could not be resolved. The actual form component was transpiled and rendered in a local isolated Chromium harness using the available React/ReactDOM 18.2.0 runtime, not the production React 19 runtime. This exercises its real state and handlers, but is not a substitute for the project’s local typecheck and build.

Mailto activations and download clicks were intercepted during browser tests to inspect their data; no real email was sent, no external mail client was launched, and OS-level clipboard integration was not tested. Clipboard success and failure APIs were simulated. The preview uses only this section, a static copy of the existing ribbon, and a following heading for context; it does not run the rest of the homepage.

## Local checks

```powershell
npm run typecheck
npm run build
node --test tests/contact-inquiry.test.mjs
```

With `npm run dev` running, open the homepage’s Contact us link. Check an empty form, an invalid email, selecting two services, and a normal inquiry. Send only a deliberate test from your email app; clicking the website button itself does not confirm delivery. Also check the form at phone width and after pasting a longer brief.

## Technical references

MDN documents email links opening a configured email program and client-side validation’s scope:

- https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/a#linking_to_an_email_address
- https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Forms/Form_validation
