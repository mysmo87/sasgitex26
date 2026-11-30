'use strict';
/* `npm run check` — validates content and catalogue, and confirms the
   offline rules produce a complete journey for a systematic sample of visitors (see scripts/profile-sample.js). */
const content = require('../public/data/content.js');
const catalog = require('../public/data/catalog.js');
const rules = require('../public/shared/journey-rules.js');
const { validateContent } = require('../server/validate-content');
const { sampleProfiles } = require('./profile-sample.js');

const errors = validateContent(content, catalog);
let profiles = 0;
for (const profile of sampleProfiles(content)) {
  const plan = rules.buildRulesPlan(profile, { content, catalog, sessions: [] });
  profiles++;
  plan.stages.forEach(s => { if (!s.courseIds.length) errors.push(`No course for ${JSON.stringify(profile)} at ${s.stage}`); });
}
if (errors.length) {
  console.error(`✗ ${errors.length} problem(s):\n- ` + [...new Set(errors)].slice(0, 50).join('\n- '));
  process.exit(1);
}
console.log(`✓ content OK — ${catalog.courses.length} courses, ${content.tracks.length} tracks, ${profiles} visitor profiles all get a complete journey (catalogue reviewed ${catalog.reviewedOn})`);
