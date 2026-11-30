'use strict';
/* The AI Journey's nine personas and 17 interests drive the journey engine: every combination is recognised,
   produces a complete journey that reflects the choices, and the original ids still work. */
const test = require('node:test');
const assert = require('node:assert/strict');
const content = require('../public/data/content.js');
const contentAr = require('../public/data/content-ar.js');
const catalog = require('../public/data/catalog.js');
const rules = require('../public/shared/journey-rules.js');
const { localizeContent } = require('../public/shared/localize.js');
const { validateContent } = require('../server/validate-content');
const { createRecommender } = require('../server/recommender');
const { loadConfig } = require('../server/config');
const { silentLogger } = require('../server/log');

const ctx = { content, catalog, sessions: [] };
const ROLES = ['gov', 'tech', 'student', 'leader', 'security', 'dataai', 'business', 'educator', 'other'];
const INTERESTS = ['agentic', 'genai', 'ml', 'data', 'vision', 'language', 'automation', 'dataeng', 'future',
  'gov', 'cyber', 'safety', 'cx', 'responsible', 'strategy', 'decision', 'productivity'];

test('nine personas, three levels and 17 interests in two categories, in the order shown on screen', () => {
  assert.deepEqual(content.roles.map(r => r.id), ROLES);
  assert.deepEqual(content.experience.map(e => e.id), ['beginner', 'intermediate', 'advanced']);
  assert.deepEqual(content.interests.map(i => i.id), INTERESTS);
  assert.deepEqual(content.interestGroups.map(g => g.id), ['tech', 'business']);
  assert.equal(content.interests.filter(i => i.group === 'tech').length, 9);
  assert.equal(content.interests.filter(i => i.group === 'business').length, 8);
  assert.deepEqual(validateContent(content, catalog), []);
});

test('the original role and interest ids are still accepted (earlier links and saved profiles)', () => {
  for (const role of ['gov', 'tech', 'student', 'leader', 'other'])
    assert.ok(rules.validateProfile({ role, experience: 'beginner', interests: ['agentic', 'genai', 'gov', 'cyber', 'cx', 'data', 'automation', 'future'] }, content).profile, role);
  assert.match(rules.validateProfile({ role: 'pilot', experience: 'beginner', interests: ['agentic'] }, content).error, /role/);
  assert.match(rules.validateProfile({ role: 'gov', experience: 'beginner', interests: ['astrology'] }, content).error, /interest/);
});

test('every persona with every level and every single interest gets a complete, valid journey', () => {
  for (const role of ROLES) for (const experience of ['beginner', 'intermediate', 'advanced']) for (const i of INTERESTS) {
    const { profile, error } = rules.validateProfile({ role, experience, interests: [i] }, content);
    assert.ok(profile, error);
    const plan = rules.buildRulesPlan(profile, ctx);
    assert.equal(plan.stages.length, 4);
    plan.stages.forEach(s => assert.ok(s.courseIds.length, `${role}/${experience}/${i} ${s.stage}`));
    const { repairs } = rules.sanitizePlan(plan, profile, ctx);
    assert.equal(repairs, 0, `${role}/${experience}/${i}`);
  }
});

test('each interest steers the journey towards matching courses', () => {
  for (const i of INTERESTS) {
    const plan = rules.buildRulesPlan({ role: 'other', experience: 'intermediate', interests: [i] }, ctx);
    const courses = plan.stages.flatMap(s => s.courseIds).map(id => catalog.courses.find(c => c.id === id));
    assert.ok(courses.some(c => c.interests.includes(i)), `no course for ${i}`);
  }
});

test('several interests are reflected across the journey, not just one', () => {
  const interests = ['vision', 'responsible', 'productivity'];
  const plan = rules.buildRulesPlan({ role: 'business', experience: 'beginner', interests }, ctx);
  const covered = new Set(plan.stages.flatMap(s => s.courseIds).flatMap(id => catalog.courses.find(c => c.id === id).interests).filter(x => interests.includes(x)));
  assert.ok(covered.size >= 2, `only ${[...covered]} covered`);
  assert.match(plan.summary, /Computer Vision/); assert.match(plan.summary, /Responsible AI & Governance/); assert.match(plan.summary, /Personal Productivity/);
});

test('the persona changes the track, the summary and the next steps', () => {
  const base = { experience: 'intermediate', interests: ['data', 'safety'] };
  const sec = rules.buildRulesPlan({ ...base, role: 'security' }, ctx), dat = rules.buildRulesPlan({ ...base, role: 'dataai' }, ctx);
  assert.equal(sec.primaryTrack, 'cyber'); assert.equal(dat.primaryTrack, 'data');
  assert.match(sec.summary, /law enforcement and security professional/); assert.match(dat.summary, /data and AI professional/);
  assert.notEqual(sec.stages[0].nextStep, dat.stages[0].nextStep);
  for (const role of ROLES) assert.ok(content.rules.nextSteps[role], role);
});

test('the persona and level change the courses', () => {
  const p = lvl => rules.buildRulesPlan({ role: 'educator', experience: lvl, interests: ['ml', 'decision'] }, ctx).stages.flatMap(s => s.courseIds).map(id => catalog.courses.find(c => c.id === id).level);
  assert.ok(p('beginner').every(l => l !== 'advanced'));
  assert.ok(p('advanced').every(l => l !== 'beginner'));
});

test('Arabic: every new persona and interest is translated and the rules write Arabic summaries', () => {
  const ar = localizeContent(content, contentAr);
  ar.roles.forEach(r => assert.match(r.label + r.desc, /[؀-ۿ]/, r.id));
  ar.interests.forEach(i => { assert.match(i.label + i.desc, /[؀-ۿ]/, i.id); assert.equal(i.group, content.interests.find(x => x.id === i.id).group); });
  ar.interestGroups.forEach(g => assert.match(g.label, /[؀-ۿ]/, g.id));
  for (const role of ROLES) {
    const plan = rules.buildRulesPlan({ role, experience: 'beginner', interests: ['vision', 'strategy'] }, { content: ar, catalog, sessions: [], lang: 'ar' });
    assert.match(plan.summary, /^بصفتك /); assert.doesNotMatch(plan.summary, /undefined/);
  }
});

test('the AI recommender is told the persona and the interest categories', async () => {
  let request;
  const create = async req => { request = req; throw Object.assign(new Error('offline'), { status: 500 }); };
  const client = { messages: { create }, beta: { messages: { create } } };
  const cfg = loadConfig({ ANTHROPIC_API_KEY: 'test-key' });
  const rec = createRecommender({ config: cfg, logger: silentLogger, client, content, catalog, rules });
  const out = await rec.recommend({ role: 'security', experience: 'advanced', interests: ['safety', 'vision'] }, []);
  assert.equal(out.source, 'rules'); // falls back to the offline rules, still personalised
  const system = request.system.map(b => b.text).join('\n'), user = request.messages[0].content;
  assert.match(system, /Law Enforcement & Security/); assert.match(system, /Business Applications & Impact/); assert.match(system, /Adapt to the role/);
  assert.match(typeof user === 'string' ? user : JSON.stringify(user), /Public Safety & Security.*Computer Vision|Computer Vision.*Public Safety/s);
});
