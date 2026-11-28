/* Run from the project root: node --test tests/site-footer.test.cjs
   Uses TypeScript already declared in package.json; no test dependency needed.
   These unit tests do NOT replace npm run typecheck or npm run build. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');

const root = path.resolve(__dirname, '..');
const source = fs.readFileSync(path.join(root, 'src/components/layout/SiteFooter.tsx'), 'utf8');
const css = fs.readFileSync(path.join(root, 'src/components/layout/SiteFooter.module.css'), 'utf8');
const compile = (text) => {
  const result = ts.transpileModule(text, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.React },
    reportDiagnostics: true,
  });
  assert.equal(result.diagnostics.length, 0, 'Source must parse without diagnostics');
  return result.outputText;
};
const siteModule = { exports: {} };
vm.runInNewContext(compile(fs.readFileSync(path.join(root, 'src/data/site.ts'), 'utf8')), { exports: siteModule.exports });
const site = siteModule.exports.site;

function render(options = {}) {
  const scroll = [];
  const focus = [];
  const module = { exports: {} };
  const header = options.header === false ? null : { focus: settings => focus.push({ target: 'header', ...settings }) };
  const main = options.main === false ? null : { focus: settings => focus.push({ target: 'main', ...settings }) };
  const Link = function Link() {};
  const cssMap = new Proxy({}, { get: (_, name) => name });
  const React = { createElement: (type, props, ...children) => ({ type, props: props ?? {}, children: children.flat(Infinity) }) };
  const document = {
    documentElement: { dataset: options.pagePaused ? { novexMotion: 'paused' } : {} },
    querySelector: () => header,
    getElementById: () => main,
  };
  const window = {
    matchMedia: () => ({ matches: !!options.reducedMotion }),
    sessionStorage: { getItem: () => {
      if (options.storageError) throw new Error('Storage blocked');
      return options.savedPause ? 'paused' : null;
    } },
    scrollTo: settings => scroll.push(settings),
  };
  const code = compile(source.replaceAll('import.meta.env.BASE_URL', JSON.stringify(options.base ?? '/')));
  vm.runInNewContext(code, {
    exports: module.exports, React, document, window, Date,
    require: (name) => {
      if (name === 'react-router-dom') return { Link };
      if (name === '../../data/site') return { site };
      // Off the live site, media comes from the project's own folder (src/lib/media.ts).
      if (name === '../../lib/media') return { mediaBase: options.base ?? '/' };
      if (name === './SiteFooter.module.css') return { default: cssMap };
      throw new Error(`Unexpected dependency: ${name}`);
    },
  });
  const tree = module.exports.SiteFooter();
  const nodes = [];
  const walk = node => { if (node && typeof node === 'object') { nodes.push(node); node.children.forEach(walk); } };
  walk(tree);
  return { nodes, scroll, focus, Link, clickTop: () => nodes.find(n => n.type === 'button').props.onClick() };
}
const text = node => typeof node === 'object' && node ? node.children.map(text).join('') : String(node ?? '');

test('footer keeps company copy and omits the development notice', () => {
  const { nodes } = render();
  assert.equal(text(nodes.find(n => n.props.className === 'tagline')), site.tagline.replace('. ', '.'));
  assert.ok(text(nodes[0]).includes('Digital products. Thoughtful experiences.'));
  assert.ok(!text(nodes[0]).includes('Structure preview'));
});
test('navigation uses the shared route list, not dead page hashes', () => {
  const { nodes, Link } = render();
  const links = nodes.filter(n => n.type === Link);
  assert.equal(links.length, site.navigation.length);
  links.forEach((link, index) => {
    assert.equal(link.props.to, site.navigation[index].to);
    assert.equal(text(link), site.navigation[index].label);
  });
});
test('email and current-year copyright use site information', () => {
  const { nodes } = render();
  assert.equal(nodes.find(n => n.type === 'a').props.href, `mailto:${site.email}`);
  assert.equal(text(nodes.find(n => n.props.className === 'copyright')), `© ${new Date().getFullYear()} ${site.name} Systems. All rights reserved.`);
});
test('wordmark supports a subdirectory base and remains accessible', () => {
  const { nodes } = render({ base: '/portfolio/' });
  const image = nodes.find(n => n.type === 'img');
  assert.equal(image.props.src, '/portfolio/images/home/novexarc-wordmark.png');
  assert.equal(image.props.alt, site.name);
  assert.equal(image.props.width, 1756);
  assert.equal(image.props.height, 661);
});
test('wordmark PNG exists at its exact referenced local path', () => {
  const buffer = fs.readFileSync(path.join(root, 'public/images/home/novexarc-wordmark.png'));
  assert.equal(buffer.subarray(1, 4).toString('ascii'), 'PNG');
  assert.equal(buffer.readUInt32BE(16), 1756);
  assert.equal(buffer.readUInt32BE(20), 661);
});
test('back to top scrolls smoothly and moves focus without an initial jump', () => {
  const result = render(); result.clickTop();
  assert.equal(result.scroll[0].top, 0);
  assert.equal(result.scroll[0].behavior, 'smooth');
  assert.equal(result.focus[0].target, 'header');
  assert.equal(result.focus[0].preventScroll, true);
});
for (const [name, options] of [
  ['OS reduced motion', { reducedMotion: true }],
  ['current page pause', { pagePaused: true }],
  ['saved pause on another route', { savedPause: true }],
]) {
  test(`back to top uses instant scrolling for ${name}`, () => {
    const result = render(options); result.clickTop();
    assert.equal(result.scroll[0].behavior, 'instant');
  });
}
test('blocked storage does not break back to top or reduced motion', () => {
  const result = render({ storageError: true, reducedMotion: true });
  assert.doesNotThrow(result.clickTop);
  assert.equal(result.scroll[0].behavior, 'instant');
});
test('missing header falls back to the main landmark; missing both is safe', () => {
  const result = render({ header: false }); result.clickTop();
  assert.equal(result.focus[0].target, 'main');
  const empty = render({ header: false, main: false });
  assert.doesNotThrow(empty.clickTop);
  assert.equal(empty.scroll[0].top, 0);
});
test('every CSS module class referenced by the component exists', () => {
  for (const [, name] of source.matchAll(/styles\.([a-zA-Z_][\w]*)/g)) {
    assert.match(css, new RegExp('\\.' + name + '(?![\\w-])'), `Missing class ${name}`);
  }
  assert.match(css, /padding-inline:\s*6\.1%/);
  assert.match(css, /max-width:\s*none/);
});
