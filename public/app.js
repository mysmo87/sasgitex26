
'use strict';
/* =====================================================================
   UNLEASH YOUR AGENT — KIOSK APP
   Content, course catalogue and journey rules are loaded from
   data/content.js, data/catalog.js and shared/journey-rules.js.
   ===================================================================== */
/* Language: tr('English', {vars}) gives the text in the kiosk's language (i18n.js); _t() only marks a string for
   translation where it is defined, and tr() translates it where it is shown. DATA and CATALOG follow the language. */
const I18N = window.I18N, tr = I18N.tr, _t = s => s;
const DATA_EN = window.CFT_CONTENT, CATALOG_EN = window.CFT_CATALOG;
const CONTENT_AR = window.CFT_LOCALIZE.localizeContent(DATA_EN, window.CFT_CONTENT_AR);
const CATALOG_AR = window.CFT_LOCALIZE.localizeCatalog(CATALOG_EN, window.CFT_CONTENT_AR);
let DATA = DATA_EN, CATALOG = CATALOG_EN;
const RULES = window.CFT_RULES;
const LOCALE = () => (I18N.lang === 'ar' ? 'ar-AE-u-nu-latn' : 'en-GB');
/* Runtime settings. Defaults keep the kiosk working when the page is opened
   from disk; when served by the API server they are replaced by GET /api/config. */
/* Original (dark-ink) logo for white backgrounds — the passport card draws it on a white plate. */
const ORG_LOGO = Object.assign(new Image(), { src: 'assets/sas-logo.png' });
const ORG_MARK = Object.assign(new Image(), { src: 'assets/sas-icon.png' });
const CONFIG = {
  served: /^https?:$/.test(location.protocol),
  aiEnabled: false, aiTimeoutMs: 20000, publicBaseUrl: null,
  scheduleMode: 'relative', eventTimezone: 'Asia/Dubai',
  idleWarnSeconds: 75, idleResetSeconds: 90, defaultLang: 'en',
  fekra: null, // Fekra innovation assistant availability (set from /api/config; see fekra.js)
  passport: null, // saving passports: { save: off|optional|required|always, storage, retentionDays } (set from /api/config)
  avatarAi: null // AI 3D Traveler avatar: { enabled } (set from /api/config)
};

/* =====================================================================
   UTILITIES
   ===================================================================== */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const byId = (list, id) => list.find(x => x.id === id);
const wait = ms => new Promise(r => setTimeout(r, ms));
const REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
const fmtTime = ts => new Date(ts).toLocaleTimeString(LOCALE(), { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: CONFIG.eventTimezone || undefined });
const zone = id => byId(DATA.booth.zones, id) || { label: id, short: id };
const getTrack = id => byId(DATA.tracks, id);
const getDemo = id => byId(DATA.demos, id);
const getSession = id => byId(DATA.sessions, id);
const getNews = id => byId(DATA.news, id);
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
function hashStr(s) { let h = 2166136261; for (const ch of s) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
function rng(seed) { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
function hexA(hex, a) { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; }
const cleanText = (s, max) => String(s || '').replace(/[\u0000-\u001f\u007f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, max);

const ICONS = {
  bank: '<rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M2.5 9.5h19M6 15h4"/><circle cx="17" cy="15" r="1.3"/>',
  school: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2 9 2 12 0v-5M22 9v6"/>',
  health: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/><path d="M9 11h6M12 8v6"/>',
  umbrella: '<path d="M3 12a9 9 0 0 1 18 0z"/><path d="M12 12v6a2 2 0 0 0 4 0M12 3v0"/>',
  factory: '<path d="M3 20V10l5 3V10l5 3V6h4l1 14z"/><path d="M3 20h18M8 17h2M13 17h2"/>',
  cart: '<path d="M3 4h2l2.4 11h10.2L20 7H6.3"/><circle cx="9" cy="19" r="1.4"/><circle cx="17" cy="19" r="1.4"/>',
  signal: '<path d="M12 20v-8"/><circle cx="12" cy="10" r="1.6"/><path d="M8.5 13.5a5 5 0 0 1 0-7M15.5 6.5a5 5 0 0 1 0 7M5.6 16.4a9 9 0 0 1 0-12.8M18.4 3.6a9 9 0 0 1 0 12.8"/>',
  bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
  hotel: '<path d="M4 20V6h10v14M14 10h6v10M3 20h18"/><path d="M7 9h2M7 13h2M7 17h2M10 9h1M10 13h1"/>',
  drop: '<path d="M12 3s6 6.6 6 11a6 6 0 0 1-12 0c0-4.4 6-11 6-11z"/>',
  plane: '<path d="M10.5 13.5L3 11l1.5-1.5 8 1L17 6a2 2 0 0 1 3 3l-4.5 4.5 1 8L15 23l-2.5-7.5L9 19v3l-1.5 1-1-3.5L3 18l1-1.5h3z"/>',
  ext: '<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
  home: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
  news: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 8h10M7 12h6M7 16h8"/>',
  demos: '<rect x="2" y="4" width="20" height="13" rx="2"/><path d="M8 21h8M12 17v4"/><path d="M10 8.5v5l4-2.5z"/>',
  tracks: '<path d="M2 8.5l10-5 10 5-10 5z"/><path d="M6 10.5v5c0 1.5 3 3 6 3s6-1.5 6-3v-5"/><path d="M22 8.5v5"/>',
  sessions: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/><circle cx="12" cy="15.5" r="2"/>',
  ask: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/><path d="M8.5 12h.01M12 12h.01M15.5 12h.01"/>',
  journey: '<circle cx="6" cy="18" r="2"/><circle cx="18" cy="6" r="2"/><path d="M8 18h5a3 3 0 0 0 0-6h-2a3 3 0 0 1 0-6h5"/>',
  radar: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><path d="M12 12l6.4-6.4"/><circle cx="12" cy="12" r="1.2"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  send: '<path d="M4 12l16-8-6 16-2.5-5.5z"/><path d="M11.5 14.5L20 4"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/><path d="M4 4l16 16" opacity=".7"/>',
  reset: '<path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/>',
  expand: '<path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/>',
  spark: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 16l.7 1.8 1.8.7-1.8.7L19 21l-.7-1.8-1.8-.7 1.8-.7z"/>',
  pin: '<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
  camera: '<path d="M3 8h4l2-3h6l2 3h4v12H3z"/><circle cx="12" cy="13.5" r="3.8"/>',
  upload: '<path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 16v4h16v-4"/>',
  download: '<path d="M12 4v12M7 11l5 5 5-5"/><path d="M4 20h16"/>',
  screen: '<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/><circle cx="12" cy="9" r="2.5"/><path d="M8 14c1-1.6 2.4-2.3 4-2.3s3 .7 4 2.3"/>',
  qr: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM20 14v.01M14 20.5h.01M17.5 20.5H21v-3.5"/>',
  check: '<path d="M5 12l5 5L20 7"/>',
  chevL: '<path d="M15 5l-7 7 7 7"/>',
  chevR: '<path d="M9 5l7 7-7 7"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
  shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
  agent: '<rect x="5" y="7" width="14" height="11" rx="3"/><path d="M12 3v4M9.5 12h.01M14.5 12h.01M9.5 15h5"/><path d="M2 11.5v3M22 11.5v3"/>',
  gov: '<path d="M3 21h18M5 21V10.5M19 21V10.5M9.5 21V10.5M14.5 21V10.5"/><path d="M2 10.5L12 4l10 6.5z"/>',
  cx: '<path d="M20 15a4 4 0 0 1-4 4H8l-4 3V7a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4z"/><path d="M9 11.5c1.5 2 4.5 2 6 0"/>',
  data: '<path d="M4 20V11M10 20V5M16 20v-7M21 20H3"/>',
  rocket: '<path d="M5 15c-1.5 1.5-2 5-2 5s3.5-.5 5-2"/><path d="M9 15l-3-3c1-4 5-9 13-9 0 8-5 12-9 13z"/><circle cx="15" cy="9" r="1.6"/>',
  automation: '<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>',
  passport: '<rect x="5" y="2.5" width="14" height="19" rx="2"/><circle cx="12" cy="10" r="3"/><path d="M9 17h6"/>',
  bulb: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-4 10.5c.8.8 1 1.5 1 2.5h6c0-1 .2-1.7 1-2.5A6 6 0 0 0 12 3z"/>',
  analytics: '<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/><circle cx="19" cy="8" r="1"/>',
  knowledge: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5M9 8h6M9 12h4"/>',
  layers: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
  stack: '<path d="M12 3.5l8.5 4.5-8.5 4.5L3.5 8z"/><path d="M3.5 12l8.5 4.5 8.5-4.5"/><path d="M3.5 16l8.5 4.5 8.5-4.5"/>',
  chat: '<path d="M20.5 11.5c0 4.2-3.8 7.5-8.5 7.5-1.3 0-2.5-.2-3.6-.7L4 19.8l1.2-3.6c-1-1.3-1.7-2.9-1.7-4.7C3.5 7.3 7.3 4 12 4s8.5 3.3 8.5 7.5z"/>',
  grid: '<rect x="4" y="4" width="6.5" height="6.5" rx="1.3"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.3"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.3"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.3"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  code: '<path d="M8 8l-5 4 5 4M16 8l5 4-5 4M14 4l-4 16"/>',
  briefcase: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18"/>',
  live: '<circle cx="12" cy="12" r="2"/><path d="M8.5 8.5a5 5 0 0 0 0 7M15.5 8.5a5 5 0 0 1 0 7M5.6 5.6a9 9 0 0 0 0 12.8M18.4 5.6a9 9 0 0 1 0 12.8"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5h.01"/>',
  alert: '<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18h.01"/>',
  play: '<path d="M7 4l13 8-13 8z"/>',
  book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5"/>',
  lab: '<path d="M9 3h6M10 3v6L4.5 19a1.5 1.5 0 0 0 1.3 2h12.4a1.5 1.5 0 0 0 1.3-2L14 9V3"/><path d="M7 15h10"/>',
  file: '<path d="M14 3H6v18h12V7z"/><path d="M14 3v4h4M9 13h6M9 17h4"/>',
  eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  scale: '<path d="M12 3v18M7 21h10M5 7h14"/><path d="M5 7l-3 6a3 3 0 0 0 6 0zM19 7l-3 6a3 3 0 0 0 6 0z"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2"/><path d="M12 3v3M21 12h-3"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c1-3.5 3.5-5 6.5-5s5.5 1.5 6.5 5"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 15c2 .6 3.2 2.2 3.8 5"/>'
};
const ic = (name, cls = '') => `<svg class="ic ic-${name} ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ICONS.spark}</svg>`;
function hydrateIcons(root) { $$('[data-icon]', root).forEach(n => { if (!n.querySelector('svg')) n.insertAdjacentHTML('afterbegin', ic(n.dataset.icon)); }); }
const sample = (flag, text) => flag ? `<span class="demo-label">${text}</span>` : '';
const DEMO_SHORT = { knowledge: _t('Knowledge Assistant'), border: _t('Border Experience'), automation: _t('Service Automation'), radar: _t('Unleash Your Agent'), studio: _t('Innovation Studio'), analytics: _t('Gov Analytics') };
const CAT_LABEL = { agentic: _t('Agentic AI'), gov: _t('Government AI'), research: _t('Research'), emerging: _t('Emerging Tech'), events: _t('Events') };
const CAT_COLORS = { agentic: ['#1d6dff', '#52a3ff'], gov: ['#0f8a8a', '#52a3ff'], research: ['#5b3dff', '#52a3ff'], emerging: ['#9ea7b9', '#cdd1da'], events: ['#b6bdca', '#7a4dff'] };

/* Decorative SVG art for cards (unique gradient ids per instance). */
let artSeq = 0;
function artSVG(colors, variant = 0, cls = '') {
  const [a, b] = colors; const id = 'ag' + (++artSeq); const r = rng(variant * 977 + 13);
  let p = '';
  switch (variant % 6) {
    case 0: for (let i = 1; i <= 6; i++) p += `<circle cx="330" cy="40" r="${i * 26}" fill="none" stroke="${b}" stroke-opacity="${.5 - i * .06}"/>`; break;
    case 1: for (let i = 0; i < 14; i++) p += `<path d="M${i * 34 - 60} 160 L${200 + (i - 7) * 8} 20" stroke="${b}" stroke-opacity=".22"/>`; for (let j = 0; j < 5; j++) p += `<path d="M0 ${40 + j * 28} H400" stroke="${b}" stroke-opacity="${.08 + j * .04}"/>`; break;
    case 2: { const n = []; for (let i = 0; i < 16; i++) n.push([r() * 400, r() * 160]); n.forEach((q, i) => n.forEach((s, j) => { if (j > i && Math.hypot(q[0] - s[0], q[1] - s[1]) < 110) p += `<line x1="${q[0] | 0}" y1="${q[1] | 0}" x2="${s[0] | 0}" y2="${s[1] | 0}" stroke="${b}" stroke-opacity=".3"/>`; })); n.forEach(q => p += `<circle cx="${q[0] | 0}" cy="${q[1] | 0}" r="2.4" fill="${b}"/>`); break; }
    case 3: for (let i = 0; i < 7; i++) { let d = 'M0 ' + (60 + i * 12); for (let x = 0; x <= 400; x += 20) d += ` L${x} ${(60 + i * 12 + Math.sin(x / 40 + i) * 18).toFixed(1)}`; p += `<path d="${d}" fill="none" stroke="${b}" stroke-opacity="${.12 + i * .04}"/>`; } break;
    case 4: for (let y = 0; y < 6; y++) for (let x = 0; x < 12; x++) { const cx = x * 36 + (y % 2) * 18 + 150, cy = y * 30; p += `<polygon points="${[0, 1, 2, 3, 4, 5].map(k => `${(cx + 15 * Math.cos(k * Math.PI / 3)).toFixed(1)},${(cy + 15 * Math.sin(k * Math.PI / 3)).toFixed(1)}`).join(' ')}" fill="none" stroke="${b}" stroke-opacity="${(.06 + r() * .3).toFixed(2)}"/>`; } break;
    default: for (let i = 0; i < 18; i++) { const h = 20 + r() * 110; p += `<rect x="${170 + i * 13}" y="${160 - h}" width="8" height="${h}" fill="${b}" fill-opacity="${(.12 + r() * .3).toFixed(2)}"/>`; }
  }
  return `<svg class="${cls}" viewBox="0 0 400 160" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}" stop-opacity=".85"/><stop offset="1" stop-color="#04102c"/></linearGradient><radialGradient id="${id}r" cx="82%" cy="25%" r="65%"><stop offset="0" stop-color="${b}" stop-opacity=".55"/><stop offset="1" stop-color="${b}" stop-opacity="0"/></radialGradient></defs><rect width="400" height="160" fill="#061433"/><rect width="400" height="160" fill="url(#${id})" opacity=".8"/><rect width="400" height="160" fill="url(#${id}r)"/>${p}<rect y="120" width="400" height="40" fill="url(#${id})" opacity=".0"/></svg>`;
}

/* =====================================================================
   STATE  (application state is kept separate from rendering)
   ===================================================================== */
const freshState = () => ({
  view: 'home', industry: null, newsFilter: 'all', newsQuery: '', trackFilter: 'all', sessionFilter: 'all', zoneFilter: null,
  schedule: [], chat: { busy: false, epoch: 0 },
  wizard: { open: false, step: 1, role: null, experience: null, interests: [], focusTrack: null, token: 0 },
  journey: null,
  draft: { name: '', email: '', org: '', save: false, tab: 'preset', avatar: { kind: 'preset', id: 'orbit' }, errors: {},
    ai: { source: null, result: null, busy: false, error: '' } }, // AI 3D Traveler tab
  passport: null, attended: null
});
let state = freshState();

/* ---------- schedule ----------
   relative (demo):  times are generated around "now" so a session is always live
   fixed (event day): each session's `time` (HH:MM) today, in EVENT_TIMEZONE */
function zonedTimeToEpoch(hhmm, tz) {
  const [h, m] = hhmm.split(':').map(Number);
  const now = new Date();
  if (!tz) { const d = new Date(now); d.setHours(h, m, 0, 0); return d.getTime(); }
  const parts = (date, opts) => Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: tz, ...opts }).formatToParts(date).map(p => [p.type, p.value]));
  const day = parts(now, { year: 'numeric', month: '2-digit', day: '2-digit' });
  const guess = Date.UTC(+day.year, +day.month - 1, +day.day, h, m);
  const z = parts(new Date(guess), { hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
  const offset = Date.UTC(+z.year, +z.month - 1, +z.day, +z.hour, +z.minute) - guess;
  return guess - offset;
}
function buildSchedule() {
  if (CONFIG.scheduleMode === 'fixed') {
    state.schedule = DATA.sessions.map(s => { const start = zonedTimeToEpoch(s.time, CONFIG.eventTimezone); return { id: s.id, start, end: start + s.mins * 60000 }; });
    return;
  }
  const base = new Date(); base.setSeconds(0, 0); base.setMinutes(base.getMinutes() - base.getMinutes() % 15);
  const offsets = [-120, -15, 45, 105, 165, 225, 285, 345];
  state.schedule = DATA.sessions.map((s, i) => ({ id: s.id, start: base.getTime() + offsets[i] * 60000, end: base.getTime() + (offsets[i] + s.mins) * 60000 }));
}
function sessionsWithStatus() {
  const now = Date.now();
  let list = state.schedule.map(t => { const s = getSession(t.id); return { ...s, start: t.start, end: t.end, status: now < t.start ? 'upcoming' : now >= t.end ? 'done' : 'live' }; });
  if (CONFIG.scheduleMode !== 'fixed' && !list.some(s => s.status !== 'done')) { buildSchedule(); return sessionsWithStatus(); }
  return list;
}
const sessRange = s => `${fmtTime(s.start)}–${fmtTime(s.end)}`;
const statusPill = s => s.status === 'live' ? `<span class="pill live"><i class="dot"></i>${tr('LIVE NOW')}</span>` : s.status === 'upcoming' ? `<span class="pill gold">${tr('UPCOMING')}</span>` : `<span class="pill done">${tr('COMPLETED')}</span>`;
function sessWithStatus(id) { return sessionsWithStatus().find(s => s.id === id); }

/* =====================================================================
   QR CODE ENCODER (byte mode, ECC level M, versions 1–20)
   Compact port of the public-domain reference algorithm (Project Nayuki).
   ===================================================================== */
const QR = (() => {
  const ECC = [-1, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26];
  const BLK = [-1, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16];
  const rawMods = v => { let r = (16 * v + 128) * v + 64; if (v >= 2) { const n = Math.floor(v / 7) + 2; r -= (25 * n - 10) * n - 55; if (v >= 7) r -= 36; } return r; };
  const dataCw = v => Math.floor(rawMods(v) / 8) - ECC[v] * BLK[v];
  const gmul = (x, y) => { let z = 0; for (let i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11D); z ^= ((y >>> i) & 1) * x; } return z; };
  function rsDiv(d) { const r = new Array(d).fill(0); r[d - 1] = 1; let root = 1; for (let i = 0; i < d; i++) { for (let j = 0; j < d; j++) { r[j] = gmul(r[j], root); if (j + 1 < d) r[j] ^= r[j + 1]; } root = gmul(root, 2); } return r; }
  function rsRem(data, div) { const r = div.map(() => 0); for (const b of data) { const f = b ^ r.shift(); r.push(0); div.forEach((c, i) => { r[i] ^= gmul(c, f); }); } return r; }
  function penalty(m, n) {
    let p = 0;
    for (let y = 0; y < n; y++) { let run = 1; for (let x = 1; x < n; x++) { if (m[y][x] === m[y][x - 1]) { run++; if (run === 5) p += 3; else if (run > 5) p++; } else run = 1; } }
    for (let x = 0; x < n; x++) { let run = 1; for (let y = 1; y < n; y++) { if (m[y][x] === m[y - 1][x]) { run++; if (run === 5) p += 3; else if (run > 5) p++; } else run = 1; } }
    let dark = 0;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { if (m[y][x]) dark++; if (x < n - 1 && y < n - 1) { const c = m[y][x]; if (c === m[y][x + 1] && c === m[y + 1][x] && c === m[y + 1][x + 1]) p += 3; } }
    const total = n * n; p += (Math.ceil(Math.abs(dark * 20 - total * 10) / total) - 1) * 10;
    return p;
  }
  function encode(text) {
    const bytes = Array.from(new TextEncoder().encode(text));
    let v = 1; for (; v <= 20; v++) if (4 + (v < 10 ? 8 : 16) + bytes.length * 8 <= dataCw(v) * 8) break;
    if (v > 20) throw new Error('QR data too long');
    const bits = []; const push = (val, len) => { for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1); };
    push(4, 4); push(bytes.length, v < 10 ? 8 : 16); bytes.forEach(b => push(b, 8));
    const capBits = dataCw(v) * 8; push(0, Math.min(4, capBits - bits.length)); push(0, (8 - bits.length % 8) % 8);
    for (let pad = 0xEC; bits.length < capBits; pad ^= 0xEC ^ 0x11) push(pad, 8);
    const data = []; for (let i = 0; i < bits.length; i += 8) { let b = 0; for (let j = 0; j < 8; j++) b = (b << 1) | bits[i + j]; data.push(b); }
    const nb = BLK[v], el = ECC[v], raw = Math.floor(rawMods(v) / 8), nShort = nb - raw % nb, shortLen = Math.floor(raw / nb), div = rsDiv(el), blocks = [];
    for (let i = 0, k = 0; i < nb; i++) { const len = shortLen - el + (i < nShort ? 0 : 1); const dat = data.slice(k, k + len); k += len; const ecc = rsRem(dat, div); if (i < nShort) dat.push(0); blocks.push(dat.concat(ecc)); }
    const cw = []; for (let i = 0; i < blocks[0].length; i++) blocks.forEach((b, j) => { if (i !== shortLen - el || j >= nShort) cw.push(b[i]); });
    const size = v * 4 + 17, m = [], fn = [];
    for (let i = 0; i < size; i++) { m.push(new Array(size).fill(false)); fn.push(new Array(size).fill(false)); }
    const set = (x, y, d) => { m[y][x] = d; fn[y][x] = true; };
    for (let i = 0; i < size; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
    const finder = (cx, cy) => { for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) { const d = Math.max(Math.abs(dx), Math.abs(dy)), x = cx + dx, y = cy + dy; if (x >= 0 && x < size && y >= 0 && y < size) set(x, y, d !== 2 && d !== 4); } };
    finder(3, 3); finder(size - 4, 3); finder(3, size - 4);
    if (v > 1) {
      const n = Math.floor(v / 7) + 2, step = Math.floor((v * 8 + n * 3 + 5) / (n * 4 - 4)) * 2, pos = [6];
      for (let p = size - 7; pos.length < n; p -= step) pos.splice(1, 0, p);
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { if ((i === 0 && j === 0) || (i === 0 && j === n - 1) || (i === n - 1 && j === 0)) continue; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) set(pos[i] + dx, pos[j] + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1); }
    }
    const drawFormat = mask => {
      const d = mask; let r = d; for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537);
      const b = ((d << 10) | r) ^ 0x5412, g = i => ((b >>> i) & 1) !== 0;
      for (let i = 0; i <= 5; i++) set(8, i, g(i)); set(8, 7, g(6)); set(8, 8, g(7)); set(7, 8, g(8)); for (let i = 9; i < 15; i++) set(14 - i, 8, g(i));
      for (let i = 0; i < 8; i++) set(size - 1 - i, 8, g(i)); for (let i = 8; i < 15; i++) set(8, size - 15 + i, g(i)); set(8, size - 8, true);
    };
    drawFormat(0);
    if (v >= 7) { let r = v; for (let i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1F25); const b = (v << 12) | r; for (let i = 0; i < 18; i++) { const bit = ((b >>> i) & 1) !== 0, a = size - 11 + i % 3, c = Math.floor(i / 3); set(a, c, bit); set(c, a, bit); } }
    let bi = 0;
    for (let right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (let vert = 0; vert < size; vert++) for (let j = 0; j < 2; j++) {
        const x = right - j, up = ((right + 1) & 2) === 0, y = up ? size - 1 - vert : vert;
        if (!fn[y][x] && bi < cw.length * 8) { m[y][x] = ((cw[bi >>> 3] >>> (7 - (bi & 7))) & 1) !== 0; bi++; }
      }
    }
    const MASKS = [(x, y) => (x + y) % 2 === 0, (x, y) => y % 2 === 0, x => x % 3 === 0, (x, y) => (x + y) % 3 === 0, (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0, (x, y) => x * y % 2 + x * y % 3 === 0, (x, y) => (x * y % 2 + x * y % 3) % 2 === 0, (x, y) => ((x + y) % 2 + x * y % 3) % 2 === 0];
    const apply = k => { for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (!fn[y][x] && MASKS[k](x, y)) m[y][x] = !m[y][x]; };
    let best = 0, bestP = Infinity;
    for (let k = 0; k < 8; k++) { apply(k); drawFormat(k); const p = penalty(m, size); if (p < bestP) { bestP = p; best = k; } apply(k); }
    apply(best); drawFormat(best);
    return { size, modules: m, version: v };
  }
  function draw(ctx, qr, x, y, px, dark = '#022142') {
    const s = px / (qr.size + 8); ctx.fillStyle = dark;
    for (let r = 0; r < qr.size; r++) for (let c = 0; c < qr.size; c++) if (qr.modules[r][c]) ctx.fillRect(x + (c + 4) * s, y + (r + 4) * s, Math.ceil(s), Math.ceil(s));
  }
  return { encode, draw };
})();

/* =====================================================================
   AVATARS (drawn procedurally so they export cleanly to PNG)
   ===================================================================== */
function drawPreset(x, a, S) {
  x.save(); x.beginPath(); x.rect(0, 0, S, S); x.clip();
  const g = x.createLinearGradient(0, 0, S, S); g.addColorStop(0, '#030c26'); g.addColorStop(1, '#0b2457'); x.fillStyle = g; x.fillRect(0, 0, S, S);
  const rg = x.createRadialGradient(S * .5, S * .4, 0, S * .5, S * .4, S * .72); rg.addColorStop(0, hexA(a.c1, .6)); rg.addColorStop(1, hexA(a.c1, 0)); x.fillStyle = rg; x.fillRect(0, 0, S, S);
  x.strokeStyle = hexA(a.c2, .33); x.lineWidth = Math.max(1, S / 220);
  const r = rng(hashStr(a.id));
  x.beginPath();
  if (a.pattern === 'orbits') { for (let k = 0; k < 3; k++) { x.moveTo(S * .5 + S * .46 * Math.cos(k * Math.PI / 3), S * .45 + S * .46 * Math.sin(k * Math.PI / 3)); x.ellipse(S * .5, S * .45, S * .46, S * .15, k * Math.PI / 3, 0, Math.PI * 2); } }
  else if (a.pattern === 'tri') { const st = S / 6; for (let k = -6; k < 13; k++) { x.moveTo(k * st, 0); x.lineTo(k * st + S * .58, S); x.moveTo(k * st, 0); x.lineTo(k * st - S * .58, S); } for (let k = 1; k < 7; k++) { x.moveTo(0, k * st); x.lineTo(S, k * st); } }
  else if (a.pattern === 'circuit') { for (let k = 0; k < 16; k++) { let px = r() * S, py = r() * S; x.moveTo(px, py); for (let s = 0; s < 3; s++) { if (s % 2) py += (r() - .5) * S * .4; else px += (r() - .5) * S * .4; x.lineTo(px, py); } x.moveTo(px + 3, py); x.arc(px, py, 3, 0, Math.PI * 2); } }
  else if (a.pattern === 'waves') { for (let k = 0; k < 9; k++) { for (let px = 0; px <= S; px += S / 40) { const py = S * (.12 + k * .1) + Math.sin(px / S * 7 + k) * S * .04; px ? x.lineTo(px, py) : x.moveTo(px, py); } } }
  else if (a.pattern === 'rings') { for (let k = 1; k < 9; k++) { x.moveTo(S * .5 + k * S * .07, S * .42); x.arc(S * .5, S * .42, k * S * .07, 0, Math.PI * 2); } }
  else { const h = S / 9; for (let row = -1; row < 11; row++) for (let col = -1; col < 8; col++) { const cx = col * h * 1.5, cy = row * h * .87 * 2 + (col % 2) * h * .87; for (let k = 0; k <= 6; k++) { const px = cx + h * .55 * Math.cos(k * Math.PI / 3), py = cy + h * .55 * Math.sin(k * Math.PI / 3); k ? x.lineTo(px, py) : x.moveTo(px, py); } } }
  x.stroke();
  // shoulders + neck
  const sg = x.createLinearGradient(0, S * .6, 0, S); sg.addColorStop(0, hexA(a.c2, .95)); sg.addColorStop(1, hexA(a.c1, .9));
  x.fillStyle = hexA(a.c1, .85); x.fillRect(S * .44, S * .55, S * .12, S * .2);
  x.fillStyle = sg; x.beginPath(); x.ellipse(S / 2, S * 1.03, S * .37, S * .33, 0, Math.PI, Math.PI * 2); x.fill();
  x.strokeStyle = 'rgba(255,255,255,.45)'; x.lineWidth = Math.max(1, S / 160); x.stroke();
  // low-poly head
  const hx = S / 2, hy = S * .42, hr = S * .175, pts = [];
  for (let k = 0; k < 6; k++) pts.push([hx + hr * Math.cos(k * Math.PI / 3 - Math.PI / 2), hy + hr * Math.sin(k * Math.PI / 3 - Math.PI / 2)]);
  const hg = x.createLinearGradient(hx - hr, hy - hr, hx + hr, hy + hr); hg.addColorStop(0, hexA(a.c2, 1)); hg.addColorStop(1, hexA(a.c1, 1));
  x.fillStyle = hg; x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.closePath(); x.fill();
  x.strokeStyle = 'rgba(255,255,255,.6)'; x.stroke();
  x.strokeStyle = 'rgba(255,255,255,.28)'; x.beginPath(); pts.forEach(p => { x.moveTo(hx, hy + hr * .15); x.lineTo(p[0], p[1]); }); x.stroke();
  x.restore();
}
function coverDraw(x, img, dx, dy, w, h) {
  const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height, s = Math.max(w / iw, h / ih);
  x.drawImage(img, dx + (w - iw * s) / 2, dy + (h - ih * s) / 2, iw * s, ih * s);
}
function drawAvatar(x, av, dx, dy, w, h = w) {
  x.save(); x.translate(dx, dy);
  if (av && av.kind === 'photo' && av.img) { x.fillStyle = '#022142'; x.fillRect(0, 0, w, h); coverDraw(x, av.img, 0, 0, w, h); }
  else { const a = byId(DATA.avatars, av && av.id) || DATA.avatars[0]; const S = Math.max(w, h); x.beginPath(); x.rect(0, 0, w, h); x.clip(); x.translate((w - S) / 2, (h - S) / 2); drawPreset(x, a, S); }
  x.restore();
}
function avatarCanvas(av, S = 512) { const c = document.createElement('canvas'); c.width = c.height = S; drawAvatar(c.getContext('2d'), av, 0, 0, S); return c; }
function paintAvatarInto(canvas, av) { const S = canvas.width; const x = canvas.getContext('2d'); x.clearRect(0, 0, S, S); drawAvatar(x, av, 0, 0, S); }

/* =====================================================================
   HOME VISUAL: digital globe (animated canvas) + Dubai skyline (static canvas)
   The globe sits to the right of the copy column, with Dubai as the focal point; the skyline is
   drawn under it with the Burj Khalifa beneath the globe. Both are decorative (aria-hidden).
   ===================================================================== */
