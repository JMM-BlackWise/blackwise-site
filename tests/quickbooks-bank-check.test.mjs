// Run with: node --test tests/quickbooks-bank-check.test.mjs
// The QuickBooks bank check page: its sample deposits add up and match the story beside them, it says it isn't
// tied to Intuit, it keeps the check's limits, and prices stay on the pricing page.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const page = readFileSync(new URL('../quickbooks-bank-check.html', import.meta.url), 'utf8');
const num = (s) => +s.replace(/[$,]/g, '');
const rows = [...page.matchAll(/<th scope="row">([^<]+)<\/th><td>([^<]+)<\/td><td>([^<]+)<\/td>/g)]
  .map(([, name, bank, books]) => ({ name, bank: num(bank), books: num(books) }));
const sum = (k) => rows.slice(0, -1).reduce((n, r) => n + r[k], 0);

test('the sample deposits add up, and the three fixes close the gap', () => {
  assert.equal(rows.length, 6);
  assert.deepEqual([sum('bank'), sum('books')], [6570, 7740]);
  assert.deepEqual([rows[5].bank, rows[5].books], [6570, 7740]);
  assert.deepEqual(rows.slice(0, 5).map((r) => r.books - r.bank), [0, -860, 2000, 0, 30]);
  assert.equal(7740 + 860 - 2000 - 30, 6570);
  assert.equal(7740 + 860 - 2000, 6600);
  for (const said of ['$1,170 too much', '$7,740 + $860 − $2,000 − $30 = $6,570', 'from $7,740 to $6,600']) assert.ok(page.includes(said), said);
});

test('it is clear about Intuit and about what the check does not do', () => {
  assert.ok(page.includes('QuickBooks is a trademark of Intuit Inc. BlackWise is not affiliated with or endorsed by Intuit.'));
  assert.ok(page.includes('A flag is a question, not a verdict.'));
  assert.ok(!page.includes('<img'));
});

test('no plan prices', () => {
  assert.ok(!/\/ ?mo\b|a month\b|per month/i.test(page));
});
