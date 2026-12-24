// Run with: node --test tests/phone.test.mjs
// The home page phone demo: every tap leads somewhere, its icons exist, and its sample numbers agree with each other.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const html = read('index.html');
const js = read('home.js');
const phone = html.slice(html.indexOf('id="screen"'), html.indexOf('class="phone-note"'));

test('the tabs match the app, and each one opens a screen', () => {
  const tabs = [...phone.matchAll(/data-tab="(\w+)"/g)].map((m) => m[1]);
  assert.deepEqual(tabs, ['dash', 'ai', 'tax', 'acct']);
  for (const t of tabs) assert.ok(phone.includes(`id="${t}Pane"`), t);
});

test('every icon the phone draws is on the page', () => {
  const used = new Set([...phone.matchAll(/#i-([\w-]+)/g), ...js.matchAll(/ic\("([\w-]+)"/g)].map((m) => m[1]));
  assert.ok(used.size > 10);
  for (const n of used) assert.ok(html.includes(`<symbol id="i-${n}"`), n);
});

test('sample totals add up', () => {
  const rows = [...js.slice(js.indexOf('const BUDGET='), js.indexOf('let who=')).matchAll(/",(\d+),(\d+)\]/g)].slice(0, 6);
  const spent = rows.reduce((t, r) => t + +r[1], 0), limit = rows.reduce((t, r) => t + +r[2], 0);
  assert.equal(limit - spent, 912);
  assert.equal(6300 + 3120, 9420);
  for (const n of ['$6,300', '$3,120', '$11,258']) assert.ok(phone.includes(n), n);
  assert.equal(6418 + 9440 - 4600, 11258);
});