const globe = (() => {
  const DEG = Math.PI / 180;
  let cv, ctx, sky, sctx, hero, copy, W = 0, H = 0, raf = 0, active = false, geo = null, stars = [];
  const t0 = performance.now();
  const vec = (lat, lon) => [Math.cos(lat * DEG) * Math.sin(lon * DEG), Math.sin(lat * DEG), Math.cos(lat * DEG) * Math.cos(lon * DEG)];

  // Land dots: a regular latitude/longitude lattice, kept where the land mask (shared/globe-land.js) is set.
  const LAND = (() => {
    const L = window.CFT_LAND, out = [];
    if (!L) return new Float32Array(0);
    const raw = atob(L.bits), STEP = 1.0;
    const isLand = (lat, lon) => { const r = Math.floor((90 - lat) / L.res), c = ((Math.floor((lon + 180) / L.res) % L.w) + L.w) % L.w, n = r * L.w + c; return r >= 0 && r < L.h && (raw.charCodeAt(n >> 3) >> (n & 7) & 1); };
    // rows of latitude; the longitude step widens towards the poles so the dots stay evenly spaced on the sphere
    let row = 0;
    for (let lat = -56.5; lat <= 74; lat += STEP, row++) { const n = Math.max(1, Math.round(360 / STEP * Math.cos(lat * DEG))), d = 360 / n, off = row % 2 ? d / 2 : 0; for (let k = 0; k < n; k++) { const lon = -180 + off + k * d; if (isLand(lat, lon)) out.push(...vec(lat, lon)); } }
    return new Float32Array(out);
  })();

  const DXB = vec(25.2, 55.3);
  // flight routes from Dubai: London, Lagos, Johannesburg, Singapore, Mumbai, Beijing
  const CITIES = [[51.5, -0.1], [6.5, 3.4], [-26.2, 28], [1.35, 103.8], [19.1, 72.9], [39.9, 116.4]].map(c => vec(c[0], c[1]));
  const slerp = (a, b, s) => { const d = Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])), om = Math.acos(d), so = Math.sin(om) || 1, k1 = Math.sin((1 - s) * om) / so, k2 = Math.sin(s * om) / so; return [a[0] * k1 + b[0] * k2, a[1] * k1 + b[1] * k2, a[2] * k1 + b[2] * k2]; };
  const ARCS = CITIES.map(c => { const om = Math.acos(Math.max(-1, Math.min(1, DXB[0] * c[0] + DXB[1] * c[1] + DXB[2] * c[2]))), lift = .06 + .2 * om / Math.PI, pts = []; for (let i = 0; i <= 48; i++) { const s = i / 48, p = slerp(DXB, c, s), l = 1 + lift * Math.sin(Math.PI * s); pts.push([p[0] * l, p[1] * l, p[2] * l]); } return pts; });
  const GRID = [];
  for (let lon = -180; lon < 180; lon += 30) { const line = []; for (let lat = -84; lat <= 84; lat += 4) line.push(vec(lat, lon)); GRID.push(line); }
  for (const lat of [-60, -30, 0, 30, 60]) { const line = []; for (let lon = -180; lon <= 180; lon += 4) line.push(vec(lat, lon)); GRID.push(line); }

  // view: Dubai to the right of centre, the northern hemisphere tilted towards the viewer
  const LAT0 = 16 * DEG, cT = Math.cos(LAT0), sT = Math.sin(LAT0);
  let cL = 1, sL = 0;
  // project a point (unit vector times l) to [screenX, screenY, depth, onDiscRadius²]
  function P(p) { const x1 = p[0] * cL - p[2] * sL, z1 = p[0] * sL + p[2] * cL, y2 = p[1] * cT - z1 * sT, z2 = p[1] * sT + z1 * cT; return [geo.cx + x1 * geo.R, geo.cy - y2 * geo.R, z2, x1 * x1 + y2 * y2]; }

  // where the globe goes: the V4 proportions when there is room, otherwise kept clear of the copy column
  function layout() {
    const hr = hero.getBoundingClientRect(), cr = copy.getBoundingClientRect();
    const ps = getComputedStyle(copy, '::before'), px = k => Math.max(0, -parseFloat(ps[k]) || 0);
    const right = cr.right - hr.left + px('right'), bottom = cr.bottom - hr.top + px('bottom');
    const box = { top: cr.top - hr.top - px('top'), left: cr.left - hr.left - px('left'), right, bottom };
    // phones: a large globe, partly off the right edge behind the headline (drawn dimmed); the skyline stays centred
    if (W < 700) { const R = Math.min(W * .62, 300); return { cx: W * 1.04, cy: box.top + (box.bottom - box.top) * .34, R, horizon: H * .97, box, mobile: true, skyX: W * .5 }; }
    let R = Math.min(W * .1924, H * .3616), cx = W * .7557;
    const minLeft = right + Math.max(18, W * .012);
    if (cx - R < minLeft) { R = Math.min(R, (W - minLeft) / 1.95); cx = Math.max(cx, minLeft + R); }
    return { cx, cy: H * .424, R, horizon: H * .821, box };
  }

  function resize() {
    if (!cv) return;
    W = hero.clientWidth; H = hero.clientHeight;
    if (!W || !H) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    for (const [c, x] of [[cv, ctx], [sky, sctx]]) { c.width = Math.max(1, Math.round(W * dpr)); c.height = Math.max(1, Math.round(H * dpr)); x.setTransform(dpr, 0, 0, dpr, 0, 0); }
    geo = layout();
    makeStars();
    drawSkyline();
    frame(performance.now());
  }

  /* ---------- skyline (static; redrawn on resize) ---------- */
  function drawSkyline() {
    const x = sctx, { cx, R, horizon: hy } = geo, u = H / 843, rnd = rng(20261015), dpr = sky.width / W;
    x.clearRect(0, 0, W, H);
    drawAurora(x);
    const mobile = W < 700, x0 = mobile ? 0 : Math.max(W * .3, cx - R * 2.15), bx = (geo.skyX != null ? geo.skyX : cx) - R * .02, mofX = bx + 150 * u, span = W - x0;
    // haze: the lower part of the globe dissolves into the city glow
    let g = x.createLinearGradient(0, hy - R * .9, 0, hy);
    g.addColorStop(0, 'rgba(4,16,32,0)'); g.addColorStop(.7, 'rgba(4,16,32,.6)'); g.addColorStop(1, 'rgba(4,16,32,.92)');
    x.fillStyle = g; x.fillRect(0, hy - R * .9, W, R * .9);
    if (!mobile) { x.save(); x.globalCompositeOperation = 'destination-out'; g = x.createLinearGradient(x0 - R * .5, 0, x0 + R * .4, 0); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, hy - R * .9 - 1, W, R * .9 + 2); x.restore(); }
    // dusk glow behind the city: a wide violet haze and a narrower warm band, centred near the Burj
    const glow = (gx, rx, ry, stops) => { x.save(); x.translate(gx, hy); x.scale(1, ry / rx); const gg = x.createRadialGradient(0, 0, 0, 0, 0, rx); stops.forEach(([o, c]) => gg.addColorStop(o, c)); x.fillStyle = gg; x.beginPath(); x.arc(0, 0, rx, 0, 7); x.fill(); x.restore(); };
    glow(bx - 60 * u, span * .62, 160 * u, [[0, 'rgba(32,86,160,.3)'], [.45, 'rgba(18,52,104,.14)'], [1, 'rgba(8,26,60,0)']]);
    glow(bx, span * .42, 56 * u, [[0, 'rgba(98,217,237,.16)'], [1, 'rgba(98,217,237,0)']]);

    // buildings go on their own layer so the water can reflect them
    const L = document.createElement('canvas'); L.width = sky.width; L.height = sky.height;
    const b = L.getContext('2d'); b.setTransform(dpr, 0, 0, dpr, 0, 0);
    const lights = [];
    const windows = (tx, top, w, h, dens, far) => {
      const cols = Math.max(1, Math.floor((w - 2.5 * u) / (3.6 * u))), rows = Math.floor((h - 5 * u) / (4.2 * u));
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        if (rnd() > dens) continue;
        const wx = tx + 1.6 * u + c * 3.6 * u, wy = top + 4 * u + r * 4.2 * u, warm = rnd() < .8, a = (far ? .34 : .58) + rnd() * .42;
        b.fillStyle = warm ? `rgba(214,226,240,${(a * .75).toFixed(2)})` : `rgba(160,220,240,${(a * .7).toFixed(2)})`;
        b.fillRect(wx, wy, 1.5 * u, 1.8 * u);
        if (!far && wy > hy - 24 * u && rnd() < .18) lights.push([wx + .75 * u, warm, a]);
      }
    };
    const tower = (tx, w, h, kind, far) => {
      const top = hy - h, gr = b.createLinearGradient(0, top, 0, hy), tone = far ? 0 : rnd();
      gr.addColorStop(0, far ? '#0b1930' : tone < .3 ? '#11233f' : '#0d1d36'); gr.addColorStop(1, far ? '#112240' : '#172c4b');
      b.fillStyle = gr; b.beginPath();
      if (kind === 'slant') { b.moveTo(tx, hy); b.lineTo(tx, top + w * .8); b.lineTo(tx + w, top); b.lineTo(tx + w, hy); }
      else if (kind === 'spire') { b.moveTo(tx, hy); b.lineTo(tx, top + 9 * u); b.lineTo(tx + w * .5, top - 12 * u); b.lineTo(tx + w, top + 9 * u); b.lineTo(tx + w, hy); }
      else if (kind === 'step') { b.rect(tx, top + h * .25, w, h * .75); b.rect(tx + w * .2, top, w * .6, h * .25 + 1); }
      else b.rect(tx, top, w, h);
      b.fill();
      if (!far) { b.fillStyle = 'rgba(148,190,230,.1)'; b.fillRect(tx + w - Math.max(1, .7 * u), top + 3 * u, Math.max(1, .7 * u), h - 3 * u); }
      windows(tx, top + (kind === 'step' ? h * .25 : 0), w, h * (kind === 'step' ? .75 : 1), far ? .14 : .4, far);
    };
    // height envelope: low at the left end, rising to a peak around the Burj, staying tall to the right
    const fb = (bx - x0) / span;
    const env = tx => { const f = (tx - x0) / span, peak = Math.exp(-(((f - fb) / .16) ** 2)); return Math.max(.28 + .5 * Math.min(1, f / Math.max(fb, .1)), peak, f > fb ? .74 : 0); };
    for (let tx = x0; tx < W;) { const w = (8 + rnd() * 16) * u, h = (16 + rnd() * 40) * u * Math.min(1, .45 + (tx - x0) / (span * .3)); tower(tx, w, h, 'box', true); tx += w + rnd() * 3 * u; }
    for (let tx = x0 + 24 * u; tx < W;) {
      const w = (12 + rnd() * 22) * u, mid = tx + w / 2, clear = Math.abs(mid - bx) < 30 * u || Math.abs(mid - mofX) < 74 * u;
      if (!clear) { const k = rnd(), h = (46 + rnd() * 140) * u * env(mid); tower(tx, w, h, k < .12 ? 'slant' : k < .22 ? 'spire' : k < .32 ? 'step' : 'box'); }
      tx += w + (1.5 + rnd() * 7) * u;
    }
    // low podiums in front give the city some depth
    for (let tx = x0 + 40 * u; tx < W;) { const w = (20 + rnd() * 40) * u, h = (8 + rnd() * 16) * u; if (Math.abs(tx + w / 2 - mofX) > 70 * u) { b.fillStyle = '#0a172d'; b.fillRect(tx, hy - h, w, h); windows(tx, hy - h, w, h, .35, false); } tx += w + (6 + rnd() * 20) * u; }
    // Burj Khalifa: stepped tiers, lit edges and a slender spire
    const tiers = [[46, 0, 62], [38, 62, 116], [30, 116, 160], [22, 160, 198], [15, 198, 228], [9, 228, 250], [5, 250, 266]], top = hy - 312 * u, spireBase = hy - 266 * u;
    for (const [w, y0, y1] of tiers) {
      const gr = b.createLinearGradient(bx - w * u / 2, 0, bx + w * u / 2, 0); gr.addColorStop(0, '#1b2f4f'); gr.addColorStop(.5, '#284066'); gr.addColorStop(1, '#14253f');
      b.fillStyle = gr; b.fillRect(bx - w * u / 2, hy - y1 * u, w * u, (y1 - y0) * u);
      b.fillStyle = 'rgba(214,230,245,.55)'; b.fillRect(bx - w * u / 2 + 1.2 * u, hy - y1 * u + 1.2 * u, w * u - 2.4 * u, .7 * u);
      for (let k = -w / 2 + 4; k < w / 2 - 3; k += 4.5) { b.fillStyle = `rgba(214,230,245,${(.22 + rnd() * .3).toFixed(2)})`; b.fillRect(bx + k * u, hy - y1 * u + 4 * u, .8 * u, (y1 - y0 - 6) * u); }
    }
    b.fillStyle = '#21375b'; b.beginPath(); b.moveTo(bx - 2.6 * u, spireBase); b.lineTo(bx - .6 * u, top + 10 * u); b.lineTo(bx, top); b.lineTo(bx + .6 * u, top + 10 * u); b.lineTo(bx + 2.6 * u, spireBase); b.closePath(); b.fill();
    g = b.createLinearGradient(0, top, 0, spireBase); g.addColorStop(0, 'rgba(230,240,250,.9)'); g.addColorStop(1, 'rgba(160,200,230,.4)');
    b.fillStyle = g; b.fillRect(bx - .4 * u, top + 4 * u, .8 * u, spireBase - top);
    b.fillStyle = 'rgba(244,247,252,.95)'; b.beginPath(); b.arc(bx, top + 1.5 * u, 1.5 * u, 0, 7); b.fill();
    lights.push([bx, true, .95], [bx - 14 * u, true, .7], [bx + 14 * u, true, .7]);
    // Museum of the Future: a brushed-steel torus with a lit inner edge
    const my = hy - 36 * u, rx = 58 * u, ry = 32 * u;
    b.fillStyle = '#0d1b33'; b.fillRect(mofX - 34 * u, hy - 9 * u, 68 * u, 9 * u); windows(mofX - 34 * u, hy - 9 * u, 68 * u, 9 * u, .5, false);
    b.save(); b.translate(mofX, my); b.beginPath(); b.ellipse(0, 0, rx, ry, 0, 0, 7); b.ellipse(0, 0, rx * .6, ry * .5, 0, 0, 7, true);
    g = b.createLinearGradient(-rx, -ry, rx, ry); g.addColorStop(0, '#7d91ae'); g.addColorStop(.45, '#42567a'); g.addColorStop(1, '#1d2d49');
    b.fillStyle = g; b.fill('evenodd'); b.clip('evenodd');
    b.strokeStyle = 'rgba(214,230,245,.38)'; b.lineWidth = Math.max(.8, .7 * u);
    for (let k = 0; k < 34; k++) { const yy = -ry + rnd() * ry * 2, xx = -rx + rnd() * rx * 2; b.beginPath(); b.moveTo(xx, yy); b.bezierCurveTo(xx + 4 * u, yy - 4 * u, xx + 9 * u, yy + 3 * u, xx + 13 * u, yy - 1 * u); b.stroke(); }
    b.restore();
    b.strokeStyle = 'rgba(98,217,237,.45)'; b.lineWidth = Math.max(1, .9 * u); b.beginPath(); b.ellipse(mofX, my, rx * .6, ry * .5, 0, 0, 7); b.stroke();
    // keep the glass card clean: no buildings (or their reflections) show through it
    if (!mobile && geo.box) { const k = geo.box, pad = 22 * u; b.save(); b.globalCompositeOperation = 'destination-out'; b.filter = `blur(${Math.round(12 * u)}px)`; b.beginPath(); b.roundRect(k.left - pad, k.top - pad, k.right - k.left + pad * 2, k.bottom - k.top + pad * 2, 30 * u); b.fill(); b.restore(); }
    // fade the left end of the skyline into the open water
    if (!mobile) { b.globalCompositeOperation = 'destination-in'; g = b.createLinearGradient(x0, 0, x0 + R * .9, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,1)'); b.fillStyle = g; b.fillRect(0, 0, W, H); b.globalCompositeOperation = 'source-over'; }

    // water: a faint tint (no hard edge), the compressed reflection, then a few light streaks
    g = x.createLinearGradient(0, hy, 0, H); g.addColorStop(0, 'rgba(11,35,64,.42)'); g.addColorStop(1, 'rgba(4,16,32,0)');
    x.fillStyle = g; x.fillRect(0, hy, W, H - hy);
    if (!mobile) { x.save(); x.globalCompositeOperation = 'destination-out'; g = x.createLinearGradient(x0 - R * .5, 0, x0 + R * .4, 0); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, hy - 1, W, H - hy + 1); x.restore(); }
    x.save(); x.globalAlpha = .3; x.filter = `blur(${Math.max(1, 1.4 * u * dpr).toFixed(1)}px)`;
    x.setTransform(1, 0, 0, -.55, 0, hy * 1.55 * dpr); // mirrored about the horizon and compressed (device pixels)
    x.drawImage(L, 0, 0);
    x.restore();
    x.save(); x.filter = `blur(${Math.max(.6, .6 * u * dpr).toFixed(1)}px)`;
    for (const [lx, warm, a] of lights) { const len = (10 + rnd() * 38) * u; g = x.createLinearGradient(0, hy, 0, hy + len); g.addColorStop(0, warm ? `rgba(200,222,242,${(a * .38).toFixed(2)})` : `rgba(140,215,238,${(a * .3).toFixed(2)})`); g.addColorStop(1, 'rgba(212,216,224,0)'); x.fillStyle = g; x.fillRect(lx - .5 * u, hy + 1, 1 * u, len); }
    x.restore();
    x.fillStyle = 'rgba(4,16,32,.26)'; for (let yy = hy + 2 * u; yy < H; yy += 3.2 * u) x.fillRect(x0, yy, W - x0, Math.max(1, .9 * u)); // ripples
    x.drawImage(L, 0, 0, W, H);
    // a warm seam where the city meets the water
    g = x.createLinearGradient(x0, 0, W, 0); g.addColorStop(0, 'rgba(98,217,237,0)'); g.addColorStop(.35, 'rgba(98,217,237,.2)'); g.addColorStop(1, 'rgba(98,217,237,.12)');
    x.fillStyle = g; x.fillRect(x0, hy - .8 * u, W - x0, 1.4 * u);
    // the water fades into the page at the bottom edge
    g = x.createLinearGradient(0, H * .9, 0, H); g.addColorStop(0, 'rgba(4,16,32,0)'); g.addColorStop(1, 'rgba(4,16,32,.94)'); x.fillStyle = g; x.fillRect(0, H * .9, W, H * .1);
    // soft vignette over the whole scene (static, so it costs nothing per frame); no film grain
    g = x.createRadialGradient(W * .6, H * .42, Math.min(W, H) * .45, W * .6, H * .42, Math.max(W, H) * .78); g.addColorStop(0, 'rgba(2,8,16,0)'); g.addColorStop(1, 'rgba(2,8,16,.62)');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
  }

  /* ---------- night sky: sparse stars, denser towards the top, kept off the copy ---------- */
  function makeStars() {
    const rnd = rng(1971), n = Math.round(Math.min(170, W * H / 11000)), b = geo.box, pad = 28;
    stars = [];
    for (let i = 0; i < n * 3 && stars.length < n; i++) {
      const sx = rnd() * W, sy = Math.pow(rnd(), 1.7) * geo.horizon * .7;
      if (sx > b.left - pad && sx < b.right + pad && sy > b.top - pad && sy < b.bottom + pad) continue;
      if ((sx - geo.cx) ** 2 + (sy - geo.cy) ** 2 < (geo.R * 1.05) ** 2) continue;
      const big = rnd() < .06;
      stars.push([sx, sy, big ? 1.5 + rnd() * .6 : .6 + rnd() * .8, .25 + rnd() * .55, rnd() * 6.28, .4 + rnd() * 1.2, big]);
    }
  }
  /* ---------- aurora: soft light curtains across the upper sky, brightest around the globe ---------- */
  // drawn into the static skyline layer, with the globe's disc cut out so the curtains sit behind the globe
  function drawAurora(out) {
    if (geo.mobile) return;
    const dpr = cv.width / W, strips = document.createElement('canvas'); strips.width = cv.width; strips.height = cv.height;
    const s = strips.getContext('2d'); s.setTransform(dpr, 0, 0, dpr, 0, 0);
    const rnd = rng(2026), ph = [0, 1, 2, 3].map(() => rnd() * 6.28), { cx } = geo;
    const noise = x => .5 + .25 * Math.sin(x * .011 + ph[0]) + .15 * Math.sin(x * .029 + ph[1]) + .1 * Math.sin(x * .071 + ph[2]);
    const ramp = (v, a, b) => { const k = Math.max(0, Math.min(1, (v - a) / (b - a))); return k * k * (3 - 2 * k); };
    const left = W * .26;
    for (let x0 = 0; x0 < W; x0 += 2) {
      const e = ramp(x0, left, left + W * .22) * ramp(W * 1.02 - x0, 0, W * .12); if (e < .01) continue;
      const n = noise(x0), yb = H * (.05 + .17 * Math.exp(-(((x0 - cx) / (W * .2)) ** 2))) + 10 * Math.sin(x0 * .02 + ph[3]), h = H * (.12 + .13 * n), a = e * (.2 + .8 * n) * .3;
      const g = s.createLinearGradient(0, yb - h, 0, yb + 6);
      g.addColorStop(0, 'rgba(55,141,245,0)'); g.addColorStop(.55, `rgba(55,141,245,${(a * .45).toFixed(3)})`); g.addColorStop(.92, `rgba(98,217,237,${(a * .7).toFixed(3)})`); g.addColorStop(1, 'rgba(98,217,237,0)');
      s.fillStyle = g; s.fillRect(x0, yb - h, 2.2, h + 6);
    }
    const soft = document.createElement('canvas'); soft.width = cv.width; soft.height = cv.height;
    const sc = soft.getContext('2d'); sc.filter = `blur(${Math.round(9 * dpr)}px)`; sc.drawImage(strips, 0, 0); sc.filter = 'none';
    sc.globalCompositeOperation = 'destination-out'; sc.beginPath(); sc.arc(geo.cx * dpr, geo.cy * dpr, (geo.R + 1) * dpr, 0, 7); sc.fill();
    out.save(); out.setTransform(1, 0, 0, 1, 0, 0); out.drawImage(soft, 0, 0); out.restore();
  }
  function drawStars(t) {
    const x = ctx, bins = [[], [], [], [], [], []];
    for (const st of stars) {
      const [sx, sy, r, a, ph, sp, big] = st, tw = REDUCED ? 1 : .65 + .35 * Math.sin(t * .001 * sp + ph), al = a * tw * (1 - sy / (geo.horizon * .8));
      if (al <= .02) continue;
      bins[Math.min(5, (al * 7) | 0)].push(sx - r, sy - r, r * 2);
      if (big) { const L = r * 5 * tw; x.strokeStyle = `rgba(214,232,255,${(al * .45).toFixed(3)})`; x.lineWidth = .6; x.beginPath(); x.moveTo(sx - L, sy); x.lineTo(sx + L, sy); x.moveTo(sx, sy - L); x.lineTo(sx, sy + L); x.stroke(); }
    }
    bins.forEach((bn, i) => { if (!bn.length) return; x.fillStyle = `rgba(214,232,255,${((i + .5) / 7).toFixed(3)})`; x.beginPath(); for (let k = 0; k < bn.length; k += 3) x.rect(bn[k], bn[k + 1], bn[k + 2], bn[k + 2]); x.fill(); });
  }
  /* ---------- the intro route: from off-screen top left, over the copy, landing on Dubai ---------- */
  function routeAt(d, s) {
    const bx = geo.box, top = bx.top, S = [-W * .02, top * .62], C1 = [W * .3, -top * .06], C2 = [Math.max(W * .6, bx.right + (d[0] - bx.right) * .45), -top * .1], E = [d[0], d[1]], k = 1 - s; // stays above the card, descends after it
    return [k * k * k * S[0] + 3 * k * k * s * C1[0] + 3 * k * s * s * C2[0] + s * s * s * E[0], k * k * k * S[1] + 3 * k * k * s * C1[1] + 3 * k * s * s * C2[1] + s * s * s * E[1]];
  }
  function drawRoute(t, d) {
    if (geo.mobile || d[2] <= 0) return;
    const x = ctx, N = 140, pts = [], bx = geo.box, m = 10, clear = p => !(p[0] > bx.left - m && p[0] < bx.right + m && p[1] > bx.top - m && p[1] < bx.bottom + m);
    for (let i = 0; i <= N; i++) { const p = routeAt(d, i / N); p.ok = clear(p); pts.push(p); } // never drawn behind the glass card
    // the planned route: a fine dotted line
    x.save(); x.setLineDash([1.5, 7]); x.lineCap = 'round'; x.lineWidth = 1.4; x.strokeStyle = 'rgba(148,169,194,.26)';
    x.beginPath(); pts.forEach((p, i) => (i && p.ok && pts[i - 1].ok) ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.stroke(); x.restore();
    // the aircraft light: eases along the route, leaving a fading contrail, then rests before the next departure
    const period = 12000, travel = 8500, ph = REDUCED ? travel * .62 : t % period;
    if (ph > travel) return;
    const u = ph / travel, s = u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2, head = Math.round(s * N), tail = Math.max(0, head - 34);
    x.save(); x.lineCap = 'round';
    for (let i = tail + 1; i <= head; i++) { if (!pts[i].ok || !pts[i - 1].ok) continue; const f = (i - tail) / (head - tail || 1); x.strokeStyle = `rgba(98,217,237,${(f * .7).toFixed(3)})`; x.lineWidth = .6 + f * 1.8; x.beginPath(); x.moveTo(pts[i - 1][0], pts[i - 1][1]); x.lineTo(pts[i][0], pts[i][1]); x.stroke(); }
    const p = pts[head], fade = Math.min(1, ph / 500, (travel - ph) / 400) * (p.ok ? 1 : 0);
    let g = x.createRadialGradient(p[0], p[1], 0, p[0], p[1], 16); g.addColorStop(0, `rgba(98,217,237,${(.5 * fade).toFixed(3)})`); g.addColorStop(1, 'rgba(98,217,237,0)');
    x.fillStyle = g; x.beginPath(); x.arc(p[0], p[1], 16, 0, 7); x.fill();
    x.fillStyle = `rgba(244,247,252,${fade.toFixed(3)})`; x.beginPath(); x.arc(p[0], p[1], 2.2, 0, 7); x.fill();
    x.restore();
  }

  /* ---------- globe (animated) ---------- */
  function frame(now) {
    if (!W || !H || !geo) return;
    const t = now - t0, { cx, cy, R } = geo, x = ctx;
    const lon0 = (41 + Math.sin(t * .000055) * 5) * DEG; cL = Math.cos(lon0); sL = Math.sin(lon0);
    x.clearRect(0, 0, W, H);
    drawStars(t);
    x.save(); if (geo.mobile) x.globalAlpha = .5; // on phones the globe sits behind the copy, so it stays quiet
    // atmosphere: a wide soft bloom and a brighter rim
    let g = x.createRadialGradient(cx, cy, R * .9, cx, cy, R * 1.6); g.addColorStop(0, 'rgba(55,141,245,.16)'); g.addColorStop(.3, 'rgba(55,141,245,.05)'); g.addColorStop(1, 'rgba(55,141,245,0)');
    x.fillStyle = g; x.beginPath(); x.arc(cx, cy, R * 1.6, 0, 7); x.fill();
    g = x.createRadialGradient(cx, cy, R * .98, cx, cy, R * 1.14); g.addColorStop(0, 'rgba(98,217,237,.22)'); g.addColorStop(1, 'rgba(98,217,237,0)');
    x.fillStyle = g; x.beginPath(); x.arc(cx, cy, R * 1.14, 0, 7); x.fill();
    orbit(t, false);
    // body: deep navy, lit from the upper left, with a luminous limb
    g = x.createRadialGradient(cx - R * .3, cy - R * .35, R * .05, cx, cy, R);
    g.addColorStop(0, '#12355c'); g.addColorStop(.55, '#0a2342'); g.addColorStop(.88, '#061a32'); g.addColorStop(1, '#0a2646');
    x.fillStyle = g; x.beginPath(); x.arc(cx, cy, R, 0, 7); x.fill();
    g = x.createRadialGradient(cx + R * .1, cy + R * .08, R * .74, cx, cy, R);
    g.addColorStop(0, 'rgba(55,141,245,0)'); g.addColorStop(.78, 'rgba(55,141,245,.1)'); g.addColorStop(1, 'rgba(98,217,237,.42)');
    x.fillStyle = g; x.beginPath(); x.arc(cx, cy, R, 0, 7); x.fill();
    // graticule
    x.strokeStyle = 'rgba(148,190,230,.05)'; x.lineWidth = 1; x.beginPath();
    for (const line of GRID) { let on = false; for (const p of line) { const q = P(p); if (q[2] > 0) { on ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]); on = true; } else on = false; } }
    x.stroke();
    // land dots, brighter towards the centre of the disc
    const s = Math.max(1, R * .0049), buckets = [[], [], [], [], [], []];
    for (let i = 0; i < LAND.length; i += 3) {
      const px = LAND[i], py = LAND[i + 1], pz = LAND[i + 2];
      const x1 = px * cL - pz * sL, z1 = px * sL + pz * cL, y2 = py * cT - z1 * sT, z2 = py * sT + z1 * cT;
      if (z2 <= .02) continue;
      buckets[Math.min(5, (z2 * z2 * 6.4) | 0)].push(cx + x1 * R, cy - y2 * R);
    }
    buckets.forEach((bk, i) => { x.fillStyle = `rgba(200,228,250,${(.1 + i * .17).toFixed(2)})`; x.beginPath(); for (let k = 0; k < bk.length; k += 2) x.rect(bk[k] - s / 2, bk[k + 1] - s / 2, s, s); x.fill(); });
    // crisp atmospheric rim
    x.save(); x.strokeStyle = 'rgba(150,228,242,.6)'; x.lineWidth = Math.max(1, R * .0035); x.shadowColor = 'rgba(98,217,237,.65)'; x.shadowBlur = R * .04; x.beginPath(); x.arc(cx, cy, R, 0, 7); x.stroke(); x.restore();
    // flight routes from Dubai, each with a travelling light
    x.lineWidth = Math.max(1, R * .0032);
    ARCS.forEach((arc, i) => {
      x.strokeStyle = 'rgba(98,217,237,.4)'; x.beginPath(); let on = false;
      for (const p of arc) { const q = P(p); if (q[2] > 0 || q[3] > 1) { on ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]); on = true; } else on = false; }
      x.stroke();
      const k = Math.floor(((t * .00012 + i * .17) % 1) * 48), q = P(arc[k]);
      if (q[2] > 0 || q[3] > 1) { x.fillStyle = 'rgba(244,247,252,.9)'; x.beginPath(); x.arc(q[0], q[1], Math.max(1.4, R * .006), 0, 7); x.fill(); }
    });
    orbit(t, true);
    // Dubai
    const d = P(DXB);
    drawRoute(t, d);
    if (d[2] > 0) {
      const pr = (t % 2600) / 2600, r0 = R * .046;
      g = x.createRadialGradient(d[0], d[1], 0, d[0], d[1], R * .13); g.addColorStop(0, 'rgba(98,217,237,.38)'); g.addColorStop(1, 'rgba(98,217,237,0)');
      x.fillStyle = g; x.beginPath(); x.arc(d[0], d[1], R * .13, 0, 7); x.fill();
      x.strokeStyle = `rgba(98,217,237,${(1 - pr) * .55})`; x.lineWidth = Math.max(1, R * .004); x.beginPath(); x.arc(d[0], d[1], r0 * (1 + pr * 1.6), 0, 7); x.stroke();
      x.strokeStyle = '#62d9ed'; x.lineWidth = Math.max(1.5, R * .0062); x.beginPath(); x.arc(d[0], d[1], r0, 0, 7); x.stroke();
      x.fillStyle = '#f4f7fc'; x.shadowColor = 'rgba(98,217,237,.9)'; x.shadowBlur = R * .03; x.beginPath(); x.arc(d[0], d[1], R * .02, 0, 7); x.fill(); x.shadowBlur = 0;
      const fs = Math.max(11, R * .062);
      x.font = `650 ${fs}px "Inter Variable", Inter, "Segoe UI", sans-serif`; if ('letterSpacing' in x) x.letterSpacing = `${(fs * .06).toFixed(1)}px`;
      x.textBaseline = 'middle'; x.fillStyle = '#f4f7fc'; x.fillText('DUBAI', d[0] + R * .085, d[1] - R * .04);
      if ('letterSpacing' in x) x.letterSpacing = '0px';
    }
    x.restore();
  }
  // two restrained orbits: a gold ring that fades out towards the copy column, and a faint blue ellipse
  function orbit(t, front) {
    const { cx, cy, R } = geo, x = ctx, N = 180;
    x.lineWidth = Math.max(1, R * .003);
    if (front) {
      const a = 1.13 * R, bb = 1.05 * R, cr = Math.cos(-24 * DEG), sr = Math.sin(-24 * DEG); let prev = null;
      for (let i = 0; i <= N; i++) {
        const th = i / N * Math.PI * 2, ex = Math.cos(th) * a, ey = Math.sin(th) * bb, X = cx + ex * cr - ey * sr, Y = cy + ex * sr + ey * cr;
        const k = Math.max(0, Math.min(1, (X - cx) / R + .15)), shimmer = .75 + .25 * Math.sin(th * 3 + t * .0004);
        if (prev && k > 0) { x.strokeStyle = `rgba(148,169,194,${(.42 * k * k * shimmer).toFixed(3)})`; x.beginPath(); x.moveTo(prev[0], prev[1]); x.lineTo(X, Y); x.stroke(); }
        prev = [X, Y];
      }
    }
    const a = 1.16 * R, bb = .48 * R, cr = Math.cos(-12 * DEG), sr = Math.sin(-12 * DEG); let prev = null;
    for (let i = 0; i <= N; i++) {
      const th = i / N * Math.PI * 2, ex = Math.cos(th) * a, ey = Math.sin(th) * bb, X = cx + ex * cr - ey * sr, Y = cy + ex * sr + ey * cr;
      const isFront = Math.sin(th) > 0, inside = (X - cx) ** 2 + (Y - cy) ** 2 < R * R;
      const clear = Math.max(0, Math.min(1, (X - geo.box.right - 12) / (R * .12))); // fades out before the glass card
      if (prev && clear > 0 && isFront === front && !(inside && !isFront)) { x.strokeStyle = `rgba(55,141,245,${((isFront ? .3 : .16) * clear).toFixed(3)})`; x.beginPath(); x.moveTo(prev[0], prev[1]); x.lineTo(X, Y); x.stroke(); }
      prev = [X, Y];
    }
  }
  function loop(now) { if (!active || document.hidden) { raf = 0; return; } frame(now); raf = requestAnimationFrame(loop); }
  return {
    init() {
      cv = $('#globeCanvas'); ctx = cv.getContext('2d'); sky = $('#skylineCanvas'); sctx = sky.getContext('2d'); hero = $('#hero'); copy = $('.v4-copy');
      const ro = new ResizeObserver(resize); ro.observe(hero); ro.observe(copy);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(resize);
      resize();
    },
    setActive(on) { active = on && !REDUCED; if (active && !raf) raf = requestAnimationFrame(loop); if (!active && REDUCED) frame(performance.now()); }
  };
})();
addEventListener('resize', () => { if ($('#wizard').classList.contains('pp-final')) drawPassportWaves(); });
function updateGlobe() { globe.setActive(state.view === 'home' && !state.wizard.open && !bigscreen.playing && !document.hidden); try { journeyPath.sync(); } catch (e) { /* not set up yet */ } }

