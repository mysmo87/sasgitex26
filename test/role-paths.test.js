'use strict';
/* AI Learning Paths by role: the content layer (public/data/role-paths.js) and how the page is wired in. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const D = require('../public/data/role-paths.js');

const PUB = path.join(__dirname, '..', 'public');
const AR = /[\u0600-\u06FF]/;

function pairs(o, at = 'data', out = []) {
  if (Array.isArray(o)) o.forEach((x, i) => pairs(x, `${at}[${i}]`, out));
  else if (o && typeof o === 'object') {
    if ('en' in o && typeof o.en === 'string') out.push({ at, v: o });
    Object.entries(o).forEach(([k, v]) => { if (k !== 'en' && k !== 'ar') pairs(v, `${at}.${k}`, out); });
  }
  return out;
}

test('five roles, in the order of the role page; the programmer / clinical trials role is gone', () => {
  assert.deepEqual(D.roles.map(r => r.title.en), ['Data Scientist', 'Machine Learning Engineer', 'Administrator', 'Business Analyst', 'Data Engineer']);
  assert.equal(new Set(D.roles.map(r => r.id)).size, 5);
  const words = JSON.stringify(D);
  assert.ok(!/Programmer \/ Clinical|Clinical Trials|التجارب السريرية/.test(words), 'no clinical trials role or path left');
});

test('every text is in English and Arabic', () => {
  const all = pairs(D);
  assert.ok(all.length > 60, `only ${all.length} bilingual texts`);
  all.forEach(({ at, v }) => {
    assert.ok(v.en.trim(), `${at}: English missing`);
    assert.ok(typeof v.ar === 'string' && v.ar.trim(), `${at}: Arabic missing`);
    if (/[A-Za-z]{3}/.test(v.en)) assert.match(v.ar, AR, `${at}: no Arabic letters`);
  });
});

test('each role has its description and three or four learning resources with working-looking links', () => {
  D.roles.forEach(r => {
    ['lead', 'text'].forEach(k => assert.ok(r[k].en && r[k].ar, `${r.id}.${k}`));
    assert.ok(!('stats' in r), `${r.id}: no salary or job figures on this page`);
    assert.ok(r.items.length >= 3 && r.items.length <= 4, `${r.id} items`);
    r.items.forEach(it => {
      assert.ok(['path', 'course', 'video'].includes(it.type), `${r.id}: type ${it.type}`);
      assert.ok(D.ui.costs[it.cost], `${r.id}: cost ${it.cost}`);
      assert.match(it.url, /^https:\/\/(learn\.sas\.com|www\.youtube\.com)\//, `${r.id}: ${it.url}`);
      assert.ok(it.title.en && it.title.ar && it.text.en && it.text.ar, `${r.id}: ${it.title.en}`);
      if (it.type === 'path') assert.equal(it.cost, 'subscription', `${it.title.en}: learning paths are learning subscriptions`);
    });
    if (r.more) assert.match(r.more.url, /^https:\/\/learn\.sas\.com\//, `${r.id} more`);
  });
  assert.ok(!('statsNote' in D.ui) && !('source' in D.ui), 'no figures note or source line');
});

test('provider-neutral on screen: no SAS, no product names, even though the links open the original pages', () => {
  const words = pairs(D).map(p => p.v.en + '\n' + p.v.ar).join('\n');
  ['SAS', 'Viya', 'Enterprise Guide', 'Office Analytics', 'Model Manager', 'Microsoft', 'Teams', 'Lightcast', 'salary', 'راتب']
    .forEach(w => assert.ok(!words.includes(w), `mentions ${w}`));
  assert.ok(!/®/.test(words), 'no trademark signs');
  const ui = fs.readFileSync(path.join(PUB, 'role-paths-ui.js'), 'utf8');
  assert.ok(!/url\.replace\(/.test(ui), 'the pop-up does not print the address under the QR code');
});

test('the page is loaded before app.js and replaces the old tracks grid; the curated tracks stay reachable', () => {
  const html = fs.readFileSync(path.join(PUB, 'index.html'), 'utf8');
  const a = html.indexOf('data/role-paths.js'), b = html.indexOf('role-paths-ui.js'), c = html.indexOf('src="app.js"');
  assert.ok(a > 0 && a < b && b < c, 'script order');
  const app = fs.readFileSync(path.join(PUB, 'app.js'), 'utf8');
  assert.ok(app.includes('ROLE_UI.render('), 'renderTracks uses the role page');
  const ui = fs.readFileSync(path.join(PUB, 'role-paths-ui.js'), 'utf8');
  assert.ok(ui.includes('data-action="open-track"'), 'curated tracks still open their details');
  assert.ok(ui.includes('data-action="start-journey"'), 'the journey is one tap away');
  new Function(ui); // parses
});
