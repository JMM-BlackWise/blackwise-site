// Run with: node --test tests/security.test.mjs
// The home page security section says only what the app does today, and claims no certification we don't hold.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const html = read('index.html');
const from = html.indexOf('id="security"');
const band = html.slice(from, html.indexOf('</section>', from));

test('the section covers bank links that cannot move money, two-step sign-in, AI and the activity log', () => {
  assert.ok(from > 0);
  for (const t of ["The link can't send or withdraw money", 'Two-step sign-in', 'AI is off until you turn it on', 'Activity log']) assert.ok(band.includes(t), t);
});

test('Plaid, Stripe, Square and HubSpot are named for what each one does, never as partners', () => {
  const row = band.slice(band.indexOf('Secured with'));
  for (const t of ['through Plaid, so BlackWise never sees your bank password', 'never sees or stores your card number', 'never sees your Square password', 'never sees your HubSpot password']) assert.ok(row.includes(t), t);
  assert.ok(!/partner|endorse/i.test(band));
});

test('no certification is claimed', () => {
  assert.ok(!/SOC ?2|ISO ?27001|PCI|certified|bank-level/i.test(band));
});

test('its links land on real sections', () => {
  assert.ok(read('privacy.html').includes('id="security"'));
  assert.ok(read('support.html').includes('id="security-report"'));
});