/* =====================================================================
   NAVIGATION
   ===================================================================== */
const NAV = [
  { id: 'home', label: _t('Agentic AI'), rail: _t('Home'), icon: 'home' },
  { id: 'experiences', label: _t('Experiences'), icon: 'grid' },
  { id: 'ask', label: _t('AI Assistant'), icon: 'ask' },
  { id: 'about', label: _t('About'), rail: _t('About Agentic AI'), icon: 'info' }
];
const VIEWS = ['home', 'experiences', 'industries', 'news', 'demos', 'tracks', 'sessions', 'ask', 'journey', 'about'];
const NAV_OF = { industries: 'experiences', news: 'experiences', demos: 'experiences', tracks: 'experiences', sessions: 'experiences' }; // pages that live under Experiences
function renderNav() {
  $('#topNav').innerHTML = NAV.map(n => `<button class="tn-item" data-action="nav" data-view="${n.id}" data-label="${esc(tr(n.label))}">${esc(tr(n.label))}</button>`).join('');
  $('#railItems').innerHTML = NAV.map(n => `<button class="rail-btn" data-action="nav" data-view="${n.id}" aria-label="${esc(tr(n.rail || n.label))}" title="${esc(tr(n.rail || n.label))}">${ic(n.icon)}<span class="rail-label">${esc(tr(n.rail || n.label))}</span></button>`).join('');
  const active = state.view && (NAV_OF[state.view] || state.view);
  $$('.tn-item, .rail-btn[data-view]').forEach(b => { if (b.dataset.view === active) { b.classList.add('active'); b.setAttribute('aria-current', 'page'); } });
}
const RENDER = { home: () => {}, experiences: renderExperiences, industries: renderIndustries, news: renderNews, demos: renderDemos, tracks: renderTracks, sessions: renderSessions, ask: renderAskSide, journey: renderJourney, about: renderAbout };
function navigate(view) {
  if (!VIEWS.includes(view)) view = 'home';
  state.view = view; document.body.dataset.view = view;
  $$('.view').forEach(v => v.classList.toggle('active', v.id === 'view-' + view));
  const navId = NAV_OF[view] || view;
  $$('.tn-item, .rail-btn[data-view]').forEach(b => { const on = b.dataset.view === navId; b.classList.toggle('active', on); if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
  RENDER[view]();
  const sc = $('#view-' + view + ' .view-scroll'); if (sc) sc.scrollTop = 0;
  window.scrollTo(0, 0);
  scrollChat();
  updateGlobe();
}

/* =====================================================================
   EXPLORE AI DESTINATIONS: My AI Journey (flagship), AI Learning Paths and AI Across Industries
   ===================================================================== */
/* pages reached from the hub get a way back to it instead of the old tab row */
const expTabs = () => `<nav class="xp-back-row" aria-label="${esc(tr('Explore AI Destinations'))}"><button class="xp-back" data-action="nav" data-view="experiences">${ic('arrow')}<span>${tr('Explore AI Destinations')}</span></button></nav>`;
const pageHead = (kicker, title, text) => `<header class="xp-head"><p class="xp-kicker">${esc(kicker)}<b aria-hidden="true"></b></p><h2>${esc(title)}</h2>${text ? `<p>${esc(text)}</p>` : ''}</header>`;
const JOURNEY_STAGES = [[_t('Discover'), 'radar'], [_t('Learn'), 'book'], [_t('Practice'), 'lab'], [_t('Innovate'), 'rocket']];
/* the hero's animated AI pathway: a glowing road running from the foreground to a distant horizon, with
   light travelling along it (true perspective, drawn on a canvas so it melts into the card with no edges) */
const journeyPath = (() => {
  let cv = null, raf = 0, t0 = 0;
  const N = 46, parts = Array.from({ length: N }, (_, i) => ({ z: 1 + (i / N) * 30, lane: Math.random() * 1.7 - .85, sp: .55 + Math.random() * .6, hue: Math.random() }));
  const dust = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random() * .62, r: Math.random() * 1.1 + .3, a: Math.random() * .35 + .05, tw: Math.random() * 6.28 }));
  const curve = z => 1.9 * Math.sin(z * .085 + .5) - 1.9 * Math.sin(.5) + .25 * Math.sin(z * .3); // world lateral offset of the road at depth z
  function frame(now) {
    if (!cv || !document.contains(cv)) { stop(); return; }
    const dpr = Math.min(window.devicePixelRatio || 1, 2), W = cv.clientWidth, H = cv.clientHeight; if (!W || !H) { raf = requestAnimationFrame(frame); return; }
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    const x = cv.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, W, H);
    const t = REDUCED ? 0 : (now - t0) / 1000, rtl = document.documentElement.dir === 'rtl';
    const hy = H * .34, cx = W * (rtl ? .46 : .54), z0 = 1, zf = 34, K = (H * 1.02 - hy) * z0, Kx = Math.min(W * .28, H * .5);
    const P = (z, lat) => [cx + (rtl ? -1 : 1) * (curve(z) + lat) * Kx / z, hy + K / z];
    // horizon light and a faint dust of stars
    let g = x.createRadialGradient(cx, hy, 0, cx, hy, W * .55); g.addColorStop(0, 'rgba(98,217,237,.28)'); g.addColorStop(.25, 'rgba(55,141,245,.1)'); g.addColorStop(1, 'rgba(55,141,245,0)');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    g = x.createLinearGradient(0, 0, W, 0); g.addColorStop(0, 'rgba(98,217,237,0)'); g.addColorStop(cx / W, 'rgba(98,217,237,.28)'); g.addColorStop(1, 'rgba(98,217,237,0)'); x.fillStyle = g; x.fillRect(0, hy - .5, W, 1);
    dust.forEach(d => { x.globalAlpha = d.a * (.6 + .4 * Math.sin(t * .8 + d.tw)); x.fillStyle = '#cfe8fb'; x.beginPath(); x.arc(d.x * W, d.y * H, d.r, 0, 6.283); x.fill(); }); x.globalAlpha = 1;
    // road surface and its two glowing edges, sampled in depth
    const zs = []; for (let z = z0; z < zf; z *= 1.045) zs.push(z); zs.push(zf);
    x.beginPath(); zs.forEach((z, i) => { const [px, py] = P(z, -1); i ? x.lineTo(px, py) : x.moveTo(px, py); }); [...zs].reverse().forEach(z => { const [px, py] = P(z, 1); x.lineTo(px, py); }); x.closePath();
    g = x.createLinearGradient(0, H, 0, hy); g.addColorStop(0, 'rgba(55,141,245,.22)'); g.addColorStop(.55, 'rgba(55,141,245,.08)'); g.addColorStop(1, 'rgba(98,217,237,.02)'); x.fillStyle = g; x.fill();
    [-1, 1, -.02].forEach((lat, e) => {
      for (let i = 0; i < zs.length - 1; i++) {
        const [ax, ay] = P(zs[i], lat), [bx, by] = P(zs[i + 1], lat), f = 1 - i / zs.length;
        x.strokeStyle = e === 2 ? `rgba(148,200,250,${.12 * f})` : `rgba(${Math.round(55 + 43 * (1 - f))},${Math.round(141 + 76 * (1 - f))},${Math.round(245 - 8 * (1 - f))},${.25 + .65 * f})`;
        x.lineWidth = (e === 2 ? 1 : 2.4) * Math.max(.35, f); if (e === 2) x.setLineDash([6 * f + 1, 9 * f + 2]); x.beginPath(); x.moveTo(ax, ay); x.lineTo(bx, by); x.stroke(); x.setLineDash([]);
      }
    });
    // soft glow under the near edges (no hard neon: a wide, very transparent stroke)
    [-1, 1].forEach(lat => { x.beginPath(); zs.slice(0, 28).forEach((z, i) => { const [px, py] = P(z, lat); i ? x.lineTo(px, py) : x.moveTo(px, py); }); x.strokeStyle = 'rgba(98,217,237,.08)'; x.lineWidth = 10; x.stroke(); });
    // two thin ribbons of light flowing beside the road towards the horizon
    [[-1.75, '55,141,245', 1.3], [1.85, '98,217,237', 2.1]].forEach(([lat, col, ph]) => {
      for (let i = 0; i < zs.length - 1; i++) {
        const w = k => lat + .22 * Math.sin(zs[k] * .45 - t * .9 + ph), [ax, ay] = P(zs[i], w(i)), [bx, by] = P(zs[i + 1], w(i + 1)), f = 1 - i / zs.length;
        x.strokeStyle = `rgba(${col},${.38 * f * f})`; x.lineWidth = 1.6 * f + .2; x.beginPath(); x.moveTo(ax, ay); x.lineTo(bx, by); x.stroke();
      }
    });
    // light pulses crossing the road, moving forward towards the horizon
    for (let k = 0; k < 6; k++) {
      const u = ((k + t * .12) % 6) / 6, z = z0 * Math.pow(zf / z0, u), [ax, ay] = P(z, -1), [bx, by] = P(z, 1), f = (1 - u) * Math.min(1, u * 8);
      x.strokeStyle = `rgba(98,217,237,${.13 * f})`; x.lineWidth = 1.2 * (1 - u) + .3; x.beginPath(); x.moveTo(ax, ay); x.lineTo(bx, by); x.stroke();
    }
    // particles of light travelling along the pathway
    parts.forEach(p => {
      if (!REDUCED) { p.z *= 1 + .0045 * p.sp; if (p.z > zf) { p.z = z0 * (.85 + Math.random() * .3); p.lane = Math.random() * 1.7 - .85; } }
      const [px, py] = P(p.z, p.lane), near = 1 / p.z, f = Math.min(1, (zf - p.z) / 6) * Math.min(1, (p.z - z0 * .8) * 2), r = Math.max(.6, 5.5 * near);
      const col = p.hue > .55 ? '98,217,237' : '120,180,255';
      const h = x.createRadialGradient(px, py, 0, px, py, r * 4); h.addColorStop(0, `rgba(${col},${.22 * f})`); h.addColorStop(1, `rgba(${col},0)`);
      x.fillStyle = h; x.beginPath(); x.arc(px, py, r * 4, 0, 6.283); x.fill();
      const [qx, qy] = P(p.z * .9, p.lane), tr = x.createLinearGradient(qx, qy, px, py); tr.addColorStop(0, `rgba(${col},0)`); tr.addColorStop(1, `rgba(220,245,255,${.55 * f})`);
      x.strokeStyle = tr; x.lineWidth = Math.max(.6, r * .7); x.lineCap = 'round'; x.beginPath(); x.moveTo(qx, qy); x.lineTo(px, py); x.stroke();
      x.fillStyle = `rgba(235,250,255,${.9 * f})`; x.beginPath(); x.arc(px, py, r * .5, 0, 6.283); x.fill();
    });
    raf = REDUCED ? 0 : requestAnimationFrame(frame);
  }
  function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; }
  function start(canvas) { stop(); cv = canvas; if (!cv) return; t0 = performance.now(); raf = requestAnimationFrame(frame); }
  function sync() { const c = $('#xjPath'); if (c && state.view === 'experiences' && !document.hidden && !state.wizard.open) { if (!raf) start(c); } else stop(); }
  document.addEventListener('visibilitychange', sync);
  return { start, stop, sync };
})();
function renderExperiences() {
  const nPaths = DATA.tracks.length, nCourses = CATALOG.courses.length, inds = SAS_IND ? SAS_IND.industries.length + (SAS_IND.more || []).length : 0;
  const stages = JOURNEY_STAGES.map(([t, i], k) => `<li class="xj-stage"><span class="xj-node">${ic(i)}</span><b>${tr(t)}</b></li>`).join('');
  const benefits = [['clock', _t('Under 2 minutes')], ['spark', _t('Personalized learning experience')], ['passport', _t('Your own Agentic AI Learning Passport')]]
    .map(([i, t]) => `<li>${ic(i)}<span>${tr(t)}</span></li>`).join('');
  const pathRise = DATA.tracks.map((t, k) => { const x = 24 + k * (232 / Math.max(1, nPaths - 1)), y = 118 - k * (88 / Math.max(1, nPaths - 1)); return [x, y]; });
  const pathsArt = `<svg class="xl-art" viewBox="0 0 280 140" aria-hidden="true" direction="ltr">
      <defs><linearGradient id="xlG" x1="0" x2="1"><stop offset="0" stop-color="#378df5" stop-opacity=".25"/><stop offset="1" stop-color="#62d9ed"/></linearGradient></defs>
      ${[0, 1, 2, 3].map(r => `<path d="M10 ${128 - r * 30}H270" stroke="rgba(148,169,194,.12)"/>`).join('')}
      <path d="M${pathRise.map(p => p.join(' ')).join('L')}" fill="none" stroke="url(#xlG)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
      ${pathRise.map(([x, y], k) => `<circle cx="${x}" cy="${y}" r="${k === pathRise.length - 1 ? 7 : 5}" fill="#041020" stroke="${k === pathRise.length - 1 ? '#62d9ed' : '#378df5'}" stroke-width="2"/>`).join('')}
    </svg>`;
  const indIcons = SAS_IND ? SAS_IND.industries.slice(0, 8).map(d => `<span class="xi-tile">${ic(d.icon)}</span>`).join('') : '';
  $('#experiencesRoot').innerHTML = `<div class="xp xp-dest">
    ${pageHead(tr('Discover & Explore'), tr('Explore AI Destinations'), tr('Build your AI knowledge. Discover what’s possible for your industry.'))}
    <section class="xj" aria-labelledby="xjTitle">
      <div class="xj-copy">
        <p class="xj-kicker">${ic('journey')}<span>${tr('My AI Journey')}</span></p>
        <h3 id="xjTitle">${tr('Start Your AI Journey')}</h3>
        <p class="xj-lead">${tr('Answer three quick questions and let your AI agent create a personalized learning journey tailored to your ambitions.')}</p>
        <ol class="xj-stages" aria-label="${esc(tr('Discover → Learn → Practice → Innovate'))}">${stages}</ol>
        <ul class="xj-benefits">${benefits}</ul>
        <div class="xj-actions"><button class="btn btn-gold xj-cta" data-action="start-journey">${ic('journey')}<span>${tr('Start My AI Journey')}</span>${ic('arrow')}</button>
          ${state.journey ? `<button class="btn btn-ghost" data-action="nav" data-view="journey">${tr('View my journey')}</button>` : ''}</div>
      </div>
      <div class="xj-visual" aria-hidden="true"><canvas id="xjPath"></canvas></div>
    </section>
    <div class="xd-row">
      <button class="xd-card xd-paths" data-action="nav" data-view="tracks">
        <div class="xd-body"><span class="xp-ic">${ic('tracks')}</span>
          <h3>${tr('AI Learning Paths')}</h3>
          <p>${tr('From AI fundamentals to building intelligent agents, discover curated learning paths that match your ambitions.')}</p>
          <span class="xd-stat"><b>${nPaths}</b> ${tr('learning paths')}<i></i><b>${nCourses}</b> ${tr('courses')}</span>
          <span class="xd-cta">${tr('Explore Learning Paths')}${ic('arrow')}</span></div>
        <div class="xd-vis">${pathsArt}</div>
      </button>
      <button class="xd-card xd-ind" data-action="nav" data-view="industries">
        <div class="xd-body"><span class="xp-ic">${ic('globe')}</span>
          <h3>${tr('AI Across Industries')}</h3>
          <p>${tr('Discover how SAS transforms industries through AI, advanced analytics and intelligent decision-making.')}</p>
          <span class="xd-stat"><b>${inds}</b> ${tr('industries')}<i></i>${tr('Official SAS sources')}</span>
          <span class="xd-cta">${tr('Explore Industry Solutions')}${ic('arrow')}</span></div>
        <div class="xd-vis"><div class="xi-mosaic">${indIcons}</div></div>
      </button>
    </div></div>`;
  journeyPath.start($('#xjPath'));
}
const levelPill = l => `<span class="pill${l === 'Advanced' ? ' gold' : ''}">${esc(tr(l))}</span>`;

/* =====================================================================
   AI ACROSS INDUSTRIES (content from the official SAS industry pages, see data/industries.js)
   ===================================================================== */
const SAS_IND = window.SAS_INDUSTRIES || null;
const indL = (d, k) => (I18N.lang === 'ar' && d.ar && d.ar[k] != null ? d.ar[k] : d[k]);
const indItems = (d, k) => (d[k] || []).map((it, i) => (I18N.lang === 'ar' && d.ar && d.ar[k] && d.ar[k][i] ? { ...it, ...d.ar[k][i] } : it));
const extLink = (url, label, cls = 'xi-link') => `<a class="${cls}" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)}${ic('ext')}</a>`;
function renderIndustries() {
  const root = $('#industriesRoot');
  if (!SAS_IND) { root.innerHTML = `<div class="xp">${expTabs()}<div class="empty">${tr('Industry content is not available right now.')}</div></div>`; return; }
  const d = state.industry && SAS_IND.industries.find(x => x.id === state.industry);
  if (d) { root.innerHTML = industryDetailHTML(d); drawIndustryQr(d); return; }
  root.innerHTML = `<div class="xp xi">${expTabs()}
    ${pageHead(tr('AI Across Industries'), tr('Industry solutions from SAS'), tr('Choose an industry to see how SAS applies data and AI: solutions, real-world use cases and customer stories, from the official SAS industry pages.'))}
    <div class="xi-grid">${SAS_IND.industries.map(x => `<button class="xi-card" data-action="open-industry" data-id="${x.id}"><span class="xp-ic">${ic(x.icon)}</span><h3>${esc(indL(x, 'name'))}</h3><p>${esc(indL(x, 'summary'))}</p><span class="xd-cta">${tr('Explore')}${ic('arrow')}</span></button>`).join('')}</div>
    ${(SAS_IND.more || []).length ? `<h3 class="xi-sub">${tr('More industries')}</h3><div class="xi-more">${SAS_IND.more.map(x => `<div class="xi-mini"><span class="xp-ic">${ic(x.icon)}</span><div><h4>${esc(indL(x, 'name'))}</h4><p>${esc(indL(x, 'summary'))}</p>${extLink(x.url, tr('Customer stories on sas.com'))}</div></div>`).join('')}</div>` : ''}
    <p class="xi-source">${ic('info')}<span>${tr('Source: SAS industry solutions, sas.com. Content is quoted or translated from the official pages; follow the links for the latest information.')}</span> ${extLink(SAS_IND.source, 'sas.com/en_ae/industry')}</p></div>`;
}
function industryDetailHTML(d) {
  const sols = indItems(d, 'solutions'), uses = indItems(d, 'useCases'), stories = indItems(d, 'stories');
  return `<div class="xp xi xi-detail">
    <nav class="xp-back-row"><button class="xp-back" data-action="close-industry">${ic('arrow')}<span>${tr('All industries')}</span></button></nav>
    <header class="xi-hero"><span class="xp-ic xi-hero-ic">${ic(d.icon)}</span><div><p class="xp-kicker">${tr('AI Across Industries')}<b aria-hidden="true"></b></p><h2>${esc(indL(d, 'name'))}</h2><p>${esc(indL(d, 'summary'))}</p></div></header>
    <div class="xi-cols">
      <div class="xi-main">
        <section class="xi-block"><h3>${tr('Industry overview')}</h3><p class="xi-overview">${esc(indL(d, 'overview'))}</p></section>
        ${sols.length ? `<section class="xi-block"><h3>${tr('SAS solutions')}</h3><div class="xi-sols">${sols.map(x => `<div class="xi-sol"><h4>${esc(x.title)}</h4><p>${esc(x.text)}</p>${x.url ? extLink(x.url, tr('Explore on sas.com')) : ''}</div>`).join('')}</div></section>` : ''}
        ${uses.length ? `<section class="xi-block"><h3>${tr('AI and analytics use cases')}</h3><ul class="xi-uses">${uses.map(x => `<li><b>${esc(x.title)}</b><span>${esc(x.text)}</span></li>`).join('')}</ul></section>` : ''}
        ${stories.length ? `<section class="xi-block"><h3>${tr('Customer success stories')}</h3><div class="xi-stories">${stories.map(x => `<div class="xi-story">${x.stat ? `<b class="xi-stat">${esc(x.stat)}</b>` : ''}<h4>${esc(x.customer)}</h4><p>${esc(x.text)}</p>${x.url ? extLink(x.url, tr('Read the story')) : ''}</div>`).join('')}</div></section>` : ''}
      </div>
      <aside class="xi-side">
        <div class="side-box xi-qr"><h4>${tr('Continue on your phone')}</h4><canvas id="indQr" width="260" height="260" aria-label="${esc(tr('QR code linking to the SAS {i} page', { i: indL(d, 'name') }))}"></canvas><p class="small" dir="ltr">${esc(d.url.replace(/^https?:\/\//, ''))}</p>${extLink(d.url, tr('Open the official SAS page'), 'btn btn-ghost btn-sm')}</div>
        ${(d.links || []).length ? `<div class="side-box"><h4>${tr('Explore further')}</h4><div class="xi-links">${d.links.map(l => extLink(l.url, l.label)).join('')}</div></div>` : ''}
        <div class="side-box xi-next"><h4>${tr('Build your skills')}</h4><p class="small">${tr('Turn this into a personal plan: your AI agent builds a learning journey around your role and interests.')}</p><button class="btn btn-gold btn-sm" data-action="start-journey">${ic('journey')} ${tr('Start My AI Journey')}</button></div>
      </aside>
    </div>
    <p class="xi-source">${ic('info')}<span>${tr('Source: the official SAS {i} page on sas.com. Statements are quoted or translated from it; SAS may update its pages.', { i: indL(d, 'name') })}</span></p></div>`;
}
function drawIndustryQr(d) {
  const cv = $('#indQr'); if (!cv) return;
  try { const x = cv.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 260, 260); QR.draw(x, QR.encode(d.url), 0, 0, 260); }
  catch (e) { cv.remove(); }
}

/* =====================================================================
   NEWS
   ===================================================================== */
const daysAgo = d => d === 0 ? tr('Today') : d === 1 ? tr('Yesterday') : tr('{d} days ago', { d });
function renderNews() {
  $('#newsRoot').innerHTML = `${expTabs()}
    <div class="view-head"><div><div class="eyebrow">${ic('live')} ${tr('SAS AI Intelligence Feed')}</div><h2>${tr('Latest AI News')}</h2><p>${tr('Curated highlights on Agentic AI, government innovation, research and emerging technology.')}</p></div>
      <div class="news-tools">${sample(DATA.meta.newsIsSample, ic('alert') + ' ' + tr('Sample content · not live news'))}<label class="search">${ic('search')}<span class="sr-only">${tr('Search news')}</span><input id="newsSearch" placeholder="${esc(tr('Search the feed'))}" maxlength="60" value="${esc(state.newsQuery)}"></label></div></div>
    <div class="chips" id="newsChips" style="margin-bottom:1rem"></div>
    <div id="newsResults"></div>`;
  $('#newsSearch').addEventListener('input', e => { state.newsQuery = cleanText(e.target.value, 60); renderNewsResults(); });
  renderNewsResults();
}
function newsCard(n, featured) {
  return `<button class="card${featured ? ' news-featured' : ''}" data-action="open-news" data-id="${n.id}">
    <div class="nart${featured ? ' nf-art' : ''}">${artSVG(CAT_COLORS[n.cat], hashStr(n.id) % 6)}${sample(DATA.meta.newsIsSample, tr('Sample'))}<span class="pill ncat">${esc(tr(CAT_LABEL[n.cat]))}</span></div>
    <div class="card-body"><div class="small">${daysAgo(n.days)} · ${tr('{m} min read', { m: n.mins })} · ${tr('SAS Booth Editorial')}</div><h3>${esc(n.title)}</h3><p>${esc(featured ? n.summary : firstSentence(n.summary))}</p>${featured ? `<ul>${n.points.map(pt => `<li>${esc(pt)}</li>`).join('')}</ul>` : ''}
    <div class="card-foot"><span class="pill">${esc(getTrack(n.track).title)}</span><span class="explore">${tr('Read summary')} ${ic('arrow')}</span></div></div></button>`;
}
function renderNewsResults() {
  const f = state.newsFilter, q = state.newsQuery.toLowerCase();
  $('#newsChips').innerHTML = DATA.newsCats.map(c => `<button class="chip${f === c.id ? ' active' : ''}" data-action="news-filter" data-filter="${c.id}">${c.icon ? ic(c.icon) : ''}${esc(c.label)}</button>`).join('');
  const items = DATA.news.filter(n => (f === 'all' || n.cat === f) && (!q || (n.title + ' ' + n.summary).toLowerCase().includes(q))).sort((a, b) => a.days - b.days);
  if (!items.length) { $('#newsResults').innerHTML = `<div class="empty">${tr('No demo articles match your search.')} <button class="link-btn" data-action="news-filter" data-filter="all" data-clear="1">${tr('Clear filters')}</button></div>`; return; }
  const featured = items.find(n => n.featured) || items[0], rest = items.filter(n => n !== featured);
  $('#newsResults').innerHTML = `<div class="news-layout">${newsCard(featured, true)}<div class="grid grid-2">${rest.map(n => newsCard(n)).join('')}</div></div>`;
}

/* =====================================================================
   DEMOS
   ===================================================================== */
function renderDemos() {
  $('#demosRoot').innerHTML = `${expTabs()}
    <div class="view-head"><div><div class="eyebrow">${ic('pin')} ${tr('Around the SAS booth')}</div><h2>${tr('Explore Demos')}</h2><p>${tr('Six experiences showing how Agentic AI could shape residency, travel and government services.')}</p></div>${sample(DATA.meta.demosAreIllustrative, ic('alert') + ' ' + tr('Illustrative capabilities · not all are generally available SAS products'))}</div>
    <div class="grid grid-3">${DATA.demos.map((d, i) => `
      <button class="card" data-action="open-demo" data-id="${d.id}">
        <div class="dart">${artSVG(d.colors, i + 2, 'bg')}<span class="pill dz">${ic('pin')}${esc(zone(d.zone).label)}</span><span class="pill ${d.live ? 'live' : 'gold'} ds">${esc(d.status)}</span><div class="big-ic">${ic(d.icon)}</div></div>
        <div class="card-body"><h3>${esc(d.title)}</h3><p>${esc(d.overview)}</p>
          <div class="card-foot"><div class="card-meta">${d.tracks.slice(0, 2).map(t => `<span class="pill">${esc(getTrack(t).title)}</span>`).join('')}</div><span class="explore">${tr('Details')} ${ic('arrow')}</span></div></div>
      </button>`).join('')}</div>`;
}

/* =====================================================================
   LEARNING TRACKS
   ===================================================================== */
function renderTracks() {
  const f = state.trackFilter, levels = ['all', 'Beginner', 'Intermediate', 'Advanced', 'All levels'];
  const list = DATA.tracks.filter(t => f === 'all' || t.level === f);
  $('#tracksRoot').innerHTML = `${expTabs()}
    <div class="view-head"><div><div class="eyebrow">${ic('tracks')} ${tr('Agentic AI Academy')}</div><h2>${tr('Learning Tracks')}</h2><p>${tr('Six curated tracks — from first steps with AI agents to leading innovation programmes.')}</p></div>
      <div class="chips">${levels.map(l => `<button class="chip${f === l ? ' active' : ''}" data-action="track-filter" data-filter="${l}">${l === 'all' ? tr('All tracks') : esc(tr(l))}</button>`).join('')}</div></div>
    <div class="grid grid-3">${list.map(t => { const i = DATA.tracks.indexOf(t); return `
      <button class="card tv-card" data-action="open-track" data-id="${t.id}">
        <div class="track-art">${artSVG(t.colors, i)}<div class="ta-ic">${ic(t.icon)}</div><div class="ta-n">0${i + 1}</div></div>
        <div class="card-body"><div class="card-meta">${levelPill(t.level)}<span class="small">${esc(t.duration)}</span></div><h3>${esc(t.title)}</h3><p>${esc(t.desc)}</p>
          <ul class="mod-list">${t.modules.slice(0, 3).map((m, k) => `<li><b>0${k + 1}</b>${esc(m)}</li>`).join('')}</ul>
          <div class="card-foot"><span class="small">${tr('{m} modules · {c} courses', { m: t.modules.length, c: CATALOG.courses.filter(c => c.tracks.includes(t.id)).length })}</span><span class="explore">${tr('Explore track')} ${ic('arrow')}</span></div></div>
      </button>`; }).join('') || `<div class="empty">${tr('No tracks at this level.')}</div>`}</div>
    <div class="cta-banner"><div class="dialog-ic" style="margin:0">${ic('spark')}</div><div><h3>${tr('Not sure where to start?')}</h3><p>${tr('Answer three quick questions and your AI agent will build a personalised Discover → Learn → Practice → Innovate journey.')}</p></div><button class="btn btn-gold" data-action="start-journey">${ic('journey')} ${tr('Start Your AI Journey')}</button></div>`;
}

/* =====================================================================
   LIVE SESSIONS
   ===================================================================== */
