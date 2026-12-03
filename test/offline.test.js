'use strict';
/* The booth's offline backup (OFFLINE_MODE): everything that needs the internet is off, and no page loads anything
   from another site, so the kiosk looks and works the same with the network unplugged. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { loadConfig } = require('../server/config');

const PUB = path.join(__dirname, '..', 'public');

test('OFFLINE_MODE switches off the AI, Fekra, the AI avatar, live news and saved passports', () => {
  const on = loadConfig({ ANTHROPIC_API_KEY: 'k', FAL_KEY: 'f', OFFLINE_MODE: 'true', PASSPORT_SAVE: 'always', PUBLIC_BASE_URL: 'https://example.com/' });
  assert.equal(on.offline, true);
  assert.equal(on.ai.enabled, false); assert.equal(on.fekra.enabled, false); assert.equal(on.avatar.enabled, false);
  assert.equal(on.news.enabled, false); assert.equal(on.passport.save, 'off');
  assert.match(on.publicBaseUrl, /^https:\/\/example\.com/);
  const off = loadConfig({ ANTHROPIC_API_KEY: 'k', FAL_KEY: 'f' });
  assert.equal(off.offline, false); assert.equal(off.ai.enabled, true); assert.equal(off.fekra.enabled, true); assert.equal(off.news.enabled, true);
});

test('pages load fonts and scripts only from the app itself', () => {
  for (const page of ['index.html', 'journey.html', 'flight-map.html', 'staff.html']) {
    const html = fs.readFileSync(path.join(PUB, page), 'utf8');
    const remote = [...html.matchAll(/<(?:link|script)[^>]+(?:href|src)="(https?:[^"]+)"/g)].map(m => m[1]);
    assert.deepEqual(remote, [], page);
  }
});

test('every bundled font file referenced by fonts.css exists, with its licence', () => {
  const css = fs.readFileSync(path.join(PUB, 'fonts.css'), 'utf8');
  const files = [...css.matchAll(/url\(([^)]+)\)/g)].map(m => m[1]);
  assert.ok(files.length >= 20);
  files.forEach(f => assert.ok(fs.existsSync(path.join(PUB, f)), f));
  ['rajdhani', 'noto-kufi-arabic', 'noto-sans-arabic'].forEach(f => assert.ok(fs.existsSync(path.join(PUB, 'fonts', f + '-OFL.txt')), f));
  for (const fam of ['Rajdhani', 'Noto Kufi Arabic', 'Noto Sans Arabic', 'Inter']) assert.match(css, new RegExp(`font-family:"${fam}"`), fam);
});
