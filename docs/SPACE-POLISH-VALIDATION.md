# Validation scope — read before treating the patch as fully built

## Passed

- 31 TypeScript/TSX source files parsed/transpiled without syntax errors.
- 8 CSS files parsed without syntax errors.
- 62 relative source imports resolved.
- 8 Node unit tests passed: time wrap; positive/negative speed caps; no stale flick after a hold; slow movement; empty samples; convergence; integration consistency at 30/60/144 Hz.
- In an isolated Chromium 144 harness, native media/DOM effects from the compiled source were exercised against the actual supplied local video assets.
- At 320x720, 390x844, 430x932, 768x1024, 1024x768, 1366x768, 1440x900, 1920x1080, and 2560x1440: no horizontal page overflow, and the first ribbon begins at the bottom edge of the viewport.
- Earth: ordinary playback, hold-to-pause, right flick/native-rate recovery, left flick/reverse seeking then recovery, no stale high-speed release after holding still, keyboard stepping, and off-screen pausing.
- Background effects are gated when off-screen. On a fresh reduced-motion mount, both videos are paused and both decorative skies are inactive.
- Effect cleanup produced no browser script errors in that harness.
- All existing `public` images and videos compared byte-for-byte unchanged against the supplied patches.

## Important limits

This was **not** a full React/Vite integration build. The isolated harness renders source-derived JSX and compiled Tailwind/module CSS, and executes the actual native effect callbacks, but does not implement React reconciliation or React Router. Global control rerenders, live route changes, production asset delivery, and all target-browser behavior still need local integration testing.

The npm registry hostname could not be resolved in this environment. `npm run typecheck` could not complete because the project's Vite/React dependency types are unavailable here. No claim is made that the production build passed. Run the two project commands below on the already-working local installation.

```powershell
npm run typecheck
npm run build
```

The existing Tailwind 4.1 installation was used only to compile the isolated visual harness. Your dependency versions are not changed.

## Local acceptance checklist

1. At the top of Home, verify the title/astronaut overlap and that the ribbon remains below the first screen.
2. Scroll down: the ribbon moves right; the introduction/copy/cards reveal gently without leaving blank content.
3. Try Pause in the hero, ribbon and Earth. Each should stop all page motion. Try Play again.
4. Enable reduced motion in the operating system and reload. Videos should stay still until explicitly played; decorative star/reveal motion stays off under this preference.
5. On Earth, hold, drag both ways, flick, hold still then release, and release outside the original hit area.
6. Tab to Earth; test arrow keys and Enter/Space. On a phone, verify vertical swiping still scrolls the page.
7. Open Creation and return Home. Check Contact/back-to-top links, refreshed asset requests, and the browser console.
8. Run the optional Node test command documented in README-FIRST.md.

The screenshots provided alongside this patch are static captures of the isolated visual harness, not proof of a deployed or fully integrated application.
