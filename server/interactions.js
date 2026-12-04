'use strict';
/* Anonymous interaction log, so SAS can count visitors even after passports are deleted, and see what they did:
   visits, pages, the journey funnel, demos, courses, industries, the AI Assistant, passports and QR scans on phones.

   - Append-only JSON Lines file (interactions.jsonl) in INTERACTIONS_DIR, or DATA_DIR/interactions.
   - No personal data: never a name, email, organization, photo, passport number or IP address.
     Each event is a type, a time, and only the whitelisted, validated fields below.
   - Records are never deleted by the app (they hold nothing personal), so totals survive a visitor
     deleting their passport and the 180-day passport purge. Only the staff reset empties the log. */

const fs = require('fs');
const path = require('path');

const FILE = 'interactions.jsonl';

/* Booth lists the log checks values against: the main content, the course catalogue, and the Explore AI Destinations
   data (SAS industries, featured industries, role paths). Missing lists simply accept nothing for those fields. */
function boothLists({ content = {}, catalog = {}, industries = [], featured = [], rolePaths = [] } = {}) {
  const title = x => (x && (typeof x.title === 'object' ? x.title.en : x.title)) || (x && (typeof x.name === 'object' ? x.name.en : x.name)) || (x && x.label) || (x && x.id);
  const map = list => new Map((list || []).filter(x => x && x.id).map(x => [x.id, title(x)]));
  return {
    roles: map(content.roles), experience: map(content.experience), tracks: map(content.tracks), sessions: map(content.sessions),
    interests: map(content.interests), demos: map(content.demos), news: map(content.news), courses: map(catalog.courses),
    industries: new Map([...map(industries), ...map(featured)]), featured: map(featured), rolePaths: map(rolePaths),
    levels: new Set(content.levels || [])
  };
}
const VIEWS = ['home', 'experiences', 'industries', 'news', 'demos', 'tracks', 'sessions', 'ask', 'journey', 'about', 'fekra'];
const INDUSTRY_TABS = ['today', 'trends', 'agentic', 'stories', 'outlook'];

/* type -> which fields it may carry; every value is checked against the booth's own lists or a fixed set */
function schema(lists) {
  const one = map => v => (map.has(v) ? v : undefined);
  const pick = allowed => v => (allowed.includes(v) ? v : undefined);
  const bool = v => (v === true || v === false ? v : undefined);
  const int = (min, max) => v => (Number.isFinite(v) ? Math.max(min, Math.min(max, Math.round(v))) : undefined);
  const lang = pick(['en', 'ar']);
  return {
    /* the original eight */
    journey_generated: { role: one(lists.roles), experience: one(lists.experience), track: one(lists.tracks), secondTrack: one(lists.tracks), level: one(lists.levels), source: pick(['ai', 'rules']) },
    passport_created: { track: one(lists.tracks), level: one(lists.levels), avatar: pick(['preset', 'photo', 'ai']), source: pick(['ai', 'rules']) },
    passport_deleted: {},
    avatar_ai_created: {},
    big_screen_shown: {},
    session_attended: { session: one(lists.sessions) },
    fekra_proposal_saved: {},
    fekra_pdf_downloaded: { lang, withEmail: bool },
    /* visits: a visit starts with the first tap after the kiosk was cleared, and ends when it is cleared again */
    visit_started: { lang },
    visit_ended: { reason: pick(['idle', 'reset', 'done']), seconds: int(0, 14400), views: int(0, 1000), lang },
    lang_switched: { lang },
    /* navigation */
    page_viewed: { page: pick(VIEWS) },
    home_action: { action: pick(['journey', 'ask', 'experiences', 'industries', 'fekra']) },
    /* Start Your AI Journey funnel */
    wizard_started: { from: pick(['home', 'experiences', 'track', 'journey', 'ask', 'other']), track: one(lists.tracks) },
    wizard_step: { step: pick(['interests', 'generate', 'journey', 'passport_form', 'passport_ready']) },
    wizard_closed: { step: int(1, 6) },
    interest_selected: { interest: one(lists.interests), recommended: bool },
    /* content */
    demo_opened: { demo: one(lists.demos) },
    course_opened: { course: one(lists.courses) },
    session_opened: { session: one(lists.sessions) },
    track_opened: { track: one(lists.tracks) },
    news_opened: { news: one(lists.news), live: bool },
    industry_opened: { industry: one(lists.industries) },
    industry_tab: { industry: one(lists.featured), tab: pick(INDUSTRY_TABS) },
    role_path_opened: { path: one(lists.rolePaths) },
    assistant_asked: { how: pick(['typed', 'suggested']) },
    /* passport on the kiosk (saved or not) */
    passport_generated: { track: one(lists.tracks), level: one(lists.levels), avatar: pick(['preset', 'photo', 'ai']), saved: bool },
    passport_downloaded: {},
    qr_previewed: {},
    /* Fekra */
    fekra_message: {},
    fekra_research: {},
    fekra_review: {},
    /* the visitor's phone, after scanning the passport's QR code */
    phone_opened: { saved: bool, lang },
    phone_course_opened: { course: one(lists.courses) },
    phone_image_saved: {},
    phone_shared: {}
  };
}
const SERVER_TYPES = ['passport_created', 'passport_deleted', 'avatar_ai_created', 'fekra_proposal_saved', 'fekra_pdf_downloaded'];

