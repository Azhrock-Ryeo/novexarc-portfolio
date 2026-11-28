import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

// Use the project's existing TypeScript dependency. No extra test package.
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const cache = new Map();
function load(relativeFile) {
  const filename = path.resolve(root, relativeFile);
  if (cache.has(filename)) return cache.get(filename).exports;
  const module = { exports: {} };
  cache.set(filename, module);
  const code = ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const localRequire = (specifier) => {
    if (!specifier.startsWith('.')) throw new Error(`Unexpected test dependency: ${specifier}`);
    return load(path.relative(root, path.resolve(path.dirname(filename), `${specifier}.ts`)));
  };
  vm.runInThisContext(`(function(require,module,exports){${code}\n})`, { filename })(localRequire, module, module.exports);
  return module.exports;
}
const { emptyInquiry, validateInquiry, createInquiryDraft, MAX_DRAFT_URL_LENGTH } =
  load('src/pages/home/sections/contactInquiry.ts');
const sample = () => ({ name: 'Alex Example', email: 'alex@example.com', services: ['website'], brief: 'A website for our startup.' });
const recipient = 'novexarc@gmail.com';

test('empty form reports all four missing fields', () => {
  assert.deepEqual(Object.keys(validateInquiry(emptyInquiry())).sort(), ['brief', 'email', 'name', 'services']);
});
test('whitespace-only name and brief are rejected', () => {
  const errors = validateInquiry({ ...sample(), name: '   ', brief: '\n \t' });
  assert.ok(errors.name); assert.ok(errors.brief);
});
test('valid form and a one-character name are accepted', () => {
  assert.deepEqual(validateInquiry({ ...sample(), name: 'A' }), {});
});
test('basic malformed email inputs are rejected', () => {
  for (const email of ['alex', 'alex@', '@example.com', 'alex example@example.com', 'alex@@example.com', 'alex@-example.com', 'alex@example.com\nBcc:someone@example.com'])
    assert.ok(validateInquiry({ ...sample(), email }).email, email);
});
test('plus-tagged email is supported', () => {
  assert.deepEqual(validateInquiry({ ...sample(), email: 'alex+project@example.co.uk' }), {});
});
test('Unicode names and briefs survive the email draft', () => {
  const values = { ...sample(), name: 'Ryeo Viriña', brief: 'A café website — 日本語 and 🌌.' };
  const draft = createInquiryDraft(values, recipient);
  const query = new URL(draft.mailto).searchParams;
  assert.ok(query.get('subject').includes('Ryeo Viriña'));
  assert.ok(query.get('body').includes(values.brief));
});
test('all length boundaries are enforced', () => {
  assert.ok(validateInquiry({ ...sample(), name: 'A'.repeat(101) }).name);
  assert.ok(validateInquiry({ ...sample(), email: `${'a'.repeat(250)}@example.com` }).email);
  assert.ok(validateInquiry({ ...sample(), brief: 'x'.repeat(3001) }).brief);
  assert.equal(validateInquiry({ ...sample(), brief: 'x'.repeat(3000) }).brief, undefined);
});
test('unknown service identifiers are rejected', () => {
  assert.ok(validateInquiry({ ...sample(), services: ['not-a-service'] }).services);
});
test('more than one service is allowed and labels use display order', () => {
  const draft = createInquiryDraft({ ...sample(), services: ['other', 'website', 'design'] }, recipient);
  assert.ok(draft.body.includes('Services: Website / Web app, UI/UX design, Something else'));
});
test('duplicate service identifiers do not duplicate draft labels', () => {
  const draft = createInquiryDraft({ ...sample(), services: ['website', 'website'] }, recipient);
  assert.equal((draft.body.match(/Website \/ Web app/g) || []).length, 1);
});
test('email query parameters are encoded, not concatenated from user text', () => {
  const draft = createInquiryDraft({ ...sample(), name: 'A & B', brief: 'Price & scope? 50% #1\nBcc: example@test.com' }, recipient);
  const url = new URL(draft.mailto);
  assert.deepEqual([...url.searchParams.keys()], ['subject', 'body']);
  assert.equal(url.hash, '');
  assert.ok(url.searchParams.get('body').includes('Price & scope? 50% #1'));
});
test('header newlines in names are rejected', () => {
  assert.throws(() => createInquiryDraft({ ...sample(), name: 'Alex\r\nBcc: example@test.com' }, recipient));
});
test('invalid recipient configuration is rejected', () => {
  assert.throws(() => createInquiryDraft(sample(), 'novexarc@gmail.com?bcc=other@example.com'));
});
test('invalid forms cannot produce a draft', () => {
  assert.throws(() => createInquiryDraft(emptyInquiry(), recipient));
});
test('a normal inquiry fits the conservative mailto threshold', () => {
  const draft = createInquiryDraft(sample(), recipient);
  assert.equal(draft.fitsMailto, true);
  assert.ok(draft.mailto.length <= MAX_DRAFT_URL_LENGTH);
});
test('a long inquiry keeps every character in a copyable draft', () => {
  const brief = '🌌 '.repeat(700);
  const draft = createInquiryDraft({ ...sample(), brief }, recipient);
  assert.equal(draft.fitsMailto, false);
  assert.ok(draft.text.includes(brief.trim()));
  assert.equal(new URL(draft.shortMailto).searchParams.has('body'), false);
});
test('draft formatting normalizes whitespace and line endings without mutating inputs', () => {
  const values = { ...sample(), name: ' Alex ', email: ' alex@example.com ', brief: ' First line\r\nSecond line ' };
  const original = JSON.stringify(values);
  const draft = createInquiryDraft(values, recipient);
  assert.equal(JSON.stringify(values), original);
  assert.ok(draft.body.includes('Name: Alex\r\n'));
  assert.ok(draft.body.endsWith('First line\r\nSecond line'));
  assert.ok(!draft.text.includes('\r'));
});
test('each empty form has an independent services array', () => {
  const first = emptyInquiry(); first.services.push('website');
  assert.deepEqual(emptyInquiry().services, []);
});
