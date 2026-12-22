// Run with: node --test tests/policy.test.mjs
// The site runs only its own script files (vercel.json, Content-Security-Policy). A script typed into a page, or one
// loaded from somewhere else, would be blocked in the browser, so this fails first.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const read = (f) => readFileSync(new URL(f, root), 'utf8');
const pages = readdirSync(root).filter((f) => f.endsWith('.html'));
const headers = Object.fromEntries(JSON.parse(read('vercel.json')).headers.find((h) => h.source === '/(.*)').headers.map((h) => [h.key, h.value]));
const policy = Object.fromEntries(headers['Content-Security-Policy'].split('; ').map((d) => [d.split(' ')[0], d.split(' ').slice(1)]));

test('every script is one of our own files', () => {
  for (const p of pages) {
    for (const [, attrs, body] of read(p).matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)) {
      const src = attrs.match(/src="([^"]+)"/)?.[1];
      assert.ok(src?.startsWith('/') && !src.startsWith('//'), `${p}: put the script in its own file`);
      assert.equal(body.trim(), '', p);
      assert.ok(existsSync(new URL(`.${src}`, root)), `${p}: ${src} is missing`);
    }
    assert.ok(!/\son[a-z]+\s*=\s*["']/.test(read(p)), `${p}: no onclick="..." in the page, use the script file`);
  }
});

test('the policy allows our own scripts only, and no other site can frame a page', () => {
  assert.deepEqual(policy['default-src'], ["'none'"]);
  assert.deepEqual(policy['script-src'], ["'self'"]);
  assert.deepEqual(policy['frame-ancestors'], ["'none'"]);
});

test('every server the scripts talk to is allowed', () => {
  const js = read('home.js');
  const hosts = [...js.matchAll(/(?:fetch\(|SB_URL=)"(https:\/\/[^/"]+)/g)].map((m) => m[1]);
  assert.ok(hosts.length >= 2);
  for (const h of hosts) assert.ok(policy['connect-src'].includes(h), h);
});
