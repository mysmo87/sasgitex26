/* =====================================================================
   UNLEASH YOUR AGENT — JOURNEY RULES (shared by browser and server)
   - buildRulesPlan(): deterministic recommendations, used offline and as
     the fallback whenever the AI recommender is unavailable.
   - sanitizePlan(): validates any plan (e.g. one produced by Claude)
     against the catalogue and repairs gaps with the rules, so the kiosk
     never shows a course, demo or session that does not exist.
   A plan never contains personal data: only track/course/demo/session ids
   and short texts.
   ===================================================================== */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.CFT_RULES = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const STAGES = ['discover', 'learn', 'practice', 'innovate'];
  const LEVELS = ['beginner', 'intermediate', 'advanced'];
  const LIMITS = { topic: 90, why: 240, nextStep: 240, summary: 420 };
  const ROLE_SENTENCE = { gov: 'government professional', tech: 'technology professional', student: 'student', leader: 'business leader', security: 'law enforcement and security professional', dataai: 'technology, data and AI professional', business: 'business professional or leader', educator: 'student, educator or researcher', other: 'curious visitor' };
  const ROLE_SENTENCE_AR = { gov: 'موظفاً حكومياً', tech: 'متخصصاً في التقنية', student: 'طالباً', leader: 'قائداً في الأعمال', security: 'متخصصاً في إنفاذ القانون والأمن', dataai: 'متخصصاً في التقنية والبيانات والذكاء الاصطناعي', business: 'متخصصاً أو قائداً في الأعمال', educator: 'طالباً أو معلّماً أو باحثاً', other: 'زائراً شغوفاً بالذكاء الاصطناعي' };
  /* the sentences the rules write, per language (ctx.lang; the titles and labels come from the content passed in) */
  const TEXT = {
    en: {
      why: (level, track, list) => `Chosen for your ${level} level in ${track}${list ? ` and your interest in ${list}` : ''}.`,
      summary: (role, exp, interests, primary, secondary) => `As a ${ROLE_SENTENCE[role] || ROLE_SENTENCE.other} with ${exp.toLowerCase()} AI experience, interested in ${interests}, your journey centres on ${primary} — with ${secondary} as your stretch track.`,
      list: arr => (arr.length > 1 ? arr.slice(0, -1).join(', ') + ' and ' + arr[arr.length - 1] : (arr[0] || '')),
      course: 'recommended course'
    },
    ar: {
      why: (level, track, list) => `اخترناها لتناسب مستوى «${level}» في مسار «${track}»${list ? ` واهتمامك بـ${list}` : ''}.`,
      summary: (role, exp, interests, primary, secondary) => `بصفتك ${ROLE_SENTENCE_AR[role] || ROLE_SENTENCE_AR.other} بخبرة «${exp}» في الذكاء الاصطناعي، ومع اهتمامك بـ${interests}، تتمحور رحلتك حول مسار «${primary}»، مع مسار «${secondary}» لتوسيع آفاقك.`,
      list: arr => arr.join(' و'),
      course: 'الدورة الموصى بها'
    }
  };
  const textFor = ctx => TEXT[ctx && ctx.lang === 'ar' ? 'ar' : 'en'];

  /* Optional steering (Learning Flight Map): limits the visitor can set. */
  const TIME_LIMITS = { any: Infinity, medium: 10, short: 2 };   // max hours per course
  const HANDS_ON = /hands-on|lab|project|notebook|exercise/i;      // course formats that count as hands-on
  const byId = (list, id) => list.find(x => x.id === id);
  /* Provider diversity: a journey uses several providers. "DeepLearning.AI on Coursera" and "DeepLearning.AI × crewAI"
     count as DeepLearning.AI. SAS-first: SAS courses are not capped per journey (each stage still prefers two
     different providers, so journeys stay mixed); every other provider supplies at most MAX_PER_PROVIDER courses. */
  const MAX_PER_PROVIDER = 2;
  const providerKey = c => String(c.provider || '').split(/ on | × | & /)[0].trim().toLowerCase();
  const isSAS = c => providerKey(c) === 'sas learning';
  const capFor = c => (isSAS(c) ? Infinity : MAX_PER_PROVIDER);
  /* SAS first, not SAS only: a SAS course gets this preference only when it is genuinely relevant for the stage
     (stage fit, right level, at least one of the visitor's interests, suitable for their profile and industry). A
     clearly better course from another provider still wins. */
  const SAS_BONUS = 5;
  const clip = (s, max) => String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);

  function levelIndex(content, experienceId) {
    const e = byId(content.experience, experienceId);
    return e ? e.level : 0;
  }

  /* ---------- input validation (enum-only profile) ---------- */
  function validateProfile(input, content) {
    if (!input || typeof input !== 'object') return { error: 'Profile must be an object.' };
    const role = String(input.role || '');
    const experience = String(input.experience || '');
    if (!byId(content.roles, role)) return { error: 'Unknown role.' };
    if (!byId(content.experience, experience)) return { error: 'Unknown experience level.' };
    if (!Array.isArray(input.interests) || !input.interests.length) return { error: 'Choose at least one interest.' };
    const interests = [];
    for (const raw of input.interests) {
      const id = String(raw);
      if (!byId(content.interests, id)) return { error: 'Unknown interest.' };
      if (!interests.includes(id)) interests.push(id);
    }
    if (interests.length > content.interests.length) return { error: 'Too many interests.' };
    const profile = { role, experience, interests };
    if (input.focusTrack != null && input.focusTrack !== '') {
      if (!byId(content.tracks, String(input.focusTrack))) return { error: 'Unknown track.' };
      profile.focusTrack = String(input.focusTrack);
    }
    return { profile };
  }

  /* ---------- track scoring ---------- */
  function rankTracks(profile, content) {
    const R = content.rules, scores = {};
    content.tracks.forEach(t => { scores[t.id] = 0; });
    profile.interests.forEach(i => Object.entries(R.interestToTrack[i] || {}).forEach(([t, v]) => { scores[t] += v; }));
    Object.entries(R.roleBoost[profile.role] || {}).forEach(([t, v]) => { scores[t] += v; });
    if (profile.focusTrack) scores[profile.focusTrack] += 4;
    return content.tracks.map((t, i) => ({ t, s: scores[t.id], i })).sort((a, b) => b.s - a.s || a.i - b.i).map(x => x.t);
  }

  /* ---------- course scoring ---------- */
  function levelFit(course, lvl, stage) {
    const d = LEVELS.indexOf(course.level) - lvl;
    if (d === 0) return 3;
    if (Math.abs(d) > 1) return -8;
    if (stage === 'discover') return d < 0 ? 2 : -1;      // discover can step down
    if (stage === 'innovate') return d > 0 ? 2 : -1;      // innovate can stretch up
    return -1;
  }
  function courseAllowed(course, lvl) { return Math.abs(LEVELS.indexOf(course.level) - lvl) <= 1; }
  function meetsConstraints(course, k) {
    if (!k) return true;
    if (k.freeOnly && course.cost !== 'free') return false;
    return course.hours <= (TIME_LIMITS[k.time] || Infinity);
  }

  /* ---------- the cards of Start Your AI Journey ----------
     The wizard shows fewer cards than there are categories (content.roleCards, interestCards). A card that stands for
     several categories (content.interestMerges) selects all of them, so the rest of the engine sees the same ids as
     before. These helpers convert between cards and categories, and name each card once in the journey's text. */
  const merges = content => (content && content.interestMerges) || {};
  /* the categories behind the chosen interest cards */
  function expandInterests(ids, content) {
    const out = [];
    (ids || []).forEach(id => [id, ...(merges(content)[id] || [])].forEach(x => { if (!out.includes(x)) out.push(x); }));
    return out;
  }
  /* the card that shows a category, or null when it has none (e.g. Emerging Technologies) */
  function interestCard(id, content) {
    const cards = (content && content.interestCards) ? Object.values(content.interestCards).flat() : null;
    if (!cards || cards.includes(id)) return id;
    const owner = Object.keys(merges(content)).find(k => merges(content)[k].includes(id));
    return owner || null;
  }
  /* the role card that shows a role (roles merged into another card map to it) */
  function roleCard(id, content) {
    const m = (content && content.roleMerges) || {};
    return Object.keys(m).find(k => m[k].includes(id)) || id;
  }
  /* up to three interest cards suggested for a role and AI experience (never selected for the visitor) */
  function recommendedInterests(role, experience, content) {
    const r = ((content && content.recommendedInterests) || {})[roleCard(role, content)];
    if (!r) return [];
    return (r[experience] || r.base || []).slice(0, 3);
  }
  /* labels for a list of categories, naming a merged card once (its own label) */
  function interestNames(ids, content) {
    const m = merges(content);
    return ids.filter(i => !Object.keys(m).some(k => m[k].includes(i) && ids.includes(k))).map(i => byId(content.interests, i).label);
  }

  /* technical courses suit technical visitors; a non-technical beginner gets a gentler course instead */
  function audienceFit(c, profile, lvl, rules) {
    const prof = ((rules && rules.roleProfile) || {})[profile.role] || 'mixed';
    if (c.audience === 'technical' && prof === 'business') return lvl === 0 ? -5 : lvl === 1 ? -2 : 0;
    if (c.audience === 'technical' && prof === 'mixed' && lvl === 0) return -1;
    return 0;
  }
  /* an industry course is only for visitors whose persona and enough specific interests point to that industry (rules.industryFit) */
  function industryFit(c, profile, rules) {
    if (!c.industry) return 0;
    const f = ((rules && rules.industryFit) || {})[c.industry];
    if (!f) return -12;
    const hits = f.interests.filter(i => profile.interests.includes(i)).length;
    return f.roles.includes(profile.role) && hits >= (f.min || 2) && (f.require || []).every(i => profile.interests.includes(i)) ? 0 : -12;
  }
  function sasRelevant(c, stage, profile, lvl, rules) {
    return isSAS(c) && c.stages.includes(stage) && levelFit(c, lvl, stage) >= 2 && c.interests.some(x => profile.interests.includes(x))
      && audienceFit(c, profile, lvl, rules) >= -1 && industryFit(c, profile, rules) === 0;
  }
  function rankCourses(stage, profile, lvl, primary, secondary, catalog, used, options, rules) {
    const handsOn = !!(options && options.constraints && options.constraints.handsOn);
    return catalog.courses
      .map((c, i) => {
        let s = (c.stages.includes(stage) ? 4 : 0) + levelFit(c, lvl, stage);
        if (handsOn && HANDS_ON.test(c.format)) s += 3;
        s += c.tracks.includes(primary.id) ? 4 : c.tracks.includes(secondary.id) ? 1 : 0;
        s += c.interests.filter(x => profile.interests.includes(x)).length * 2;
        s += audienceFit(c, profile, lvl, rules) + industryFit(c, profile, rules);
        if (sasRelevant(c, stage, profile, lvl, rules)) s += SAS_BONUS;
        if (used.has(c.id)) s -= 20;
        return { c, i, s };
      })
      .filter(x => x.s > 0 && courseAllowed(x.c, lvl))
      .sort((a, b) => b.s - a.s || a.i - b.i)
      .map(x => x.c);
  }

  /* ---------- demo / session suggestion ---------- */
  function rankExperiences(kind, profile, primary, ctx, used) {
    if (kind === 'demo') {
      return ctx.content.demos.filter(d => d.id !== 'radar')
        .map((d, i) => ({ id: d.id, i, s: d.tags.filter(x => profile.interests.includes(x)).length * 2 + (d.tracks.includes(primary.id) ? 3 : 0) + (d.tracks[0] === primary.id ? 1 : 0) - (used.has(d.id) ? 20 : 0) }))
        .sort((a, b) => b.s - a.s || a.i - b.i).map(x => x.id);
    }
    const status = id => ((ctx.sessions || []).find(s => s.id === id) || {}).status || 'upcoming';
    return ctx.content.sessions
      .map((s, i) => ({ id: s.id, i, s: s.tags.filter(x => profile.interests.includes(x)).length * 2 + (s.track === primary.id ? 3 : 0) + (status(s.id) === 'done' ? -5 : 0) + (status(s.id) === 'live' ? 1 : 0) - (used.has(s.id) ? 20 : 0) }))
      // completed sessions only as a last resort
      .sort((a, b) => (status(a.id) === 'done') - (status(b.id) === 'done') || b.s - a.s || a.i - b.i).map(x => x.id);
  }

  function experienceTitle(ctx, id) {
    const d = byId(ctx.content.demos, id) || byId(ctx.content.sessions, id);
    return d ? d.title : '';
  }

  /* ---------- deterministic plan ----------
     options (optional): { constraints: { time: 'any'|'medium'|'short', freeOnly, handsOn }, pinned: [courseId] }
     Pinned courses are placed first in the earliest stage they fit. If no course in a stage meets
     the constraints, the time limit and then all limits are relaxed for that stage (stage.relaxed). */
  function buildRulesPlan(profile, ctx, options) {
    const { content, catalog } = ctx, R = content.rules, T = textFor(ctx);
    const lvl = levelIndex(content, profile.experience);
    const ranked = rankTracks(profile, content), primary = ranked[0], secondary = ranked[1];
    const usedC = new Set(), usedE = new Set(), usedP = {};
    const interestLabels = interestNames(profile.interests, content);
    const k = options && options.constraints ? { ...options.constraints, time: TIME_LIMITS[options.constraints.time] ? options.constraints.time : 'any' } : null;
    const pinStage = {};
    STAGES.forEach(s => { pinStage[s] = []; });
    ((options && options.pinned) || []).map(id => byId(catalog.courses, id)).filter(Boolean).forEach(c => {
      const st = STAGES.find(s => c.stages.includes(s) && pinStage[s].length < 2) || STAGES.find(s => pinStage[s].length < 2);
      if (st) { pinStage[st].push(c); usedC.add(c.id); }
    });
    const stages = STAGES.map(stage => {
      const rankedCourses = rankCourses(stage, profile, lvl, primary, secondary, catalog, usedC, options, R);
      let pool = rankedCourses.filter(c => meetsConstraints(c, k)), relaxed = null;
      if (k && !pool.length && !pinStage[stage].length) {
        pool = rankedCourses.filter(c => meetsConstraints(c, { ...k, time: 'any' })); relaxed = 'time';
        if (!pool.length) { pool = rankedCourses; relaxed = 'all'; }
      }
      const courses = [...pinStage[stage]];
      const fits = (c, strict) => !courses.includes(c) && (!strict || ((usedP[providerKey(c)] || 0) < capFor(c) && !courses.some(x => providerKey(x) === providerKey(c))));
      for (const strict of [true, false]) for (const c of pool) { if (courses.length >= 2) break; if (fits(c, strict)) courses.push(c); } // diversity first, then fit alone
      courses.forEach(c => { usedC.add(c.id); usedP[providerKey(c)] = (usedP[providerKey(c)] || 0) + 1; });
      const expId = rankExperiences(R.stageExperience[stage], profile, primary, ctx, usedE)[0];
      usedE.add(expId);
      const tpl = (R.nextSteps[profile.role] || R.nextSteps.other)[stage];
      const nextStep = tpl.replace('{demo}', experienceTitle(ctx, expId)).replace('{session}', experienceTitle(ctx, expId))
        .replace('{course}', courses[0] ? courses[0].title : T.course).replace('{track}', primary.title);
      const matched = interestNames(profile.interests.filter(i => courses.some(c => c.interests.includes(i))), content);
      return {
        stage,
        topic: primary.path[stage][lvl],
        courseIds: courses.map(c => c.id),
        why: T.why(content.levels[lvl], primary.title, matched.length ? T.list(matched.slice(0, 2)) : ''),
        nextStep,
        experienceId: expId,
        pinned: pinStage[stage].map(c => c.id),
        relaxed
      };
    });
    return {
      primaryTrack: primary.id,
      secondaryTrack: secondary.id,
      summary: T.summary(profile.role, byId(content.experience, profile.experience).label, T.list(interestLabels), primary.title, secondary.title),
      stages
    };
  }

  /* ---------- validation + repair of any plan (AI output) ---------- */
  function sanitizePlan(raw, profile, ctx) {
    const { content, catalog } = ctx;
    const lvl = levelIndex(content, profile.experience);
    const rules = buildRulesPlan(profile, ctx);
    let repairs = 0;
    const plan = raw && typeof raw === 'object' ? raw : {};
    const trackOk = id => !!byId(content.tracks, id);
    const primaryTrack = trackOk(plan.primaryTrack) ? plan.primaryTrack : (repairs++, rules.primaryTrack);
    let secondaryTrack = trackOk(plan.secondaryTrack) && plan.secondaryTrack !== primaryTrack ? plan.secondaryTrack : (repairs++, rules.secondaryTrack);
    if (secondaryTrack === primaryTrack) secondaryTrack = content.tracks.find(t => t.id !== primaryTrack).id;
    const primary = byId(content.tracks, primaryTrack), secondary = byId(content.tracks, secondaryTrack);
    const inStages = Array.isArray(plan.stages) ? plan.stages : [];
    const usedC = new Set(), usedE = new Set();
    const sessionDone = id => ((ctx.sessions || []).find(s => s.id === id) || {}).status === 'done';
    const validExp = (id, kind) => kind === 'demo' ? !!byId(content.demos, id) && id !== 'radar' : !!byId(content.sessions, id) && !sessionDone(id);
    const stages = STAGES.map((stage, si) => {
      const s = inStages.find(x => x && x.stage === stage) || {};
      if (!inStages.find(x => x && x.stage === stage)) repairs++;
      let courseIds = (Array.isArray(s.courseIds) ? s.courseIds : []).map(String)
        .filter(id => { const c = byId(catalog.courses, id); return c && courseAllowed(c, lvl) && !usedC.has(id); });
      courseIds = Array.from(new Set(courseIds)).slice(0, 2);
      if (!courseIds.length) {
        repairs++;
        const alt = rankCourses(stage, profile, lvl, primary, secondary, catalog, usedC, null, content.rules)[0];
        if (alt) courseIds = [alt.id];
      }
      courseIds.forEach(id => usedC.add(id));
      const kind = content.rules.stageExperience[stage];
      let experienceId = String(s.experienceId || '');
      if (!validExp(experienceId, kind) || usedE.has(experienceId)) {
        // accept the other kind too (a session in a "demo" stage is fine) — only reject unknown ids
        const otherKindOk = (byId(content.demos, experienceId) && experienceId !== 'radar') || (byId(content.sessions, experienceId) && !sessionDone(experienceId));
        if (!otherKindOk || usedE.has(experienceId)) {
          repairs++;
          experienceId = rankExperiences(kind, profile, primary, ctx, usedE)[0];
        }
      }
      usedE.add(experienceId);
      const fallback = rules.stages[si];
      const text = (v, k) => { const t = clip(v, LIMITS[k]); if (!t) repairs++; return t || fallback[k]; };
      return { stage, topic: text(s.topic, 'topic'), courseIds, why: text(s.why, 'why'), nextStep: text(s.nextStep, 'nextStep'), experienceId };
    });
    const summary = clip(plan.summary, LIMITS.summary) || (repairs++, rules.summary);
    return { plan: { primaryTrack, secondaryTrack, summary, stages }, repairs };
  }

  return { expandInterests, interestCard, roleCard, recommendedInterests, interestNames, STAGES, LEVELS, MAX_PER_PROVIDER, SAS_BONUS, providerKey, isSAS, sasRelevant, LIMITS, TIME_LIMITS, HANDS_ON, validateProfile, rankTracks, buildRulesPlan, sanitizePlan, levelIndex, courseAllowed, meetsConstraints };
});
