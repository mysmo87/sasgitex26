'use strict';
/* Integrity checks for content.js and catalog.js. Run at server start-up
   (a broken edit fails the deploy health check instead of going live) and
   by `npm run check`. Returns a list of human-readable problems. */

const LEVELS = ['beginner', 'intermediate', 'advanced'];
const STAGES = ['discover', 'learn', 'practice', 'innovate'];
const COSTS = ['free', 'membership', 'varies'];

function validateContent(content, catalog) {
  const errors = [];
  const err = msg => errors.push(msg);
  const ids = list => new Set(list.map(x => x.id));
  const dupes = (list, key, label) => {
    const seen = new Set();
    list.forEach(x => { if (seen.has(x[key])) err(`Duplicate ${label} ${key} "${x[key]}"`); seen.add(x[key]); });
  };

  const trackIds = ids(content.tracks), interestIds = ids(content.interests), roleIds = ids(content.roles);
  const demoIds = ids(content.demos), sessionIds = ids(content.sessions);
  ['tracks', 'interests', 'roles', 'demos', 'sessions', 'news'].forEach(k => dupes(content[k], 'id', k.slice(0, -1)));
  /* every persona and interest must drive the journey engine, not only appear on screen */
  const groupIds = ids(content.interestGroups || []);
  content.interests.forEach(i => {
    if (!groupIds.has(i.group)) err(`Interest ${i.id}: unknown group ${i.group}`);
    const map = (content.rules.interestToTrack || {})[i.id];
    if (!map || !Object.keys(map).length) err(`Interest ${i.id}: no rules.interestToTrack entry`);
    else Object.keys(map).forEach(t => trackIds.has(t) || err(`rules.interestToTrack.${i.id}: unknown track ${t}`));
    if (!catalog.courses.some(c => (c.interests || []).includes(i.id))) err(`Interest ${i.id}: no course serves it`);
  });
  content.roles.forEach(r => {
    if (!(content.rules.roleBoost || {})[r.id]) err(`Role ${r.id}: no rules.roleBoost entry`);
    else Object.keys(content.rules.roleBoost[r.id]).forEach(t => trackIds.has(t) || err(`rules.roleBoost.${r.id}: unknown track ${t}`));
    if (!(content.rules.nextSteps || {})[r.id]) err(`Role ${r.id}: no rules.nextSteps entry`);
    if (!['technical', 'business', 'mixed'].includes((content.rules.roleProfile || {})[r.id])) err(`Role ${r.id}: rules.roleProfile must be technical, business or mixed`);
  });

  content.tracks.forEach(t => {
    STAGES.forEach(s => { if (!Array.isArray(t.path[s]) || t.path[s].length !== 3) err(`Track ${t.id}: path.${s} needs 3 topics (one per level)`); });
    t.interests.forEach(i => interestIds.has(i) || err(`Track ${t.id}: unknown interest ${i}`));
  });
  content.demos.forEach(d => d.tracks.forEach(t => trackIds.has(t) || err(`Demo ${d.id}: unknown track ${t}`)));
  content.sessions.forEach(s => {
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(s.time || '')) err(`Session ${s.id}: time must be HH:MM`);
    if (!trackIds.has(s.track)) err(`Session ${s.id}: unknown track ${s.track}`);
    if (!demoIds.has(s.demo)) err(`Session ${s.id}: unknown demo ${s.demo}`);
    if (!(s.mins > 0)) err(`Session ${s.id}: mins must be positive`);
  });
  content.news.forEach(n => trackIds.has(n.track) || err(`News ${n.id}: unknown track ${n.track}`));
  roleIds.forEach(r => STAGES.forEach(s => (content.rules.nextSteps[r] && content.rules.nextSteps[r][s]) || err(`rules.nextSteps.${r}.${s} is missing`)));
  STAGES.forEach(s => ['demo', 'session'].includes(content.rules.stageExperience[s]) || err(`rules.stageExperience.${s} must be demo or session`));

  const courses = catalog.courses || [];
  if (!courses.length) err('Catalogue has no courses');
  dupes(courses, 'id', 'course'); dupes(courses, 'ref', 'course');
  courses.forEach(c => {
    const where = `Course ${c.id}`;
    if (!/^[a-z0-9-]+$/.test(c.id || '')) err(`${where}: id must be lowercase letters, digits and dashes`);
    if (!/^c\d+$/.test(c.ref || '')) err(`${where}: ref must look like c12`);
    ['title', 'provider', 'format', 'summary'].forEach(k => (typeof c[k] === 'string' && c[k].trim()) || err(`${where}: ${k} is required`));
    try { if (new URL(c.url).protocol !== 'https:') err(`${where}: url must use https`); } catch { err(`${where}: url is not valid`); }
    if (!LEVELS.includes(c.level)) err(`${where}: level must be one of ${LEVELS.join(', ')}`);
    if (!COSTS.includes(c.cost)) err(`${where}: cost must be one of ${COSTS.join(', ')}`);
    if (c.hours !== null && !(c.hours > 0)) err(`${where}: hours must be positive, or null when the provider states no duration`);
    if (c.audience != null && !['technical', 'business', 'everyone'].includes(c.audience)) err(`${where}: audience must be technical, business or everyone`);
    if (c.industry != null && !((content.rules.industryFit || {})[c.industry])) err(`${where}: unknown industry ${c.industry}`);
    if (c.category != null && (typeof c.category !== 'string' || !c.category.trim())) err(`${where}: category must be a non-empty string`);
    if ('providerLevel' in c && c.providerLevel !== null && typeof c.providerLevel !== 'string') err(`${where}: providerLevel must be text or null`);
    if (c.verifiedOn != null && !/^\d{4}-\d{2}-\d{2}$/.test(c.verifiedOn)) err(`${where}: verifiedOn must be a YYYY-MM-DD date`);
    if (!c.tracks || !c.tracks.length) err(`${where}: needs at least one track`);
    (c.tracks || []).forEach(t => trackIds.has(t) || err(`${where}: unknown track ${t}`));
    (c.interests || []).forEach(i => interestIds.has(i) || err(`${where}: unknown interest ${i}`));
    if (!c.stages || !c.stages.length) err(`${where}: needs at least one stage`);
    (c.stages || []).forEach(s => STAGES.includes(s) || err(`${where}: unknown stage ${s}`));
  });
  // every track needs a course at or next to every level, or some visitors would get no course
  content.tracks.forEach(t => LEVELS.forEach((l, i) => {
    const near = courses.some(c => c.tracks.includes(t.id) && Math.abs(LEVELS.indexOf(c.level) - i) <= 1);
    if (!near) err(`Track ${t.id} has no course at or next to the ${l} level`);
  }));
  return errors;
}

module.exports = { validateContent };
