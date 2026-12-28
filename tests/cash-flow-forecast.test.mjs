// Run with: node --test tests/cash-flow-forecast.test.mjs
// The cash flow forecast page: its sample 13 weeks add up and match the story beside them, it calls the
// forecast an estimate, and prices stay on the pricing page.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const page = readFileSync(new URL('../cash-flow-forecast.html', import.meta.url), 'utf8');
const num = (s) => +s.replace('−', '-').replace(/[$,]/g, '');
const weeks = [...page.matchAll(/<th scope="row">(\d+)<\/th><td>([^<]+)<\/td><td>([^<]+)<\/td><td>([^<]+)<\/td>/g)]
  .map(([, week, ...v]) => { const [moneyIn, out, end] = v.map(num); return { week: +week, moneyIn, out, end }; });
const lowest = (ws) => ws.reduce((a, w) => (w.end < a.end ? w : a));

test('the sample 13 weeks follow the story and add up', () => {
  assert.deepEqual(weeks.map((w) => w.week), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]);
  let cash = 6000;
  for (const { week, moneyIn, out, end } of weeks) {
    assert.equal(moneyIn, 4000 + (week === 8 ? 6000 : 0), `in ${week}`);
    assert.equal(out, 2000 + (week % 2 ? 0 : 3600) + (week % 4 === 1 ? 2000 : 0) + (week === 6 ? 4500 : 0), `out ${week}`);
    cash += moneyIn - out;
    assert.equal(end, cash, `cash ${week}`);
  }
  assert.deepEqual([lowest(weeks).week, lowest(weeks).end, cash], [6, -1300, 3900]);
});

test('the fix in the story works: the invoice paid in week 6', () => {
  const fixed = weeks.map((w) => ({ ...w, end: w.end + (w.week === 6 || w.week === 7 ? 6000 : 0) }));
  assert.equal(fixed[5].end, 4700);
  assert.deepEqual([lowest(fixed).week, lowest(fixed).end], [10, 3500]);
  for (const said of ['$1,300 below zero', 'ends at $4,700', 'week 10, at $3,500', 'ends with $3,900']) assert.ok(page.includes(said), said);
});

test('the forecast is called an estimate, and no plan prices', () => {
  assert.ok(page.includes('A forecast is an estimate, not a promise.'));
  assert.ok(!/\/ ?mo\b|a month\b|per month/i.test(page));
});
