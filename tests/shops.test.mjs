// Run with: node --test tests/shops.test.mjs
// The tattoo shop and barber page: its sample pay adds up, prices stay on the pricing page,
// and it never says BlackWise pays the artists or keeps part of a deposit.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const shops = readFileSync(new URL('../shops.html', import.meta.url), 'utf8');

test('the sample pay adds up', () => {
  const v = [...shops.matchAll(/<td>([^<]+)<\/td>/g)].map((m) => +m[1].replace('−', '-').replace(/[$,]/g, ''));
  const [sales, supply, split, share, retail, tips, owed, paid, extra] = v;
  assert.equal(v.length, 9);
  assert.equal(supply, -sales * 0.05);
  assert.equal(split, sales + supply);
  assert.equal(share, split * 0.6);
  assert.equal(owed, share + retail + tips);
  assert.equal(extra, paid - owed);
  assert.equal(extra, -supply * 0.6);
});

test('no plan prices, and the money claims match the app', () => {
  assert.ok(!/\/ ?mo\b|a month\b|per month/i.test(shops));
  assert.ok(shops.includes("It doesn't send money to your artists."));
  assert.ok(shops.includes('BlackWise takes no cut of them.'));
});
