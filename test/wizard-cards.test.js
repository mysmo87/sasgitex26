'use strict';
/* Start Your AI Journey shows 21 cards on steps 1 and 2 (six roles, three levels, six plus six interests) over the same categories:
   every id is kept, a merged card selects all its categories, and recommendations only point at cards on screen. */
const test = require('node:test');
const assert = require('node:assert/strict');
const content = require('../public/data/content.js');
const contentAr = require('../public/data/content-ar.js');
const catalog = require('../public/data/catalog.js');
const rules = require('../public/shared/journey-rules.js');
const { localizeContent } = require('../public/shared/localize.js');
const { validateContent } = require('../server/validate-content');

const ctx = { content, catalog, sessions: [] };
const cards = Object.values(content.interestCards).flat();

test('six role cards and six interest cards per group, all real ids', () => {
  assert.deepEqual(content.roleCards, ['gov', 'dataai', 'business', 'security', 'educator', 'other']);
  content.roleCards.forEach(id => assert.ok(content.roles.find(r => r.id === id), id));
  assert.deepEqual(Object.keys(content.interestCards), content.interestGroups.map(g => g.id));
  for (const [g, ids] of Object.entries(content.interestCards)) {
    assert.equal(ids.length, 6, g);
    ids.forEach(id => assert.equal(content.interests.find(i => i.id === id).group, g, id));
  }
  assert.equal(content.roleCards.length + cards.length, 18);
  assert.ok(!cards.includes('future'));
  assert.deepEqual(validateContent(content, catalog), []);
});

test('every role and interest is kept, and each hidden one is reachable through a merge', () => {
  assert.equal(content.roles.length, 9); assert.equal(content.interests.length, 17);
  const merged = Object.values(content.interestMerges).flat();
  content.interests.forEach(i => assert.ok(cards.includes(i.id) || merged.includes(i.id) || i.id === 'future', i.id));
  Object.entries(content.interestMerges).forEach(([k, v]) => { assert.ok(cards.includes(k), k); v.forEach(id => assert.ok(content.interests.find(i => i.id === id), id)); });
  Object.entries(content.roleMerges).forEach(([k, v]) => { assert.ok(content.roleCards.includes(k)); v.forEach(id => assert.equal(rules.roleCard(id, content), k)); });
  // merged roles keep the same SAS-first profile as their card
  Object.entries(content.roleMerges).forEach(([k, v]) => v.forEach(id => assert.equal(content.rules.roleProfile[id], content.rules.roleProfile[k], id)));
});

test('a merged card selects all its categories and is named once', () => {
  assert.deepEqual(rules.expandInterests(['agentic', 'decision', 'ml'], content), ['agentic', 'automation', 'decision', 'productivity', 'ml']);
  assert.equal(rules.interestCard('language', content), 'genai');
  assert.equal(rules.interestCard('future', content), null);
  assert.equal(rules.interestCard('ml', content), 'ml');
  const ids = rules.expandInterests(['strategy', 'vision'], content);
  assert.deepEqual(rules.interestNames(ids, content), ['AI Strategy & Governance', 'Computer Vision']);
  const plan = rules.buildRulesPlan({ role: 'business', experience: 'beginner', interests: ids }, ctx);
  assert.match(plan.summary, /AI Strategy & Governance/); assert.doesNotMatch(plan.summary, /Responsible AI & Governance/);
});

test('up to three recommendations per role and level, always cards on screen', () => {
  for (const role of content.roles.map(r => r.id)) for (const lvl of content.experience.map(e => e.id)) {
    const rec = rules.recommendedInterests(role, lvl, content);
    assert.ok(rec.length >= 1 && rec.length <= 3, `${role}/${lvl}`);
    rec.forEach(id => assert.ok(cards.includes(id), `${role}/${lvl} ${id}`));
  }
  assert.deepEqual(rules.recommendedInterests(null, null, content), []);
});

test('every card choice builds a complete journey, in English and Arabic', () => {
  const ar = localizeContent(content, contentAr);
  for (const role of content.roleCards) for (const card of cards) {
    const { profile, error } = rules.validateProfile({ role, experience: 'intermediate', interests: rules.expandInterests([card], content) }, content);
    assert.ok(profile, error);
    const plan = rules.buildRulesPlan(profile, ctx);
    plan.stages.forEach(s => assert.ok(s.courseIds.length, `${role}/${card}`));
    assert.equal(rules.sanitizePlan(plan, profile, ctx).repairs, 0);
    const planAr = rules.buildRulesPlan(profile, { content: ar, catalog, sessions: [], lang: 'ar' });
    assert.match(planAr.summary, /^بصفتك /);
  }
});

test('Arabic labels for every card', () => {
  const ar = localizeContent(content, contentAr);
  content.roleCards.forEach(id => assert.match(ar.roles.find(r => r.id === id).label, /[؀-ۿ]/, id));
  cards.forEach(id => assert.match(ar.interests.find(i => i.id === id).label, /[؀-ۿ]/, id));
});
