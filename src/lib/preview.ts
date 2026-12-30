import { previewText } from "./content";

/**
 * The site as shown inside the content manager's editor (/azhrock-cms).
 *
 * The editor puts this page in a frame and adds ?cms-preview to its address.
 * This file then:
 *   - shows the wording being typed in the editor, before it is published;
 *   - outlines what can be edited, and tells the editor what was clicked;
 *   - keeps the page still (motion paused, links do not leave the page), so
 *     every section can be reached and read while editing.
 *
 * It only listens to the page that frames it, and only when that page is this
 * same website, so no other site can use it. It changes nothing that is saved:
 * saving still goes through the signed-in content manager.
 *
 * Loaded only in the editor's frame (see startApp.tsx); visitors never download it.
 */
type FromEditor = { app: "novexarc-editor"; type: "state"; text: Record<string, unknown>; selected: string | null; scroll: boolean };
const EDITOR = window.parent, HERE = window.location.origin;
const tell = (message: Record<string, unknown>) => EDITOR.postMessage({ app: "novexarc-preview", ...message }, HERE);

const CSS = `
[data-edit] { cursor: pointer !important; outline: 2px solid transparent; outline-offset: 4px; transition: outline-color .15s; }
[data-edit]:hover:not(:has([data-edit]:hover)) { outline-color: #4a90ff; }
[data-edit][data-edit-on] { outline-color: #1f6fff; }
a, button { cursor: default; }
`;

/** The marked elements that show a field: those with the most exact name for it. */
function showing(path: string): HTMLElement[] {
  let best = 0; const found: HTMLElement[] = [];
  for (const element of document.querySelectorAll<HTMLElement>("[data-edit]")) {
    for (const name of [element.dataset.edit!, element.dataset.editAlso ?? ""]) {
      if (!name || !(path === name || path.startsWith(`${name}.`))) continue;
      if (name.length > best) { best = name.length; found.length = 0; }
      if (name.length === best && !found.includes(element)) found.push(element);
    }
  }
  return found;
}

export function startPreview() {
  document.head.append(Object.assign(document.createElement("style"), { textContent: CSS }));

  let selected: string | null = null, scroll = false;
  const mark = () => {
    document.querySelectorAll("[data-edit-on]").forEach((element) => element.removeAttribute("data-edit-on"));
    if (!selected) return;
    const elements = showing(selected);
    elements.forEach((element) => element.setAttribute("data-edit-on", ""));
    // A whole part was chosen (not one field): nothing is outlined, but its first piece is brought into view.
    const first = elements[0] ?? [...document.querySelectorAll<HTMLElement>("[data-edit]")].find((element) => element.dataset.edit!.startsWith(`${selected}.`));
    if (scroll && first) { scroll = false; first.scrollIntoView({ block: "center", behavior: "instant" }); }
  };
  // The page redraws when wording changes; put the outline back afterwards.
  let queued = 0;
  const later = () => { if (!queued) queued = requestAnimationFrame(() => { queued = 0; mark(); }); };
  new MutationObserver(later).observe(document.body, { childList: true, subtree: true });

  window.addEventListener("message", (event) => {
    if (event.origin !== HERE || event.source !== EDITOR) return;
    const message = event.data as FromEditor;
    if (message?.app !== "novexarc-editor" || message.type !== "state") return;
    if (typeof message.text === "object" && message.text !== null) previewText(message.text);
    selected = typeof message.selected === "string" ? message.selected : null;
    scroll = Boolean(message.scroll);
    later();
  });

  // Clicking wording selects it in the editor. Links stay put; buttons (opening a question) still work.
  document.addEventListener("click", (event) => {
    const target = event.target as Element | null;
    if (target?.closest?.("a[href]")) event.preventDefault();
    const marked = target?.closest?.<HTMLElement>("[data-edit]");
    if (marked) tell({ type: "select", path: marked.dataset.edit });
  }, true);
  document.addEventListener("submit", (event) => event.preventDefault(), true);

  tell({ type: "ready" });
}
