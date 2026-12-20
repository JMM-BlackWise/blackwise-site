// Run with: node --test tests/help-pages.test.mjs
// Docs and Support: the app and emails link to support anchors, so they must not disappear,
// and prices live only on the home page so the help pages never go stale.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const support = read('support.html');
const docs = read('docs.html');
const home = read('index.html');

test('support keeps every anchor other pages link to', () => {
  for (const id of ['connect', 'disconnect', 'ai', 'household', 'mfa', 'delete', 'advice', 'billing', 'quickbooks']) {
    assert.ok(support.includes(`id="${id}"`), id);
  }
});

test('every in-page link on docs and support points at an id that exists', () => {
  for (const [name, html] of [['docs', docs], ['support', support]]) {
    for (const [, id] of html.matchAll(/href="#([\w-]+)"/g)) assert.ok(html.includes(`id="${id}"`), `${name} #${id}`);
  }
  for (const [, id] of docs.matchAll(/href="\/support#([\w-]+)"/g)) assert.ok(support.includes(`id="${id}"`), `support #${id}`);
});

test('help pages quote no prices and no founding offers', () => {
  // Claude sample questions use dollar amounts ("I spent $40..."), which are not prices.
  const docsNoClaude = docs.slice(0, docs.indexOf('id="claude"')) + docs.slice(docs.indexOf('id="security"'));
  for (const html of [docsNoClaude, support]) {
    assert.ok(!/\$\s?\d/.test(html), 'price');
    assert.ok(!/founding/i.test(html), 'founding');
  }
});

test('the home footer links to Docs and Support', () => {
  const foot = home.slice(home.indexOf('<footer'));
  assert.ok(foot.includes('href="/docs"') && foot.includes('href="/support"'));
});

test('docs keep the public Claude section the directory links to', () => {
  for (const id of ['claude', 'claude-connect', 'claude-reads', 'claude-adds', 'claude-off']) assert.ok(docs.includes(`id="${id}"`), id);
});

test('docs point step-by-step help into the app and leave out internal details', () => {
  assert.ok(docs.includes('id="in-app-help"'));
  // The Claude section's sample questions may use numbers; check everything else.
  const rest = docs.slice(0, docs.indexOf('id="claude"')) + docs.slice(docs.indexOf('id="security"'));
  for (const word of [/access token/i, /\b\d+ days\b/i, /Sage Intacct/i, /supabase|vercel|sentry/i]) assert.ok(!word.test(rest), String(word));
});
