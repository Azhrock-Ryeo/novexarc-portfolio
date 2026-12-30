// Public site information only. Never put secrets in frontend source files.
export const site = {
  name: "NOVEXARC",
  email: "novexarc@gmail.com",
  // The contact form is delivered by Formspree (formspree.io) to the inbox of
  // the Formspree account that owns this form. This address is public by
  // design, not a secret. Set it to "" to go back to opening the visitor's
  // email app instead.
  formEndpoint: "https://formspree.io/f/xrpqvgod",
  // The site's public address, used for search engines and shared links.
  // Change it here if the domain ever changes (also in public/sitemap.xml and public/robots.txt).
  url: "https://www.novexarc.com",
  // What search engines show under the link for these pages. (Kept here,
  // not read from pages.ts, so the homepage does not have to download that file.)
  pageDescriptions: {
    "/creation": "A collection of digital experiences engineered, developed, and brought to life.",
    "/architecture": "Before anything is built comes the experience: the interfaces, flows, and visual direction that shape it.",
    "/orbit": "Mobile apps we design and build, made for the device that never leaves your side.",
  },
  // Pictures and videos are served from this Cloudflare R2 bucket on the live
  // site (see src/lib/media.ts). Whenever a file in public/images or
  // public/videos is added or changed, upload it to the bucket too, then run
  // `node scripts/check-media.mjs`. Set to "" to serve them from Vercel instead.
  mediaUrl: "https://assets.novexarc.com",
  description: "NOVEXARC designs and builds digital products: websites, web apps, and the interfaces people use them through.",
  tagline: "Built on Earth. Designed to stand out.",
  navigation: [
    { label: "Home", to: "/" },
    { label: "Creation", to: "/creation" },
    { label: "Architecture", to: "/architecture" },
    { label: "Orbit", to: "/orbit" },
  ],
};
