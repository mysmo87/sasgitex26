'use strict';
/* Tracking almost everything: visits, pages, the journey funnel, content, the AI Assistant, passports, Fekra and the
   phone page. Events arrive in batches, every value is checked against the booth's own lists, nothing personal is
   kept, and the staff page sees a fuller summary and every saved passport in full. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const http = require('http');
const { createInteractionLog } = require('../server/interactions');
const { createPassportStore } = require('../server/passport-store');
const { createApp } = require('../server/app');
const { loadConfig } = require('../server/config');
const { silentLogger } = require('../server/log');
const content = require('../public/data/content.js');
const catalog = require('../public/data/catalog.js');
const featured = require('../public/data/featured-industries.js').industries;
const rolePaths = require('../public/data/role-paths.js').roles;

const TOKEN = 'staff-key-for-tests-123456';
const staff = { Authorization: `Bearer ${TOKEN}` };
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'interactions-more-'));
const course = catalog.courses[0];

async function start() {
  const dir = tmp();
  const config = loadConfig({ PASSPORT_ADMIN_TOKEN: TOKEN });
  const passports = createPassportStore({ dir: path.join(dir, 'passports'), persistent: true, logger: silentLogger });
  const interactions = createInteractionLog({ dir: path.join(dir, 'interactions'), persistent: true, content, catalog, featured, rolePaths, logger: silentLogger });
  const server = http.createServer(createApp({ config, recommender: { stats: () => ({}) }, passports, interactions, rules: {}, content, catalog, logger: silentLogger, publicDir: path.join(__dirname, '..', 'public'), version: 'test' }));
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const req = (method, url, b, headers = {}) => fetch(base + url, { method, headers: { 'Content-Type': 'application/json', ...headers }, body: b ? JSON.stringify(b) : undefined })
    .then(async r => ({ status: r.status, text: await r.text() })).then(r => ({ ...r, body: (() => { try { return JSON.parse(r.text); } catch { return r.text; } })() }));
  return { dir, req, interactions, close: () => { passports.stop(); return new Promise(r => server.close(r)); } };
}

test('a batch is recorded event by event; unknown, server-only and invalid values are dropped', async () => {
  const s = await start();
  try {
    const out = await s.req('POST', '/api/events', { events: [
      { type: 'visit_started', lang: 'ar' },
      { type: 'page_viewed', page: 'experiences' },
      { type: 'page_viewed', page: 'admin-panel' },             // not a page: the value is dropped
      { type: 'demo_opened', demo: content.demos[0].id },
      { type: 'course_opened', course: course.id },
      { type: 'industry_opened', industry: featured[0].id },
      { type: 'industry_tab', industry: featured[0].id, tab: 'trends' },
      { type: 'role_path_opened', path: rolePaths[0].id },
      { type: 'interest_selected', interest: 'agentic', recommended: true },
      { type: 'assistant_asked', how: 'typed', text: 'my secret question' }, // the text is never kept
      { type: 'passport_created' },                             // only the server records this one
      { type: 'made_up' },
      { type: 'visit_ended', reason: 'done', seconds: 95, views: 4, name: 'Aisha' }
    ] });
    assert.equal(out.status, 202); assert.equal(out.body.accepted, 11);
    const events = await s.interactions.list();
    assert.equal(events.length, 11);
    assert.deepEqual(events.find(e => e.type === 'page_viewed' && !e.page), { at: events[2].at, type: 'page_viewed' });
    assert.deepEqual(Object.keys(events.find(e => e.type === 'assistant_asked')).sort(), ['at', 'how', 'type']);
    const raw = fs.readFileSync(path.join(s.dir, 'interactions', 'interactions.jsonl'), 'utf8');
    assert.ok(!/secret|Aisha/.test(raw), 'nothing typed or personal is stored');
    assert.equal((await s.req('POST', '/api/events', { events: [{ type: 'visit_started' }] }, { Origin: 'https://evil.example' })).status, 403);
  } finally { await s.close(); }
});

test('the summary has visits, the funnel, busiest hours, top lists with names, and phone scans', async () => {
  let now = new Date('2026-12-08T06:15:00Z'); // 10:15 in Dubai
  const log = createInteractionLog({ dir: tmp(), content, catalog, featured, rolePaths, logger: silentLogger, now: () => now });
  log.record('visit_started', { lang: 'en' }); log.record('visit_started', { lang: 'ar' });
  log.record('wizard_started', { from: 'home' }); log.record('wizard_step', { step: 'interests' });
  log.record('journey_generated', { track: 'agentic', level: 'Explorer', role: 'gov', source: 'rules' });
  log.record('wizard_step', { step: 'passport_form' }); log.record('passport_generated', { track: 'agentic', level: 'Explorer', avatar: 'preset', saved: true });
  log.record('passport_created', { track: 'agentic', level: 'Explorer', avatar: 'preset' });
  log.record('phone_opened', { saved: true, lang: 'en' }); log.record('phone_course_opened', { course: course.id });
  log.record('demo_opened', { demo: content.demos[0].id }); log.record('demo_opened', { demo: content.demos[0].id });
  log.record('industry_opened', { industry: featured[0].id }); log.record('role_path_opened', { path: rolePaths[0].id });
  log.record('assistant_asked', { how: 'suggested' });
  log.record('visit_ended', { reason: 'done', seconds: 120 }); log.record('visit_ended', { reason: 'idle', seconds: 60 });
  now = new Date('2026-12-08T10:05:00Z'); // 14:05 in Dubai
  log.record('visit_started', { lang: 'en' }); log.record('wizard_closed', { step: 2 });
  const s = await log.summary();
  assert.equal(s.visits.count, 3); assert.equal(s.visits.averageSeconds, 90); assert.deepEqual(s.visits.byLang, { English: 2, Arabic: 1 }); // no visit has ended with a language yet, so the start language is shown
  assert.deepEqual(s.funnel.map(f => f.count), [3, 1, 1, 1, 1, 1, 1, 1]);
  assert.equal(s.hours[10], 2); assert.equal(s.hours[14], 1); assert.equal(s.hoursBasis, 'visits');
  assert.deepEqual(s.top.demos, { [content.demos[0].title]: 2 });
  assert.deepEqual(s.top.phoneCourses, { [course.title]: 1 });
  assert.deepEqual(s.top.industries, { [featured[0].title.en]: 1 });
  assert.deepEqual(s.top.rolePaths, { [rolePaths[0].title.en]: 1 });
  assert.deepEqual(s.top.wizardClosedAt, { Interests: 1 });
  assert.deepEqual(s.phone, { opened: 1, saved: 1, list: 0, courses: 1, images: 0, shared: 0 });
  assert.equal(s.assistant.suggested, 1);
  // the original fields are still there for the staff page
  assert.equal(s.totals.journey_generated, 1); assert.equal(s.conversion, 100); assert.deepEqual(s.journeys.byTrack, { 'Agentic AI Foundations': 1 });
});

test('the staff export shows every saved passport in full, and the CSV keeps its first columns', async () => {
  const s = await start();
  try {
    const body = {
      ref: 'CFT-AB12C', consent: true, consentText: 'Saved with SAS for 180 days.', avatarSource: 'preset',
      visitor: { name: 'Test Visitor', email: 'test@example.com', org: 'Example Org' },
      journey: { track: 'agentic', secondary: 'gov', level: 1, summary: 'A short summary.', source: 'rules',
        stages: [{ key: 'discover', topic: 'What agents are', next: 'Try the demo.', courses: [course.ref] }, { key: 'learn', topic: 'Prompts', next: 'Attend a session.', courses: [] }] },
      attended: null, avatar: 'preset:orbit'
    };
    assert.equal((await s.req('POST', '/api/passports', body)).status, 201);
    const row = (await s.req('GET', '/api/passports/export', null, staff)).body.passports[0];
    assert.equal(row.name, 'Test Visitor'); assert.equal(row.email, 'test@example.com'); assert.equal(row.secondTrack, 'AI for Government Services');
    assert.equal(row.summary, 'A short summary.'); assert.equal(row.consentText, 'Saved with SAS for 180 days.'); assert.equal(row.avatar, 'Preset avatar');
    assert.equal(row.stages.length, 2); assert.equal(row.stages[0].stage, 'Discover'); assert.equal(row.stages[0].topic, 'What agents are');
    assert.equal(row.stages[0].courses[0].title, course.title); assert.equal(row.stages[0].next, 'Try the demo.');
    const csv = (await s.req('GET', '/api/passports/export?format=csv', null, staff)).text.replace(/^﻿/, '').split('\r\n')[0];
    assert.equal(csv, 'passport,created,name,email,organization,track,secondTrack,level,attended,courses,recommendedBy,consentAt,deleteAfter,updated,avatar,summary');
  } finally { await s.close(); }
});