function renderSessions() {
  $('#sessionsRoot').innerHTML = `${expTabs()}
    <div class="view-head"><div><div class="eyebrow">${ic('live')} ${tr('SAS booth programme')}</div><h2>${tr('Live Sessions')}</h2><p>${tr('Talks, showcases and hands-on workshops running throughout the day. Tap a session for details.')}</p></div>${sample(DATA.meta.sessionsAreSample, ic('alert') + ' ' + tr('Sample schedule'))}</div>
    <div class="sessions-layout"><div><div class="chips" id="sessChips" style="margin-bottom:1rem"></div><div class="timeline" id="sessList"></div></div>
    <div><div class="glass map"><div class="panel-head">${ic('pin')}<h3>${tr('BOOTH MAP')}</h3><span class="spacer"></span><span class="small">${tr('Tap a zone to filter')}</span></div><div id="boothMap"></div><div class="zone-legend" id="zoneLegend"></div></div>
    <div class="glass side-box" style="margin-top:1rem;padding:1.1rem"><div class="panel-head" style="margin-bottom:.4rem">${ic('passport')}<h3 style="font-size:1.1rem">${tr('PASSPORT TIP')}</h3></div><p class="small" style="font-size:.82rem;line-height:1.5;color:var(--text-2)">${tr('Open a session and tap “I attended this session” to add it to your Agentic AI Passport.')}</p></div></div></div>`;
  renderSessionList();
}
function renderSessionList() {
  if (!$('#sessList')) return;
  const f = state.sessionFilter, zf = state.zoneFilter, ss = sessionsWithStatus();
  const opts = [['all', _t('All sessions')], ['live', _t('Live now')], ['upcoming', _t('Upcoming')], ['done', _t('Completed')]];
  $('#sessChips').innerHTML = opts.map(([id, l]) => `<button class="chip${f === id ? ' active' : ''}" data-action="session-filter" data-filter="${id}">${esc(tr(l))}</button>`).join('') + (zf ? `<button class="chip active" data-action="zone-filter" data-zone="${zf}">${esc(zone(zf).label)} ✕</button>` : '');
  const list = ss.filter(s => (f === 'all' || s.status === f) && (!zf || s.zone === zf));
  $('#sessList').innerHTML = list.map(s => `
    <button class="tl-item ${s.status}" data-action="open-session" data-id="${s.id}">
      <div class="tl-time">${fmtTime(s.start)}<small>${tr('to {t}', { t: fmtTime(s.end) })}</small></div>
      <div><div class="card-meta">${statusPill(s)}<span class="pill">${esc(tr(s.type))}</span>${state.attended === s.id ? `<span class="pill gold">✓ ${tr('Attended')}</span>` : ''}</div><h4>${esc(s.title)}</h4><div class="sess-meta"><span>${ic('pin')}${esc(zone(s.zone).label)}</span><span>${ic('users')}${esc(s.host)}${DATA.meta.sessionsAreSample ? ' ' + tr('(sample)') : ''}</span></div></div>
      <span class="explore">${tr('Details')} ${ic('arrow')}</span>
    </button>`).join('') || `<div class="empty">${tr('No sessions match this filter.')}</div>`;
  const zs = DATA.booth.zones;
  $('#boothMap').innerHTML = `<svg viewBox="0 0 480 300" role="img" aria-label="${esc(tr('Booth map'))}" direction="ltr" style="direction:ltr">
    <rect x="4" y="4" width="472" height="292" rx="14" fill="rgba(24,128,236,.04)" stroke="rgba(96,170,255,.25)" stroke-dasharray="4 6"/>
    ${zs.map(z => { const on = zf === z.id, cnt = ss.filter(s => s.zone === z.id && s.status !== 'done').length, demos = DATA.demos.filter(d => d.zone === z.id); return `<g class="zone-shape" data-action="zone-filter" data-zone="${z.id}" role="button" tabindex="0" aria-label="${esc(z.label)}">
      <rect x="${z.x}" y="${z.y}" width="${z.w}" height="${z.h}" rx="10" fill="${on ? 'rgba(24,128,236,.35)' : 'rgba(24,128,236,.1)'}" stroke="${on ? '#52a3ff' : 'rgba(96,170,255,.4)'}"/>
      <text x="${z.x + 12}" y="${z.y + 26}" fill="#eaf3ff" font-family="${I18N.lang === 'ar' ? 'Noto Kufi Arabic,' : ''}Rajdhani,Segoe UI,sans-serif" font-weight="700" font-size="${z.id === 'main' ? 20 : 17}">${esc(z.id === 'main' ? tr('MAIN STAGE') : tr('ZONE {z}', { z: z.short }))}</text>
      <text x="${z.x + 12}" y="${z.y + 46}" fill="#a9bfdf" font-family="${I18N.lang === 'ar' ? 'Noto Sans Arabic,' : ''}Inter,Segoe UI,sans-serif" font-size="11">${esc(z.label.split('· ')[1] || tr('Talks & panels'))}</text>
      ${demos.map((d, k) => `<circle cx="${z.x + 20 + k * 22}" cy="${z.y + z.h - 22}" r="7" fill="#b0b7c6"/>`).join('')}
      ${cnt ? `<text x="${z.x + z.w - 12}" y="${z.y + z.h - 16}" text-anchor="end" fill="#3be3a1" font-family="Inter,sans-serif" font-size="11" font-weight="600">${cnt > 1 ? tr('{n} sessions', { n: cnt }) : tr('1 session')}</text>` : ''}</g>`; }).join('')}
    <g><circle cx="455" cy="282" r="0"/></g></svg>`;
  $('#zoneLegend').innerHTML = `<div class="small" style="display:flex;gap:1rem;flex-wrap:wrap"><span><span style="display:inline-block;width:.6rem;height:.6rem;border-radius:50%;background:#b0b7c6"></span> ${tr('Demo station')}</span><span style="color:var(--live)">● ${tr('Sessions remaining today')}</span></div>` +
    zs.filter(z => DATA.demos.some(d => d.zone === z.id)).map(z => `<div class="demo-chips"><span class="small" style="min-width:7.5rem">${esc(z.label)}</span>${DATA.demos.filter(d => d.zone === z.id).map(d => `<button class="demo-chip" data-action="open-demo" data-id="${d.id}">${ic(d.icon)}${esc(tr(DEMO_SHORT[d.id]))}</button>`).join('')}</div>`).join('');
}

/* =====================================================================
   ASK VIEW (side panel; chat itself is a shared component)
   ===================================================================== */
function renderAskSide() {
  $('#askSide').innerHTML = DATA.askTopics.map(g => `<div class="glass topic-group"><h4>${ic(g.icon)}${esc(g.title)}</h4>${g.qs.map(q => `<button class="topic-q" data-action="ask" data-q="${esc(q)}">${esc(tr(q))}</button>`).join('')}</div>`).join('') +
    `<div class="glass topic-group"><h4>${ic('info')}${tr('How this assistant works')}</h4><p class="small" style="font-size:.8rem;line-height:1.55;color:var(--text-2)">${tr('This booth assistant answers from the content and course catalogue in this application using transparent matching rules, so it also works without a connection. Personalised journeys use an AI course recommender. No conversation is stored.')}</p></div>` +
    `<div class="glass topic-group ask-journey"><h4>${ic('journey')}${tr('My AI Journey')}</h4><p class="small">${tr('Build your journey in under 2 minutes and take home a personalised Agentic AI Passport.')}</p>${state.journey ? `<button class="btn btn-gold btn-sm" data-action="nav" data-view="journey">${tr('View my journey')}</button>` : `<button class="btn btn-gold btn-sm" data-action="start-journey">${tr('Start My AI Journey')}</button>`}</div>`;
}

/* =====================================================================
   ABOUT AGENTIC AI (built from the assistant's own answers, so the content stays in one place)
   ===================================================================== */
