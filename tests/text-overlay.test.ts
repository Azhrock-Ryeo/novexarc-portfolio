// How saved wording is laid over the wording written in the code.
import test from "node:test";
import assert from "node:assert/strict";
import { at, overlay } from "../src/lib/overlay.ts";

const page = {
  hero: { title: "CREATION", tagline: ["Beyond concepts.", "Into reality."], image: { name: "earthrise", width: 1672 } },
  question: { items: [{ q: "Why?", a: ["One.", "Two."] }, { q: "How?", a: ["Three."] }] },
};
const services = [{ number: "01", title: "Websites", description: "We build." }, { number: "02", title: "Apps", description: "We ship." }];

test("nothing saved leaves the built-in wording exactly as it is", () => {
  assert.equal(overlay(page, undefined), page);
  assert.deepEqual(overlay(page, {}), page);
});
test("saved text replaces only the pieces it names", () => {
  const out = overlay(page, { hero: { title: "MAKING" } });
  assert.equal(out.hero.title, "MAKING");
  assert.deepEqual(out.hero.tagline, page.hero.tagline);
  assert.deepEqual(out.hero.image, page.hero.image);
  assert.equal(out.question, page.question);
});
test("empty, missing or wrong kinds of value fall back to the built-in wording", () => {
  assert.equal(overlay(page, { hero: { title: "   " } }).hero.title, "CREATION");
  assert.equal(overlay(page, { hero: { title: 5 } }).hero.title, "CREATION");
  assert.equal(overlay(page, { hero: "oops" }).hero, page.hero);
  assert.deepEqual(overlay(page, { hero: { tagline: ["", " "] } }).hero.tagline, page.hero.tagline);
  assert.deepEqual(overlay(page, { hero: { tagline: "one line" } }).hero.tagline, page.hero.tagline);
  assert.equal(overlay(page, { hero: { image: { width: "wide" } } }).hero.image.width, 1672, "numbers are never wording");
  assert.deepEqual(overlay(page, { question: { items: [] } }).question.items, page.question.items);
});
test("unknown pieces are ignored, so saved wording cannot add anything to a page", () => {
  const out = overlay(page, { hero: { script: "x" }, extra: { a: "b" } }) as Record<string, unknown>;
  assert.equal(out.extra, undefined);
  assert.equal((out.hero as Record<string, unknown>).script, undefined);
});
test("lines and paragraphs are replaced as a set", () => {
  assert.deepEqual(overlay(page, { hero: { tagline: ["Only one.", ""] } }).hero.tagline, ["Only one."]);
});
test("a fixed list keeps what is not wording", () => {
  const out = overlay(services, [{ title: "Sites" }, { title: "Mobile", description: "Fast." }]);
  assert.deepEqual(out, [{ number: "01", title: "Sites", description: "We build." }, { number: "02", title: "Mobile", description: "Fast." }]);
});
test("questions can be replaced, removed and added", () => {
  const out = overlay(page, { question: { items: [{ q: "How?", a: ["Three."] }, { q: "New?", a: ["Yes."] }, { q: "Third?", a: ["Added."] }] } });
  assert.deepEqual(out.question.items, [{ q: "How?", a: ["Three."] }, { q: "New?", a: ["Yes."] }, { q: "Third?", a: ["Added."] }]);
  assert.equal(overlay(page, { question: { items: [{ q: "Only?", a: ["One."] }] } }).question.items.length, 1);
});
test("a part of the saved wording is found by its path", () => {
  const saved = { home: { purpose: { heading: "MADE" } } };
  assert.deepEqual(at(saved, "home.purpose"), { heading: "MADE" });
  assert.equal(at(saved, "home.contact.heading"), undefined);
  assert.equal(at(null, "home"), undefined);
});
test("a list fixed by the code is saved by position and always keeps the code's entries", () => {
  const out = overlay(services, { at1: { title: "Mobile" }, at7: { title: "Not there" } });
  assert.equal(out.length, 2);
  assert.deepEqual(out[0], services[0]);
  assert.deepEqual(out[1], { number: "02", title: "Mobile", description: "We ship." });
});
test("file names, ids, numbering and tool lists are never replaced", () => {
  assert.equal(overlay(page, { hero: { image: { name: "nope" } } }).hero.image.name, "earthrise");
  assert.equal(overlay(services, { at0: { number: "09", title: "Sites" } })[0].number, "01");
  assert.equal(overlay(services, [{ number: "09" }, {}])[0].number, "01");
  const card = { id: "design", title: "Design", tools: ["Figma"] };
  assert.deepEqual(overlay(card, { id: "x", tools: ["Anything"], title: "Look" }), { id: "design", title: "Look", tools: ["Figma"] });
});
