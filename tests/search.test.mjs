// Run with: node --test tests/search.test.mjs
// What search engines read: one main address per page, a site map of the public pages, and the
// two QuickBooks return pages kept out of results.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const pages = readdirSync(new URL('..', import.meta.url)).filter((f) => f.endsWith('.html'));
const hidden = pages.filter((f) => f.startsWith('qbo-'));
const shown = pages.filter((f) => !hidden.includes(f));
const address = (f) => `https://blackwiseai.com/${f === 'index.html' ? '' : f.replace('.html', '')}`;

test('every public page names its main address and can be indexed', () => {
  for (const f of shown) {
    assert.deepEqual(read(f).match(/<link rel="canonical"[^>]*>/g), [`<link rel="canonical" href="${address(f)}">`], f);
    assert.ok(!read(f).includes('noindex'), f);
  }
});

test('the QuickBooks return pages stay out of search', () => {
  assert.equal(hidden.length, 2);
  for (const f of hidden) assert.ok(read(f).includes('<meta name="robots" content="noindex">'), f);
});

test('the site map lists exactly the public pages, and robots.txt points to it', () => {
  const listed = [...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  assert.deepEqual(listed.sort(), shown.map(address).sort());
  assert.ok(read('robots.txt').includes('Sitemap: https://blackwiseai.com/sitemap.xml'));
  assert.ok(!read('robots.txt').includes('Disallow'));
});

test('the home title says what BlackWise is, and the headline keeps the hook', () => {
  assert.ok(read('index.html').includes('<title>Business and Personal Finance App | BlackWise</title>'));
  assert.match(read('index.html'), /<h1>All your finances\. <span class="wise">One clear answer\.<\/span><\/h1>/);
});