const LABELS = {
  journey_generated: 'Learning journeys created',
  passport_created: 'Passports created',
  passport_deleted: 'Passports deleted by visitors',
  avatar_ai_created: 'AI 3D avatars created',
  big_screen_shown: 'Shown on the big screen',
  session_attended: 'Sessions marked as attended',
  fekra_proposal_saved: 'Fekra proposals saved',
  fekra_pdf_downloaded: 'Fekra PDFs downloaded',
  visit_started: 'Visits',
  visit_ended: 'Visits ended',
  lang_switched: 'Language switches',
  page_viewed: 'Pages viewed',
  home_action: 'Home buttons tapped',
  wizard_started: 'Journeys started',
  wizard_step: 'Journey steps completed',
  wizard_closed: 'Journeys abandoned',
  interest_selected: 'Interests chosen',
  demo_opened: 'Demos opened',
  course_opened: 'Courses opened',
  session_opened: 'Booth sessions opened',
  track_opened: 'Learning tracks opened',
  news_opened: 'Headlines opened',
  industry_opened: 'Industries explored',
  industry_tab: 'Industry sections opened',
  role_path_opened: 'Role paths opened',
  assistant_asked: 'AI Assistant questions',
  passport_generated: 'Passports generated on the kiosk',
  passport_downloaded: 'Passports downloaded',
  qr_previewed: 'QR destinations previewed',
  fekra_message: 'Fekra messages',
  fekra_research: 'Fekra research runs',
  fekra_review: 'Fekra reviews opened',
  phone_opened: 'QR codes scanned (phone page opened)',
  phone_course_opened: 'Courses opened on phones',
  phone_image_saved: 'Passport images saved on phones',
  phone_shared: 'Passports shared from phones'
};

