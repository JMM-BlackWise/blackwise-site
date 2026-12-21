// Run with: node --test tests/hero.test.mjs
// The home headline is one short, fixed line. The rotating questions sit under it, never inside it,
// so search engines and link previews don't read them as one run-on headline.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const home = html.slice(html.indexOf('data-view="home"'));
const h1 = home.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)[1];

test('the headline is short and holds no rotating question', () => {
  const words = h1.replace(/<[^>]+>/g, '').trim().split(/\s+/);
  assert.ok(words.length <= 12, `${words.length} words`);
  assert.ok(!h1.includes('rot-q'));
});

test('the rotating questions are still in the hero', () => {
  assert.ok(home.slice(0, home.indexOf('</section>')).includes('id="rot"'));
});
