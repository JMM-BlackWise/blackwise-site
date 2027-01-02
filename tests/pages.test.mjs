// Run with: node --test tests/pages.test.mjs
// Pages with their own address that share page.css and page.js (/cpa, /shops, /cash-flow-forecast, /quickbooks-bank-check): one headline each,
// every link lands somewhere, and every drawing is there.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const read = (f) => readFileSync(new URL(f, root), 'utf8');
const pages = readdirSync(root).filter((f) => f.endsWith('.html') && read(f).includes('href="/page.css"'));

test('each page has one headline, and the home page links to it', () => {
  assert.ok(pages.length >= 2);
  for (const page of pages) {
    assert.equal(read(page).match(/<h1/g).length, 1, page);
    assert.ok(read('index.html').includes(`href="/${page.replace('.html', '')}"`), page);
  }
});

test('every link lands on something that exists', () => {
  for (const page of pages) for (const [, href] of read(page).matchAll(/<a [^>]*href="([^"]+)"/g)) {
    if (/^(https:\/\/app\.blackwiseai\.com|mailto:info@blackwiseai\.com)/.test(href)) continue;
    const [, path, , id] = href.match(/^(\/[\w-]*)?(#([\w-]+))?$/) || assert.fail(`${page}: ${href}`);
    const file = !path ? page : path === '/' ? 'index.html' : `${path.slice(1)}.html`;
    assert.ok(existsSync(new URL(file, root)), `${page}: ${href}`);
    if (id) assert.ok(read(file).includes(`data-view="${id}"`) || read(file).includes(`id="${id}"`), `${page}: ${href}`);
  }
});

test('every drawing a page uses is on that page', () => {
  for (const page of pages) for (const [, id] of read(page).matchAll(/<use href="#([\w-]+)"/g)) assert.ok(read(page).includes(`<symbol id="${id}"`), `${page} #${id}`);
});

test('no page uses the same id twice, so a script never writes over the wrong part', () => {
  for (const page of readdirSync(root).filter((f) => f.endsWith('.html'))) {
    const ids = [...read(page).matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
    assert.deepEqual(ids.filter((id, i) => ids.indexOf(id) !== i), [], page);
  }
});
