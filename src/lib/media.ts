import { site } from "../data/site";

/**
 * Where pictures and videos are loaded from.
 *
 * On the live site (novexarc.com) they come from the Cloudflare R2 bucket at
 * `site.mediaUrl`. Everywhere else (your computer, Vercel preview links) they
 * come from this project's own `public/` folder, because the bucket only
 * allows the live site to use its files in graphics code.
 *
 * Use it as `${mediaBase}images/...` or `${mediaBase}videos/...`.
 * Set `mediaUrl` to "" in src/data/site.ts to always use the local files.
 */
const onLiveSite = /(^|\.)novexarc\.com$/.test(window.location.hostname);
export const mediaBase = onLiveSite && site.mediaUrl ? `${site.mediaUrl}/` : import.meta.env.BASE_URL;
