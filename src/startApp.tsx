import { StrictMode, startTransition } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { App } from "./App";
import { loadContent } from "./lib/content";
import "@fontsource-variable/space-grotesk";
import "./styles/global.css";

/** Mounts the app into #root. Loaded by main.tsx once the first picture is on screen. */
export function startApp(container: HTMLElement) {
  // Diagnostic only: add ?fps to any address to show the frame-rate meter (src/lib/fpsMeter.ts).
  if (new URLSearchParams(window.location.search).has("fps")) {
    void import("./lib/fpsMeter").then(({ startFpsMeter }) => startFpsMeter());
  }
  // Ask for the project lists saved in the content manager. The page does not wait for the answer.
  void loadContent();
  const root = createRoot(container);
  // As a transition, React builds the first screen in small slices and keeps
  // the page responsive, instead of in one long uninterrupted task. The
  // loading screen covers this, so nothing appears half-built.
  startTransition(() => {
    root.render(
      <StrictMode>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </StrictMode>,
    );
  });
}