const blocksHTML = blocks => blocks.map(([t, v]) => t === 'p' ? `<p>${esc(v)}</p>` : t === 'ul' ? `<ul>${v.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : `<p class="note">${esc(v)}</p>`).join('');
function renderAbout() {
  const sections = [['agent', tr('What is Agentic AI?'), R.agentic()], ['layers', tr('Generative AI and Agentic AI'), R.genVsAgentic()], ['gov', tr('SAS at GITEX'), R.about()], ['shield', tr('Your privacy at this kiosk'), R.privacy()]];
  $('#aboutRoot').innerHTML = `<div class="xp">${pageHead(tr('About'), tr('About Agentic AI'), tr('Your interactive guide to the Agentic AI future.'))}
    <div class="ab-grid">${sections.map(([i, t, r]) => `<section class="ab-card"><h3><span class="xp-ic">${ic(i)}</span>${esc(t)}</h3>${blocksHTML(r.blocks)}${i === 'shield' ? `<button class="btn btn-ghost btn-sm ab-reset" data-action="reset">${ic('reset')} ${tr('Reset experience')}</button>` : ''}</section>`).join('')}</div>
    <div class="ab-actions"><button class="btn btn-gold" data-action="nav" data-view="ask">${ic('chat')} ${tr('Talk to AI')}</button><button class="btn btn-ghost" data-action="nav" data-view="experiences">${ic('stack')} ${tr('Explore Experiences')}</button></div></div>`;
}

/* =====================================================================
   MODALS (track / demo / session / news / QR destination)
   ===================================================================== */
let lastFocus = null;
function showOverlay(id) { const o = $('#' + id); if (!o.classList.contains('open')) { lastFocus = document.activeElement; o.classList.add('open'); } const f = o.querySelector('.modal-close, [data-autofocus], .btn-primary, .btn'); if (f) setTimeout(() => f.focus({ preventScroll: true }), 30); }
function hideOverlay(id) { const o = $('#' + id); if (!o.classList.contains('open')) return; o.classList.remove('open'); if (lastFocus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true }); }
function openModal({ colors, icon, title, labels = '', body, single = false }) {
  $('#modalBox').innerHTML = `<button class="icon-btn modal-close" data-action="close-modal" aria-label="${esc(tr('Close'))}">${ic('close')}</button>
    <div class="modal-art">${artSVG(colors, 2, 'bg')}<div class="ma-content"><div class="ma-ic">${ic(icon)}</div><div><div class="card-meta" style="margin-bottom:.55rem">${labels}</div><h2 id="modalTitle">${esc(title)}</h2></div></div></div>
    <div class="modal-body${single ? ' single' : ''}">${body}</div>`;
  showOverlay('modal');
}
const relTrackChips = ids => ids.map(id => `<button class="chip" data-action="open-track" data-id="${id}">${ic(getTrack(id).icon)}${esc(getTrack(id).title)}</button>`).join('');
function openTrack(id) {
  const t = getTrack(id); if (!t) return;
  const demos = DATA.demos.filter(d => d.tracks.includes(id)), sess = sessionsWithStatus().filter(s => s.track === id);
  openModal({ colors: t.colors, icon: t.icon, title: t.title, labels: `${levelPill(t.level)}<span class="pill">${esc(t.duration)}</span>`, body: `
    <div><section><h4>${tr('Overview')}</h4><p>${esc(t.desc)}</p></section>
      <section><h4>${tr('Modules')}</h4><ul class="steps-list">${t.modules.map(m => `<li>${esc(m)}</li>`).join('')}</ul></section>
      <section><h4>${tr('You will be able to')}</h4><ul>${t.outcomes.map(o => `<li>${esc(o)}</li>`).join('')}</ul></section>
</div>
    <div><div class="side-box"><dl class="kv"><dt>${tr('Level')}</dt><dd>${esc(tr(t.level))}</dd><dt>${tr('Duration')}</dt><dd>${esc(t.duration)}</dd><dt>${tr('Best for')}</dt><dd>${t.interests.map(i => esc(byId(DATA.interests, i).label)).join(tr(', '))}</dd></dl></div>
      ${demos.length ? `<div class="side-box"><h4>${tr('Related demos')}</h4><div class="q-list">${demos.map(d => `<button class="chip" data-action="open-demo" data-id="${d.id}">${ic(d.icon)}${esc(d.title)}</button>`).join('')}</div></div>` : ''}
      ${sess.length ? `<div class="side-box"><h4>${tr('Related sessions')}</h4><div class="q-list">${sess.map(s => `<button class="chip" data-action="open-session" data-id="${s.id}">${ic('sessions')}${fmtTime(s.start)} · ${esc(s.title)}</button>`).join('')}</div></div>` : ''}
      <div class="modal-actions"><button class="btn btn-gold" data-action="personalize" data-id="${t.id}">${ic('journey')} ${tr('Personalize My Journey')}</button><button class="btn btn-ghost" data-action="ask" data-q="Tell me about the ${esc(byId(DATA_EN.tracks, t.id).title)} track" data-label="${esc(tr('Tell me about the {t} track', { t: t.title }))}">${ic('ask')} ${tr('Ask the SAS Assistant')}</button></div></div>
    <div class="full"><section><h4>${tr('Recommended courses by level')}</h4>${coursesByLevelHTML(t.id)}</section></div>` });
}
function coursesByLevelHTML(trackId) {
  return `<div class="level-cols">${RULES.LEVELS.map(l => {
    const list = CATALOG.courses.filter(c => c.tracks.includes(trackId) && c.level === l);
    return `<div class="level-col"><div class="level-col-head">${tr(LEVEL_LABEL[l])}</div>${list.length ? list.map(courseRow).join('') : `<p class="small">${tr('See the neighbouring levels.')}</p>`}</div>`;
  }).join('')}</div>`;
}
function openCourse(id) {
  const c = getCourse(id); if (!c) return;
  const tracks = c.tracks.map(getTrack).filter(Boolean);
  openModal({ colors: (tracks[0] || DATA.tracks[0]).colors, icon: 'tracks', title: c.title, labels: `<span class="pill${c.level === 'advanced' ? ' gold' : ''}">${tr(LEVEL_LABEL[c.level])}</span><span class="pill">${esc(c.provider)}</span>`, body: `
    <div><section><h4>${tr('About this course')}</h4><p>${esc(c.summary)}</p>${I18N.lang === 'ar' ? `<p class="small">${tr('The course is taught in English unless its description says otherwise.')}</p>` : ''}</section>
      <section><h4>${tr('Details')}</h4><dl class="kv"><dt>${tr('Provider')}</dt><dd>${esc(c.provider)}</dd>${c.category ? `<dt>${tr('Category')}</dt><dd>${esc(tr(c.category))}</dd>` : ''}<dt>${tr('Level')}</dt><dd>${tr(LEVEL_LABEL[c.level])}${'providerLevel' in c && c.providerLevel !== LEVEL_LABEL[c.level] ? ` <span class="small">(${c.providerLevel ? tr('{p} lists it as {l}', { p: esc(c.provider), l: esc(tr(c.providerLevel)) }) : tr('no level stated by {p}', { p: esc(c.provider) })})</span>` : ''}</dd><dt>${tr('Format')}</dt><dd>${esc(tr(c.format))}</dd>${c.hours ? `<dt>${tr('Effort')}</dt><dd>≈ ${fmtHours(c.hours)}</dd>` : ''}<dt>${tr('Access')}</dt><dd>${tr(COST_LABEL[c.cost] || 'See provider')}</dd>${c.verifiedOn ? `<dt>${tr('Checked')}</dt><dd>${esc(new Date(c.verifiedOn + 'T12:00:00Z').toLocaleDateString(LOCALE(), { day: 'numeric', month: 'short', year: 'numeric' }))}</dd>` : ''}</dl></section>
      <section><h4>${tr('Part of these tracks')}</h4><div class="chips">${relTrackChips(c.tracks)}</div></section></div>
    <div><div class="side-box course-qr"><h4>${tr('Open on your phone')}</h4><canvas id="courseQr" width="300" height="300" aria-label="${esc(tr('QR code linking to {t}', { t: c.title }))}"></canvas><p class="small" dir="ltr">${esc(c.url.replace(/^https?:\/\//, ''))}</p><a class="btn btn-ghost btn-sm" href="${esc(c.url)}" target="_blank" rel="noopener noreferrer">${ic('arrow')} ${tr('Open the course page')}</a></div>
      <p class="disclaimer">${ic('info')}<span>${tr('External course by {p}. Content, pricing and certificates are set by the provider and may change.', { p: esc(c.provider) })}</span></p></div>` });
  const cv = $('#courseQr');
  try { const x = cv.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 300, 300); QR.draw(x, QR.encode(c.url), 0, 0, 300); }
  catch (e) { cv.replaceWith(Object.assign(document.createElement('p'), { textContent: c.url })); }
}
function openDemo(id) {
  const d = getDemo(id); if (!d) return;
  openModal({ colors: d.colors, icon: d.icon, title: d.title, labels: `<span class="pill ${d.live ? 'live' : 'gold'}">${esc(d.status)}</span><span class="pill">${ic('pin')}${esc(zone(d.zone).label)}</span>`, body: `
    <div><section><h4>${tr('Overview')}</h4><p>${esc(d.overview)}</p></section>
      <section><h4>${tr('Business challenge')}</h4><p>${esc(d.challenge)}</p></section>
      <section><h4>${tr('How the technology works')}</h4><ul class="steps-list">${d.how.map(h => `<li>${esc(h)}</li>`).join('')}</ul></section>
      <section><h4>${tr('Potential benefits')}</h4><ul>${d.benefits.map(b => `<li>${esc(b)}</li>`).join('')}</ul></section></div>
    <div><div class="side-box"><dl class="kv"><dt>${tr('Location')}</dt><dd>${esc(zone(d.zone).label)}</dd><dt>${tr('Format')}</dt><dd>${esc(d.status)}</dd></dl></div>
      <div class="side-box"><h4>${tr('Related learning tracks')}</h4><div class="q-list">${relTrackChips(d.tracks)}</div></div>
      <div class="side-box"><h4>${tr('Ask the AI assistant')}</h4><div class="q-list">${d.questions.map(q => `<button class="chip" data-action="ask" data-q="${esc(q)}">${ic('ask')}${esc(tr(q))}</button>`).join('')}</div></div>
      ${d.live || DATA.meta.demosAreIllustrative ? `<p class="disclaimer">${ic('alert')}<span>${d.live ? tr('Running at the booth now. Your name, email and photo never leave this kiosk; only your answers are used to recommend courses.') : tr('Illustrative capability shown for demonstration and discussion. It does not necessarily represent a generally available SAS product.')}</span></p>` : ''}</div>` });
}
function openSession(id) {
  const s = sessWithStatus(id); if (!s) return;
  const att = state.attended === s.id, d = getDemo(s.demo), t = getTrack(s.track);
  openModal({ colors: t.colors, icon: 'sessions', title: s.title, labels: `${statusPill(s)}<span class="pill">${esc(tr(s.type))}</span>${sample(DATA.meta.sessionsAreSample, tr('Sample schedule'))}`, body: `
    <div><section><h4>${tr('About this session')}</h4><p>${esc(s.desc)}</p></section>
      <section><h4>${tr('Agenda')}</h4><ul class="steps-list">${s.agenda.map(a => `<li>${esc(a)}</li>`).join('')}</ul></section>
      <section><h4>${tr('Related')}</h4><div class="chips"><button class="chip" data-action="open-track" data-id="${t.id}">${ic(t.icon)}${esc(t.title)}</button><button class="chip" data-action="open-demo" data-id="${d.id}">${ic(d.icon)}${esc(d.title)}</button></div></section></div>
    <div><div class="side-box"><dl class="kv"><dt>${tr('Time')}</dt><dd>${sessRange(s)}</dd><dt>${tr('Status')}</dt><dd>${s.status === 'live' ? tr('Live now') : s.status === 'upcoming' ? tr('Starts in {m} min', { m: Math.max(1, Math.round((s.start - Date.now()) / 60000)) }) : tr('Completed')}</dd><dt>${tr('Location')}</dt><dd>${esc(zone(s.zone).label)}</dd><dt>${tr('Host')}</dt><dd>${esc(s.host)}${DATA.meta.sessionsAreSample ? ' ' + tr('(sample)') : ''}</dd><dt>${tr('Format')}</dt><dd>${esc(tr(s.type))} · ${tr('{m} min', { m: s.mins })}</dd>${s.seats ? `<dt>${tr('Seats')}</dt><dd>${tr('{n} per group', { n: s.seats })}</dd>` : ''}</dl></div>
      <div class="modal-actions"><button class="btn ${att ? 'btn-ghost' : 'btn-gold'}" data-action="mark-attended" data-id="${s.id}">${ic('check')} ${att ? tr('Attended — added to passport') : tr('I attended this session')}</button><button class="btn btn-ghost" data-action="ask" data-q="Tell me about ${esc(byId(DATA_EN.sessions, s.id).title)}" data-label="${esc(tr('Tell me about {t}', { t: s.title }))}">${ic('ask')} ${tr('Ask the SAS Assistant')}</button></div>
      ${DATA.meta.sessionsAreSample ? `<p class="disclaimer">${ic('alert')}<span>${tr('Session times and hosts are sample data.')}</span></p>` : ''}</div>` });
}
function openNews(id) {
  const n = getNews(id); if (!n) return; const t = getTrack(n.track);
  openModal({ colors: CAT_COLORS[n.cat], icon: 'news', title: n.title, labels: `<span class="pill">${esc(tr(CAT_LABEL[n.cat]))}</span>${sample(DATA.meta.newsIsSample, tr('Sample content · not live news'))}`, body: `
    <div><section><h4>${tr('Summary')}</h4><p>${esc(n.summary)}</p></section><section><h4>${tr('Key points')}</h4><ul>${n.points.map(p => `<li>${esc(p)}</li>`).join('')}</ul></section></div>
    <div><div class="side-box"><dl class="kv"><dt>${tr('Category')}</dt><dd>${esc(tr(CAT_LABEL[n.cat]))}</dd><dt>${tr('Published')}</dt><dd>${daysAgo(n.days)}</dd><dt>${tr('Reading')}</dt><dd>${tr('{m} min', { m: n.mins })}</dd><dt>${tr('Source')}</dt><dd>${tr('SAS Booth Editorial')}</dd></dl></div>
      <div class="side-box"><h4>${tr('Learn more')}</h4><div class="q-list"><button class="chip" data-action="open-track" data-id="${t.id}">${ic(t.icon)}${esc(t.title)}</button></div></div>
      <div class="modal-actions"><button class="btn btn-ghost" data-action="ask" data-q="Tell me more about ${esc(byId(DATA_EN.news, n.id).title)}" data-label="${esc(tr('Tell me more about {t}', { t: n.title }))}">${ic('ask')} ${tr('Ask the booth assistant about this')}</button></div>
      ${DATA.meta.newsIsSample ? `<p class="disclaimer">${ic('alert')}<span>${tr('Curated illustrative summary created for this prototype. It is not a live news article and has no external source link.')}</span></p>` : ''}</div>` });
}
function openQRDest() {
  const p = state.passport, j = state.journey; if (!p || !j) return;
  const live = /^https?:/.test(p.qrText) && !p.qrText.startsWith('https://example.com');
  openModal({ colors: ['#9ea7b9', '#52a3ff'], icon: 'qr', title: tr('Your journey on your phone'), labels: live ? '' : `<span class="demo-label">${tr('Offline preview')}</span>`, single: true, body: `
    <div class="phone"><div class="phone-screen"><div class="phone-bar">${ic('shield')}<span dir="ltr">${esc(p.qrText.split('#')[0])}</span></div>
      <div class="phone-c"><div class="eyebrow">${tr('Unleash Your Agent · My Journey')}</div><h4>${esc(j.primary.title)}</h4><p class="small" style="color:var(--text-2)">${tr('{l} level', { l: esc(j.levelName) })} · ${esc(j.code)}</p>
      ${j.stages.map((s, i) => `<div class="pst"><span class="stage-num" style="width:1.6rem;height:1.6rem;font-size:.8rem">${i + 1}</span><div><b>${esc(s.label.toUpperCase())}</b>${s.courses.map(c => esc(c.title)).join(' · ')}</div></div>`).join('')}
      </div></div></div>
    <p class="disclaimer" style="justify-content:center">${ic('info')}<span>${live ? tr('Scanning the passport QR code opens this page on the visitor’s phone, with links to every recommended course.') : tr('The page is opened from disk, so the QR code uses a placeholder address. Deploy the app (or set PUBLIC_BASE_URL) for working links.')} ${tr('The link contains only the journey code, track, level and course codes — never a name, email or photo.')}</span></p>` });
}

/* =====================================================================
   SIMULATED AI ASSISTANT
   ===================================================================== */
const norm = s => ' ' + String(s).toLowerCase().replace(/[’‘`]/g, "'").replace(/[^a-z0-9&'\s-]/g, ' ').replace(/-/g, ' ').replace(/\s+/g, ' ').trim() + ' ';
const kw = (t, list) => list.some(k => t.includes(' ' + k + ' '));
const P = text => ['p', text], UL = items => ['ul', items], NOTE = text => ['note', text];
const ROLE_WORDS = { gov: ['government employee', 'public sector', 'civil servant', 'government officer', 'work in government', 'work for the government'], security: ['law enforcement', 'police', 'police officer', 'policing', 'investigator', 'detective', 'security officer', 'public safety'], dataai: ['data scientist', 'data analyst', 'data engineer', 'ai engineer', 'machine learning engineer', 'ml engineer', 'data professional', 'ai professional'], educator: ['educator', 'teacher', 'lecturer', 'professor', 'researcher', 'academic', 'instructor'], student: ['student', 'studying', 'university', 'graduate'], business: ['business professional', 'hr', 'human resources', 'finance', 'accountant', 'marketing', 'marketer', 'operations', 'sales'], tech: ['technology professional', 'developer', 'engineer', 'software', 'it professional', 'architect', 'programmer'], leader: ['business leader', 'manager', 'executive', 'ceo', 'founder', 'director', 'leader'] };
const ROLE_RECO = { gov: ['gov', 'agentic'], tech: ['agentic', 'cyber'], student: ['agentic', 'emerging'], leader: ['gov', 'emerging'], security: ['cyber', 'gov'], dataai: ['data', 'agentic'], business: ['cx', 'data'], educator: ['emerging', 'agentic'], other: ['agentic', 'cx'] };
const TOPIC_TRACK = [[['agent', 'agents', 'agentic'], 'agentic'], [['security', 'cyber', 'cybersecurity', 'deepfake', 'deepfakes'], 'cyber'], [['customer', 'customers', 'experience', 'cx'], 'cx'], [['data', 'analytics', 'forecasting'], 'data'], [['government', 'public', 'services'], 'gov'], [['future', 'emerging', 'quantum', 'innovation'], 'emerging']];
const detectRole = t => Object.keys(ROLE_WORDS).find(r => kw(t, ROLE_WORDS[r]));

const R = {
  welcome: () => ({ blocks: [P(tr('Hello! Welcome to Agentic AI: Unleash Your Agent — I’m your AI guide to the SAS booth. Ask me about Agentic AI, today’s sessions or the demos around you — or let me build your personalised learning journey.'))], actions: [{ label: tr('Start My AI Journey'), action: 'start-journey', gold: true }] }),
  greet: () => ({ blocks: [P(tr('Hello and welcome to the SAS booth at GITEX! I can explain Agentic AI, show you today’s sessions and demos, recommend a learning track, or create your Agentic AI Passport.'))], follow: DATA.defaultSuggestions }),
  thanks: () => ({ blocks: [P(tr('You’re welcome! Enjoy the booth — and don’t forget to collect your Agentic AI Passport before you leave.'))], actions: [{ label: tr('Create my passport'), action: 'start-journey', gold: true }], follow: ['What sessions are happening today?', 'What demos are available at the SAS booth?'] }),
  agentic: () => ({ blocks: [P(tr('Agentic AI describes AI systems that can pursue a goal with a degree of autonomy. Instead of only answering a question, an agent plans the steps, uses tools and data, takes actions and checks the result — while people set the goals and stay in control.')),
    UL([tr('Perceive — understand the request and its context'), tr('Plan — break the goal into steps'), tr('Act — use tools, systems and data'), tr('Reflect — check results and ask a human when unsure')]),
    P(tr('In government, that could mean an assistant that not only explains a service, but also pre-checks an application and tells you exactly what is missing (illustrative example).'))],
    actions: [{ label: tr('Agentic AI Foundations track'), action: 'open-track', id: 'agentic' }, { label: tr('See the Knowledge Assistant demo'), action: 'open-demo', id: 'knowledge' }],
    follow: ['How is Agentic AI different from Generative AI?', 'What demos are available at the SAS booth?', 'Which learning track is right for me?'] }),
  genVsAgentic: () => ({ blocks: [P(tr('Generative AI creates content — text, images or code — in response to a prompt. Agentic AI uses generative models as a building block and adds goals, planning, memory and tool use, so it can complete multi-step tasks.')),
    UL([tr('Generative AI: answers and creates'), tr('Agentic AI: plans, acts and checks its own work'), tr('Both: need good data, clear guardrails and human oversight')])],
    actions: [{ label: getTrack('agentic').title, action: 'open-track', id: 'agentic' }], follow: ['What is Agentic AI?', 'Can I build my own AI agent at the booth?', 'What are the latest AI developments in government?'] }),
  news(t) {
    const map = [[['government', 'public', 'gov'], 'gov'], [['research', 'study', 'studies', 'publication', 'publications', 'paper', 'papers'], 'research'], [['event', 'events', 'conference', 'conferences', 'gitex'], 'events'], [['emerging', 'future', 'quantum', 'twin', 'twins', 'edge'], 'emerging'], [['agentic', 'agent', 'agents'], 'agentic']];
    const cat = (map.find(([k]) => kw(t, k)) || [])[1];
    const items = DATA.news.filter(n => !cat || n.cat === cat).sort((a, b) => a.days - b.days).slice(0, 3);
    return { blocks: [P(cat ? tr('Here are the latest {c} highlights from the SAS booth feed:', { c: tr(CAT_LABEL[cat]) }) : tr('Here are the latest highlights from the SAS booth feed:')), UL(items.map(n => `${n.title} — ${firstSentence(n.summary)}`)), ...(DATA.meta.newsIsSample ? [NOTE(tr('Curated sample content — not live news.'))] : [])],
      actions: [{ label: tr('Open Latest AI News'), action: 'nav', view: 'news' }, { label: tr('Read: {t}', { t: items[0].title.slice(0, 38) + '…' }), action: 'open-news', id: items[0].id }],
      follow: ['What is Agentic AI?', 'What demos are available at the SAS booth?', 'Which learning track is right for me?'] };
  },
  demos: () => ({ blocks: [P(tr('There are six experiences around the SAS booth:')), UL(DATA.demos.map(d => `${d.title} — ${zone(d.zone).label} · ${d.status}`)), ...(DATA.meta.demosAreIllustrative ? [NOTE(tr('Illustrative capabilities for demonstration; not all are generally available SAS products.'))] : [])],
    actions: [{ label: tr('Explore Demos'), action: 'nav', view: 'demos' }, { label: tr('Open Knowledge Assistant'), action: 'open-demo', id: 'knowledge' }],
    follow: ['How does the knowledge assistant avoid wrong answers?', 'How is privacy protected in the border experience?', 'Where is the Innovation Studio?'] }),
  sessions(t) {
    const ss = sessionsWithStatus(), types = ['workshop', 'keynote', 'panel', 'talk', 'showcase'], ty = types.find(x => kw(t, [x, x + 's']));
    const list = ty ? ss.filter(s => s.type.toLowerCase() === ty) : ss;
    const live = list.find(s => s.status === 'live'), up = list.filter(s => s.status === 'upcoming').slice(0, 3), blocks = [];
    if (live) blocks.push(P(tr('Live now: “{t}” — {r} at {z}.', { t: live.title, r: sessRange(live), z: zone(live.zone).label }))); else if (ty) blocks.push(P(tr('No {ty} is running right now.', { ty: tr(ty) })));
    if (up.length) blocks.push(P(ty ? tr('Upcoming {ty}s:', { ty: tr(ty) }) : tr('Coming up next:')), UL(up.map(s => `${fmtTime(s.start)} · ${s.title} — ${zone(s.zone).label}`)));
    if (!live && !up.length) blocks.push(P(ty ? tr('All {ty}s have finished for today — but every demo is still open to explore.', { ty: tr(ty) }) : tr('All sessions have finished for today — but every demo is still open to explore.')));
    if (DATA.meta.sessionsAreSample) blocks.push(NOTE(tr('Sample schedule.')));
    const first = up[0] || live;
    return { blocks, actions: [{ label: tr('Open Live Sessions'), action: 'nav', view: 'sessions' }, ...(first ? [{ label: tr('Details: {t}', { t: first.title.slice(0, 30) + (first.title.length > 30 ? '…' : '') }), action: 'open-session', id: first.id }] : [])],
      follow: [first ? ['Tell me about ' + byId(DATA_EN.sessions, first.id).title, tr('Tell me about {t}', { t: first.title })] : 'What demos are available at the SAS booth?', 'When is the next workshop?', 'Which learning track is right for me?'] };
  },
  where: () => ({ blocks: [P(tr('The booth is organised into five areas:')), UL(DATA.booth.zones.map(z => `${z.label}${DATA.demos.filter(d => d.zone === z.id).length ? ' — ' + DATA.demos.filter(d => d.zone === z.id).map(d => tr(DEMO_SHORT[d.id])).join(tr(', ')) : ' — ' + tr('talks, keynotes and panels')}`))],
    actions: [{ label: tr('Open booth map'), action: 'nav', view: 'sessions' }], follow: ['What sessions are happening today?', 'What demos are available at the SAS booth?'] }),
  recoAsk(t) {
    const topic = TOPIC_TRACK.find(([k]) => kw(t, k));
    if (topic) { const trk = getTrack(topic[1]); return { blocks: [P(tr('For that topic, I recommend “{t}” ({l}, {d}). {desc}', { t: trk.title, l: tr(trk.level), d: trk.duration, desc: trk.desc })), UL(trk.modules.slice(0, 3))], actions: [{ label: tr('Explore {t}', { t: trk.title }), action: 'open-track', id: trk.id }, { label: tr('Personalise my journey'), action: 'start-journey', gold: true }], follow: ['Which learning track is right for me?', 'What sessions are happening today?'] }; }
    return { blocks: [P(tr('Happy to help you choose! Tell me a little about yourself — which of these describes you best? Or build a full personalised roadmap with the AI Journey.'))],
      actions: [{ label: tr('Personalise with the AI Journey'), action: 'start-journey', gold: true }],
      follow: ['I’m a government employee', 'I’m a technology professional', 'I’m a student', 'I’m a business leader'] };
  },
  recoRole(role) {
    const [a, b] = ROLE_RECO[role].map(getTrack), label = byId(DATA.roles, role).label;
    return { blocks: [P(tr('As a {r}, I’d suggest starting with “{a}” ({l}) and following up with “{b}”.', { r: I18N.lang === 'ar' ? label : label.toLowerCase(), a: a.title, l: tr(a.level), b: b.title })),
      UL([`${a.title}: ${a.desc}`, `${b.title}: ${b.desc}`]), P(tr('For a roadmap tailored to your experience and interests, try the AI Journey — it takes under two minutes.'))],
      actions: [{ label: a.title, action: 'open-track', id: a.id }, { label: b.title, action: 'open-track', id: b.id }, { label: tr('Start My AI Journey'), action: 'start-journey', gold: true }],
      follow: ['What sessions are happening today?', 'What is the Agentic AI Passport?'] };
  },
  tracksList: () => ({ blocks: [P(tr('Unleash Your Agent offers six learning tracks:')), UL(DATA.tracks.map(t => `${t.title} — ${tr(t.level)}`))], actions: [{ label: tr('View Learning Tracks'), action: 'nav', view: 'tracks' }, { label: tr('Find my track'), action: 'start-journey', gold: true }], follow: ['Which learning track is right for me?', 'Tell me about the Cybersecurity in the AI Era track'] }),
  passport: () => ({ blocks: [P(tr('The Agentic AI Passport is a personalised digital pass created at the end of your AI Journey. It shows your name, your photo or avatar, your recommended learning track, your level — Explorer, Practitioner or Innovator — any session you attended, and a QR code that opens your course list on your phone.')), P(tr('You can download it as an image and see yourself welcomed on the big screen.')), NOTE(ppSaveMode() === 'off' ? tr('Your name and photo stay on this kiosk and are cleared on reset. It is a keepsake, not an official document.') : ppSaveMode() === 'always' ? tr('Your passport is saved with SAS for {d} days so the QR code opens it again on your phone, and you can delete it there at any time. It is a keepsake, not an official document.', { d: ppDays() }) : tr('If you tick “Save my passport”, SAS keeps it for {d} days so the QR code opens it again on your phone, and you can delete it there at any time. Otherwise your name and photo stay on this kiosk and are cleared on reset. It is a keepsake, not an official document.', { d: ppDays() }))],
    actions: state.passport ? [{ label: tr('View my passport'), action: 'nav', view: 'journey' }] : [{ label: tr('Create my passport'), action: 'start-journey', gold: true }], follow: ['How does Unleash Your Agent personalise my journey?', 'Is my data stored?'] }),
  bigscreen: () => ({ blocks: [P(tr('After creating your passport, tap “Show on Big Screen” to see an 8-second welcome animation with your avatar, your name and your learning track. You will always be asked to confirm first, because it may be visible to people nearby.'))], actions: [{ label: tr('Start My AI Journey'), action: 'start-journey', gold: true }], follow: ['What is the Agentic AI Passport?', 'Is my data stored?'] }),
  journey: () => ({ blocks: [P(tr('Your AI Journey is built from three answers: your role, your experience with AI and your interests. An AI recommender matches them to a primary learning track and picks real courses for your level from a curated catalogue:')), UL([tr('Discover — a topic to explore, introductory courses and a demo to visit'), tr('Learn — core courses and a session to join'), tr('Practice — hands-on courses or labs'), tr('Innovate — a stretch course and a practical next step for your work')]), NOTE(tr('Only your three answers are used — never your name, email or photo. If the AI service is unavailable, transparent rules on this kiosk build the journey instead.'))],
    actions: [{ label: tr('Start My AI Journey'), action: 'start-journey', gold: true }], follow: ['What is the Agentic AI Passport?', 'Which learning track is right for me?'] }),
  privacy: () => ({ blocks: [P(tr('Privacy first:')), UL([...(ppSaveMode() === 'off' ? [tr('Your name, email and photo stay in this kiosk’s memory and are never sent anywhere')] : [ppSaveMode() === 'always' ? tr('When you create your Agentic AI Passport, it is saved with SAS so its QR code keeps working') : tr('Your name, email and photo stay in this kiosk’s memory unless you tick “Save my passport” when you create it'), tr('A saved passport (name, email, organization, passport image and learning journey) is kept by SAS for {d} days so its QR code keeps working; the SAS booth team can see it, and you can delete it at any time from your phone', { d: ppDays() })]), tr('To recommend courses, only your role, AI experience and interests are sent to the AI course recommender'), ...(aiAvatarOn() ? [tr('If you choose the AI 3D Traveler avatar and tap “Create my 3D traveler”, your photo is sent to an external AI service to create it. Neither the service nor this kiosk keeps the photo')] : []), tr('Nothing is saved to browser storage'), tr('Everything on this kiosk is cleared when you press Reset, or after {s} seconds of inactivity', { s: CONFIG.idleResetSeconds })])], follow: ['What is the Agentic AI Passport?', 'How does Unleash Your Agent personalise my journey?'] }),
  about: () => ({ blocks: [P(tr('SAS is a global leader in data and AI. Its software and industry solutions, including the SAS Viya platform, help organisations turn data into trusted decisions. At GITEX, the booth explores how Agentic AI can make those decisions faster, smarter and more trustworthy.')), NOTE(tr('For product information and support, please visit sas.com or talk to the SAS team at the booth. This assistant is a demo.'))], follow: ['What demos are available at the SAS booth?', 'What is Agentic AI?'] }),
  help: () => ({ blocks: [P(tr('I’m the booth assistant for Agentic AI: Unleash Your Agent. I answer from the booth’s content and course catalogue, and I can help you:')), UL([tr('Understand Agentic AI and Generative AI'), tr('Find today’s sessions and booth demos'), tr('Choose a learning track'), tr('Create your personalised AI Journey and Passport')])], follow: DATA.defaultSuggestions }),
  demo(d, t) {
    const where = kw(t, ['where', 'location', 'find', 'located']);
    const blocks = where ? [P(tr('{t} is in {z}. {o}', { t: d.title, z: zone(d.zone).label, o: d.overview }))] : [P(`${d.title} — ${zone(d.zone).label} · ${d.status}.`), P(d.overview), P(tr('How it works:')), UL(d.how)];
    if (!d.live && DATA.meta.demosAreIllustrative) blocks.push(NOTE(tr('Illustrative capability — not necessarily a generally available SAS product.')));
    return { blocks, actions: [{ label: tr('Open demo details'), action: 'open-demo', id: d.id }, { label: getTrack(d.tracks[0]).title, action: 'open-track', id: d.tracks[0] }], follow: d.questions.filter(q => norm(q) !== t).slice(0, 3) };
  },
  session(s0) {
    const s = sessWithStatus(s0.id), st = s.status === 'live' ? tr('Live now') : s.status === 'upcoming' ? tr('Upcoming') : tr('Completed');
    return { blocks: [P(tr('“{t}” — {ty}, {r} at {z} ({st}).', { t: s.title, ty: tr(s.type), r: sessRange(s), z: zone(s.zone).label, st })), P(s.desc), UL(s.agenda), ...(DATA.meta.sessionsAreSample ? [NOTE(tr('Sample schedule.'))] : [])],
      actions: [{ label: tr('Session details'), action: 'open-session', id: s.id }, { label: getTrack(s.track).title, action: 'open-track', id: s.track }], follow: ['What sessions are happening today?', 'What demos are available at the SAS booth?'] };
  },
  track: trk => ({ blocks: [P(tr('“{t}” — {l} · {d}.', { t: trk.title, l: tr(trk.level), d: trk.duration })), P(trk.desc), P(tr('Recommended courses:')), UL(RULES.LEVELS.map(l => `${tr(LEVEL_LABEL[l])}: ${CATALOG.courses.filter(c => c.tracks.includes(trk.id) && c.level === l).map(c => `${c.title} (${c.provider})`).join('; ') || tr('see the neighbouring levels')}`))],
    actions: [{ label: tr('Explore track'), action: 'open-track', id: trk.id }, { label: tr('Personalise my journey'), action: 'personalize', id: trk.id, gold: true }], follow: ['Which learning track is right for me?', 'What sessions are happening today?'] }),
  newsItem: n => ({ blocks: [P(n.title), P(n.summary), UL(n.points), ...(DATA.meta.newsIsSample ? [NOTE(tr('Curated sample content — not live news.'))] : [])], actions: [{ label: tr('Open article summary'), action: 'open-news', id: n.id }], follow: ['What are the latest AI developments in government?', 'What is Agentic AI?'] }),
  courses(t) {
    const lvlWord = [['beginner', ['beginner', 'beginners', 'new', 'start', 'basics', 'introductory']], ['intermediate', ['intermediate', 'some experience']], ['advanced', ['advanced', 'expert', 'experts', 'deep']]].find(([, w]) => kw(t, w));
    const topic = TOPIC_TRACK.find(([k]) => kw(t, k));
    const trk = getTrack(topic ? topic[1] : 'agentic');
    const levels = lvlWord ? [lvlWord[0]] : RULES.LEVELS;
    const list = levels.map(l => [l, CATALOG.courses.filter(c => c.tracks.includes(trk.id) && c.level === l)]);
    return { blocks: [P(lvlWord ? tr('Courses for {t} at {l} level:', { t: trk.title, l: tr(lvlWord[0]) }) : tr('Courses for {t}:', { t: trk.title })), UL(list.flatMap(([l, cs]) => cs.map(c => `${c.title} — ${c.provider} (${tr(LEVEL_LABEL[l])}, ≈${fmtHours(c.hours)})`))), P(tr('Tap a course in the Learning Tracks screen to get a QR code for your phone, or build a personalised journey.'))],
      actions: [{ label: tr('Open {t}', { t: trk.title }), action: 'open-track', id: trk.id }, { label: tr('Personalise my journey'), action: 'personalize', id: trk.id, gold: true }], follow: ['Which learning track is right for me?', 'What is Agentic AI?'] };
  },
  fallback: () => ({ blocks: [P(tr('I don’t have a confident answer to that in my demo knowledge base yet. I can help with Agentic AI basics, today’s sessions, the booth demos, learning tracks or your personalised journey.'))], follow: DATA.defaultSuggestions })
};
/* Questions are matched in English (the booth content's own words), and answered in the kiosk's language. */
function matchEntity(t) {
  const typeBonus = { demo: kw(t, ['demo', 'demos']) ? 3 : 0, session: kw(t, ['session', 'sessions', 'talk']) ? 3 : 0, track: kw(t, ['track', 'tracks', 'course']) ? 3 : 0, news: kw(t, ['news', 'article']) ? 3 : 0 };
  const cands = [
    ...DATA_EN.demos.map(d => ({ type: 'demo', item: d, keys: d.keywords })),
    ...DATA_EN.sessions.map(s => ({ type: 'session', item: s, keys: s.keywords })),
    ...DATA_EN.tracks.map(trk => ({ type: 'track', item: trk, keys: { agentic: ['agentic ai foundations', 'foundations'], gov: ['ai for government services', 'government services track'], cyber: ['cybersecurity', 'cyber security', 'cyber', 'deepfake', 'deepfakes'], cx: ['customer experience'], data: ['data & analytics', 'data and analytics', 'data analytics'], emerging: ['emerging technology', 'emerging tech', 'quantum', 'digital twin', 'digital twins'] }[trk.id] })),
    ...DATA_EN.news.map(n => ({ type: 'news', item: n, keys: [] }))
  ];
  let best = null, bestS = 0;
  cands.forEach(c => {
    let sc = t.includes(norm(c.item.title)) ? 20 : 0;
    c.keys.forEach(k => { if (t.includes(' ' + k + ' ')) sc += 2 * k.split(' ').length; });
    if (sc) sc += typeBonus[c.type];
    if (sc > bestS) { bestS = sc; best = c; }
  });
  if (!best || bestS < 2) return null;
  return replyFor(best.type, best.item.id, t);
}
function replyFor(type, id, t) { return type === 'demo' ? R.demo(getDemo(id), t) : type === 'session' ? R.session(getSession(id)) : type === 'track' ? R.track(getTrack(id)) : R.newsItem(getNews(id)); }
const STOP = new Set('a an the and or of to in on for is are was be with what which who how when where why can i me my you your it this that about tell more do does at from by as we our'.split(' '));
function searchAnswer(t) {
  const toks = t.trim().split(' ').filter(w => w.length > 2 && !STOP.has(w)); if (!toks.length) return null;
  const docs = [...DATA_EN.demos.map(d => ['demo', d, d.title + ' ' + d.overview]), ...DATA_EN.sessions.map(s => ['session', s, s.title + ' ' + s.desc]), ...DATA_EN.tracks.map(trk => ['track', trk, trk.title + ' ' + trk.desc + ' ' + trk.modules.join(' ')]), ...DATA_EN.news.map(n => ['news', n, n.title + ' ' + n.summary])];
  let best = null, bestS = 0;
  docs.forEach(([type, item, text]) => { const d = norm(text); const sc = toks.filter(w => d.includes(' ' + w + ' ') || d.includes(' ' + w.replace(/s$/, '') + ' ')).length; if (sc > bestS) { bestS = sc; best = [type, item]; } });
  if (bestS < 2) return null;
  return replyFor(best[0], best[1].id, t);
}
/* A question typed in Arabic is routed by the English words its Arabic phrases stand for (the answer itself comes back in Arabic). */
const arNorm = s => String(s).replace(/[ً-ْـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');
const AR_BRIDGE = [
  [/شكر/, 'thanks'], [/الفرق|يختلف|مقارنه|مقابل/, 'difference'], [/التوليدي/, 'generative'],
  [/(ما|ماذا) (هو |هي |المقصود ب|يعني )?(الذكاء الاصطناعي الوكيل|بالذكاء الاصطناعي الوكيل|الوكيل|الوكلاء|وكلاء الذكاء الاصطناعي)|(عرف|اشرح|عرّف) الذكاء الاصطناعي الوكيل/, 'what is agentic ai'],
  [/جواز/, 'passport'], [/الشاشه الكبيره/, 'big screen'],
  [/رحلتي|رحله التعلم|خارطه الطريق|تخصيص|مخصصه|يخصص/, 'my journey personalise'],
  [/دوره|دورات|شهاده|شهادات/, 'courses'], [/مبتدئ|المبتدئين|البدايه/, 'beginner'], [/متوسط/, 'intermediate'], [/متقدم|خبير/, 'advanced'],
  [/موظف حكومي|القطاع العام|اعمل في الحكومه|موظفه حكوميه/, 'government employee'], [/مطور|مبرمج|مهندس|متخصص في التقنيه|تقنيه المعلومات/, 'developer'],
  [/طالب|طالبه|ادرس|جامعه/, 'student'], [/شرطه|شرطي|انفاذ القانون|محقق|ضابط امن/, 'police'], [/عالم بيانات|محلل بيانات|مهندس بيانات|علم البيانات/, 'data scientist'], [/معلم|مدرس|استاذ|باحث|محاضر/, 'teacher'], [/موارد بشريه|تسويق|محاسب|مبيعات/, 'business professional'], [/مدير|قائد|رئيس تنفيذي|مؤسس/, 'manager'],
  [/ابدا|انصح|تنصح|توصي|اقترح|ماذا اتعلم|المناسب لي|يناسبني|اي مسار/, 'which track right for me recommend start'],
  [/الخصوصيه|بياناتي|تخزين|تحفظ|تحتفظ|محفوظه/, 'privacy my data stored'],
  [/ورشه|ورش/, 'workshop'], [/كلمه رئيسيه|الكلمه الافتتاحيه/, 'keynote'], [/جلسه حواريه|نقاش/, 'panel'],
  [/جلسه|جلسات|محاضره|محاضرات|جدول|برنامج اليوم|اليوم|الان|مباشر/, 'sessions today'],
  [/عرض|عروض|العروض|تجارب|التجارب|الجناح/, 'demos booth'],
  [/اخبار|الاخبار|احدث|اخر|تطورات|توجهات|ابحاث|منشورات/, 'news latest'], [/حكوم/, 'government'],
  [/اين|منطقه|المناطق|خريطه|موقع/, 'where'], [/مسار|مسارات|تعلم|التعلم/, 'track learning'],
  [/وكيل|وكلاء/, 'agentic agents'], [/ساس|شركه|اقامه|تاشيره|تاشيرات/, 'sas residency visa'],
  [/ماذا تستطيع|من انت|ساعدني|مساعده|كيف تعمل/, 'help what can you do'],
  [/مساعد المعرفه/, 'knowledge assistant'], [/المنافذ|الحدود|السفر|البوابات الذكيه|المطار/, 'border travel smart gates'], [/اتمته/, 'service automation'],
  [/استوديو الابتكار|الاستوديو/, 'innovation studio'], [/التحليلات|لوحه المعلومات|التنبؤ/, 'analytics forecasting'],
  [/الامن السيبراني|السيبراني|التزييف العميق/, 'cybersecurity'], [/تجربه المتعاملين/, 'customer experience'], [/البيانات/, 'data analytics'],
  [/التقنيات الناشئه|المستقبل|الكم/, 'emerging technology'], [/اول وكيل|بناء وكيل|ابني وكيل|ابن وكيل/, 'first agent build own ai agent'],
  [/جاهزون للاقلاع|اطلق العنان|وكيلك|هذا التطبيق|هذه التجربه|هذا الجهاز/, 'this kiosk unleash your agent']
];
function bridgeAr(q) {
  if (!/[؀-ۿ]/.test(q)) return q;
  const a = arNorm(q), words = AR_BRIDGE.filter(([re]) => re.test(a)).map(([, w]) => w);
  if (/^(مرحب|السلام عليكم|اهلا|صباح الخير|مساء الخير)/.test(a.trim()) && a.trim().split(/\s+/).length <= 3) words.unshift('hello');
  return q + ' ' + words.join(' ');
}
function answer(q) {
  const t = norm(bridgeAr(q)), words = t.trim().split(' ');
  if (/^ (hi|hello|hey|salam|salaam|marhaba|good morning|good afternoon|good evening)\b/.test(t) && words.length <= 4) return R.greet();
  if (kw(t, ['thank', 'thanks', 'thank you', 'shukran'])) return R.thanks();
  if (kw(t, ['difference', 'different', 'vs', 'versus', 'compared', 'compare']) && kw(t, ['generative', 'genai', 'gen ai', 'llm', 'chatgpt', 'chatbot', 'chatbots'])) return R.genVsAgentic();
  if (kw(t, ['what is agentic', 'what is agentic ai', 'what is an ai agent', 'what are ai agents', 'define agentic', 'explain agentic', 'meaning of agentic', 'what does agentic', 'agentic ai mean'])) return R.agentic();
  if (kw(t, ['passport'])) return R.passport();
  if (kw(t, ['big screen', 'show my name', 'on screen'])) return R.bigscreen();
  if (kw(t, ['personalise', 'personalize', 'personalised', 'personalized', 'personalises', 'personalizes', 'my journey', 'ai journey', 'roadmap', 'learning journey'])) return R.journey();
  if (kw(t, ['course', 'courses', 'class', 'classes', 'certificate', 'certification'])) return R.courses(t);
  const role = detectRole(t);
  if (role && kw(t, ['start', 'track', 'learn', 'recommend', 'should', 'begin', "i'm", 'im', 'i am', 'am'])) return R.recoRole(role);
  if (kw(t, ['which track', 'which learning track', 'right for me', 'recommend', 'recommend a track', 'where should i start', 'where do i start', 'what should i learn', 'suggest a track', 'best track'])) return R.recoAsk(t);
  const ent = matchEntity(t);
  if (kw(t, ['privacy', 'my data', 'data stored', 'store my', 'personal data', 'is my data', 'stored', 'gdpr']) && (!ent || kw(t, ['my data', 'is my data', 'stored']))) return R.privacy();
  if (ent) return ent;
  if (kw(t, ['session', 'sessions', 'talk', 'talks', 'schedule', 'agenda', 'workshop', 'workshops', 'keynote', 'panel', 'happening', 'today', 'live now', 'showcase'])) return R.sessions(t);
  if (kw(t, ['demo', 'demos', 'demonstration', 'demonstrations', 'exhibit', 'exhibits', 'booth', 'see'])) return R.demos();
  if (kw(t, ['news', 'latest', 'developments', 'development', 'trend', 'trends', 'update', 'updates', 'research', 'publication', 'publications'])) return R.news(t);
  if (kw(t, ['where', 'zone', 'zones', 'map', 'location', 'located'])) return R.where();
  if (kw(t, ['track', 'tracks', 'learning', 'learn'])) return R.tracksList();
  if (kw(t, ['agentic', 'agent', 'agents'])) return R.agentic();
  if (kw(t, ['sas', 'viya', 'sas institute', 'company', 'residency', 'visa', 'visas'])) return R.about();
  if (kw(t, ['what can you do', 'help', 'who are you', 'how does this work', 'how do you work'])) return R.help();
  return searchAnswer(t) || R.fallback();
}

function chatInit() {
  const node = $('#chatTpl').content.firstElementChild.cloneNode(true); hydrateIcons(node); $('#chatLarge').appendChild(node);
  $('#chatForm').addEventListener('submit', e => { e.preventDefault(); const v = $('#chatInput').value; if (state.chat.busy) { toast(tr('One moment — the assistant is still answering.')); return; } $('#chatInput').value = ''; updateSend(); sendQuestion(v); });
  $('#chatInput').addEventListener('input', updateSend);
  chatWelcome();
}
function updateSend() { $('#chatSend').disabled = state.chat.busy || !$('#chatInput').value.trim(); }
function scrollChat() { const l = $('#chatLog'); if (l) l.scrollTop = l.scrollHeight; }
function chatWelcome() { state.chat.epoch++; state.chat.busy = false; $('#chatLog').innerHTML = ''; appendBot(R.welcome(), false, state.chat.epoch); setSuggestions(DATA.defaultSuggestions); updateSend(); }
/* a suggestion is an English question (how it is matched) shown in the kiosk's language; [question, label] gives its label */
function setSuggestions(list) { state.chat.follow = list || []; $('#chatSuggest').innerHTML = state.chat.follow.map(x => { const [q, label] = Array.isArray(x) ? x : [x, tr(x)]; return `<button class="chip" data-action="ask" data-q="${esc(q)}" data-label="${esc(label)}" data-inchat="1">${esc(label)}</button>`; }).join(''); }
async function streamInto(el, text, animate, epoch) {
  if (!animate || REDUCED) { el.textContent = text; return; }
  for (let i = 0; i < text.length; i += 4) { if (epoch !== state.chat.epoch) return; el.textContent = text.slice(0, i + 4); scrollChat(); await wait(14); }
  el.textContent = text;
}
async function appendBot(reply, animate, epoch) {
  const b = document.createElement('div'); b.className = 'msg bot'; $('#chatLog').appendChild(b);
  for (const [type, val] of reply.blocks) {
    if (epoch !== state.chat.epoch) return;
    if (type === 'p') { const p = document.createElement('p'); b.appendChild(p); await streamInto(p, val, animate, epoch); }
    else if (type === 'ul') { const ul = document.createElement('ul'); b.appendChild(ul); for (const it of val) { const li = document.createElement('li'); ul.appendChild(li); await streamInto(li, it, animate, epoch); } }
    else if (type === 'note') { const n = document.createElement('div'); n.className = 'note'; n.textContent = '⚠ ' + val; b.appendChild(n); }
  }
  if (reply.actions && reply.actions.length) {
    const wrap = document.createElement('div'); wrap.className = 'msg-actions';
    reply.actions.forEach(a => { const btn = document.createElement('button'); btn.className = 'btn btn-sm ' + (a.gold ? 'btn-gold' : 'btn-ghost'); btn.dataset.action = a.action; if (a.id) btn.dataset.id = a.id; if (a.view) btn.dataset.view = a.view; btn.textContent = a.label; wrap.appendChild(btn); });
    b.appendChild(wrap);
  }
  scrollChat();
}
async function sendQuestion(raw, label) {
  const q = cleanText(raw, 240);
  if (!q) return;
  if (state.chat.busy) { toast(tr('One moment — the assistant is still answering.')); return; }
  const epoch = state.chat.epoch; state.chat.busy = true; updateSend();
  const u = document.createElement('div'); u.className = 'msg user'; u.textContent = cleanText(label, 240) || q; $('#chatLog').appendChild(u);
  setSuggestions([]);
  const typing = document.createElement('div'); typing.className = 'msg bot typing'; typing.setAttribute('aria-label', tr('The assistant is typing')); typing.innerHTML = '<i></i><i></i><i></i>'; $('#chatLog').appendChild(typing); scrollChat();
  const reply = answer(q);
  await wait(REDUCED ? 150 : 900);
  if (epoch !== state.chat.epoch) return;
  typing.remove();
  await appendBot(reply, true, epoch);
  if (epoch !== state.chat.epoch) return;
  state.chat.busy = false; updateSend(); setSuggestions(reply.follow || DATA.defaultSuggestions); scrollChat();
}

/* =====================================================================
   JOURNEY ENGINE
   When the kiosk is served by the API server, POST /api/recommend asks the
   Claude-powered recommender for a plan; otherwise (or on any failure) the
   shared offline rules build it. Either way the plan is validated against
   the catalogue with RULES.sanitizePlan before it is shown.
   Only the three answers are sent — never name, email or photo.
   ===================================================================== */
const STAGES = RULES.STAGES;
const LEVEL_LABEL = { beginner: _t('Beginner'), intermediate: _t('Intermediate'), advanced: _t('Advanced') };
const COST_LABEL = { free: _t('Free'), membership: _t('Membership'), varies: _t('Free and paid options') };
const STAGE_LABEL = { discover: _t('Discover'), learn: _t('Learn'), practice: _t('Practice'), innovate: _t('Innovate') };
const firstSentence = t => String(t).split(/(?<=[.؟!])\s/)[0].replace(/\.$/, '') + '.';
const getCourse = id => byId(CATALOG.courses, id);
const fmtHours = h => h < 1 ? tr('{m} min', { m: Math.round(h * 60) }) : tr('{h} h', { h });
const sessionStatusList = () => sessionsWithStatus().map(s => ({ id: s.id, status: s.status }));
const rulesCtx = () => ({ content: DATA, catalog: CATALOG, sessions: sessionStatusList(), lang: I18N.lang });
const profileFromWizard = w => ({ role: w.role, experience: w.experience, interests: [...w.interests], ...(w.focusTrack ? { focusTrack: w.focusTrack } : {}) });

async function requestPlan(profile) {
  const offline = () => ({ plan: RULES.buildRulesPlan(profile, rulesCtx()), source: 'rules' });
  if (!CONFIG.served || !CONFIG.aiEnabled) return offline();
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), CONFIG.aiTimeoutMs + 5000);
  try {
    const res = await fetch('api/recommend', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...profile, sessions: sessionStatusList(), lang: I18N.lang }), signal: ctrl.signal });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const data = await res.json();
    const { plan } = RULES.sanitizePlan(data.plan, profile, rulesCtx());
    return { plan, source: data.source === 'ai' ? 'ai' : 'rules' };
  } catch (e) {
    return offline();
  } finally {
    clearTimeout(timer);
  }
}
function hydratePlan(plan, profile, source) {
  const lvl = RULES.levelIndex(DATA, profile.experience), sessions = sessionsWithStatus();
  const stages = plan.stages.map(s => {
    const demo = getDemo(s.experienceId), sess = sessions.find(x => x.id === s.experienceId);
    const exp = demo ? { kind: 'demo', id: demo.id, title: demo.title, meta: zone(demo.zone).label }
      : { kind: 'session', id: sess.id, title: sess.title, meta: `${fmtTime(sess.start)} · ${zone(sess.zone).label}` };
    return { key: s.stage, label: tr(STAGE_LABEL[s.stage]), topic: s.topic, courses: s.courseIds.map(getCourse).filter(Boolean), why: s.why, exp, next: s.nextStep };
  });
  return {
    profile, plan, source, lang: I18N.lang, primary: getTrack(plan.primaryTrack), secondary: getTrack(plan.secondaryTrack),
    level: lvl, levelName: DATA.levels[lvl], stages, summary: plan.summary,
    code: 'CFT-' + hashStr(JSON.stringify(plan) + Date.now()).toString(36).toUpperCase().slice(0, 5).padStart(5, '0')
  };
}
function journeyLink(j, saved) {
  const base = CONFIG.publicBaseUrl || (CONFIG.served ? location.origin + location.pathname.replace(/[^/]*$/, '') : 'https://example.com/unleash-your-agent/');
  // p = the saved passport (reference ~ private key); the rest still opens the course list if the saved copy is gone
  const q = new URLSearchParams({ ...(saved ? { p: `${saved.ref}~${saved.key.replace(/-/g, '')}` } : { j: j.code }), v: '1', t: j.primary.id, l: String(j.level), c: j.stages.map(s => s.courses.map(c => c.ref).join('.')).join('-'), ...(I18N.lang === 'ar' ? { lg: 'ar' } : {}) });
  return base.replace(/\/?$/, '/') + 'journey.html#' + q.toString();
}
function courseRow(c) {
  return `<button class="course-btn" data-action="open-course" data-id="${c.id}">${ic('tracks')}<span><b>${esc(c.title)}</b><em>${esc(c.provider)} · ${tr(LEVEL_LABEL[c.level])}${c.hours ? ` · ≈${fmtHours(c.hours)}` : ''}</em></span>${ic('qr')}</button>`;
}
function roadmapHTML(j) {
  return `<div class="roadmap">${j.stages.map((s, i) => `
    <div class="stage ${s.key}"><div class="stage-head"><div class="stage-num">${i + 1}</div><h4>${s.label}</h4></div>
      <div><div class="stage-sec">${tr('Recommended topic')}</div><div class="stage-topic">${esc(s.topic)}</div></div>
      <div><div class="stage-sec">${tr('Recommended courses')}</div>${s.courses.map(courseRow).join('')}<p class="why">${esc(s.why)}</p></div>
      <div><div class="stage-sec">${s.exp.kind === 'demo' ? tr('Suggested demo') : tr('Suggested session')}</div><button class="exp-btn" data-action="open-${s.exp.kind}" data-id="${s.exp.id}">${ic(s.exp.kind === 'demo' ? 'demos' : 'sessions')}<span>${esc(s.exp.title)}<em class="small" style="display:block;font-style:normal">${esc(s.exp.meta)}</em></span></button></div>
      <div><div class="stage-sec">${tr('Practical next step')}</div><div class="next-step">${esc(s.next)}</div></div>
    </div>`).join('')}</div>`;
}
function journeySummaryHTML(j) {
  return `<div class="j-summary"><div class="level-badge"><small>${tr('Level')}</small><b>${esc(j.levelName)}</b></div><div style="flex:1;min-width:16rem"><div class="eyebrow">${ic('spark')} ${tr('Your personalised learning journey')} · ${esc(j.code)}</div><div class="source-line">${j.source === 'ai' ? `<span class="pill ai-pill">${ic('spark')}${tr('Personalised for you by AI')}</span>` : `<span class="pill">${ic('shield')}${tr('Courses matched on this kiosk')}</span>`}</div><h3>${esc(j.primary.title)} <span>· ${esc(j.levelName)}</span></h3><p>${esc(j.summary)}</p></div></div>`;
}

/* =====================================================================
   WIZARD
   ===================================================================== */
const WIZ_STEPS = [_t('About You'), _t('Interests'), _t('Generate'), _t('Your Journey'), _t('Passport')];
function openWizard(opts = {}) {
  const w = state.wizard;
  if (opts.trackId) { const trk = getTrack(opts.trackId); w.interests = Array.from(new Set([...w.interests, ...trk.interests])); w.focusTrack = trk.id; }
  w.step = opts.step || 1; w.open = true;
  hideOverlay('modal'); $('#wizard').classList.add('open'); renderWizard(); updateGlobe();
}
function closeWizard() { stopCamera(); state.wizard.open = false; state.wizard.token++; $('#wizard').classList.remove('open'); updateGlobe(); if (state.view === 'journey') renderJourney(); }
function wizGo(step) { stopCamera(); state.wizard.step = step; renderWizard(); $('#wizBody').scrollTop = 0; }
/* screens 1 and 2: selectable cards (one role, one experience level, any number of interests) */
function wqCard(action, id, icon, label, desc, on, cls = '') {
  return `<button class="wq-card${cls}${on ? ' sel' : ''}" data-action="${action}" data-id="${id}" aria-pressed="${on}"><span class="wq-ic">${ic(icon)}</span><span class="wq-txt"><b>${esc(label)}</b><small>${esc(desc)}</small></span><span class="wq-check" aria-hidden="true">${ic('check')}</span></button>`;
}
function wqSec(n, title, note) {
  return `<div class="wq-sec"><span class="n">${n}</span><h3>${title}</h3>${note ? `<span class="wq-note">${note}</span>` : ''}</div>`;
}
function wizAboutHTML(w) {
  return `<div class="wq-screen about"><div class="wq-head"><div class="q-title">${tr('Every AI journey is different.')}</div><p class="q-sub">${tr('Tell us about yourself so we can personalize your AI learning journey.')}</p></div>
    ${wqSec('01', tr('What best describes your role?'), tr('Choose one'))}
    <div class="wq-grid roles" role="group" aria-label="${esc(tr('What best describes your role?'))}">${DATA.roles.map(r => wqCard('wiz-role', r.id, r.icon, r.label, r.desc, w.role === r.id)).join('')}</div>
    ${wqSec('02', tr('What is your experience with AI?'), tr('Choose one'))}
    <div class="wq-grid exp" role="group" aria-label="${esc(tr('What is your experience with AI?'))}">${DATA.experience.map(e => wqCard('wiz-exp', e.id, e.icon, e.label, e.desc, w.experience === e.id, ' lvl' + e.level)).join('')}</div></div>`;
}
function wizInterestsHTML(w) {
  return `<div class="wq-screen ints"><div class="wq-head"><div class="q-title">${tr('Discover what AI can do for you.')}</div><p class="q-sub">${tr('Choose the technologies and applications you would like to explore.')}</p></div>
    ${DATA.interestGroups.map((g, k) => `${wqSec(String(k + 1).padStart(2, '0'), esc(g.label), k ? '' : tr('Select all that apply'))}
      <div class="wq-grid ints" role="group" aria-label="${esc(g.label)}">${DATA.interests.filter(i => i.group === g.id).map(i => wqCard('wiz-interest', i.id, i.icon, i.label, i.desc, w.interests.includes(i.id), ' sm')).join('')}</div>`).join('')}
    <div class="wq-summary" id="wqSummary">${wqChips(w)}</div></div>`;
}
function wqChips(w) {
  if (!w.interests.length) return `<span class="wq-sum-label">${tr('Your selection')}</span><span class="wq-sum-empty">${tr('Select at least one interest')}</span>`;
  const chips = w.interests.map(id => byId(DATA.interests, id)).filter(Boolean)
    .map(i => `<button class="wq-chip" data-action="wiz-interest" data-id="${i.id}" aria-label="${esc(tr('Remove {x}', { x: i.label }))}">${ic(i.icon)}<span>${esc(i.label)}</span>${ic('close', 'x')}</button>`).join('');
  return `<span class="wq-sum-label">${tr('Your selection')}</span>${chips}<button class="wq-clear" data-action="wiz-clear-interests">${tr('Clear all')}</button>`;
}
function wizFootSelect(w) {
  const foot = $('#wizFoot');
  if (w.step === 1) {
    const ready = !!(w.role && w.experience);
    foot.innerHTML = `<button class="btn btn-ghost" data-action="wiz-close">${tr('Cancel')}</button><span class="spacer"></span><span class="hint">${ready ? tr('Great — next, your interests') : tr('Select one option in each group')}</span><button class="btn btn-primary" data-action="wiz-next" ${ready ? '' : 'disabled'}>${tr('Continue')} ${ic('arrow')}</button>`;
  } else {
    const n = w.interests.length;
    foot.innerHTML = `<button class="btn btn-ghost" data-action="wiz-back">${ic('chevL')} ${tr('Back')}</button><span class="spacer"></span><span class="wq-count${n ? ' on' : ''}" aria-live="polite"><b>${n}</b> ${n === 1 ? tr('interest selected') : tr('interests selected')}</span><button class="btn btn-gold" data-action="wiz-generate" ${n ? '' : 'disabled'}>${ic('spark')} ${tr('Generate My Learning Journey')}</button>`;
  }
}
/* a tap updates the cards in place (so the selection animates) instead of rebuilding the screen */
function wizRefreshSelection() {
  const w = state.wizard, body = $('#wizBody');
  if (w.step !== 1 && w.step !== 2) return renderWizard();
  body.querySelectorAll('.wq-card').forEach(b => {
    const id = b.dataset.id, a = b.dataset.action;
    const on = a === 'wiz-role' ? w.role === id : a === 'wiz-exp' ? w.experience === id : w.interests.includes(id);
    b.classList.toggle('sel', on); b.setAttribute('aria-pressed', String(on));
  });
  const sum = $('#wqSummary'); if (sum) sum.innerHTML = wqChips(w);
  wizFootSelect(w);
}
function renderWizard() {
  const w = state.wizard, cur = Math.min(w.step, 5);
  $('#wizard').classList.toggle('pp-final', w.step >= 6);
  $('#wizStepper').innerHTML = WIZ_STEPS.map((l, i) => `${i ? '<span class="stp-line"></span>' : ''}<div class="stp ${i + 1 === cur ? 'on' : i + 1 < cur ? 'ok' : ''}"><i>${i + 1 < cur ? '✓' : i + 1}</i><span>${tr(l)}</span></div>`).join('');
  const body = $('#wizBody'), foot = $('#wizFoot');
  if (w.step === 1 || w.step === 2) {
    const fresh = body.dataset.step !== String(w.step) || body.dataset.lang !== I18N.lang; // animate only when the screen changes
    body.innerHTML = w.step === 1 ? wizAboutHTML(w) : wizInterestsHTML(w);
    body.dataset.step = w.step; body.dataset.lang = I18N.lang;
    if (fresh) { body.classList.remove('wq-anim'); void body.offsetWidth; body.classList.add('wq-anim'); }
    wizFootSelect(w);
  } else if (w.step === 3) {
    const lines = [tr('Understanding your interests…'), tr('Identifying relevant AI opportunities…'), tr('Building your personalized learning journey…')];
    body.innerHTML = `<div class="processing"><div class="proc-radar" aria-hidden="true"></div><div class="proc-lines" role="status">${lines.map((l, i) => `<div class="proc-line" id="pl${i}"><span class="st"></span>${l}</div>`).join('')}</div></div>`;
    foot.innerHTML = `<span class="hint">${CONFIG.served && CONFIG.aiEnabled ? tr('AI is choosing courses for your level — only your three answers are shared.') : tr('Matching your answers to courses, demos and sessions on this kiosk…')}</span>`;
    runProcessing();
  } else if (w.step === 4) {
    const j = state.journey;
    body.innerHTML = journeySummaryHTML(j) + roadmapHTML(j);
    foot.innerHTML = `<button class="btn btn-ghost" data-action="wiz-edit">${ic('chevL')} ${tr('Edit answers')}</button><span class="spacer"></span><button class="btn btn-ghost" data-action="wiz-save">${tr('Save & view journey')}</button><button class="btn btn-gold" data-action="wiz-passport">${ic('passport')} ${tr('Create My Agentic AI Passport')}</button>`;
  } else if (w.step === 5) {
    renderPassportForm();
  } else {
    body.innerHTML = `<h2 class="pp-final-title">${tr('START YOUR {a}', { a: `<span>${tr('AI JOURNEY')}</span>` })}</h2><div class="passport-wrap pp-final-wrap" style="margin-top:0">${passportPreviewHTML('ppCanvasWiz')}<div class="pp-side">${passportActionsHTML(true)}${ppFeatureHTML()}</div></div>`;
    paintPassport($('#ppCanvasWiz'));
    requestAnimationFrame(drawPassportWaves);
    foot.innerHTML = `<button class="btn btn-ghost" data-action="wiz-step" data-id="5">${ic('chevL')} ${tr('Edit passport')}</button><span class="spacer"></span><button class="btn btn-primary" data-action="wiz-done">${tr('Done')} ${ic('check')}</button>`;
  }
  hydrateIcons(body);
}
async function runProcessing() {
  const token = ++state.wizard.token;
  const profile = profileFromWizard(state.wizard);
  const planPromise = requestPlan(profile);
  for (let i = 0; i < 3; i++) {
    const el = $('#pl' + i); if (!el || token !== state.wizard.token) return;
    el.classList.add('on');
    // the last step stays "in progress" until the recommendation has arrived
    await (i < 2 ? wait(REDUCED ? 200 : 1150) : Promise.all([planPromise, wait(REDUCED ? 200 : 1150)]));
    if (token !== state.wizard.token) return;
    el.classList.remove('on'); el.classList.add('ok'); el.querySelector('.st').innerHTML = ic('check');
  }
  const { plan, source } = await planPromise;
  if (token !== state.wizard.token || state.wizard.step !== 3) return;
  state.journey = hydratePlan(plan, profile, source);
  sendEvent('journey_generated', { role: profile.role, experience: profile.experience, track: state.journey.primary && state.journey.primary.id, secondTrack: state.journey.secondary && state.journey.secondary.id, level: state.journey.levelName, source });
  if (state.passport) { state.passport = buildPassport(state.passport); if (state.passport.saved) syncSavedPassport(); }
  await wait(REDUCED ? 100 : 450);
  if (token !== state.wizard.token || state.wizard.step !== 3) return;
  wizGo(4);
}

/* ---------- passport form ---------- */
function renderPassportForm() {
  const d = state.draft, e = d.errors;
  $('#wizBody').innerHTML = `<div class="q-title">${tr('Create Your Agentic AI Passport')}</div><p class="q-sub">${tr('A personalised keepsake of your journey — with a QR code and a moment on the big screen.')}</p>
    <div class="pp-form"><div>
      <div class="field${e.name ? ' err' : ''}"><label for="ppName">${tr('Full name')}</label><input id="ppName" maxlength="50" autocomplete="off" value="${esc(d.name)}" placeholder="${esc(tr('e.g. Aisha Al Mansoori'))}"><div class="msg-err">${esc(e.name ? tr(e.name) : '')}</div></div>
      <div class="field${e.email ? ' err' : ''}"><label for="ppEmail">${tr('Email address')}</label><input id="ppEmail" type="email" maxlength="80" autocomplete="off" inputmode="email" dir="ltr" value="${esc(d.email)}" placeholder="name@example.com"><div class="msg-err">${esc(e.email ? tr(e.email) : '')}</div></div>
      <div class="field"><label for="ppOrg">${tr('Organization')} <span>${tr('(optional)')}</span></label><input id="ppOrg" maxlength="50" autocomplete="off" value="${esc(d.org)}" placeholder="${esc(tr('Your organization'))}"><div class="msg-err"></div></div>
      ${ppSaveMode() === 'always' ? `<div class="pp-consent pp-auto">${ic('shield')}<span><b>${tr('Your passport is saved so its QR code keeps working')}</b>${esc(consentBody())}</span></div>` : ppSaveMode() !== 'off' ? `<label class="pp-consent${e.save ? ' err' : ''}"><input type="checkbox" id="ppSave"${d.save ? ' checked' : ''}><span><b>${tr('Save my passport so I can open it again later')}${ppSaveMode() === 'required' ? '' : ` <em>${tr('(optional)')}</em>`}</b>${esc(consentBody())}</span></label>${e.save ? `<div class="msg-err pp-consent-err">${esc(tr(e.save))}</div>` : ''}` : ''}
      <div class="privacy">${ic('shield')}<span><b>${tr('Privacy notice:')}</b> ${ppSaveMode() === 'off' ? tr('your name, email and photo stay in this kiosk’s memory only — they are never uploaded or saved, and are cleared on reset or after {s} seconds of inactivity.', { s: CONFIG.idleResetSeconds }) : ppSaveMode() === 'required' || ppSaveMode() === 'always' ? tr('your passport is saved with SAS as described above, and this kiosk forgets you on reset.') : tr('unless you tick “Save my passport”, your name, email and photo stay in this kiosk’s memory only and are cleared on reset or after {s} seconds of inactivity.', { s: CONFIG.idleResetSeconds })} ${tr('Your email is never printed on the passport or included in the QR code.')}${aiAvatarOn() ? ' ' + tr('If you choose the AI 3D Traveler, your photo is sent to an external AI service only when you tap “Create my 3D traveler”, and is not kept there.') : ''}</span></div>
    </div><div>
      <div class="stage-sec">${tr('Choose your avatar')}</div>
      <div class="tabs" role="tablist">${[['preset', 'spark', _t('Select avatar')], ['upload', 'upload', _t('Upload photo')], ['camera', 'camera', _t('Use camera')], ...(aiAvatarOn() ? [['ai', 'rocket', _t('AI 3D Traveler')]] : [])].map(([id, icn, l]) => `<button class="tab${d.tab === id ? ' active' : ''}" role="tab" aria-selected="${d.tab === id}" data-action="ava-tab" data-id="${id}">${ic(icn)}${tr(l)}</button>`).join('')}</div>
      <div id="avaPanel"></div>
      <div class="ava-preview"><canvas id="avaPreview" width="240" height="240" aria-label="${esc(tr('Selected avatar preview'))}"></canvas><p id="avaPreviewText"></p></div>
    </div></div>`;
  const cb = $('#ppSave'); if (cb) cb.addEventListener('change', () => { state.draft.save = cb.checked; if (state.draft.errors.save) { state.draft.errors.save = ''; cb.closest('.pp-consent').classList.remove('err'); const m = $('.pp-consent-err'); if (m) m.remove(); } });
  ['ppName', 'ppEmail', 'ppOrg'].forEach(id => $('#' + id).addEventListener('input', ev => { const k = { ppName: 'name', ppEmail: 'email', ppOrg: 'org' }[id]; state.draft[k] = ev.target.value; if (state.draft.errors[k]) { state.draft.errors[k] = ''; ev.target.closest('.field').classList.remove('err'); ev.target.closest('.field').querySelector('.msg-err').textContent = ''; } }));
  renderAvaPanel();
  $('#wizFoot').innerHTML = `<button class="btn btn-ghost" data-action="wiz-step" data-id="4">${ic('chevL')} ${tr('Back to journey')}</button><span class="spacer"></span><span class="hint">${tr('Takes about 30 seconds')}</span><button class="btn btn-gold" data-action="pp-generate">${ic('passport')} ${tr('Generate Passport')}</button>`;
}
function renderAvaPanel() {
  const d = state.draft, panel = $('#avaPanel'); if (!panel) return;
  stopCamera();
  if (d.tab === 'preset') {
    panel.innerHTML = `<div class="ava-grid">${DATA.avatars.map(a => `<div><button class="ava-opt${d.avatar.kind === 'preset' && d.avatar.id === a.id ? ' sel' : ''}" data-action="ava-pick" data-id="${a.id}" aria-label="${esc(tr('Avatar {n}', { n: a.name }))}"><canvas width="160" height="160" data-ava="${a.id}"></canvas></button><div class="ava-name">${esc(a.name)}</div></div>`).join('')}</div>`;
    $$('canvas[data-ava]', panel).forEach(c => paintAvatarInto(c, { kind: 'preset', id: c.dataset.ava }));
  } else if (d.tab === 'ai' && aiAvatarOn()) {
    renderAiPanel(panel);
  } else if (d.tab === 'upload') {
    panel.innerHTML = `<button class="upload-zone" data-action="ava-upload">${ic('upload')}<b>${tr('Choose a photo from this device')}</b><span class="small">${tr('JPG, PNG or WebP · up to 10 MB')} · ${ppSaveMode() === 'off' ? tr('processed locally, never uploaded') : tr('processed on this device; saved only as part of your passport, if you choose to save it')}</span></button>`;
  } else {
    const supported = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
    panel.innerHTML = `<div class="cam-box" id="camBox"><video id="camVideo" playsinline muted hidden></video><div class="cam-msg" id="camMsg">${supported ? tr('Tap “Start camera” to take a photo. Your browser will ask for permission;') + ' ' + (ppSaveMode() === 'off' ? tr('the image stays on this device.') : tr('the image stays on this device unless you save your passport.')) : tr('Camera capture is not supported in this browser. Please upload a photo or choose an avatar instead.')}</div></div>
      <div class="cam-actions" id="camActions">${supported ? `<button class="btn btn-primary" data-action="cam-start">${ic('camera')} ${tr('Start camera')}</button>` : `<button class="btn btn-ghost" data-action="ava-tab" data-id="preset">${tr('Choose an avatar')}</button>`}</div>`;
  }
  hydrateIcons(panel);
  updateAvaPreview();
}
function updateAvaPreview() {
  const c = $('#avaPreview'); if (!c) return; const av = state.draft.avatar;
  paintAvatarInto(c, av);
  $('#avaPreviewText').innerHTML = av.kind === 'photo' && av.ai ? `<b>${tr('Your 3D traveler')}</b><br>${tr('Created by AI from your photo. Shown on your passport and, only if you confirm, on the big screen.')}` : av.kind === 'photo' ? `<b>${tr('Your photo')}</b><br>${tr('Shown on your passport and, only if you confirm, on the big screen.')}` : `<b>${esc(tr('{n} avatar', { n: (byId(DATA.avatars, av.id) || DATA.avatars[0]).name }))}</b><br>${tr('A privacy-friendly alternative to a real photo.')}`;
}
let camStream = null;
async function startCamera() {
  const msg = $('#camMsg'), video = $('#camVideo');
  try {
    msg.textContent = tr('Requesting camera permission…');
    camStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 960 }, height: { ideal: 720 } }, audio: false });
    if (!$('#camVideo')) { stopCamera(); return; }
    video.srcObject = camStream; video.hidden = false; await video.play(); msg.textContent = '';
    $('#camActions').innerHTML = `<button class="btn btn-gold" data-action="cam-capture">${ic('camera')} ${tr('Capture photo')}</button><button class="btn btn-ghost" data-action="cam-stop">${tr('Cancel')}</button>`;
  } catch (err) {
    stopCamera();
    const name = err && err.name;
    msg.textContent = name === 'NotAllowedError' ? tr('Camera permission was declined. You can upload a photo or choose an avatar instead.') : name === 'NotFoundError' ? tr('No camera was found on this device. Please upload a photo or choose an avatar.') : tr('The camera could not be started on this device. Please upload a photo or choose an avatar.');
    if ($('#camActions')) $('#camActions').innerHTML = `<button class="btn btn-ghost" data-action="cam-start">${tr('Try again')}</button>${state.draft.tab === 'ai' ? `<button class="btn btn-ghost" data-action="ava-upload">${tr('Upload instead')}</button>` : `<button class="btn btn-ghost" data-action="ava-tab" data-id="upload">${tr('Upload instead')}</button>`}`;
  }
}
function stopCamera() { if (camStream) { camStream.getTracks().forEach(t => t.stop()); camStream = null; } const v = $('#camVideo'); if (v) { v.srcObject = null; } }
function capturePhoto() {
  const v = $('#camVideo'); if (!v || !v.videoWidth) { toast(tr('Camera is not ready yet — please try again.')); return; }
  const S = 512, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d');
  const s = Math.max(S / v.videoWidth, S / v.videoHeight); x.translate(S, 0); x.scale(-1, 1);
  x.drawImage(v, (S - v.videoWidth * s) / 2, (S - v.videoHeight * s) / 2, v.videoWidth * s, v.videoHeight * s);
  stopCamera();
  if (state.draft.tab === 'ai') { aiSetSource(c); return; }
  setPhotoFromCanvas(c, () => { $('#camBox').innerHTML = `<canvas width="512" height="512" id="camShot" style="width:100%;height:100%;object-fit:cover"></canvas>`; $('#camShot').getContext('2d').drawImage(c, 0, 0); $('#camActions').innerHTML = `<button class="btn btn-ghost" data-action="ava-tab" data-id="camera">${ic('camera')} ${tr('Retake')}</button>`; });
}
function setPhotoFromCanvas(c, done) {
  const img = new Image();
  img.onload = () => { state.draft.avatar = { kind: 'photo', img }; updateAvaPreview(); if (done) done(); toast(ppSaveMode() === 'off' ? tr('Photo added — it stays on this device only.') : tr('Photo added.')); };
  img.onerror = () => toast(tr('That image could not be processed. Please try another photo.'));
  img.src = c.toDataURL('image/jpeg', .9);
}
function handleFile(file) {
  if (!file) return;
  if (!/^image\/(png|jpe?g|webp)$/.test(file.type)) { toast(tr('Please choose a JPG, PNG or WebP image.')); return; }
  if (file.size > 10 * 1024 * 1024) { toast(tr('That image is larger than 10 MB. Please choose a smaller photo.')); return; }
  const url = URL.createObjectURL(file), img = new Image();
  img.onload = () => {
    const S = 512, c = document.createElement('canvas'); c.width = c.height = S; coverDraw(c.getContext('2d'), img, 0, 0, S, S); URL.revokeObjectURL(url);
    if (state.draft.tab === 'ai') { aiSetSource(c); return; }
    setPhotoFromCanvas(c, () => { const p = $('#avaPanel .upload-zone'); if (p) p.querySelector('b').textContent = tr('Photo selected — tap to choose a different one'); });
  };
  img.onerror = () => { URL.revokeObjectURL(url); toast(tr('That image could not be opened. Please try another photo.')); };
  img.src = url;
}
/* ---------- AI 3D Traveler avatar ----------
   The visitor reads the notice, takes or uploads a photo, and POST /api/avatar turns it into a stylised 3D traveler
   (fal.ai, see server/avatar.js). The photo goes to the AI service only when the visitor taps "Create"
   after seeing the notice (approved by SAS); the result becomes their avatar ({ kind: 'photo', ai: true }) for the passport and the big screen. */
