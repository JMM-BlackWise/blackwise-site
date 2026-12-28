// Run with: node --test tests/link-preview.test.mjs
// What Messages, Slack and email show when someone shares a page: a title, a line of text and a picture that exists.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url));

test('every public page has a preview title, text, address and picture', () => {
  for (const page of ['index', 'cpa', 'shops', 'cash-flow-forecast', 'quickbooks-bank-check', 'docs', 'support', 'privacy', 'terms', 'disclosures']) {
    const html = read(`${page}.html`).toString();
    for (const p of ['title', 'description']) assert.match(html, new RegExp(`property="og:${p}" content="[^"]{8,}"`), `${page} ${p}`);
    assert.ok(html.includes(`property="og:url" content="https://blackwiseai.com/${page === 'index' ? '' : page}"`), page);
    const [, image] = html.match(/property="og:image" content="https:\/\/blackwiseai\.com\/([^"]+)"/);
    const png = read(image);
    assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1200, 630]);
  }
});

test('the help and legal pages keep a focus ring and never scroll sideways over a long address', () => {
  const css = read('legal.css').toString();
  assert.match(css, /:focus-visible\{outline:2px/);
  assert.match(css, /code\{overflow-wrap:anywhere\}/);
});
