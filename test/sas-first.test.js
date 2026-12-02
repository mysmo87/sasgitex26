'use strict';
/* SAS-first recommendations: a relevant SAS course is preferred over comparable courses from other providers,
   but relevance, level and profile come first ("SAS first, not SAS only"). */
const test = require('node:test');
const assert = require('node:assert/strict');
const content = require('../public/data/content.js');
const contentAr = require('../public/data/content-ar.js');
const catalog = require('../public/data/catalog.js');
const rules = require('../public/shared/journey-rules.js');
const { localizeContent, localizeCatalog } = require('../public/shared/localize.js');
const { buildSystemPrompt } = require('../server/recommender');
const { sampleProfiles } = require('../scripts/profile-sample.js');

const ctx = { content, catalog, sessions: [] };
const course = id => catalog.courses.find(c => c.id === id);
const plan = p => rules.buildRulesPlan(p, ctx);
const ids = pl => pl.stages.flatMap(s => s.courseIds);
const sas = id => rules.isSAS(course(id));

test('the 28 requested SAS courses are all in the catalogue once, with their official links', () => {
  const wanted = [9049, 8207, 8901, 9046, 6443, 232, 877, 6332, 6344, 643, 214, 7274, 6345, 118, 6399, 8469, 8729, 8393, 8643, 7388, 8787, 8784, 8744, 646, 808, 817, 805, 754];
  for (const n of wanted) {
    const hits = catalog.courses.filter(c => c.url === `https://learn.sas.com/course/view.php?id=${n}`);
    assert.equal(hits.length, 1, `course ${n}`); assert.equal(hits[0].provider, 'SAS Learning');
  }
  assert.equal(new Set(catalog.courses.map(c => c.id)).size, catalog.courses.length);
  assert.equal(new Set(catalog.courses.map(c => c.ref)).size, catalog.courses.length);
});

test('existing courses keep their ids and passport QR codes (refs c1–c37)', () => {
  const refs = catalog.courses.map(c => c.ref);
  for (let n = 1; n <= 37; n++) assert.ok(refs.includes('c' + n), `c${n}`);
  assert.equal(course('anthropic-ai-fluency').ref, 'c1'); assert.equal(course('sas-agentic-ai-governance').ref, 'c32');
  assert.equal(catalog.courses.length, 59);
});

test('Scenario A: a beginner, non-technical visitor interested in Agentic AI starts with SAS Agentic AI – Concepts and Governance', () => {
  for (const role of ['business', 'leader', 'gov', 'other']) {
    const pl = plan({ role, experience: 'beginner', interests: ['agentic'] });
    assert.equal(pl.stages[0].courseIds[0], 'sas-agentic-ai-governance', role);
  }
});

test('Scenario B: when SAS does not cover a specialised topic, the existing courses are used', () => {
  const pl = plan({ role: 'dataai', experience: 'advanced', interests: ['ml', 'vision'] });
  const nonSas = ids(pl).filter(id => !sas(id));
  assert.ok(nonSas.includes('dlai-ml-specialization') || nonSas.includes('kaggle-ml-explainability'));
  assert.ok(nonSas.length >= ids(pl).length / 2);
});

test('Scenario C: partial SAS coverage gives a mixed journey', () => {
  const pl = plan({ role: 'tech', experience: 'intermediate', interests: ['agentic', 'cyber', 'language'] });
  const all = ids(pl);
  assert.ok(all.some(sas) && all.some(id => !sas(id)));
});

test('Scenario D: SAS courses unsuitable for the level or profile are not forced', () => {
  // a non-technical beginner interested in data never gets SAS programming or data engineering courses
  const pl = plan({ role: 'leader', experience: 'beginner', interests: ['data', 'dataeng'] });
  for (const id of ['sas-programming-1-essentials', 'sas-programming-getting-started', 'sas-data-engineering-getting-started', 'sas-agentic-ai-viya']) assert.ok(!ids(pl).includes(id), id);
  // a beginner never gets an advanced SAS course, an advanced visitor never a beginner one in the core stages
  assert.ok(ids(plan({ role: 'business', experience: 'beginner', interests: ['cx', 'dataeng', 'automation'] })).every(id => course(id).level !== 'advanced'));
  // a technical beginner may get them
  assert.ok(ids(plan({ role: 'dataai', experience: 'beginner', interests: ['dataeng', 'data'] })).some(id => course(id).audience === 'technical' && sas(id)));
});

test('industry courses appear only when the persona and interests point to the industry', () => {
  const industry = pl => ids(pl).map(course).filter(c => c.industry).map(c => c.industry);
  assert.ok(industry(plan({ role: 'security', experience: 'beginner', interests: ['safety', 'responsible', 'decision'] })).includes('banking'));
  assert.ok(ids(plan({ role: 'business', experience: 'intermediate', interests: ['decision', 'responsible'] })).includes('sas-ifrs17'));
  assert.ok(industry(plan({ role: 'dataai', experience: 'intermediate', interests: ['dataeng', 'responsible', 'decision'] })).includes('healthcare'));
  assert.ok(industry(plan({ role: 'business', experience: 'intermediate', interests: ['cx', 'dataeng'] })).includes('marketing'));
  assert.ok(industry(plan({ role: 'dataai', experience: 'intermediate', interests: ['ml', 'decision', 'future'] })).includes('energy'));
  // generic interests never unlock specialist industry courses
  for (const p of [{ role: 'dataai', experience: 'intermediate', interests: ['dataeng', 'data'] }, { role: 'dataai', experience: 'intermediate', interests: ['ml', 'decision'] },
    { role: 'student', experience: 'beginner', interests: ['genai'] }, { role: 'gov', experience: 'beginner', interests: ['gov', 'genai'] }])
    assert.deepEqual(industry(plan(p)), [], JSON.stringify(p));
});

test('across many visitors, SAS is preferred but never the only provider', () => {
  let withSas = 0, onlySas = 0, total = 0;
  for (const p of sampleProfiles(content, 10)) {
    const all = ids(plan(p)); total++;
    if (all.some(sas)) withSas++;
    if (all.every(sas)) onlySas++;
  }
  assert.ok(withSas / total > .6, `journeys with a SAS course: ${withSas}/${total}`);
  assert.equal(onlySas, 0);
});

test('English and Arabic recommend the same courses', () => {
  const ar = { content: localizeContent(content, contentAr), catalog: localizeCatalog(catalog, contentAr), sessions: [], lang: 'ar' };
  for (const p of sampleProfiles(content, 0).filter((_, i) => i % 37 === 0)) {
    assert.deepEqual(ids(rules.buildRulesPlan(p, ar)), ids(plan(p)), JSON.stringify(p));
  }
});

test('the AI recommender is told the SAS-first rules, audiences and industries', () => {
  const sys = String(buildSystemPrompt(content, catalog, localizeContent(content, contentAr)));
  assert.match(sys, /SAS first, not SAS only/); assert.match(sys, /never add a SAS course just because it is from SAS/);
  assert.match(sys, /"audience":"technical"/); assert.match(sys, /"industry":"banking"/); assert.match(sys, /roleProfiles/);
  assert.doesNotMatch(sys, /Keep the journey vendor-neutral/);
});