const aiAvatarOn = () => !!(CONFIG.served && CONFIG.avatarAi && CONFIG.avatarAi.enabled);
const AI_LINES = [_t('Scanning your features…'), _t('Issuing your digital passport…'), _t('Opening the smart gate…'), _t('Rendering your 3D traveler…')];
let aiCtrl = null, aiTicker = 0;
function renderAiPanel(panel) {
  const a = state.draft.ai, supported = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
  const shot = a.result || a.source;
  const box = a.busy
    ? `<div class="cam-box ai-box"><img src="${shot}" alt="" class="ai-dim"><div class="cam-msg ai-wait"><span class="spinner" aria-hidden="true"></span><span id="aiLine">${tr(AI_LINES[0])}</span><small>${tr('About 15 seconds')}</small></div></div>`
    : shot
      ? `<div class="cam-box ai-box"><img src="${shot}" alt="${esc(a.result ? tr('Your 3D traveler') : tr('Your photo'))}">${a.result ? `<span class="ai-badge">${tr('AI 3D Traveler')}</span>` : ''}</div>`
      : `<div class="cam-box" id="camBox"><video id="camVideo" playsinline muted hidden></video><div class="cam-msg" id="camMsg">${supported ? tr('Take a selfie and AI turns you into a 3D traveler of the future. Tap “Start camera”; your browser will ask for permission.') : tr('Camera capture is not supported in this browser. Please upload a photo instead.')}</div></div>`;
  const actions = a.busy
    ? ''
    : a.result
      ? `<button class="btn btn-ghost" data-action="ai-retake">${ic('camera')} ${tr('Start again')}</button>`
      : a.source
        ? `<button class="btn btn-ghost" data-action="ai-retake">${ic('camera')} ${tr('Retake')}</button><button class="btn btn-gold" data-action="ai-create">${ic('rocket')} ${tr('Create my 3D traveler')}</button>`
        : `${supported ? `<button class="btn btn-primary" data-action="cam-start">${ic('camera')} ${tr('Start camera')}</button>` : ''}<button class="btn btn-ghost" data-action="ava-upload">${ic('upload')} ${tr('Upload photo')}</button>`;
  panel.innerHTML = `<div class="pp-consent pp-auto ai-consent">${ic('shield')}<span><b>${tr('Your photo is sent to an external AI service')}</b>${tr('When you tap “Create my 3D traveler”, your photo is used only to create your 3D avatar. It is not kept by that service, and this kiosk clears it for the next visitor.')}</span></div>
    ${box}<div class="cam-actions" id="camActions">${actions}</div>${a.error ? `<div class="msg-err ai-err" role="alert">${esc(a.error)}</div>` : ''}`;
  if (a.busy) { let i = 0; clearInterval(aiTicker); aiTicker = setInterval(() => { const l = $('#aiLine'); if (!l) { clearInterval(aiTicker); return; } l.textContent = tr(AI_LINES[++i % AI_LINES.length]); }, 3500); }
}
function aiSetSource(c) {
  const a = state.draft.ai;
  a.source = c.toDataURL('image/jpeg', .9); a.result = null; a.error = '';
  renderAvaPanel();
}
async function aiCreate() {
  const draft = state.draft, a = draft.ai;
  if (a.busy || !a.source) return; // never double-submit: every generation is billable
  a.busy = true; a.error = ''; renderAvaPanel();
  aiCtrl = new AbortController();
  const ctrl = aiCtrl, timer = setTimeout(() => ctrl.abort(), 90000);
  let image = null, error = '';
  try {
    const res = await fetch('api/avatar', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ image: a.source, consent: true, style: 'digital-traveler' }), signal: ctrl.signal });
    const body = await res.json().catch(() => ({}));
    if (!res.ok || !body.image) throw new Error(I18N.lang === 'ar' || !body.error ? tr('Your 3D traveler could not be created. Please try again.') : body.error);
    image = body.image;
  } catch (e) {
    error = e.name === 'AbortError' ? tr('This is taking too long. Please try again, or choose another option.') : e.message;
  } finally { clearTimeout(timer); clearInterval(aiTicker); if (aiCtrl === ctrl) aiCtrl = null; }
  if (state.draft !== draft) return; // the kiosk was reset meanwhile: drop the result
  a.busy = false;
  if (!image) { a.error = error; if (draft.tab === 'ai') renderAvaPanel(); else toast(error); return; }
  const img = new Image();
  img.onload = () => {
    if (state.draft !== draft) return;
    a.result = image;
    if (draft.tab === 'ai') { draft.avatar = { kind: 'photo', img, ai: true }; renderAvaPanel(); toast(tr('Your 3D traveler is ready.')); }
    else toast(tr('Your 3D traveler is ready — open the AI 3D Traveler tab to use it.'));
  };
  img.onerror = () => { if (state.draft !== draft) return; a.error = tr('The avatar could not be displayed. Please try again.'); if (draft.tab === 'ai') renderAvaPanel(); };
  img.src = image;
}
function aiCancel() { if (aiCtrl) { aiCtrl.abort(); aiCtrl = null; } clearInterval(aiTicker); }

function validateDraft() {
  const d = state.draft, errors = {};
  d.name = cleanText(d.name, 50); d.email = cleanText(d.email, 80); d.org = cleanText(d.org, 50);
  if (d.name.length < 2) errors.name = _t('Please enter your name (at least 2 characters).');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email)) errors.email = _t('Please enter a valid email address.');
  if (ppSaveMode() === 'required' && !d.save) errors.save = _t('Please agree to save your passport to create it.');
  d.errors = errors; return !Object.keys(errors).length;
}
function buildPassport(prev) {
  const d = state.draft, j = state.journey, saved = (prev && prev.saved) || null;
  return {
    name: d.name, email: d.email, org: d.org, avatar: { ...d.avatar }, journey: j,
    number: (prev && prev.number) || j.code, date: (prev && prev.date) || new Date(),
    saved, saveError: null, qrText: journeyLink(j, saved)
  };
}

/* ---------- saving the passport with SAS (only when the visitor ticks the box) ----------
   POST /api/passports creates it under the passport number and returns a private key; the QR code then carries
   both, so scanning it later opens the saved passport on the visitor's phone. Editing updates it; unticking deletes it. */
/* anonymous interaction counts for the staff page (no name, email or photo); never blocks the visitor */
function sendEvent(type, fields = {}) {
  if (!CONFIG.served) return;
  try { fetch('api/events', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ type, ...fields }), keepalive: true }).catch(() => {}); } catch { /* ignore */ }
}
const ppWantSave = () => ppSaveMode() === 'always' || (ppSaveMode() !== 'off' && state.draft.save);
function ppSaveMode() { const c = CONFIG.passport; return CONFIG.served && c && c.storage && c.storage.available ? c.save : 'off'; }
const ppDays = () => (CONFIG.passport && CONFIG.passport.retentionDays) || 180;
function consentBody() { return ' ' + tr('SAS keeps your name, email, organization, passport image (with your photo or avatar) and learning journey for {d} days, and the SAS booth team can see them. You can delete them at any time from your passport page on your phone.', { d: ppDays() }); }
function passportPayload(p) {
  const j = p.journey;
  return {
    ref: p.number, avatarSource: p.avatar && p.avatar.ai ? 'ai' : p.avatar && p.avatar.kind === 'photo' ? 'photo' : 'preset', consent: true, consentText: (ppSaveMode() === 'always' ? 'Saved automatically; the visitor was shown this notice before creating the passport: ' + tr('Your passport is saved so its QR code keeps working') + '.' : tr('Save my passport so I can open it again later') + '.') + consentBody() + (I18N.lang === 'ar' ? ' [shown in Arabic]' : ''),
    visitor: { name: p.name, email: p.email, org: p.org },
    journey: { track: j.primary.id, secondary: j.secondary ? j.secondary.id : null, level: j.level, summary: j.summary, source: j.source,
      stages: j.stages.map(s => ({ key: s.key, topic: s.topic, next: s.next, courses: s.courses.map(c => c.ref) })) },
    attended: state.attended, avatar: p.avatar.kind === 'photo' ? 'photo' : 'preset:' + p.avatar.id
  };
}
async function passportImage(p) {
  await fontsReady(); const cv = document.createElement('canvas'); drawPassport(cv, p);
  let url = ''; for (const q of [.88, .78, .66]) { url = cv.toDataURL('image/jpeg', q); if (url.length * .75 < 1400 * 1024) break; } // the server accepts up to 1.5 MB
  return url;
}
async function ppFetch(method, url, body, key) {
  const ctrl = new AbortController(), timer = setTimeout(() => ctrl.abort(), 20000);
  try {
    const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json', ...(key ? { 'X-Passport-Key': key } : {}) }, body: body ? JSON.stringify(body) : undefined, signal: ctrl.signal });
    const out = await res.json().catch(() => ({}));
    if (!res.ok) throw Object.assign(new Error(out.error || 'Saving failed'), { status: res.status });
    return out;
  } finally { clearTimeout(timer); }
}
let ppSync = Promise.resolve();
/* bring the saved copy in line with the passport on screen: create, update or delete it (one change at a time) */
function syncSavedPassport() {
  ppSync = ppSync.then(async () => {
    const p = state.passport; if (!p) return;
    const want = ppWantSave();
    try {
      if (want && !p.saved) {
        const image = await passportImage(p);
        for (let i = 0; ; i++) {
          try { const r = await ppFetch('POST', 'api/passports', { ...passportPayload(p), image }); p.saved = { ref: r.ref, key: r.key, expiresAt: r.expiresAt }; break; }
          catch (e) { if (e.status !== 409 || i >= 2) throw e; p.number = p.journey.code = newPassportNumber(); } // number already taken: draw another
        }
      } else if (want && p.saved) {
        await ppFetch('PUT', 'api/passports/' + p.saved.ref, { ...passportPayload(p), image: await passportImage(p) }, p.saved.key);
      } else if (!want && p.saved) {
        await ppFetch('DELETE', 'api/passports/' + p.saved.ref, null, p.saved.key).catch(e => { if (e.status !== 404) throw e; });
        p.saved = null; toast(tr('Your saved passport was deleted.'));
      }
      p.saveError = null;
    } catch (e) {
      p.saveError = e.name === 'AbortError' ? 'The server took too long to answer.' : (e.message || 'Saving failed');
      toast(tr('Your passport couldn’t be saved. The QR code still opens your courses.'));
    }
    if (state.passport === p) { p.qrText = journeyLink(p.journey, p.saved); refreshPassportViews(); }
  });
  return ppSync;
}
function newPassportNumber() { const a = new Uint32Array(1); crypto.getRandomValues(a); return 'CFT-' + a[0].toString(36).toUpperCase().slice(-5).padStart(5, '0'); }
function refreshPassportViews() {
  ['ppCanvasWiz', 'ppCanvasView'].forEach(id => { const cv = $('#' + id); if (!cv) return; const wrap = cv.closest('.passport-wrap'); if (id === 'ppCanvasWiz') { wrap.innerHTML = passportPreviewHTML(id) + `<div class="pp-side">${passportActionsHTML(true)}${ppFeatureHTML()}</div>`; hydrateIcons(wrap); paintPassport($('#' + id)); return; } wrap.innerHTML = passportPreviewHTML(id) + passportActionsHTML(id === 'ppCanvasWiz'); hydrateIcons(wrap); paintPassport($('#' + id)); });
}

/* ---------- passport rendering ---------- */
function rrect(x, a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }
function fitText(x, text, maxW, size, weight, family, min = 16) {
  let s = size; x.font = `${weight} ${s}px ${family}`;
  while (x.measureText(text).width > maxW && s > min) { s -= 2; x.font = `${weight} ${s}px ${family}`; }
  let t = text; while (x.measureText(t).width > maxW && t.length > 3) t = t.slice(0, -2) + '…';
  return t;
}
const FB = '"Inter Variable", Inter, "Segoe UI", sans-serif', FA = '"Noto Kufi Arabic", "Segoe UI", Tahoma, sans-serif';
const FM = '"OCR-B", "OCRB", "OCR B Std", "Courier New", "Liberation Mono", "DejaVu Sans Mono", Consolas, monospace';
function spacing(x, v) { if ('letterSpacing' in x) x.letterSpacing = v; }
/* The passport is an identity page in the TD3 passport format (landscape, about 16:10), drawn on
   one canvas so the preview and the downloaded PNG are the same image. Light-blue security paper
   throughout; navy only for text and small marks. */
