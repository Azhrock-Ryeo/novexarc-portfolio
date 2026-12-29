# NOVEXARC portfolio

The NOVEXARC company website: a space-themed portfolio with a homepage, the
Creation page (software, with three case studies) and the Architecture page
(interface design, with design studies).

Built with React, React Router, TypeScript and Vite. The Earth on the homepage
uses three.js.

## Run it

Needs Node.js 22.12 or newer (`.nvmrc` suggests 24).

```bash
npm install
npm run dev        # work on the site at http://localhost:5173
npm run build      # check types and build the site into dist/
npm run preview    # view the built site
npm test           # unit tests for the contact form and footer
```

## Where things are

| To change… | Edit… |
| --- | --- |
| Company name, email, menu, contact form address | `src/data/site.ts` |
| Creation and Architecture page text, and their Q&A | `src/data/pages.ts` |
| The project cards | `src/data/projects.ts` |
| A case study (AGORA, StockKernel, Premium) | `src/data/caseStudies/` |
| A design and its study (SEOULFORM) | `src/data/designs.ts` |
| Homepage contact text | `src/data/contact.ts` |
| Services and technology lists | `src/data/capabilities.ts`, `src/data/technologyIcons.ts` |

Pages live in `src/pages/` (one folder per page), shared pieces in
`src/components/`, and pictures and video in `public/`.

- **Add a case study:** copy a file in `src/data/caseStudies/`, add it to
  `index.ts` there, add its card to `projects.ts`, and put its screenshots in
  `public/images/work/<slug>/`.
- **Add a design:** add an entry to `src/data/designs.ts` with its images and
  its three colours. The Architecture page alternates rows automatically. Give
  it a `study` to get an "Explore the design" page.
- **Add a question:** add `{ q, a }` to the `items` list in `src/data/pages.ts`.

## Pictures and videos

On the live site, everything in `public/images` and `public/videos` is loaded
from the Cloudflare R2 bucket at `assets.novexarc.com` (`mediaUrl` in
`src/data/site.ts`). On your computer and on Vercel preview links the local
files are used.

When you add or change a picture or video: put it in `public/` as usual,
upload it to the same folder in the bucket, then run
`node scripts/check-media.mjs` to confirm nothing is missing.

## Hero videos

The moving backgrounds on the Creation and Architecture pages are short video
loops in `public/videos/pages/`, named after the page's picture
(`creation-earthrise.mp4`, `architecture-nebula.mp4`). Each one starts on the
exact still picture and slowly turns it, then loops without a jump.

They were made from the original pictures with `scripts/render-hero-loop.py`
(needs Python with numpy and opencv-python, plus ffmpeg). To use a different
video, replace the file, keeping the name, and upload it to the bucket too.

The astronaut on the homepage is also a video loop:
`public/videos/home/astronaut-blackhole-pull.mp4`. The black hole in the visor
pulling matter inwards is part of the video itself (no extra effect is drawn
over it), made with `scripts/render-blackhole-loop.py`.

## Contact form

The homepage form is delivered by Formspree; the address is `formEndpoint` in
`src/data/site.ts`. If sending fails, the form falls back to opening the
visitor's email app.

## Deploying (Vercel)

`vercel.json` holds the settings. From this folder:

```bash
npx vercel          # preview link
npx vercel --prod   # live site
```

## Before going public

- The site is open to search engines. `public/sitemap.xml` lists its pages:
  add a line there whenever a case study or design page is added.
- Answers marked `CONFIRM` in `src/data/pages.ts`, and the delivery claims in
  the case studies, should be checked by the team.

## Regenerating the Earth network

`scripts/build-earth-network.mjs` rebuilds
`src/pages/home/sections/earth/earthNetwork.ts`. It only needs running if the
network pattern on the globe is redesigned.

## Content manager (/azhrock-cms)

The site's project lists can be edited in the browser at `/azhrock-cms`
(sign-in required). What it changes is stored in a Neon Postgres database.

- **Server code:** `api/` (runs as Vercel functions). `api/auth.js` signs in
  and out, `api/admin.js` is everything the owner can change, `api/content.js`
  is the public, read-only list the website loads. Shared code is in `api/_lib/`.
- **Screen:** `src/pages/cms/`. It holds no secrets; the server checks every request.
- **Website side:** `src/lib/content.ts`. Pages read projects with `useContent()`.
  The lists in `src/data/` remain as the fallback if the database cannot be reached.
- **Settings:** see `.env.example`. Real values go in `.env.local` on your
  computer and in Vercel's Environment Variables for the live site. Never in the code.
- **First-time setup / change password:** `npm run cms:setup`.
- **Tests:** `tests/cms-api.test.mjs` runs the server code against an in-memory Postgres.

Case studies (the long pages at `/creation/<name>`) and design studies are
still written in `src/data/`. A project added in the content manager appears
in the lists; it gets a "View case study" link once its name is added to
`src/data/caseStudies/slugs.ts` together with a case-study file.
