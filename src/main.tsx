// The site's entry point. It is deliberately tiny: the app itself (startApp.tsx
// and everything it imports) downloads in the background straight away, thanks
// to the preload links the build adds to index.html (see vite.config.ts), and
// is run from here.
//
// On the homepage, index.html has already placed the hero picture inside
// #root. The app is started only once the browser has drawn that picture, so
// the first big picture never waits behind the app's code. The wait is capped,
// so a slow or failed picture cannot hold the app back.

// Tells the safety net in index.html that the app did start.
(window as Window & { __novexarcStarted?: boolean }).__novexarcStarted = true;

const root = document.getElementById("root");
if (!root) throw new Error("Missing #root element in index.html.");
const container = root;

let started = false;
function go() {
  if (started) return;
  started = true;
  void import("./startApp").then(({ startApp }) => startApp(container));
}

const early = container.querySelector("img");
if (!early) {
  go();
} else {
  // Best signal: the browser reports the moment it has drawn the picture.
  if (typeof PerformanceObserver !== "undefined" && PerformanceObserver.supportedEntryTypes?.includes("largest-contentful-paint")) {
    try {
      const observer = new PerformanceObserver((list) => {
        if (list.getEntries().some((entry) => (entry as PerformanceEntry & { element?: Element | null }).element === early)) {
          observer.disconnect();
          go();
        }
      });
      observer.observe({ type: "largest-contentful-paint", buffered: true });
    } catch { /* Fall through to the timers below. */ }
  }
  // Fallbacks: shortly after the picture is ready to draw, or if it fails, or after 2.5 s.
  early.decode().then(() => setTimeout(go, 400), go);
  setTimeout(go, 2500);
}