const PP = { W: 1600, H: 1000, S: 1.5, paper: '#E5F3FF', pattern: '#B5D9F5', line: '#8FC5EF', ink: '#102B53', accent: '#438FCB' };
const LEVEL_AR = { Explorer: 'مستكشف', Practitioner: 'ممارس', Innovator: 'مبتكر' };
const isArabic = s => /[\u0600-\u06ff]/.test(s);
function ppOffscreen(w, h) { const c = document.createElement('canvas'); c.width = Math.ceil(w * PP.S); c.height = Math.ceil(h * PP.S); const o = c.getContext('2d'); o.scale(PP.S, PP.S); return [c, o]; }
function ppPaper(x, R) {
  const { W, H } = PP;
  x.fillStyle = PP.paper; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 12000; i++) { x.fillStyle = R() < .55 ? 'rgba(16,43,83,.03)' : 'rgba(255,255,255,.55)'; x.fillRect(R() * W, R() * H, .9, .9); } // paper grain
  x.lineWidth = .7; // security fibres
  for (let i = 0; i < 40; i++) {
    const a = R() * W, b = R() * H, ang = R() * Math.PI * 2, len = 9 + R() * 16;
    x.strokeStyle = `rgba(67,143,203,${(.14 + R() * .18).toFixed(2)})`;
    x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(a + Math.cos(ang + .7) * len * .6, b + Math.sin(ang + .7) * len * .6, a + Math.cos(ang) * len, b + Math.sin(ang) * len); x.stroke();
  }
}
/* the fine interlaced wave mesh of passport security paper */
function ppWaves(x, alpha = 1) {
  const { W, H } = PP; x.lineWidth = .7;
  for (let f = 0; f < 2; f++) {
    x.strokeStyle = f ? `rgba(143,197,239,${.42 * alpha})` : `rgba(181,217,245,${.8 * alpha})`;
    for (let i = -3; i < H / 13 + 3; i++) {
      x.beginPath();
      for (let px = 0; px <= W; px += 5) { const py = i * 13 + (f ? -1 : 1) * (6.5 * Math.sin(px / 44 + i * .52) + 4 * Math.sin(px / 210 + i * .11)); px ? x.lineTo(px, py) : x.moveTo(px, py); }
      x.stroke();
    }
  }
}
/* guilloché rosette: interlaced wave rings around a centre */
function ppRosette(x, cx, cy, bands, color, lw = .65) {
  x.strokeStyle = color; x.lineWidth = lw;
  bands.forEach(([r0, amp, n, copies]) => {
    for (let k = 0; k < copies; k++) {
      x.beginPath();
      for (let s = 0; s <= 1440; s++) { const t = s / 1440 * Math.PI * 2, r = r0 + amp * Math.sin(n * t + k * Math.PI * 2 / copies); const px = cx + r * Math.cos(t), py = cy + r * Math.sin(t); s ? x.lineTo(px, py) : x.moveTo(px, py); }
      x.closePath(); x.stroke();
    }
  });
}
function ppBorder(x) {
  const { W, H } = PP, o = 22, i = 40, mid = (o + i) / 2, amp = (i - o) / 2 - 3, e = o + 16;
  x.strokeStyle = PP.line; x.lineWidth = 1.4; rrect(x, o, o, W - 2 * o, H - 2 * o, 16); x.stroke();
  x.lineWidth = .9; rrect(x, i, i, W - 2 * i, H - 2 * i, 8); x.stroke();
  x.strokeStyle = 'rgba(67,143,203,.5)'; x.lineWidth = .65;
  for (const ph of [0, Math.PI]) {
    for (const y of [mid, H - mid]) { x.beginPath(); for (let px = e; px <= W - e; px += 1.5) { const py = y + amp * Math.sin(px / 6 + ph); px === e ? x.moveTo(px, py) : x.lineTo(px, py); } x.stroke(); }
    for (const X of [mid, W - mid]) { x.beginPath(); for (let py = e; py <= H - e; py += 1.5) { const px = X + amp * Math.sin(py / 6 + ph); py === e ? x.moveTo(px, py) : x.lineTo(px, py); } x.stroke(); }
  }
}
function ppMicro(x, text, a, b, w) {
  x.font = `600 7px ${FB}`; x.fillStyle = 'rgba(67,143,203,.8)'; spacing(x, '.5px'); x.textAlign = 'left'; x.direction = 'ltr';
  let s = text; while (x.measureText(s + text).width < w) s += text;
  x.fillText(s, a, b); spacing(x, '0px');
}
/* watermark: the SAS mark, printed in pale blue */
function ppFalcon(x, cx, cy, h, alpha) {
  const logo = ORG_MARK; if (!logo || !logo.complete || !logo.naturalWidth) return;
  const w = h * logo.naturalWidth / logo.naturalHeight;
  const [c, o] = ppOffscreen(w, h);
  o.drawImage(logo, 0, 0, w, h);
  o.globalCompositeOperation = 'source-in'; o.fillStyle = PP.accent; o.fillRect(0, 0, w, h);
  x.save(); x.globalAlpha = alpha; x.drawImage(c, cx - w / 2, cy - h / 2, w, h); x.restore();
}
/* Dubai skyline as an engraved line illustration (local units: base at y = 0, up is negative) */
function ppSkylineShapes() {
  const R = (a, b, h) => [[a, 0], [a, -h], [b, -h], [b, 0]];
  const burj = []; const tiers = [[34, 70], [28, 140], [22, 210], [16, 275], [11, 335], [7, 385], [4, 425], [1.6, 480]], cx = 400;
  burj.push([cx - 34, 0]); let y = 0; tiers.forEach(([hw, top]) => { burj.push([cx - hw, -y], [cx - hw, -top]); y = top; }); burj.push([cx, -500]);
  for (let t = tiers.length - 1; t >= 0; t--) { const [hw, top] = tiers[t], bot = t ? tiers[t - 1][1] : 0; burj.push([cx + hw, -top], [cx + hw, -bot]); }
  const sail = [[658, 0], [658, -218], [664, -218]]; for (let s = 0; s <= 24; s++) { const v = 1 - s / 24; sail.push([666 + 60 * (1 - Math.pow(v, 1.6)), -205 * v]); }
  const step = (a, b, h, h2, inset) => [[a, 0], [a, -h], [a + inset, -h], [a + inset, -h2], [b - inset, -h2], [b - inset, -h], [b, -h], [b, 0]];
  return {
    polys: [R(0, 26, 46), step(30, 66, 96, 112, 7), [[47, -112], [47, -136], [49, -136], [49, -112]], R(70, 86, 64), R(160, 182, 74), step(184, 200, 52, 60, 3),
      [[205, 0], [205, -150], [225, -186], [245, -150], [245, 0]], [[252, 0], [252, -120], [268, -150], [284, -120], [284, 0]], step(292, 324, 70, 88, 6), R(330, 350, 54),
      burj, [[450, 0], [450, -128], [482, -146], [482, 0]], R(505, 556, 10), R(574, 600, 162), [[578, -162], [587, -176], [596, -162]], step(604, 640, 92, 104, 8), R(644, 654, 40),
      sail, step(736, 770, 46, 54, 6), R(774, 800, 34)],
    frame: [[90, 0, 150, -122], [101, -10, 139, -110]], ring: [530, -62, 32, 46, 11]
  };
}
function ppSkyline(x, x0, base, s, alpha) {
  const { W, H } = PP, sh = ppSkylineShapes(), P = ([a, b]) => [x0 + a * s, base + b * s];
  const [c, o] = ppOffscreen(W, H);
  o.fillStyle = '#000';
  sh.polys.forEach(poly => { o.beginPath(); poly.forEach((pt, i) => { const [a, b] = P(pt); i ? o.lineTo(a, b) : o.moveTo(a, b); }); o.closePath(); o.fill(); });
  o.beginPath(); sh.frame.forEach(([a1, b1, a2, b2]) => { const [p1, q1] = P([a1, b1]), [p2, q2] = P([a2, b2]); o.rect(p1, q2, p2 - p1, q1 - q2); }); o.fill('evenodd');
  const [rx, ry, rw, rh, th] = sh.ring, [mx, my] = P([rx, ry]); o.lineWidth = th * s; o.strokeStyle = '#000'; o.beginPath(); o.ellipse(mx, my, rw * s, rh * s, 0, 0, 7); o.stroke();
  // engrave: keep only horizontal hairlines inside the silhouettes (one path: source-in clears outside each stroke)
  o.globalCompositeOperation = 'source-in'; o.strokeStyle = PP.accent; o.lineWidth = .9; o.beginPath();
  for (let yy = base - 540 * s; yy <= base; yy += 3.4) { o.moveTo(x0 - 10, yy); o.lineTo(x0 + 820 * s, yy); }
  o.stroke();
  x.save(); x.globalAlpha = alpha; x.drawImage(c, 0, 0, W, H); x.restore();
  // outlines, as in an engraving
  x.strokeStyle = `rgba(67,143,203,${(alpha * 1.15).toFixed(2)})`; x.lineWidth = .8;
  sh.polys.forEach(poly => { x.beginPath(); poly.forEach((pt, i) => { const [a, b] = P(pt); i ? x.lineTo(a, b) : x.moveTo(a, b); }); x.stroke(); });
  x.beginPath(); sh.frame.forEach(([a1, b1, a2, b2]) => { const [p1, q1] = P([a1, b1]), [p2, q2] = P([a2, b2]); x.rect(p1, q2, p2 - p1, q1 - q2); }); x.stroke();
  x.beginPath(); x.ellipse(mx, my, (rw + th / 2) * s, (rh + th / 2) * s, 0, 0, 7); x.stroke(); x.beginPath(); x.ellipse(mx, my, (rw - th / 2) * s, (rh - th / 2) * s, 0, 0, 7); x.stroke();
  // waterline and a few ripples
  x.lineWidth = .9; x.beginPath(); x.moveTo(x0 - 16 * s, base); x.lineTo(x0 + 816 * s, base); x.stroke();
  x.lineWidth = .6;
  [[5, 0, 1], [10, .08, .86], [15, .2, .64]].forEach(([dy, inset, len]) => {
    x.beginPath(); const a = x0 + 800 * s * inset, b = a + 800 * s * len * (1 - inset);
    for (let px = a; px <= b; px += 2) { const py = base + dy + 1.2 * Math.sin(px / 5); px === a ? x.moveTo(px, py) : x.lineTo(px, py); }
    x.stroke();
  });
}
function ppArcText(x, text, r, size, bottom) {
  x.font = `700 ${size}px ${FB}`; spacing(x, '0px'); x.textAlign = 'center';
  const ws = [...text].map(ch => x.measureText(ch).width + size * .18), total = ws.reduce((a, b) => a + b, 0) / r;
  let ang = -total / 2;
  [...text].forEach((ch, i) => {
    const da = ws[i] / r, mid = ang + da / 2; x.save();
    if (bottom) { x.rotate(-mid); x.translate(0, r); x.fillText(ch, 0, size * .35); }
    else { x.rotate(mid); x.translate(0, -r); x.fillText(ch, 0, size * .35); }
    x.restore(); ang += da;
  });
}
/* ink stamps are drawn on their own layer, then lightly speckled so they look stamped, not printed */
function ppInk(w, h, draw, R) {
  const [c, o] = ppOffscreen(w, h);
  o.fillStyle = PP.accent; o.strokeStyle = PP.accent; draw(o);
  o.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < w * h / 55; i++) { o.fillStyle = `rgba(0,0,0,${(.25 + R() * .6).toFixed(2)})`; o.fillRect(R() * w, R() * h, .5 + R() * 1.6, .5 + R() * 1.6); }
  return c;
}
function ppLevelStamp(x, cx, cy, level, R) {
  const r = 90, size = 2 * r + 12;
  const c = ppInk(size, size, o => {
    o.translate(size / 2, size / 2);
    o.lineWidth = 3; o.beginPath(); o.arc(0, 0, r, 0, 7); o.stroke();
    o.lineWidth = 1.2; o.beginPath(); o.arc(0, 0, r - 7, 0, 7); o.stroke(); o.beginPath(); o.arc(0, 0, r - 31, 0, 7); o.stroke();
    ppArcText(o, 'AGENTIC AI PASSPORT', r - 19, 12, false); ppArcText(o, 'ENDORSEMENT · SAS', r - 19, 12, true);
    o.textAlign = 'center'; spacing(o, '1px'); o.fillText(fitText(o, level.toUpperCase(), 2 * (r - 31) - 18, 16, 800, FB, 10), 0, 4); spacing(o, '0px');
    o.font = `600 15px ${FA}`; o.direction = 'rtl'; o.fillText(LEVEL_AR[level] || '', 0, 28); o.direction = 'ltr';
    o.lineWidth = 1; o.beginPath(); o.moveTo(-24, -16); o.lineTo(24, -16); o.stroke();
    o.font = `700 9px ${FB}`; spacing(o, '1.5px'); o.fillText('LEVEL', 0, -24); spacing(o, '0px');
  }, R);
  x.save(); x.translate(cx, cy); x.rotate(-.17); x.globalAlpha = .6; x.drawImage(c, -size / 2, -size / 2, size, size); x.restore();
}
function ppSessionStamp(x, cx, cy, session, date, R) {
  const w = 330, h = 116;
  const c = ppInk(w, h, o => {
    o.lineWidth = 2.6; rrect(o, 3, 3, w - 6, h - 6, 10); o.stroke(); o.lineWidth = 1; rrect(o, 10, 10, w - 20, h - 20, 6); o.stroke();
    o.textAlign = 'center'; o.font = `800 14px ${FB}`; spacing(o, '2.5px'); o.fillText('SESSION ATTENDED', w / 2, 34); spacing(o, '0px');
    o.fillText(fitText(o, session.title, w - 44, 17, 700, FB, 11), w / 2, 62);
    o.font = `700 13px ${FB}`; spacing(o, '2px'); o.fillText(date, w / 2, 88); spacing(o, '0px');
  }, R);
  x.save(); x.translate(cx, cy); x.rotate(.06); x.globalAlpha = .55; x.drawImage(c, -w / 2, -h / 2, w, h); x.restore();
}
function g2Gold(y, h) { const g = document.createElement('canvas').getContext('2d').createLinearGradient(0, y, 0, y + h); G50_STOPS.forEach(([o, c]) => g.addColorStop(o, c)); return g; }
/* commemorative stamp for SAS's 50th anniversary: navy ring and lettering, SAS logo, 50 YEARS in gold, SINCE 1976 */
function ppFiftyStamp(x, cx, cy, R) {
  const r = 108, ink = 'rgba(16,43,83,.86)';
  x.save(); x.translate(cx, cy); x.rotate(-.05);
  // postal cancel lines running out to the right
  x.strokeStyle = 'rgba(16,43,83,.5)'; x.lineWidth = 2;
  for (let k = 0; k < 5; k++) { x.beginPath(); for (let t = 0; t <= 150; t += 3) { const yy = -46 + k * 23 + Math.sin(t / 15) * 6; t ? x.lineTo(r + 8 + t, yy) : x.moveTo(r + 8, yy); } x.stroke(); }
  // paper disc so the stamp reads cleanly over the security print
  x.fillStyle = 'rgba(240,248,255,.9)'; x.beginPath(); x.arc(0, 0, r, 0, 7); x.fill();
  x.strokeStyle = ink; x.lineWidth = 4; x.beginPath(); x.arc(0, 0, r, 0, 7); x.stroke();
  x.lineWidth = 1.5; x.beginPath(); x.arc(0, 0, r - 9, 0, 7); x.stroke(); x.beginPath(); x.arc(0, 0, r - 40, 0, 7); x.stroke();
  x.fillStyle = ink; ppArcText(x, 'SAS AI LEARNING PASSPORT', r - 24, 13, false); ppArcText(x, 'SINCE 1976', r - 24, 15, true);
  // SAS logo, the geometric 50 and YEARS, centred as one group inside the inner ring
  const logo = ORG_LOGO, lw = 70, lh = logo && logo.naturalWidth ? lw * logo.naturalHeight / logo.naturalWidth : 29;
  const mh = 44, mw = mh * 1.52, gapA = 7, gapB = 7, yh = 11, top = -(lh + gapA + mh + gapB + yh) / 2;
  if (logo && logo.complete && logo.naturalWidth) x.drawImage(logo, -lw / 2, top, lw, lh);
  const my = top + lh + gapA, sc = mh / 100;
  x.save(); x.translate(-mw / 2, my); x.scale(sc, sc);
  const g = x.createLinearGradient(0, 0, 53, 100); G50_STOPS.forEach(([o, c]) => g.addColorStop(o, c));
  x.fillStyle = g; x.fill(new Path2D(G50.five)); x.fill(new Path2D(G50.zero), 'evenodd');
  x.fillStyle = 'rgba(255,247,220,.22)'; G50.light.forEach(d => x.fill(new Path2D(d)));
  x.fillStyle = 'rgba(61,42,7,.2)'; G50.shade.forEach(d => x.fill(new Path2D(d)));
  x.restore();
  x.fillStyle = g2Gold(my + mh + gapB, yh); x.textAlign = 'center'; x.font = `800 ${yh + 3}px ${FB}`; spacing(x, '2.5px'); x.fillText('YEARS', 1.5, my + mh + gapB + yh); spacing(x, '0px');
  x.restore();
}
/* ICAO biometric (e-passport) symbol */
function ppChip(x, a, b, w, h) {
  const cy = b + h / 2, r = h * .22;
  x.strokeStyle = PP.ink; x.lineWidth = 2.2; rrect(x, a, b, w, h, 3); x.stroke();
  x.beginPath(); x.moveTo(a, cy - r); x.lineTo(a + w, cy - r); x.moveTo(a, cy + r); x.lineTo(a + w, cy + r); x.stroke();
  x.beginPath(); x.arc(a + w / 2, cy, r, 0, 7); x.stroke();
}
/* two 44-character lines in the passport machine-readable style (a keepsake: not a valid travel-document MRZ) */
/* the passport is a bilingual document: its data fields are always printed in English, whatever the kiosk language */
const ppLevelEn = j => DATA_EN.levels[j.level];
function passportMRZ(p) {
  const j = p.journey;
  const latin = s => String(s || '').toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Z ]/g, ' ').trim().split(/\s+/).filter(Boolean);
  const nm = latin(p.name), name = nm.length > 1 ? nm[nm.length - 1] + '<<' + nm.slice(0, -1).join('<') : (nm[0] || 'VISITOR');
  const d = p.date, ymd = String(d.getFullYear()).slice(2) + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0');
  const num = p.number.replace(/[^A-Za-z0-9]/g, '').toUpperCase().padEnd(9, '<').slice(0, 9);
  const l1 = ('P<ARE' + name).padEnd(44, '<').slice(0, 44);
  const l2 = (num + '<' + ymd + '<' + ppLevelEn(j).toUpperCase().slice(0, 3) + '<' + latin(j.primary.id).join('').slice(0, 12) + '<<SAS').padEnd(44, '<').slice(0, 44);
  return [l1, l2];
}
function drawPassport(cv, p) {
  const { W, H, S } = PP, j = p.journey, R = rng(hashStr(p.number || 'passport'));
  cv.width = W * S; cv.height = H * S;
  const x = cv.getContext('2d'); x.setTransform(S, 0, 0, S, 0, 0); x.clearRect(0, 0, W, H);
  x.save(); rrect(x, 0, 0, W, H, 26); x.clip();
  // security paper: grain, fibres, wave mesh, rosettes, watermarks
  ppPaper(x, R);
  ppWaves(x);
  ppRosette(x, 820, 520, [[150, 16, 30, 6], [215, 20, 40, 6], [282, 14, 52, 5]], 'rgba(143,197,239,.32)');
  ppRosette(x, 1338, 400, [[95, 12, 22, 6], [160, 18, 34, 6], [228, 14, 46, 5]], 'rgba(143,197,239,.55)');
  ppRosette(x, 245, 405, [[120, 14, 28, 5], [190, 16, 38, 5]], 'rgba(143,197,239,.35)');
  ppFalcon(x, 1362, 372, 350, .2);
  ppSkyline(x, 1000, 800, .69, .3);
  ppBorder(x);
  // header: SAS logo (left) and biometric symbol (right), on the same paper
  const logo = ORG_LOGO;
  let tx = 60;
  if (logo && logo.complete && logo.naturalWidth) { const lh = 84, lw = lh * logo.naturalWidth / logo.naturalHeight; x.drawImage(logo, 60, 56, lw, lh); tx = 60 + lw; }
  // title: a thin rule after the logo, then AI LEARNING PASSPORT in the passport's navy ink
  x.fillStyle = 'rgba(16,43,83,.55)'; x.fillRect(tx + 34, 66, 2.5, 64);
  x.fillStyle = PP.ink; x.textAlign = 'left'; x.direction = 'ltr'; x.font = `800 54px ${FB}`; spacing(x, '.5px');
  x.fillText('AI LEARNING PASSPORT', tx + 70, 118); spacing(x, '0px');
  ppChip(x, 1478, 96, 56, 38);
  ppMicro(x, 'AI LEARNING PASSPORT · SAS · GITEX GLOBAL 2026 · DUBAI · جواز التعلّم بالذكاء الاصطناعي · ', 60, 168, W - 120);
  // labels: English / Arabic, in the order passports print them
  const label = (en, ar, a, b) => {
    x.textAlign = 'left'; x.direction = 'ltr'; x.fillStyle = 'rgba(16,43,83,.68)';
    x.font = `600 15px ${FB}`; spacing(x, '1.2px'); x.fillText(en, a, b); const w = x.measureText(en).width; spacing(x, '0px');
    x.fillText(' / ', a + w, b); const s = x.measureText(' / ').width;
    x.font = `500 15px ${FA}`; x.direction = 'rtl'; x.fillText(ar, a + w + s, b); x.direction = 'ltr';
  };
  const value = (t, a, b, size, maxW, weight = 600, track = 0) => {
    const ar = isArabic(t); x.direction = ar ? 'rtl' : 'ltr'; x.textAlign = 'left'; x.fillStyle = PP.ink; spacing(x, ar ? '0px' : track + 'px');
    x.fillText(fitText(x, t, maxW, size, weight, ar ? FA : FB, 16), a, b); spacing(x, '0px'); x.direction = 'ltr';
  };
  /* long names and organisations shrink a little, then wrap onto a second line, as passports print them */
  const valueWrap = (t, a, b, size, maxW, weight, track, minSize, lineSize) => {
    const ar = isArabic(t), fam = ar ? FA : FB; spacing(x, ar ? '0px' : track + 'px');
    for (let sz = size; sz >= minSize; sz -= 2) { x.font = `${weight} ${sz}px ${fam}`; if (x.measureText(t).width <= maxW) { value(t, a, b, sz, maxW, weight, track); return; } }
    x.font = `${weight} ${lineSize}px ${fam}`;
    const words = t.split(/\s+/); let l1 = '';
    while (words.length && x.measureText((l1 ? l1 + ' ' : '') + words[0]).width <= maxW) l1 += (l1 ? ' ' : '') + words.shift();
    if (!l1) l1 = words.shift();
    spacing(x, '0px');
    value(l1, a, b - lineSize * .45, lineSize, maxW, weight, track); value(words.join(' '), a, b + lineSize * .62, lineSize, maxW, weight, track);
  };
  const C0 = 520, C1 = 870, C2 = 1060;
  label('Type', 'النوع', C0, 206); value('P', C0, 242, 28, 120, 700);
  label('Country Code', 'رمز الدولة', 670, 206); value('ARE', 670, 242, 28, 160, 700, 2);
  label('Passport No.', 'رقم الجواز', C2 - 120, 206); value(p.number, C2 - 120, 242, 28, 300, 700, 2.5);
  // portrait (photo or avatar) with a thin border and the security print running across it
  const px = 62, py = 190, pw = 414, ph = 530;
  x.save(); rrect(x, px, py, pw, ph, 16); x.clip(); drawAvatar(x, p.avatar, px, py, pw, ph);
  ppWaves(x, .14); x.restore();
  x.strokeStyle = PP.line; x.lineWidth = 2; rrect(x, px, py, pw, ph, 16); x.stroke();
  x.strokeStyle = 'rgba(143,197,239,.6)'; x.lineWidth = 1; rrect(x, px - 6, py - 6, pw + 12, ph + 12, 20); x.stroke();
  // identity details
  label('Name', 'الاسم', C0, 306); valueWrap(isArabic(p.name) ? p.name : p.name.toUpperCase(), C0, 350, 40, 610, 700, 1, 32, 28);
  label('Organization', 'الجهة', C0, 402); valueWrap(p.org ? (isArabic(p.org) ? p.org : p.org.toUpperCase()) : '—', C0, 440, 28, 610, 600, .5, 24, 22);
  label('Learning Track', 'المسار التعليمي', C0, 492); value(byId(DATA_EN.tracks, j.primary.id).title.toUpperCase(), C0, 530, 28, 610, 600, .5);
  label('Level', 'المستوى', C0, 582); value(ppLevelEn(j).toUpperCase(), C0, 620, 28, 300, 700, 2);
  const dt = p.date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase();
  label('Date of Issue', 'تاريخ الإصدار', C1, 582); value(dt, C1, 620, 28, 300, 600, 1.5);
  label('Issuing Authority', 'جهة الإصدار', C0, 672); value('SAS', C0, 710, 28, 300, 700, 2);
  // endorsements: the level, and the session attended when there is one
  const att = state.attended ? byId(DATA_EN.sessions, state.attended) : null;
  if (att) ppSessionStamp(x, 1345, 655, att, dt, R);
  // machine-readable zone on a calmer strip of the same paper
  x.fillStyle = 'rgba(229,243,255,.62)'; x.fillRect(41, 840, W - 82, H - 881);
  ppFiftyStamp(x, 985, 748, R); // over the top of the machine-readable strip, as stamps land on real passports
  ppMicro(x, 'SAS · AI LEARNING · ', 60, 830, 760);
  x.textAlign = 'right'; x.fillStyle = PP.accent; x.font = `600 12px ${FB}`; spacing(x, '1.6px'); x.fillText('KEEPSAKE · NOT AN OFFICIAL TRAVEL OR IDENTITY DOCUMENT', W - 60, 832); spacing(x, '0px'); x.textAlign = 'left';
  const mrz = passportMRZ(p), pitch = (W - 128) / 44;
  x.fillStyle = PP.ink; x.font = `600 45px ${FM}`; x.textAlign = 'center';
  mrz.forEach((line, r) => [...line].forEach((ch, i) => x.fillText(ch, 64 + pitch * (i + .5), 897 + r * 52)));
  x.textAlign = 'left';
  x.restore();
  // page edge
  x.strokeStyle = 'rgba(67,143,203,.35)'; x.lineWidth = 1.5; rrect(x, .75, .75, W - 1.5, H - 1.5, 26); x.stroke();
}
function fontsReady() {
  const l = Promise.all([ORG_LOGO, ORG_MARK].map(i => i.decode ? i.decode().catch(() => {}) : null));
  // canvas text only uses fonts that are already loaded, so ask for the passport's fonts explicitly
  const f = document.fonts ? Promise.all([document.fonts.ready, document.fonts.load(`600 32px ${FA}`, 'جواز'), document.fonts.load(`700 20px ${FB}`, 'A')]).catch(() => {}) : null;
  return Promise.race([Promise.all([f, l]), wait(1500)]);
}
function paintPassport(cv) {
  if (!cv || !state.passport) return;
  const qr = cv.parentNode && cv.parentNode.querySelector('.pp-qr-code');
  if (qr) { const x = qr.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, qr.width, qr.height); try { QR.draw(x, QR.encode(state.passport.qrText), 0, 0, qr.width); } catch (e) { qr.closest('.pp-qr').hidden = true; } }
  drawPassport(cv, state.passport); fontsReady().then(() => { if (document.contains(cv) && state.passport) drawPassport(cv, state.passport); });
}
/* the passport page, with its QR code beside it rather than printed on the page */
function passportPreviewHTML(id) {
  return `<div class="pp-preview"><canvas class="passport-canvas" id="${id}" aria-label="${esc(tr('Your AI Learning Passport: {n}, {t}, {l} level', { n: state.passport.name, t: state.journey.primary.title, l: state.journey.levelName }))}"></canvas>
    ${ppQrHTML(state.passport)}</div>`;
}
function ppQrHTML(p) {
  const until = p.saved && p.saved.expiresAt ? new Date(p.saved.expiresAt).toLocaleDateString(LOCALE(), { day: 'numeric', month: 'long', year: 'numeric' }) : '';
  const [title, line, label] = (p.saved ? [_t('Scan to keep your passport'), _t('Opens your saved passport and courses on your phone. Bookmark the page or save the image to come back any time.'), _t('QR code that opens your saved passport')]
    : p.saveError ? [_t('Scan for your courses'), _t('Your passport couldn’t be saved, but this code still opens your course list on your phone.'), _t('QR code that opens your course list')]
    : [_t('Scan for your courses'), _t('Opens your personalised course list on your phone.'), _t('QR code that opens your course list')]).map(x => tr(x));
  return `<div class="pp-qr"><canvas class="pp-qr-code" width="320" height="320" role="img" aria-label="${esc(label)}"></canvas><div><b>${title}</b><span>${line}</span><span class="pp-qr-no">${tr('Passport no. {n}', { n: esc(p.number) })}${p.saved ? ' · ' + tr('saved until {d}', { d: esc(until) }) : ''}</span></div></div>`;
}
/* SAS 50th anniversary mark: a custom geometric "50" (paths, not font glyphs), 152 x 100 units.
   The 5 has a slanted top bar, a leaning stem and a faceted bowl; the 0 is an eight-sided faceted ring.
   Facet shading gives the metallic finish without any glow. Used by the header emblem, the feature and the stamp. */
