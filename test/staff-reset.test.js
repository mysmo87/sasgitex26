'use strict';
/* Staff reset (POST /api/staff/reset): needs the staff key and the word RESET, and deletes only what is ticked. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const http = require('http');
const { createInteractionLog } = require('../server/interactions');
const { createPassportStore } = require('../server/passport-store');
const { createStore } = require('../server/fekra-store');
const { createApp } = require('../server/app');
const { loadConfig } = require('../server/config');
const { silentLogger } = require('../server/log');
const content = require('../public/data/content.js');
const catalog = require('../public/data/catalog.js');

const TOKEN = 'staff-key-for-tests-123456';
const JPEG = 'data:image/jpeg;base64,' + Buffer.from([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3, 4]).toString('base64');
const staff = { Authorization: `Bearer ${TOKEN}` };
const passportBody = ref => ({
  ref, consent: true, consentText: 'Saved.', avatarSource: 'preset',
  visitor: { name: 'Test Visitor', email: 'test@example.com', org: 'Example Org' },
  journey: { track: 'agentic', level: 0, summary: 'A start.', source: 'rules', stages: [{ key: 'discover', topic: 'T', next: 'N', courses: [] }] },
  attended: null, avatar: 'preset:orbit', image: JPEG
});

async function start() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'staff-reset-'));
  const config = loadConfig({ PASSPORT_ADMIN_TOKEN: TOKEN });
  const passports = createPassportStore({ dir: path.join(dir, 'passports'), persistent: true, logger: silentLogger });
  const interactions = createInteractionLog({ dir: path.join(dir, 'interactions'), persistent: true, content, logger: silentLogger });
  const store = createStore({ dir: path.join(dir, 'fekra'), persistent: true, logger: silentLogger });
  const server = http.createServer(createApp({ config, recommender: { stats: () => ({}) }, passports, interactions, store, fekra: { status: () => ({ enabled: false }), stats: () => ({}) }, rules: {}, content, catalog, logger: silentLogger, publicDir: path.join(__dirname, '..', 'public'), version: 'test' }));
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const req = (method, url, b, headers = {}) => fetch(base + url, { method, headers: { 'Content-Type': 'application/json', ...headers }, body: b ? JSON.stringify(b) : undefined })
    .then(async r => ({ status: r.status, body: await r.json().catch(() => null) }));
  return { dir, req, store, interactions, close: () => { passports.stop(); return new Promise(r => server.close(r)); } };
}

test('reset needs the staff key and RESET, and deletes only the ticked data', async () => {
  const s = await start();
  try {
    for (const ref of ['CFT-AB12C', 'CFT-CD34E']) assert.equal((await s.req('POST', '/api/passports', passportBody(ref))).status, 201);
    s.interactions.record('journey_generated', { track: 'agentic' });
    await s.store.create({ title: 'An idea', status: 'draft' });
    assert.equal((await s.req('GET', '/api/passports/export', null, staff)).body.count, 2);

    assert.equal((await s.req('POST', '/api/staff/reset', { confirm: 'RESET', passports: true })).status, 401);
    assert.equal((await s.req('POST', '/api/staff/reset', { confirm: 'RESET', passports: true }, { Authorization: 'Bearer wrong-key-000000000000' })).status, 401);
    assert.equal((await s.req('POST', '/api/staff/reset', { confirm: 'reset please', passports: true }, staff)).status, 400);
    assert.equal((await s.req('GET', '/api/staff/reset', null, staff)).status, 405);
    assert.equal((await s.req('GET', '/api/passports/export', null, staff)).body.count, 2); // nothing deleted yet

    const only = await s.req('POST', '/api/staff/reset', { confirm: 'RESET', passports: true }, staff);
    assert.equal(only.status, 200); assert.deepEqual(only.body.removed, { passports: 2 });
    assert.equal((await s.req('GET', '/api/passports/export', null, staff)).body.count, 0);
    assert.ok(!fs.readdirSync(path.join(s.dir, 'passports')).some(f => /^CFT-/.test(f)), 'passport files and images are gone');
    assert.ok((await s.req('GET', '/api/interactions', null, staff)).body.total >= 1, 'interactions were not ticked, so they stay');
    assert.equal((await s.req('GET', '/api/fekra/export', null, staff)).body.count, 1);

    const rest = await s.req('POST', '/api/staff/reset', { confirm: 'RESET', interactions: true, fekra: true }, staff);
    assert.equal(rest.status, 200); assert.equal(rest.body.removed.fekra, 1); assert.ok(rest.body.removed.interactions >= 1);
    assert.equal((await s.req('GET', '/api/interactions', null, staff)).body.total, 0);
    assert.equal((await s.req('GET', '/api/fekra/export', null, staff)).body.count, 0);
    s.interactions.record('journey_generated', { track: 'gov' }); // the log keeps working after a reset
    assert.equal((await s.interactions.list()).length, 1);
    assert.equal((await s.req('POST', '/api/passports', passportBody('CFT-AB12C'))).status, 201); // and so does saving
  } finally { await s.close(); }
});
