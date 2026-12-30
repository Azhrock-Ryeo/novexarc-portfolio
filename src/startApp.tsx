import { StrictMode, startTransition } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { App } from "./App";
import { loadContent } from "./lib/content";
import { enableEditMarks } from "./lib/editable";
import { forceMotion } from "./hooks/useHomeMotion";
import "@fontsource-variable/space-grotesk";
import "./styles/global.css";

/** Mounts the app into #root. Loaded by main.tsx once the first picture is on screen. */
export function startApp(container: HTMLElement) {
  // Diagnostic only: add ?fps to any address to show the frame-rate meter (src/lib/fpsMeter.ts).
  if (new URLSearchParams(window.location.search).has("fps")) {
    void import("./lib/fpsMeter").then(({ startFpsMeter }) => startFpsMeter());
  }
  // Inside the content manager's editor the page is shown in a frame, with ?cms-preview in its address.
  // Only then is the editing code fetched; a visitor who adds that to the address gets the ordinary page.
  if (window.parent !== window && new URLSearchParams(window.location.search).has("cms-preview")) {
    enableEditMarks();
    forceMotion(false); // The page is shown still, so every section can be reached while editing.
    void import("./lib/preview").then(({ startPreview }) => startPreview());
  }
  // Ask for the project lists saved in the content manager. The loading screen waits a moment for the answer (CONTENT_WAIT in pageLoader.ts), never long.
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
