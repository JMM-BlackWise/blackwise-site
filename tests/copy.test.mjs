// Run with: node --test tests/copy.test.mjs
// The three "What's different" lines stay word for word, in a supporting section of the home page (never the hero),
// and the AI line makes no price claim: paid plans list AI as included, so "not in your price" would be untrue.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const home = html.slice(html.indexOf('data-view="home"'), html.indexOf('<div class="view"', html.indexOf('data-view="home"')));
const section = (id) => {
  const from = home.indexOf(`id="${id}"`);
  return from < 0 ? '' : home.slice(from, home.indexOf('</section>', from));
};
const LINES = [
  "AI when you want it, off when you don't.",
  'Trusted accountants, financial and investment advisors are with you on one platform.',
  'Books, invoices, bills, taxes and forecasts. All your business finances in one place.',
];

test('the three lines are on the home page once each, in the supporting section', () => {
  const band = section('different');
  for (const line of LINES) {
    assert.ok(band.includes(line), line);
    assert.equal(html.split(line).length - 1, 1, `once: ${line}`);
  }
});

test('the hero does not carry them, and does not lead with accountants', () => {
  const hero = home.slice(home.indexOf('class="hero-band"'), home.indexOf('<section class="band"'));
  assert.ok(hero.length > 0);
  for (const line of LINES) assert.ok(!hero.includes(line), line);
  const h1 = (hero.match(/<h1[\s\S]*?<\/h1>/) || [''])[0];
  assert.ok(!/accountant|CPA/i.test(h1), 'hero headline');
});

test('the AI line makes no price claim', () => {
  assert.ok(!/not in your price/i.test(html));
  assert.ok(!/founding/i.test(section('different')));
});
