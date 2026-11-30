/* Visitor profiles for checks and tests. With 9 roles, 3 levels and 17 interests there are about 3.5 million
   possible profiles, so this covers every role and level with: each interest alone, every pair of interests,
   each interest category in full, all interests, and a fixed pseudo-random set of larger selections. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.CFT_PROFILES = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  function interestSets(content, randomSets = 60) {
    const ids = content.interests.map(i => i.id), sets = [];
    ids.forEach(a => sets.push([a]));
    ids.forEach((a, i) => ids.slice(i + 1).forEach(b => sets.push([a, b])));
    (content.interestGroups || []).forEach(g => sets.push(content.interests.filter(i => i.group === g.id).map(i => i.id)));
    sets.push(ids.slice());
    let seed = 20261130;
    const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
    for (let n = 0; n < randomSets; n++) {
      const size = 3 + Math.floor(rnd() * (ids.length - 3));
      sets.push(ids.filter(() => rnd() < size / ids.length).concat(ids[Math.floor(rnd() * ids.length)]).filter((x, i, a) => a.indexOf(x) === i));
    }
    return sets;
  }
  function sampleProfiles(content, randomSets) {
    const sets = interestSets(content, randomSets), out = [];
    for (const role of content.roles.map(r => r.id)) for (const experience of content.experience.map(e => e.id))
      for (const interests of sets) out.push({ role, experience, interests });
    return out;
  }
  return { interestSets, sampleProfiles };
});
