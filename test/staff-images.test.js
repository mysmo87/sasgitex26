'use strict';
/* The SAS booth team can download saved passport images: one at a time, or all of them in one ZIP. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const http = require('http');
const zlib = require('zlib');
const { createPassportStore } = require('../server/passport-store');
const { createApp } = require('../server/app');
const { loadConfig } = require('../server/config');
const { silentLogger } = require('../server/log');
const { createZip, crc32 } = require('../server/zip');
const content = require('../public/data/content.js');
const catalog = require('../public/data/catalog.js');

const jpeg = n => Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(n, n % 251)]);
const body = (ref, name, img) => ({
  ref, consent: true, consentText: 'Save my passport with SAS.', image: 'data:image/jpeg;base64,' + img.toString('base64'),
  visitor: { name, email: 'visitor@example.com', org: 'Example Org' },
  journey: { code: 'CFT-X', track: 'agentic', secondary: 'gov', level: 0, source: 'rules', stages: [{ stage: 'discover', courses: ['c01'] }, { stage: 'learn', courses: ['c02'] }, { stage: 'practice', courses: [] }, { stage: 'innovate', courses: [] }] }
});
/* read the entries of a stored (uncompressed) ZIP from its central directory */
function unzip(buf) {
  const end = buf.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
  assert.ok(end >= 0, 'end of central directory');
  const count = buf.readUInt16LE(end + 10); let p = buf.readUInt32LE(end + 16); const out = [];
  for (let i = 0; i < count; i++) {
    assert.equal(buf.readUInt32LE(p), 0x02014b50);
    const crc = buf.readUInt32LE(p + 16), size = buf.readUInt32LE(p + 20), nlen = buf.readUInt16LE(p + 28), at = buf.readUInt32LE(p + 42);
    const name = buf.slice(p + 46, p + 46 + nlen).toString('utf8');
    assert.equal(buf.readUInt32LE(at), 0x04034b50);
    const data = buf.slice(at + 30 + buf.readUInt16LE(at + 26), at + 30 + buf.readUInt16LE(at + 26) + size);
    assert.equal(crc32(data), crc, `crc of ${name}`);
    out.push({ name, data }); p += 46 + nlen;
  }
  return out;
}

test('the ZIP writer produces a valid archive with UTF-8 names', async () => {
  const parts = []; const z = createZip(async b => { parts.push(b); });
  await z.add('CFT-AAAAA ليلى.jpg', jpeg(10)); await z.add('b.jpg', jpeg(2000));
  assert.equal(await z.finish(), 2);
  const files = unzip(Buffer.concat(parts));
  assert.deepEqual(files.map(f => f.name), ['CFT-AAAAA ليلى.jpg', 'b.jpg']);
  assert.ok(files[1].data.equals(jpeg(2000)));
  assert.equal(crc32(Buffer.from('123456789')), 0xcbf43926); // the standard CRC-32 check value
});

test('HTTP: staff download one passport image or all of them as a ZIP, only with the staff key', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'staff-images-')), token = 'staff-token-0123456789-abcdef';
  const config = loadConfig({ DATA_DIR: dir, PASSPORT_ADMIN_TOKEN: token });
  const passports = createPassportStore({ dir: config.passport.storeDir, persistent: true });
  const server = http.createServer(createApp({ config, recommender: { stats: () => ({}) }, passports, rules: {}, content, catalog, logger: silentLogger, publicDir: path.join(__dirname, '..', 'public'), version: 'test' }));
  await new Promise(r => server.listen(0, r));
  const base = `http://127.0.0.1:${server.address().port}`, auth = { Authorization: `Bearer ${token}` };
  const post = b => fetch(base + '/api/passports', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) }).then(r => r.json());
  try {
    const a = await post(body('CFT-AB12C', 'Aisha Al Mansoori', jpeg(300)));
    await post(body('CFT-CD34E', 'Omar: "the/one"', jpeg(500)));
    await post(body('CFT-EF56G', 'ليلى حداد', jpeg(700)));
    // the list says which passports have an image
    const list = await (await fetch(base + '/api/passports/export', { headers: auth })).json();
    assert.equal(list.count, 3); assert.ok(list.passports.every(p => p.image === true));
    // one image
    assert.equal((await fetch(base + '/api/passports/export/CFT-AB12C/image')).status, 401);
    assert.equal((await fetch(base + '/api/passports/export/CFT-AB12C/image', { headers: { Authorization: 'Bearer wrong-token-0123456789' } })).status, 401);
    assert.equal((await fetch(base + '/api/passports/export/CFT-AB12C/image', { headers: { ...auth, Origin: 'https://evil.example' } })).status, 403);
    assert.equal((await fetch(base + '/api/passports/export/CFT-ZZZZZ/image', { headers: auth })).status, 404);
    const one = await fetch(base + '/api/passports/export/CFT-AB12C/image', { headers: auth });
    assert.equal(one.status, 200); assert.equal(one.headers.get('content-type'), 'image/jpeg');
    assert.match(one.headers.get('content-disposition'), /attachment; filename="CFT-AB12C Aisha Al Mansoori\.jpg"/);
    assert.ok(Buffer.from(await one.arrayBuffer()).equals(jpeg(300)));
    // all images
    assert.equal((await fetch(base + '/api/passports/export/images.zip')).status, 401);
    const zip = await fetch(base + '/api/passports/export/images.zip', { headers: auth });
    assert.equal(zip.status, 200); assert.equal(zip.headers.get('content-type'), 'application/zip');
    const files = unzip(Buffer.from(await zip.arrayBuffer()));
    assert.deepEqual(files.map(f => f.name).sort(), ['CFT-AB12C Aisha Al Mansoori.jpg', 'CFT-CD34E Omar the one.jpg', 'CFT-EF56G ليلى حداد.jpg']);
    assert.ok(files.find(f => f.name.startsWith('CFT-CD34E')).data.equals(jpeg(500)));
    // a passport the visitor deleted is no longer in the ZIP
    await fetch(base + '/api/passports/CFT-AB12C', { method: 'DELETE', headers: { 'X-Passport-Key': a.key } });
    const after = unzip(Buffer.from(await (await fetch(base + '/api/passports/export/images.zip', { headers: auth })).arrayBuffer()));
    assert.equal(after.length, 2);
    assert.equal((await fetch(base + '/api/passports/export/CFT-AB12C/image', { headers: auth })).status, 404);
  } finally { server.close(); passports.stop(); }
});
