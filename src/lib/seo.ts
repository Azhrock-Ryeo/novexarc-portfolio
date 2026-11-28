/**
 * Keeps the page's search and sharing details in step with the page being
 * shown: the browser tab title, the description Google shows under the link,
 * the page's official address, and the title/description used when a link is
 * shared on social apps. Called by SiteLayout on every page change.
 */
export function setPageMeta({ title, description, url }: { title: string; description: string; url: string }) {
  document.title = title;
  const set = (selector: string, attribute: "content" | "href", value: string) =>
    document.head.querySelector(selector)?.setAttribute(attribute, value);
  set('meta[name="description"]', "content", description);
  set('link[rel="canonical"]', "href", url);
  set('meta[property="og:title"]', "content", title);
  set('meta[property="og:description"]', "content", description);
  set('meta[property="og:url"]', "content", url);
  set('meta[name="twitter:title"]', "content", title);
  set('meta[name="twitter:description"]', "content", description);
}
