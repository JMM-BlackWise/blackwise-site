// Run with: node --test tests/pricing.test.mjs
// Every plan answers the Annual button: a yearly price, or a line saying it is billed monthly.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const card = (key) => { const i = html.indexOf(key); return html.slice(i, html.indexOf('<p>', i)); };

test('plans with a yearly price show what it comes to a month', () => {
  for (const p of ['personal', 'side_hustle']) assert.ok(card(`data-p="${p}"`).includes(`data-yr="${p}"`), p);
});

test('monthly-only plans say so', () => {
  for (const k of ['data-p="business_connect"', 'data-p="business_books"', 'data-p="business_books_pro"', 'data-shop="monthly"'])
    assert.ok(card(k).includes('data-mo-note'), k);
});
