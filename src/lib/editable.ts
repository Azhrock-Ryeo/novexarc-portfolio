/**
 * Marks for the content manager's live preview.
 *
 * When the site is shown inside the content manager (see preview.ts), each
 * piece of editable wording carries the name of the field that holds it, so
 * clicking it on the page opens that field. For visitors the marks are off and
 * nothing is added to the page.
 *
 * Use: <h2 {...edit("home.services.heading")}>. A second name can be given
 * when one element shows two fields (a heading and its coloured word).
 */
let on = false;
export const enableEditMarks = () => { on = true; };
export const edit = (path: string, also?: string) =>
  (on ? { "data-edit": path, ...(also ? { "data-edit-also": also } : {}) } : undefined);
