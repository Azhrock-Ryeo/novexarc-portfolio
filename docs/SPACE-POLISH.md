# Effects and maintenance map

## Keep the structure readable

| File | Responsibility |
| --- | --- |
| `src/components/effects/SpaceAtmosphere.tsx` | Small decorative star canvas, pointer-depth response and visibility gating |
| `src/components/effects/SpaceAtmosphere.module.css` | Purple/cyan background haze |
| `src/hooks/useScrollReveals.ts` | One-time scroll-entry animation; content is visible by default |
| `src/hooks/useHomeMotion.ts` | Shared page motion choice and system preference |
| `src/pages/home/HomeMotion.css` | Scoped card/interactive finishing effects |
| `src/components/layout/SiteHeaderEffects.module.css` | Navigation underlines and contact-button highlight |
| `src/pages/home/sections/earthMotion.ts` | Readable drag/decay settings and pure math |
| `src/pages/home/sections/useEarthRotation.ts` | Video/pointer/keyboard control, native playback and reverse seeking |
| `src/pages/home/sections/PurposeSection.module.css` | Earth vignette and interaction hint |

## Easy tuning

`SpaceAtmosphere.tsx`:

```typescript
const DESKTOP_STARS = 86;
const MOBILE_STARS = 38;
const FRAME_INTERVAL = 1000 / 30;
```

Keep the stars sparse. Canvas pixel density is capped at 1.5 to avoid an unnecessarily large backing buffer on high-DPI screens. Stars move only a few pixels in response to the mouse; artwork and text do not parallax.

`useScrollReveals.ts`: 650 ms duration, 18 px rise. The animation runs once per marked element. The content is never permanently hidden while waiting to intersect. Keyboard focus completes active reveals immediately.

`SpaceAtmosphere.module.css`: `space-breathe` uses 18 seconds and only changes background opacity. The colors can be edited independently of the approved image assets.

`BrandRibbon.module.css` remains the previously supplied 90-second rightward animation. The updated component only stops it while it is off-screen, the tab is hidden, or motion is paused.

`earthMotion.ts`:

```typescript
export const SECONDS_PER_DRAG = 60;
export const MAX_SPEED = 12;
export const DECAY_SECONDS = 0.65;
```

A drag across the entire interaction area maps to the video's 60-second rotation. Release velocity is measured from recent pointer samples rather than the biggest movement in the entire drag. Holding still for over 120 ms before release does not reuse stale momentum.

The recovery model is `speed = 1 + (initialSpeed - 1) * exp(-time / DECAY_SECONDS)`. Even a strong leftward flick eventually slows, changes direction and returns to the video's ordinary forward rotation. Maximum-speed flicks are nearly settled after three seconds and finish their native-playback handoff around four seconds.

## Performance boundaries

The scene's `requestAnimationFrame` work is gated by visibility and motion preferences. Idle Earth rotation has no JavaScript animation loop; forward coasting changes playback rate instead of seeking every frame. Reverse rotation still requires decoding new video positions and may be less smooth on slower devices. This remains your video-based effect, not a real 3D Earth.

No physics state is written to React on every pointer move. Hover/reveal finishing effects use opacity and transforms rather than animated layout dimensions. Ordinary page scrolling is untouched; no smooth-scroll library is installed.

## Replaced files

- `src/components/BrandRibbon.tsx`
- `src/components/layout/SiteFooter.tsx`
- `src/components/layout/SiteHeader.tsx`
- `src/components/layout/SiteLayout.tsx`
- `src/hooks/useHomeMotion.ts`
- `src/pages/home/HomePage.tsx`
- `src/pages/home/sections/BrandIntroductionSection.module.css`
- `src/pages/home/sections/BrandIntroductionSection.tsx`
- `src/pages/home/sections/BuildProcessSection.tsx`
- `src/pages/home/sections/HeroSection.tsx`
- `src/pages/home/sections/PurposeSection.module.css`
- `src/pages/home/sections/PurposeSection.tsx`
- `src/pages/home/sections/ServicesSection.tsx`
- `src/pages/home/sections/useEarthRotation.ts`

## New files

- `src/components/effects/SpaceAtmosphere.module.css`
- `src/components/effects/SpaceAtmosphere.tsx`
- `src/components/layout/SiteHeaderEffects.module.css`
- `src/hooks/useScrollReveals.ts`
- `src/pages/home/HomeMotion.css`
- `src/pages/home/sections/earthMotion.ts`
- `tests/earth-motion.test.ts`

## Files deliberately not included

`package.json`, `package-lock.json`, `.git`, the Hero sizing stylesheet, and everything in `public` remain untouched. Keep the videos and images from the previous updates in their current locations.

## Browser-reference documentation used during implementation

```text
MDN — HTMLMediaElement.playbackRate
https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/playbackRate
MDN — HTMLMediaElement.currentTime
https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/currentTime
MDN — Window.requestAnimationFrame
https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame
MDN — prefers-reduced-motion
https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion
Chrome for Developers — Entry/exit effects
https://developer.chrome.com/docs/modern-web-guidance/guides/ui-behaviors/scroll-entry-exit-effects
```
