import { useSyncExternalStore } from "react";
import { contentSettled } from "./content";

/**
 * The loading screen. Its markup and styles live in index.html, so it is on
 * screen from the very first moment, before any JavaScript has arrived. This
 * file decides when it lifts.
 *
 * A page counts as ready when:
 *   - the fonts have loaded,
 *   - every picture in the first screen has loaded,
 *   - anything marked data-loader-wait (the animated hero backgrounds) has
 *     set data-ready.
 *   - the wording and lists saved in the content manager have arrived, so
 *     the page opens with its final text (waits at most CONTENT_WAIT).
 * It always shows for at least MIN_VISIBLE so it never just flickers, and it
 * never waits longer than MAX_WAIT, so a slow or failed file cannot trap a
 * visitor on the loading screen.
 *
 * While it is up, <html data-loading="true"> also pauses the page's entrance
 * animations (see index.html), so they start when the visitor can see them.
 */
const MIN_VISIBLE = 650;
const MAX_WAIT = 6000;
const CONTENT_WAIT = 400; // The answer normally comes from a nearby cache well inside this.

const root = typeof document !== "undefined" ? document.documentElement : null;
let loading = root?.dataset.loading === "true";
let run = 0;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((listener) => listener());

function setProgress(fraction: number) {
  const loader = document.getElementById("page-loader");
  if (!loader) return;
  const value = Math.min(Math.max(fraction, 0), 1);
  loader.style.setProperty("--progress", value.toFixed(3));
  const text = document.getElementById("page-loader-percent");
  if (text) text.textContent = `${Math.round(value * 100)}%`;
}

let firstPage = true;
const wait = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));
const nextFrame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));

function pictureLoaded(image: HTMLImageElement) {
  if (image.complete) return Promise.resolve();
  return new Promise<void>((resolve) => {
    image.addEventListener("load", () => resolve(), { once: true });
    image.addEventListener("error", () => resolve(), { once: true }); // A missing picture must not block the page.
  });
}

/** Resolves when the element reports data-ready, or leaves the page. */
async function markedReady(element: HTMLElement) {
  while (element.isConnected && element.dataset.loaderWait !== undefined && element.dataset.ready === undefined) await wait(80);
}

/** Show the loading screen at once (used when moving to another page). */
export function showLoader() {
  if (!root) return;
  run += 1;
  root.dataset.loading = "true";
  setProgress(0.04);
  if (!loading) { loading = true; emit(); }
}

/** Wait for the current page's first screen, then lift the loading screen. */
export async function hideLoaderWhenReady(container: HTMLElement | null) {
  if (!root) return;
  const mine = ++run;
  const started = performance.now();
  setProgress(0.08);
  // Let the new page render before looking for what it needs.
  await nextFrame();
  await nextFrame();
  if (mine !== run) return;

  const scope = container ?? document.body;
  // A page opened for the first time may still be downloading its code.
  while (scope.querySelector("[data-route-loading]") && performance.now() - started < MAX_WAIT) await wait(40);
  if (mine !== run) return;
  await nextFrame();
  const firstScreen = (element: Element) => {
    const rect = element.getBoundingClientRect();
    return rect.top < window.innerHeight && rect.bottom > 0 && rect.width > 0;
  };
  const tasks: Promise<void>[] = [
    document.fonts ? document.fonts.ready.then(() => undefined) : Promise.resolve(),
    ...[...scope.querySelectorAll("img")].filter(firstScreen).map(pictureLoaded),
    ...[...scope.querySelectorAll<HTMLElement>("[data-loader-wait]")].filter(firstScreen).map(markedReady),
    Promise.race([contentSettled(), wait(CONTENT_WAIT)]),
  ];
  let done = 0;
  tasks.forEach((task) => void task.then(() => {
    done += 1;
    if (mine === run) setProgress(0.08 + 0.92 * (done / tasks.length));
  }));

  await Promise.race([Promise.all(tasks), wait(MAX_WAIT)]);
  // On the first page the loading screen has been showing since the page
  // opened (time 0), well before the app started, so count from there.
  const shownSince = firstPage ? 0 : started;
  firstPage = false;
  await wait(Math.max(0, MIN_VISIBLE - (performance.now() - shownSince)));
  if (mine !== run) return; // The visitor already moved on to another page.
  setProgress(1);
  await wait(120); // Let the bar be seen full.
  if (mine !== run) return;
  delete root.dataset.loading;
  loading = false;
  emit();
}

/** True while the loading screen is up. */
export function useLoading() {
  return useSyncExternalStore(
    (listener) => { listeners.add(listener); return () => { listeners.delete(listener); }; },
    () => loading,
    () => true,
  );
}
