# Hero motion: where to edit

## Keep these responsibilities separate

`HomePage.tsx` owns the order of the sections and the shared motion preference.
`useHomeMotion.ts` reads the system preference and handles the visitor's pause/play choice.
`SiteHeader.tsx` reports its actual rendered height through `--site-header-height`.
`HeroSection.tsx` contains the two original-wordmark windows and the actual MP4 player.
`HeroSection.module.css` sizes the opening viewport and separates title from helmet.
`BrandRibbon.tsx` repeats the original artwork twice; its stylesheet moves the row right.
`BrandIntroductionSection.tsx` contains only the supplied introduction copy and a future background filename.

## Tune the ribbon speed

In `src/components/BrandRibbon.module.css`:

```css
--ribbon-duration: 90s;
```

A larger number makes the motion slower. Do not reverse the keyframes: negative
translation to zero is the requested rightward direction.

## Title geometry

The original PNG is 1756 x 661. Its visible bounds are x=17..1427, y=109..382.
The NOVE window uses x=17, width=649; the XARC window uses x=685, width=743.
Both use the same source y=109 and height=274. The original gap is replaced by
13% of the title row. The CSS height divisor 1600 is derived from 1392 / 0.87,
so both image windows share the same scale and baseline. If changing the gap,
update the divisor as well rather than distorting either part.

The full-screen calculation deliberately does NOT subtract ribbon height:

```
hero height = dynamic viewport height - measured header height
```

The ribbon follows in normal document flow. Do not make the whole site overflow:hidden;
visitors must be able to scroll to the introduction and remaining sections.

## The MP4 is the animation

There is no transform animation on the astronaut. `transform: translateX(-50%)`
only centers its box. The video itself provides all motion. Its native 20-second
playback and loop are preserved; no new crossfade or fabricated loop seam is added.
The MP4 has black rather than alpha transparency. Title and video are intentionally
non-overlapping, so a rectangular background cannot erase the lettering.

The supplied transparent WebM is not required by this implementation. The earlier
WebP poster remains as the still/loading/reduced-motion fallback, not as the animation.

## Pending sections

The exact introduction starfield, the new Earth animation, and later page sections
are not manufactured from screenshots. The clean starfield image is still needed;
the Earth video/instructions will be supplied separately as the user requested.

## Documentation consulted

- Native video, loop, muted playback, and inline playback:
  https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/video
- System reduced motion:
  https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion
- Pause/stop controls for automatically moving content:
  https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html

These references explain platform behavior; they do not replace the supplied
artwork or establish cross-browser test results for this patch.