const G50 = {
  five: 'M14 0H70L64 16H29L27 38H46L62 46L70 60V74L62 90L46 100H6L0 84H42L52 78V58L42 54H8Z',
  zero: 'M98 0H136L152 18V82L136 100H98L82 82V18Z M104 16L98 22V78L104 84H130L136 78V22L130 16Z',
  light: ['M14 0H70L64 16H29Z', 'M98 0H136L130 16H104Z', 'M82 18L98 0L104 16L98 22Z'],
  shade: ['M62 46L70 60V74L62 90L52 78V58Z', 'M136 22L152 18V82L136 78Z', 'M130 84L136 78L152 82L136 100H98L104 84Z']
};
const G50_STOPS = [[0, '#fff1c2'], [.34, '#e6c066'], [.58, '#b4852c'], [.8, '#efd387'], [1, '#9a6f22']];
/* ---------- SAS 50th anniversary (final passport screen only) ---------- */
/* the anniversary feature's crystal 50 is transparent artwork made from the approved reference. The passport stamp draws its own mark. */
function gold50SVG(kind) {
  return `<img class="gold50 ${kind}" src="assets/sas50-crystal.webp" alt="50" decoding="async" draggable="false">`;
}
function ppFeatureHTML() {
  return `<div class="pp-fifty" aria-label="${esc(tr('50 years of SAS'))}"><div class="pf-mark">${gold50SVG('feature')}<div class="pf-years">${tr('Years of SAS')}</div></div><span class="pf-div"></span>
    <div class="pf-tag"><span>${tr('Trusted Analytics.')}</span><span>${tr('Real-World Impact.')}</span><span>${tr('A Bold AI Future.')}</span></div></div>`;
}
/* flowing blue and gold data-particle waves along the bottom of the final screen (static: drawn once per size) */
function drawPassportWaves() {
  const cv = $('#ppWaves'), box = cv && cv.parentElement; if (!cv || !box) return;
  const W = box.clientWidth, H = Math.round(box.clientHeight * .42); if (!W || !H) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2); cv.width = W * dpr; cv.height = H * dpr; cv.style.height = H + 'px';
  const x = cv.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, W, H);
  const rtl = document.documentElement.dir === 'rtl';
  const wave = (amp, freq, phase, yBase, color, rows, gap, size, fromX) => {
    for (let r = 0; r < rows; r++) for (let px = fromX; px <= W; px += gap) {
      const t = (px - fromX) / (W - fromX), fade = Math.sin(Math.PI * Math.min(1, t * 1.15)) ** 1.4;
      const y = yBase + Math.sin(px * freq + phase + r * .22) * amp * (.4 + t) - r * 3.2;
      const a = (.1 + .68 * fade) * (1 - r / rows);
      if (a < .02) continue;
      x.fillStyle = color.replace('A', a.toFixed(3)); x.fillRect(rtl ? W - px : px, y, size, size);
    }
  };
  const start = W * .38;
  wave(H * .16, .006, .4, H * .72, 'rgba(55,141,245,A)', 14, 5, 1.6, start);
  wave(H * .12, .0075, 2.1, H * .8, 'rgba(98,217,237,A)', 8, 6, 1.3, start + W * .05);
  wave(H * .1, .0068, 1.2, H * .66, 'rgba(232,197,111,A)', 9, 6, 1.5, start + W * .12);
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(4,16,32,1)'); g.addColorStop(.35, 'rgba(4,16,32,0)');
  x.globalCompositeOperation = 'destination-out'; x.fillStyle = g; x.fillRect(0, 0, W, H); x.globalCompositeOperation = 'source-over';
}
function passportActionsHTML(inWizard) {
  const go = inWizard ? `<span class="pp-go">${ic('chevR')}</span>` : '';
  const intro = inWizard
    ? tr('Your AI Learning Passport for {t} at {l} level. Download it, preview the QR destination or see yourself on the big screen.', { t: `<b>${esc(state.journey.primary.title)}</b>`, l: `<b>${esc(state.journey.levelName)}</b>` })
    : tr('Your Agentic AI Passport for {t} at {l} level. Download it, preview the QR destination or see yourself on the big screen.', { t: `<b>${esc(state.journey.primary.title)}</b>`, l: `<b>${esc(state.journey.levelName)}</b>` });
  return `<div class="glass pp-actions"><div class="eyebrow">${ic(inWizard ? 'send' : 'check')} ${tr('Passport ready')}</div><h3>${tr('Welcome, {n}!', { n: esc(state.passport.name.split(' ')[0]) })}</h3><p>${intro}</p>
    <button class="btn btn-primary" data-action="pp-download">${ic('download')} ${tr('Download Passport')}${go}</button>
    <button class="btn btn-ghost" data-action="pp-view-journey">${ic('journey')} ${tr('View My Learning Journey')}${go}</button>
    <button class="btn ${inWizard ? 'btn-ghost' : 'btn-gold'}" data-action="bs-confirm">${ic('screen')} ${tr('Show on Big Screen')}${go}</button>
    <button class="btn btn-ghost" data-action="qr-open">${ic('qr')} ${tr('Preview QR Destination')}${go}</button>
    <p class="small pp-note" style="margin:.3rem 0 0">${state.passport.saved ? tr('Saved with SAS · scan the QR code to keep it on your phone · you can delete it there') : tr('Keepsake · kept in this kiosk’s memory only · cleared on reset')}</p></div>`;
}
function downloadPassport() {
  if (!state.passport) return;
  const fail = () => toast(tr('Image export isn’t available in this browser — please take a photo of the screen instead.'));
  fontsReady().then(() => {
    try {
      const cv = document.createElement('canvas'); drawPassport(cv, state.passport);
      if (!cv.toBlob) { fail(); return; }
      cv.toBlob(b => {
        if (!b) { fail(); return; }
        const url = URL.createObjectURL(b), a = document.createElement('a');
        a.href = url; a.download = `AI-Learning-Passport-${state.passport.name.replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'Visitor'}.png`;
        document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 5000);
        toast(tr('Passport saved as a PNG image.'));
      }, 'image/png');
    } catch (e) { fail(); }
  });
}

/* =====================================================================
   MY AI JOURNEY VIEW
   ===================================================================== */
function renderJourney() {
  const j = state.journey, root = $('#journeyRoot');
  if (!j) {
    root.innerHTML = `<div class="glass journey-hero"><div><div class="eyebrow">${ic('journey')} ${tr('My AI Journey')}</div><h2>${tr('Shape your {a} future', { a: `<span>${tr('Agentic AI')}</span>` })}</h2><p>${tr('Answer three quick questions about your role, experience and interests. Your AI agent will build a personalised roadmap — then create your Agentic AI Passport and see yourself on the big screen.')}</p>
      <div class="modal-actions"><button class="btn btn-gold" data-action="start-journey">${ic('spark')} ${tr('Start Your AI Journey')}</button><button class="btn btn-ghost" data-action="nav" data-view="tracks">${tr('Browse learning tracks')}</button></div></div>
      <div class="stage-preview">${[[_t('Discover'), _t('Explore a topic and visit a demo')], [_t('Learn'), _t('Resources and a live session')], [_t('Practice'), _t('A hands-on lab or exercise')], [_t('Innovate'), _t('Your practical next step')]].map(([a, b], i) => `<div><span class="stage-num" style="margin-bottom:.6rem">${i + 1}</span><b>${tr(a)}</b><span>${tr(b)}</span></div>`).join('')}</div></div>`;
    return;
  }
  root.innerHTML = `<div class="view-head"><div><div class="eyebrow">${ic('journey')} ${tr('My AI Journey')}</div><h2>${tr('Your Learning Roadmap')}</h2></div><div class="chips"><button class="btn btn-ghost btn-sm" data-action="start-journey">${ic('reset')} ${tr('Edit my answers')}</button></div></div>
    <div class="glass profile-bar">${journeySummaryHTML(j)}</div>
    <div style="margin-top:1rem">${roadmapHTML(j)}</div>
    ${state.passport ? `<div class="passport-wrap">${passportPreviewHTML('ppCanvasView')}${passportActionsHTML(false)}</div>` :
      `<div class="cta-banner"><div class="dialog-ic" style="margin:0">${ic('passport')}</div><div><h3>${tr('Create Your Agentic AI Passport')}</h3><p>${tr('Add your name and a photo or avatar to get a downloadable passport with a personalised QR code.')}</p></div><button class="btn btn-gold" data-action="wiz-passport-open">${ic('passport')} ${tr('Create Passport')}</button></div>`}`;
  if (state.passport) paintPassport($('#ppCanvasView'));
}

/* =====================================================================
   BIG SCREEN EXPERIENCE (~8 s)
   ===================================================================== */
const bigscreen = (() => {
  let cv, x, W, H, raf = 0, t0 = 0, P = [], timers = [];
  const api = { playing: false };
  function build() {
    const r = rng(42), m = Math.min(W, H); P = [];
    const rings = [.2, .27, .35, .44, .55, .68];
    rings.forEach((rr, k) => { const n = 14 + k * 7; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + k * .4, sa = r() * Math.PI * 2, sd = Math.max(W, H) * (.7 + r() * .4); P.push({ k, a, rad: rr * m * (1 + (r() - .5) * .08), sx: W / 2 + Math.cos(sa) * sd, sy: H / 2 + Math.sin(sa) * sd, gold: (i + k) % 7 === 0 }); } });
  }
  function frame(now) {
    const t = (now - t0) / 1000; x.clearRect(0, 0, W, H);
    const g = x.createRadialGradient(W / 2, H * .42, 0, W / 2, H * .42, Math.max(W, H) * .7); g.addColorStop(0, 'rgba(20,70,170,.55)'); g.addColorStop(1, 'rgba(1,4,13,1)'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    const fade = t > 7.1 ? Math.max(0, 1 - (t - 7.1) / .8) : 1, e = 1 - Math.pow(1 - Math.min(1, t / 2.4), 3), cy = H * .36;
    const pos = P.map(p => { const a = p.a + t * .06 * (p.k % 2 ? 1 : -1), tx = W / 2 + Math.cos(a) * p.rad * 1.25, ty = cy + Math.sin(a) * p.rad * .9; return [p.sx + (tx - p.sx) * e, p.sy + (ty - p.sy) * e, p.gold]; });
    const md = Math.min(W, H) * .11; x.lineWidth = 1;
    for (let i = 0; i < pos.length; i++) for (let j = i + 1; j < pos.length; j++) { const dx = pos[i][0] - pos[j][0], dy = pos[i][1] - pos[j][1]; if (Math.abs(dx) > md || Math.abs(dy) > md) continue; const d = Math.hypot(dx, dy); if (d < md) { x.strokeStyle = `rgba(90,190,255,${(1 - d / md) * .45 * fade})`; x.beginPath(); x.moveTo(pos[i][0], pos[i][1]); x.lineTo(pos[j][0], pos[j][1]); x.stroke(); } }
    pos.forEach(p => { x.fillStyle = p[2] ? `rgba(205,209,218,${fade})` : `rgba(150,220,255,${.9 * fade})`; x.beginPath(); x.arc(p[0], p[1], p[2] ? 2.6 : 1.8, 0, 7); x.fill(); });
    if (t > .9 && t < 3.4) { const s = (t - .9) / 2.5; x.strokeStyle = `rgba(82,163,255,${(1 - s) * .8})`; x.lineWidth = 2; x.beginPath(); x.arc(W / 2, cy, s * Math.max(W, H) * .7, 0, 7); x.stroke(); }
    if (t > 2.4 && t < 4) { const s = (t - 2.4) / 1.6; x.fillStyle = `rgba(255,255,255,${(1 - s) * .12})`; x.fillRect(0, 0, W, H); }
    raf = requestAnimationFrame(frame);
  }
  api.play = () => {
    const p = state.passport; if (!p) return;
    cv = $('#bsCanvas'); x = cv.getContext('2d');
    const o = $('#bigscreen');
    $('#bsImg').src = avatarCanvas(p.avatar, 512).toDataURL('image/png');
    const nm = $('#bsName'); nm.innerHTML = '';
    const latin = /^[\u0000-ɏ\s'.-]+$/.test(p.name);
    (latin ? Array.from(p.name) : [p.name]).forEach((ch, i) => { const s = document.createElement('span'); s.textContent = ch === ' ' ? ' ' : ch; s.style.animationDelay = (2.6 + i * (latin ? .055 : 0)) + 's'; nm.appendChild(s); });
    $('#bsTrack').textContent = `${p.journey.primary.title} · ${p.journey.levelName}`;
    $('#bsBrand').innerHTML = `<div class="logo-plate clear"><img src="assets/sas-logo-light.png" alt=""></div><span>${tr('AGENTIC AI: UNLEASH YOUR AGENT · GITEX 2026')}</span>`;
    o.classList.remove('play', 'out'); void o.offsetWidth; o.classList.add('open', 'play');
    api.playing = true; updateGlobe();
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5); W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0);
    build(); t0 = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(frame);
    timers.push(setTimeout(() => o.classList.add('out'), 7200), setTimeout(api.stop, 8000));
    setTimeout(() => $('.bs-skip').focus({ preventScroll: true }), 50);
  };
  api.stop = () => { timers.forEach(clearTimeout); timers = []; cancelAnimationFrame(raf); raf = 0; const o = $('#bigscreen'); o.classList.remove('open', 'play', 'out'); $('#bsImg').removeAttribute('src'); $('#bsName').innerHTML = ''; api.playing = false; updateGlobe(); };
  return api;
})();
function confirmDialog({ icon = 'alert', title, text, ok, onOk }) {
  $('#confirmBox').innerHTML = `<div class="dialog-ic">${ic(icon)}</div><h3 id="confirmTitle">${esc(title)}</h3><p>${esc(text)}</p><div class="modal-actions"><button class="btn btn-ghost" data-action="confirm-cancel">${tr('Cancel')}</button><button class="btn btn-gold" data-action="confirm-ok" data-autofocus>${esc(ok)}</button></div>`;
  confirmDialog.onOk = onOk; showOverlay('confirm');
}

/* =====================================================================
   LANGUAGE — English / Arabic (right to left). One switch changes the whole kiosk, Fekra included; a reset goes back
   to the starting language (KIOSK_DEFAULT_LANG, or ?lang=ar in the address).
   ===================================================================== */
let START_LANG = 'en';
function applyStatic(root = document) {
  $$('[data-i18n]', root).forEach(el => { el.textContent = tr(el.dataset.i18n); });
  $$('[data-i18n-aria]', root).forEach(el => el.setAttribute('aria-label', tr(el.dataset.i18nAria)));
  $$('[data-i18n-title]', root).forEach(el => el.setAttribute('title', tr(el.dataset.i18nTitle)));
  $$('[data-i18n-placeholder]', root).forEach(el => el.setAttribute('placeholder', tr(el.dataset.i18nPlaceholder)));
  const h = $('#homeTitle'); if (h) h.innerHTML = tr('Unleash Your {t}', { t: `<span>${tr('Agent')}</span>` });
  const w = $('#wizTitle'); if (w) w.innerHTML = tr('START YOUR {a}', { a: `<span>${tr('AI JOURNEY')}</span>` });
  const other = I18N.lang === 'ar' ? 'en' : 'ar', hint = tr(other === 'ar' ? 'Switch to Arabic' : 'Switch to English');
  $$('[data-action="lang"]').forEach(b => { b.textContent = other === 'ar' ? 'العربية' : 'English'; b.lang = other; b.title = hint; b.setAttribute('aria-label', hint); });
}
/* the journey's titles follow the language; its sentences were written in the language it was made in (rules-made ones are rewritten) */
function relocalizeJourney() {
  const j = state.journey; let plan = j.plan, lang = j.lang;
  if (j.source === 'rules' && j.lang !== I18N.lang) {
    const again = RULES.buildRulesPlan(j.profile, rulesCtx());
    const same = again.primaryTrack === plan.primaryTrack && again.stages.every((st, i) => st.courseIds.join() === plan.stages[i].courseIds.join() && st.experienceId === plan.stages[i].experienceId);
    if (same) { plan = { ...plan, summary: again.summary, stages: plan.stages.map((st, i) => ({ ...st, topic: again.stages[i].topic, why: again.stages[i].why, nextStep: again.stages[i].nextStep })) }; lang = I18N.lang; }
  }
  const nj = hydratePlan(plan, j.profile, j.source); nj.code = j.code; nj.lang = lang;
  state.journey = nj;
  if (state.passport) { state.passport.journey = nj; state.passport.qrText = journeyLink(nj, state.passport.saved); }
}
function setLang(lang, opts = {}) {
  lang = lang === 'ar' ? 'ar' : 'en';
  const changed = lang !== I18N.lang;
  I18N.setLang(lang);
  DATA = lang === 'ar' ? CONTENT_AR : DATA_EN; CATALOG = lang === 'ar' ? CATALOG_AR : CATALOG_EN;
  document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  applyStatic();
  if (!changed && !opts.force) return;
  if (state.journey) relocalizeJourney();
  if (!opts.fromFekra && window.fekraSetLang) window.fekraSetLang(lang);
  if (opts.render === false) return;
  renderNav();
  ['experiencesRoot', 'industriesRoot', 'newsRoot', 'demosRoot', 'tracksRoot', 'sessionsRoot', 'journeyRoot', 'aboutRoot'].forEach(id => { $('#' + id).innerHTML = ''; });
  if (state.view !== 'fekra' && RENDER[state.view]) RENDER[state.view]();
  if (state.wizard.open && state.wizard.step !== 3) renderWizard();
  if (!$('#chatLog .msg.user')) chatWelcome(); else setSuggestions(state.chat.follow);
  NEWS.html = ''; renderTicker(); tickClock();
}
window.kioskSetLang = (lang, opts) => setLang(lang, opts);

/* =====================================================================
   RESET + INACTIVITY
   ===================================================================== */
function resetExperience(silent) {
  stopCamera(); aiCancel(); bigscreen.stop();
  ['modal', 'confirm', 'idle'].forEach(hideOverlay);
  $('#wizard').classList.remove('open');
  const keepView = state.view;
  state = freshState(); buildSchedule();
  if (I18N.lang !== START_LANG) { setLang(START_LANG, { render: false, fromFekra: true }); renderNav(); NEWS.html = ''; renderTicker(); tickClock(); } // the next visitor starts in the kiosk's own language
  $('#chatInput').value = ''; chatWelcome();
  $('#fileInput').value = '';
  ['experiencesRoot', 'industriesRoot', 'newsRoot', 'demosRoot', 'tracksRoot', 'sessionsRoot', 'journeyRoot', 'aboutRoot'].forEach(id => { $('#' + id).innerHTML = ''; });
  if (window.fekraReset) window.fekraReset(); // Fekra keeps its conversation only in the page
  navigate('home');
  if (!silent) toast(tr('Experience reset — all visitor data cleared. Ready for the next visitor!'));
  return keepView;
}
let lastActivity = Date.now();
['pointerdown', 'keydown', 'wheel', 'touchstart', 'input'].forEach(ev => document.addEventListener(ev, () => { lastActivity = Date.now(); if ($('#idle').classList.contains('open')) hideOverlay('idle'); }, { passive: true, capture: true }));
const isPristine = () => !state.journey && !state.passport && !state.wizard.open && !state.wizard.role && !state.wizard.experience && !state.wizard.interests.length && !state.draft.name && !state.attended && $('#chatLog').querySelectorAll('.msg.user').length === 0 && !(window.fekraHasWork && window.fekraHasWork());
function idleTick() {
  if (bigscreen.playing) { lastActivity = Date.now(); return; }
  let IDLE_WARN = CONFIG.idleWarnSeconds, IDLE_RESET = CONFIG.idleResetSeconds;
  // writing up an idea takes longer than browsing: Fekra gets a longer allowance while it holds work
  if (state.view === 'fekra' && CONFIG.fekra && window.fekraHasWork && window.fekraHasWork()) { IDLE_RESET = Math.max(IDLE_RESET, CONFIG.fekra.idleResetSeconds || 0); IDLE_WARN = IDLE_RESET - (CONFIG.idleResetSeconds - CONFIG.idleWarnSeconds); }
  const idle = (Date.now() - lastActivity) / 1000;
  if (isPristine()) {
    if (idle >= IDLE_RESET && (state.view !== 'home' || $('#modal').classList.contains('open') || state.chat.busy)) { resetExperience(true); lastActivity = Date.now(); }
    return;
  }
  if (idle >= IDLE_RESET) { resetExperience(true); lastActivity = Date.now(); toast(tr('Session cleared after inactivity. Welcome to Agentic AI: Unleash Your Agent!')); }
  else if (idle >= IDLE_WARN) { $('#idleCount').textContent = Math.ceil(IDLE_RESET - idle); if (!$('#idle').classList.contains('open')) showOverlay('idle'); }
}

/* =====================================================================
   ACTIONS (event delegation — every button maps to one entry here)
   ===================================================================== */
let toastTimer = 0;
function toast(msg) { const t = $('#toast'); t.innerHTML = ic('info') + '<span></span>'; t.querySelector('span').textContent = msg; t.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 3600); }
const ACTIONS = {
  nav: d => { hideOverlay('modal'); if (state.wizard.open) closeWizard(); navigate(d.view); },
  'start-journey': () => { hideOverlay('modal'); openWizard(); },
  'open-industry': d => { state.industry = d.id; renderIndustries(); const sc = $('#view-industries .view-scroll'); if (sc) sc.scrollTop = 0; },
  'close-industry': () => { state.industry = null; renderIndustries(); },
  personalize: d => openWizard({ trackId: d.id }),
  'open-track': d => openTrack(d.id), 'open-course': d => openCourse(d.id), 'open-demo': d => openDemo(d.id), 'open-session': d => openSession(d.id), 'open-news': d => openNews(d.id),
  'close-modal': () => hideOverlay('modal'),
  ask: d => { const label = d.label || tr(d.q); if (d.inchat) { sendQuestion(d.q, label); return; } hideOverlay('modal'); if (state.wizard.open) closeWizard(); if (state.view !== 'ask') navigate('ask'); sendQuestion(d.q, label); },
  'chat-clear': () => chatWelcome(),
  lang: () => setLang(I18N.lang === 'ar' ? 'en' : 'ar'),
  mic: () => toast(tr('Voice input isn’t enabled in this demo — please type your question or tap a suggestion.')),
  reset: () => resetExperience(false),
  'idle-continue': () => { lastActivity = Date.now(); hideOverlay('idle'); },
  'news-filter': d => { state.newsFilter = d.filter; if (d.clear) { state.newsQuery = ''; $('#newsSearch').value = ''; } renderNewsResults(); },
  'track-filter': d => { state.trackFilter = d.filter; renderTracks(); },
  'session-filter': d => { state.sessionFilter = d.filter; renderSessionList(); },
  'zone-filter': d => { state.zoneFilter = state.zoneFilter === d.zone ? null : d.zone; renderSessionList(); },
  'mark-attended': d => { state.attended = state.attended === d.id ? null : d.id; if (state.attended) sendEvent('session_attended', { session: d.id }); if (state.passport && state.passport.saved) syncSavedPassport(); toast(state.attended ? tr('Session added to your Agentic AI Passport.') : tr('Session removed from your passport.')); openSession(d.id); if (state.view === 'sessions') renderSessionList(); if (state.view === 'journey') renderJourney(); },
  'wiz-close': () => closeWizard(),
  'wiz-role': d => { state.wizard.role = d.id; wizRefreshSelection(); },
  'wiz-exp': d => { state.wizard.experience = d.id; wizRefreshSelection(); },
  'wiz-interest': d => { const a = state.wizard.interests, i = a.indexOf(d.id); if (i >= 0) a.splice(i, 1); else a.push(d.id); wizRefreshSelection(); },
  'wiz-clear-interests': () => { state.wizard.interests.length = 0; wizRefreshSelection(); },
  'wiz-next': () => { if (state.wizard.role && state.wizard.experience) wizGo(2); },
  'wiz-back': () => wizGo(1),
  'wiz-generate': () => { if (state.wizard.interests.length) wizGo(3); },
  'wiz-edit': () => wizGo(1),
  'wiz-save': () => { closeWizard(); navigate('journey'); toast(tr('Your learning journey is ready.')); },
  'wiz-passport': () => wizGo(5),
  'wiz-passport-open': () => openWizard({ step: 5 }),
  'wiz-step': d => wizGo(+d.id),
  'wiz-done': () => { resetExperience(true); toast(tr('Thank you! Your passport is ready on your phone. Ready for the next visitor.')); }, // public kiosk: clear everything for the next visitor
  'ava-tab': d => { state.draft.tab = d.id; if (d.id === 'ai' && state.draft.ai.result && !(state.draft.avatar.kind === 'photo' && state.draft.avatar.ai)) { const img = new Image(); img.onload = () => { state.draft.avatar = { kind: 'photo', img, ai: true }; updateAvaPreview(); }; img.src = state.draft.ai.result; } $$('.tab').forEach(t => { const on = t.dataset.id === d.id; t.classList.toggle('active', on); t.setAttribute('aria-selected', on); }); renderAvaPanel(); },
  'ava-pick': d => { state.draft.avatar = { kind: 'preset', id: d.id }; $$('.ava-opt').forEach(b => b.classList.toggle('sel', b.dataset.id === d.id)); updateAvaPreview(); },
  'ava-upload': () => $('#fileInput').click(),
  'cam-start': () => startCamera(),
  'cam-stop': () => renderAvaPanel(),
  'cam-capture': () => capturePhoto(),
  'ai-create': () => aiCreate(),
  'ai-retake': () => { const a = state.draft.ai; a.source = null; a.result = null; a.error = ''; if (state.draft.avatar.ai) state.draft.avatar = { kind: 'preset', id: 'orbit' }; renderAvaPanel(); },
  'pp-generate': async (d, btn) => {
    if (!validateDraft()) { renderPassportForm(); const f = $('.field.err input, .pp-consent.err input'); if (f) f.focus(); return; }
    state.passport = buildPassport(state.passport);
    if (ppWantSave() || state.passport.saved) {
      if (btn) { btn.disabled = true; btn.innerHTML = `<span class="spinner" aria-hidden="true"></span> ${tr('Saving your passport…')}`; }
      await syncSavedPassport();
      if (state.wizard.step !== 5) return; // the visitor left meanwhile
    }
    wizGo(6);
  },
  'pp-download': () => downloadPassport(),
  'pp-view-journey': () => { if (state.wizard.open) closeWizard(); navigate('journey'); setTimeout(() => { const r = $('#journeyRoot .roadmap'); if (r) r.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'start' }); }, 80); },
  'qr-open': () => openQRDest(),
  'bs-confirm': () => confirmDialog({ icon: 'screen', title: tr('Show on the big screen?'), text: state.passport.avatar.kind === 'photo' && !state.passport.avatar.ai ? tr('Your name (“{n}”) and your photo will be displayed full-screen for about 8 seconds and may be visible to people nearby. Nothing is recorded or saved.', { n: state.passport.name }) : tr('Your name (“{n}”) and your avatar will be displayed full-screen for about 8 seconds and may be visible to people nearby. Nothing is recorded or saved.', { n: state.passport.name }), ok: tr('Yes, show me'), onOk: () => { bigscreen.play(); sendEvent('big_screen_shown'); } }),
  'bs-skip': () => bigscreen.stop(),
  'confirm-ok': () => { const fn = confirmDialog.onOk; confirmDialog.onOk = null; hideOverlay('confirm'); if (fn) fn(); },
  'confirm-cancel': () => { confirmDialog.onOk = null; hideOverlay('confirm'); }
};
document.addEventListener('click', e => {
  const el = e.target.closest('[data-action]');
  if (!el) { if (e.target.id === 'modal') hideOverlay('modal'); else if (e.target.id === 'confirm') ACTIONS['confirm-cancel'](); return; }
  if (el.disabled) return;
  const fn = ACTIONS[el.dataset.action]; if (fn) { e.preventDefault(); fn(el.dataset, el, e); }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    if (bigscreen.playing) bigscreen.stop();
    else if ($('#confirm').classList.contains('open')) ACTIONS['confirm-cancel']();
    else if ($('#modal').classList.contains('open')) hideOverlay('modal');
    else if (state.wizard.open && state.wizard.step !== 3) closeWizard();
  } else if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('g[data-action]')) { e.preventDefault(); e.target.dispatchEvent(new MouseEvent('click', { bubbles: true })); }
});
$('#fileInput').addEventListener('change', e => { handleFile(e.target.files && e.target.files[0]); e.target.value = ''; });
document.addEventListener('visibilitychange', updateGlobe);

/* =====================================================================
   INIT
   ===================================================================== */
/* news ticker: the latest headlines crawl across the top; each one opens its story */
/* news ticker: live headlines from GET /api/news (publishers' feeds, read server-side by server/news.js).
   The curated sample headlines in content.js appear only when the app runs without the server or
   no live or cached headlines exist; they are labelled as samples. */
const NEWS = { data: null, loading: CONFIG.served, timer: 0, html: '' };
const fmtNewsDate = (iso, lang) => { const d = new Date(iso), o = { day: 'numeric', month: 'short', timeZone: CONFIG.eventTimezone || undefined }; if (d.getFullYear() !== new Date().getFullYear()) o.year = 'numeric'; return d.toLocaleDateString(lang === 'ar' ? 'ar-AE' : 'en-GB', o); };
const fmtNewsUpdated = iso => { const d = new Date(iso), tz = CONFIG.eventTimezone || undefined, same = d.toLocaleDateString('en-GB', { timeZone: tz }) === new Date().toLocaleDateString('en-GB', { timeZone: tz }); return d.toLocaleString(LOCALE(), { ...(same ? {} : { day: 'numeric', month: 'short' }), hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: tz }); };
function tickerHTML() {
  const live = NEWS.data && NEWS.data.items && NEWS.data.items.length ? NEWS.data : null;
  if (live) {
    const note = live.status === 'live' && live.updatedAt ? `<span class="tk-note tk-note-live">${tr('Live feed · updated {t}', { t: esc(fmtNewsUpdated(live.updatedAt)) })}</span>`
      : `<span class="tk-note">${tr('Cached headlines')}${live.updatedAt ? ' · ' + tr('last update {t}', { t: esc(fmtNewsUpdated(live.updatedAt)) }) : ''}</span>`;
    return hidden => `<div class="tk-run"${hidden ? ' aria-hidden="true"' : ''}>${live.items.map(n => `<a class="tk-item tk-live" href="${esc(n.url)}" target="_blank" rel="noopener noreferrer" lang="${n.lang === 'ar' ? 'ar' : 'en'}" dir="${n.lang === 'ar' ? 'rtl' : 'ltr'}"${hidden ? ' tabindex="-1"' : ''}><span class="tk-cat tk-b-${esc(n.bucket)}">${esc(n.label)}</span><span class="tk-h">${esc(n.title)}</span><span class="tk-meta">${esc(n.source)} · <time datetime="${esc(n.publishedAt)}">${esc(fmtNewsDate(n.publishedAt, n.lang))}</time></span></a><i class="tk-sep" aria-hidden="true"></i>`).join('')}${note}<i class="tk-sep" aria-hidden="true"></i></div>`;
  }
  if (NEWS.loading) return hidden => `<div class="tk-run"${hidden ? ' aria-hidden="true"' : ''}><span class="tk-note tk-note-wait">${tr('Loading the latest headlines…')}</span><i class="tk-sep" aria-hidden="true"></i></div>`;
  const items = [...DATA.news].sort((a, b) => a.days - b.days);
  return hidden => `<div class="tk-run"${hidden ? ' aria-hidden="true"' : ''}>${items.map(n => `<button class="tk-item" data-action="open-news" data-id="${n.id}"${hidden ? ' tabindex="-1"' : ''}><span class="tk-cat">${esc(tr(CAT_LABEL[n.cat]))}</span>${esc(n.title)}</button><i class="tk-sep" aria-hidden="true"></i>`).join('')}${DATA.meta.newsIsSample ? `<span class="tk-note">${tr('Sample headlines')}</span><i class="tk-sep" aria-hidden="true"></i>` : ''}</div>`;
}
// a constant reading speed whatever the screen size or number of headlines
function tickerPace() { const track = $('#tickerTrack'), run = track.firstElementChild; if (!run) return; const w = run.getBoundingClientRect().width, rem = parseFloat(getComputedStyle(document.documentElement).fontSize); if (w) track.style.animationDuration = `${(w / (rem * 4.6)).toFixed(1)}s`; }
function renderTicker() {
  const run = tickerHTML(), html = run(false) + run(true);
  if (html === NEWS.html) return; // unchanged: keep the crawl running smoothly
  NEWS.html = html; $('#tickerTrack').innerHTML = html; tickerPace();
}
function initTicker() {
  renderTicker();
  new ResizeObserver(tickerPace).observe($('#tickerTrack'));
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(tickerPace);
  loadNews();
}
/* the server refreshes its feeds every NEWS_REFRESH_MINUTES; the kiosk asks for the current result well within that */
async function loadNews() {
  clearTimeout(NEWS.timer);
  if (!CONFIG.served) { NEWS.loading = false; renderTicker(); return; }
  let next = 10 * 60000;
  const ctrl = new AbortController(), t = setTimeout(() => ctrl.abort(), 10000);
  try {
    const res = await fetch('api/news', { cache: 'no-store', signal: ctrl.signal });
    const d = res.ok ? await res.json() : null;
    if (d && d.items && d.items.length) { NEWS.data = d; NEWS.loading = false; next = Math.min(10, d.refreshMinutes || 30) * 60000; }
    else if (d && d.status === 'loading') next = 20000; // the server is fetching its first headlines
    else { NEWS.loading = false; next = 5 * 60000; } // nothing live or cached yet: keep what is shown and try again
  } catch { NEWS.loading = false; next = 5 * 60000; } finally { clearTimeout(t); }
  renderTicker();
  NEWS.timer = setTimeout(loadNews, next);
}
function tickClock() {
  const d = new Date();
  const tz = CONFIG.eventTimezone || undefined;
  $('#clockTime').innerHTML = `${d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: tz })}<small>${String(d.getSeconds()).padStart(2, '0')}</small>`;
  $('#clockDate').textContent = d.toLocaleDateString(LOCALE(), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: tz });
}
async function loadRuntimeConfig() {
  if (!CONFIG.served) return;
  const ctrl = new AbortController(), timer = setTimeout(() => ctrl.abort(), 4000);
  try {
    const res = await fetch('api/config', { cache: 'no-store', signal: ctrl.signal });
    if (!res.ok) return;
    const c = await res.json();
    ['aiEnabled', 'aiTimeoutMs', 'publicBaseUrl', 'scheduleMode', 'eventTimezone', 'idleWarnSeconds', 'idleResetSeconds', 'fekra', 'passport', 'avatarAi', 'defaultLang'].forEach(k => { if (c[k] !== undefined) CONFIG[k] = c[k]; });
  } catch (e) { /* offline: keep defaults */ } finally { clearTimeout(timer); }
}
async function init() {
  await loadRuntimeConfig();
  const asked = new URLSearchParams(location.search).get('lang');
  START_LANG = asked === 'ar' || asked === 'en' ? asked : CONFIG.defaultLang === 'ar' ? 'ar' : 'en';
  setLang(START_LANG, { render: false, force: true });
  buildSchedule();
  renderNav();
  hydrateIcons(document);
  chatInit();
  globe.init();
  navigate('home');
  if (window.fekraBoot) window.fekraBoot(); // a saved-proposal link (#fekra=…) opens Fekra
  initTicker();
  tickClock(); setInterval(tickClock, 1000);
  setInterval(idleTick, 1000);
  setInterval(() => { if (state.view === 'sessions') renderSessionList(); }, 30000);
}
init();

