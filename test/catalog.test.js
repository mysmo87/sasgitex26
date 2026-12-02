'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const content = require('../public/data/content.js');
const catalog = require('../public/data/catalog.js');
const rules = require('../public/shared/journey-rules.js');

const { sampleProfiles } = require('../scripts/profile-sample.js');
const allProfiles = () => sampleProfiles(content);

test('every course has a learning category', () => {
  catalog.courses.forEach(c => assert.ok(typeof c.category === 'string' && c.category.trim(), c.id));
});

test('SAS Learning courses are verified, link to the official course page, and record how they were checked', () => {
  const sas = catalog.courses.filter(c => c.provider === 'SAS Learning');
  assert.ok(sas.length >= 29);
  sas.forEach(c => {
    assert.ok(['free', 'membership'].includes(c.cost), c.id);
    assert.match(c.url, /^https:\/\/learn\.sas\.com\/course\/view\.php\?id=\d+$/, c.id);
    assert.match(c.verifiedOn, /^\d{4}-\d{2}-\d{2}$/, c.id);
    assert.ok('providerLevel' in c, c.id);
    assert.ok(c.hours === null || c.hours > 0, c.id);
    assert.ok(['technical', 'business', 'everyone'].includes(c.audience), c.id);
    assert.ok('industry' in c, c.id);
  });
  // the 22 courses added in December 2026 say what was confirmed on the page
  sas.filter(c => c.verified).forEach(c => { assert.ok(c.verified.access && c.verified.hours && c.verified.languages.length, c.id); });
  assert.equal(sas.filter(c => c.verified).length, 22);
  // subscription courses are never shown as free
  ['sas-programming-ai-assistant', 'sas-aml-compliance', 'sas-ifrs17'].forEach(id => assert.equal(catalog.courses.find(c => c.id === id).cost, 'membership', id));
});

test('SAS first, not SAS only: other providers supply at most two courses per journey, and each stage prefers two providers', () => {
  let sasPairs = 0, pairs = 0;
  for (const p of allProfiles()) {
    const plan = rules.buildRulesPlan(p, { content, catalog, sessions: [] });
    const count = {};
    plan.stages.flatMap(s => s.courseIds).forEach(id => { const k = rules.providerKey(catalog.courses.find(c => c.id === id)); count[k] = (count[k] || 0) + 1; });
    Object.entries(count).forEach(([k, n]) => { if (k !== 'sas learning') assert.ok(n <= rules.MAX_PER_PROVIDER, JSON.stringify(p)); });
    plan.stages.forEach(s => { if (s.courseIds.length === 2) { const [a, b] = s.courseIds.map(id => rules.providerKey(catalog.courses.find(c => c.id === id))); pairs++; if (a === 'sas learning' && b === 'sas learning') sasPairs++; } });
  }
  assert.ok(sasPairs / pairs < .05, `stages with two SAS courses: ${sasPairs} of ${pairs}`); // only when nothing else fits
});

test('provider families group co-branded courses', () => {
  assert.equal(rules.providerKey({ provider: 'DeepLearning.AI on Coursera' }), rules.providerKey({ provider: 'DeepLearning.AI × crewAI' }));
  assert.notEqual(rules.providerKey({ provider: 'SAS Learning' }), rules.providerKey({ provider: 'Kaggle Learn' }));
});
