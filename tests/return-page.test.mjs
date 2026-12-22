// Run with: node --test tests/return-page.test.mjs
// The page people land on after connecting an app says "is connected" only when it is.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const js = readFileSync(new URL('../qbo-connected.js', import.meta.url), 'utf8');
const show = (search) => {
  const els = { title: { textContent: 'QuickBooks is connected' }, body: { textContent: '' }, back: {} };
  runInNewContext(js, { URLSearchParams, encodeURIComponent, location: { search }, window: {}, document: { getElementById: (id) => els[id] }, navigator: { userAgent: '', platform: '', maxTouchPoints: 0 } });
  return els.title.textContent;
};

test('connected says so, for the app that was connected', () => {
  assert.equal(show('?status=connected'), 'QuickBooks is connected');
  for (const [app, name] of [['hubspot', 'HubSpot'], ['intacct', 'Sage Intacct'], ['stripe', 'Stripe'], ['gusto', 'Gusto'], ['finch', 'Payroll']]) assert.equal(show(`?status=connected&app=${app}`), `${name} is connected`);
});

test('every other result never says connected', () => {
  for (const app of ['', '&app=hubspot', '&app=intacct', '&app=stripe', '&app=gusto', '&app=finch']) {
    for (const s of ['cancelled', 'expired', 'failed', 'something_new', 'constructor']) assert.ok(!/is connected/.test(show(`?status=${s}${app}`)), s + app);
  }
  assert.ok(!/is connected/.test(show('?status=wrong_company')));
});
