// Run with: node --test tests/cpa.test.mjs
// The accountant page has its own address. Old links still reach it, its words live in one place,
// every link on it lands somewhere, and its sample numbers add up.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const read = (f) => readFileSync(new URL(f, root), 'utf8');
const cpa = read('cpa.html');
const home = read('index.html');
const js = read('home.js');

test('nothing redirects /cpa away, and /advisors leads to it', () => {
  const { redirects } = JSON.parse(read('vercel.json'));
  assert.ok(!redirects.some((r) => r.source === '/cpa'));
  assert.equal(redirects.find((r) => r.source === '/advisors').destination, '/cpa');
});

test('old home page links go to the new page', () => {
  for (const [from, to] of [['advisors', '/cpa'], ['firm-paid', '/cpa#firm-paid'], ['keep-quickbooks', '/cpa#keep-quickbooks']]) {
    assert.match(js, new RegExp(`"?${from}"?:"${to}"`), from);
    assert.ok(!home.includes(`id="${from}"`) && !home.includes(`"#${from}"`), from);
    if (to.includes('#')) assert.ok(cpa.includes(`id="${from}"`), from);
  }
});

test('the accountant section is not on the home page too', () => {
  assert.ok(!home.includes('data-view="advisors"'));
  assert.ok(!home.includes('Dainen Brass'));
  assert.equal(cpa.match(/<h1/g).length, 1);
});

test('every link on the page lands on something that exists', () => {
  for (const [, href] of cpa.matchAll(/<a [^>]*href="([^"]+)"/g)) {
    if (/^(https:\/\/app\.blackwiseai\.com|mailto:info@blackwiseai\.com)/.test(href)) continue;
    const [, path, , id] = href.match(/^(\/[\w-]*)?(#([\w-]+))?$/) || assert.fail(href);
    const file = !path ? 'cpa.html' : path === '/' ? 'index.html' : `${path.slice(1)}.html`;
    assert.ok(existsSync(new URL(file, root)), href);
    if (id) assert.ok(read(file).includes(`data-view="${id}"`) || read(file).includes(`id="${id}"`), href);
  }
});

test('every drawing the page uses is on the page', () => {
  for (const [, id] of cpa.matchAll(/<use href="#([\w-]+)"/g)) assert.ok(cpa.includes(`<symbol id="${id}"`), id);
});

test('the sample review adds up', () => {
  const rows = [...cpa.matchAll(/<td>([^<]+)<\/td><td>([^<]+)<\/td>/g)].map((r) => r.slice(1).map((v) => +v.replace('−', '-').replace(/[$,+]/g, '')));
  assert.equal(rows.length, 6);
  const total = rows.pop();
  for (const i of [0, 1]) assert.equal(rows.reduce((t, r) => t + r[i], 0), total[i]);
  assert.equal(total[1] - rows[0][1], 803);
  assert.equal(total[0] - rows[0][0], 915);
});

test('the page says BlackWise is not an investment adviser', () => {
  assert.ok(cpa.includes('It does not recommend securities or trades, and it is not a registered investment adviser.'));
  assert.ok(cpa.includes('It is not tax, legal, or investment advice.'));
});