function createInteractionLog({ dir, persistent = false, content, catalog, industries, featured, rolePaths, timezone = 'Asia/Dubai', logger, now = () => new Date() }) {
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, FILE);
  const lists = boothLists({ content, catalog, industries, featured, rolePaths });
  const types = schema(lists);
  let queue = Promise.resolve(); // appends are serialised so lines never interleave

  function clean(type, props = {}) {
    const fields = types[type];
    if (!fields) return null;
    const out = { at: now().toISOString(), type };
    for (const [k, check] of Object.entries(fields)) {
      const v = check(props[k]);
      if (v !== undefined) out[k] = v;
    }
    return out;
  }

  /* fire-and-forget: a logging problem must never break the visitor's flow */
  function record(type, props) {
    const ev = clean(type, props);
    if (!ev) return false;
    queue = queue.then(() => fs.promises.appendFile(file, JSON.stringify(ev) + '\n'))
      .catch(err => logger && logger.warn('interaction_log_failed', { detail: String(err.message).slice(0, 200) }));
    return true;
  }

  async function list() {
    await queue;
    let text = '';
    try { text = await fs.promises.readFile(file, 'utf8'); } catch (err) { if (err.code !== 'ENOENT') throw err; }
    const out = [];
    for (const line of text.split('\n')) {
      if (!line) continue;
      try { const ev = JSON.parse(line); if (ev && types[ev.type]) out.push(ev); } catch { /* skip a damaged line */ }
    }
    return out;
  }

  const dayOf = iso => new Intl.DateTimeFormat('en-CA', { timeZone: timezone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(iso));

  const hourOf = iso => Number(new Intl.DateTimeFormat('en-GB', { timeZone: timezone, hour: '2-digit', hourCycle: 'h23' }).format(new Date(iso)));
  const LANG = { en: 'English', ar: 'Arabic' };
  const PAGE = { home: 'Home', experiences: 'Experiences', industries: 'AI Across Industries', news: 'News', demos: 'Demos', tracks: 'Learning tracks', sessions: 'Booth sessions', ask: 'AI Assistant', journey: 'My journey', about: 'About', fekra: 'Fekra' };
  const HOME = { journey: 'Start Your AI Journey', ask: 'Meet Your AI Copilot', experiences: 'Explore AI Destinations', industries: 'AI Across Industries', fekra: 'Fekra' };
  const TAB = { today: 'Today', trends: 'Trends', agentic: 'Agentic AI', stories: 'Stories', outlook: 'Outlook' };

  async function summary() {
    const events = await list(), today = dayOf(now().toISOString());
    const totals = {}, todayTotals = {}, byDay = {};
    const tally = (obj, k) => { if (k) obj[k] = (obj[k] || 0) + 1; };
    const journeys = { byTrack: {}, byLevel: {}, byRole: {}, bySource: {} }, passports = { byAvatar: {} };
    const name = (map, id) => (id && map.get(id)) || id;
    const top = { pages: {}, homeActions: {}, demos: {}, courses: {}, sessions: {}, tracks: {}, news: {}, industries: {}, industryTabs: {}, rolePaths: {}, interests: {}, interestsRecommended: {}, phoneCourses: {}, wizardFrom: {}, wizardClosedAt: {} };
    const visits = { started: 0, seconds: [], byLang: {}, byLangStart: {}, byReason: {}, switches: 0 }, hours = Array(24).fill(0), hoursAll = Array(24).fill(0);
    const assistant = { typed: 0, suggested: 0 }, phone = { opened: 0, saved: 0, list: 0, courses: 0, images: 0, shared: 0 };
    const steps = {};
    for (const ev of events) {
      const d = dayOf(ev.at), h = hourOf(ev.at);
      tally(totals, ev.type);
      if (d === today) tally(todayTotals, ev.type);
      byDay[d] = byDay[d] || {}; tally(byDay[d], ev.type);
      hoursAll[h] += 1;
      switch (ev.type) {
        case 'journey_generated':
          tally(journeys.byTrack, name(lists.tracks, ev.track));
          tally(journeys.byLevel, ev.level);
          tally(journeys.byRole, name(lists.roles, ev.role));
          tally(journeys.bySource, ev.source === 'ai' ? 'AI' : ev.source === 'rules' ? 'Booth rules' : null);
          break;
        case 'passport_created': tally(passports.byAvatar, { preset: 'Preset avatar', photo: 'Photo', ai: 'AI 3D Traveler' }[ev.avatar]); break;
        case 'visit_started': visits.started += 1; hours[h] += 1; tally(visits.byLangStart, LANG[ev.lang]); break;
        case 'visit_ended': if (ev.seconds != null) visits.seconds.push(ev.seconds); tally(visits.byLang, LANG[ev.lang]); tally(visits.byReason, { idle: 'Left (screen timed out)', reset: 'Reset button', done: 'Finished with a passport' }[ev.reason]); break;
        case 'lang_switched': visits.switches += 1; break;
        case 'page_viewed': tally(top.pages, PAGE[ev.page]); break;
        case 'home_action': tally(top.homeActions, HOME[ev.action]); break;
        case 'wizard_started': tally(top.wizardFrom, { home: 'Home', experiences: 'Experiences page', track: 'A learning track', journey: 'My journey page', ask: 'AI Assistant', other: 'Elsewhere' }[ev.from]); break;
        case 'wizard_step': tally(steps, ev.step); break;
        case 'wizard_closed': tally(top.wizardClosedAt, ev.step ? ['', 'About you', 'Interests', 'Generating', 'Your journey', 'Passport form', 'Passport ready'][ev.step] : null); break;
        case 'interest_selected': tally(top.interests, name(lists.interests, ev.interest)); if (ev.recommended) tally(top.interestsRecommended, name(lists.interests, ev.interest)); break;
        case 'demo_opened': tally(top.demos, name(lists.demos, ev.demo)); break;
        case 'course_opened': tally(top.courses, name(lists.courses, ev.course)); break;
        case 'session_opened': tally(top.sessions, name(lists.sessions, ev.session)); break;
        case 'track_opened': tally(top.tracks, name(lists.tracks, ev.track)); break;
        case 'news_opened': tally(top.news, ev.news ? name(lists.news, ev.news) : ev.live ? 'Live headlines (publishers)' : null); break;
        case 'industry_opened': tally(top.industries, name(lists.industries, ev.industry)); break;
        case 'industry_tab': tally(top.industryTabs, TAB[ev.tab]); break;
        case 'role_path_opened': tally(top.rolePaths, name(lists.rolePaths, ev.path)); break;
        case 'assistant_asked': if (ev.how) assistant[ev.how] += 1; break;
        case 'phone_opened': phone.opened += 1; phone[ev.saved ? 'saved' : 'list'] += 1; break;
        case 'phone_course_opened': phone.courses += 1; tally(top.phoneCourses, name(lists.courses, ev.course)); break;
        case 'phone_image_saved': phone.images += 1; break;
        case 'phone_shared': phone.shared += 1; break;
      }
    }
    const j = totals.journey_generated || 0, p = totals.passport_created || 0;
    const secs = visits.seconds.slice().sort((x, y) => x - y);
    const funnel = [
      ['Visits', totals.visit_started || 0],
      ['Started Start Your AI Journey', totals.wizard_started || 0],
      ['Chose role and AI experience', steps.interests || 0],
      ['Learning journey created', j],
      ['Opened the passport form', steps.passport_form || 0],
      ['Passport created on the kiosk', totals.passport_generated || 0],
      ['Passport saved with SAS', p],
      ['QR code scanned on a phone', phone.opened]
    ].map(([label, count]) => ({ label, count }));
    return {
      timezone, today, total: events.length, labels: LABELS, names: Object.fromEntries(Object.entries(lists).filter(([, m]) => m instanceof Map).map(([k, m]) => [k, Object.fromEntries(m)])),
      totals, todayTotals, conversion: j ? Math.round(Math.min(p, j) / j * 100) : null,
      journeys, passports,
      visits: { count: visits.started, averageSeconds: secs.length ? Math.round(secs.reduce((a, x) => a + x, 0) / secs.length) : null, medianSeconds: secs.length ? secs[Math.floor(secs.length / 2)] : null,
        byLang: Object.keys(visits.byLang).length ? visits.byLang : visits.byLangStart, byReason: visits.byReason, languageSwitches: visits.switches },
      funnel, top, assistant, phone,
      hours: visits.started ? hours : hoursAll, hoursBasis: visits.started ? 'visits' : 'all interactions',
      byDay: Object.keys(byDay).sort().reverse().map(date => ({ date, ...byDay[date] }))
    };
  }

  /* staff reset (POST /api/staff/reset): empties the log; returns how many events it held */
  async function clearAll() {
    const n = (await list()).length;
    queue = queue.then(() => fs.promises.rm(file, { force: true }));
    await queue;
    logger && logger.info('interaction_log', { op: 'clear', removed: n });
    return n;
  }

  return {
    record, list, summary, clearAll,
    acceptsFromClient: type => !!types[type] && !SERVER_TYPES.includes(type),
    status: () => ({ available: true, persistent })
  };
}

module.exports = { createInteractionLog, LABELS, VIEWS };
