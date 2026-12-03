/* =====================================================================
   SAS GITEX 2026 KIOSK — FEATURED INDUSTRIES (pages)

   On this kiosk the four industries appear as a featured row at the top of AI Across Industries
   (hubSection(), placed by app.js above the official SAS industry catalogue); each opens its own page here.

   The hub (four industry cards) and each industry page: hero with verified headline
   statistics, then five sections (AI Today, Emerging Trends, Agentic AI, Global Success
   Stories, Future Outlook). All content comes from data/featured-industries.js (FEATURED_INDUSTRIES).

   Loaded before app.js; it uses app.js helpers ($, $$, esc, ic, I18N, REDUCED, QR,
   openModal, state) only inside functions, at run time. app.js calls
   FEAT_IND.render(root) from renderIndustries() while an industry is open.
   ===================================================================== */
(function () {
  'use strict';
  const D = window.FEATURED_INDUSTRIES;
  const VW = 1000, VH = 560; // the agentic diagrams are drawn in this box

  const S = { id: null, tab: 'today', step: 0, playing: true, agent: null, trend: null, filter: 'all', open: {}, story: null };
  let timer = 0, bound = null;

  const ar = () => I18N.lang === 'ar';
  const L = o => (o == null ? '' : typeof o === 'string' ? o : (ar() ? (o.ar || o.en) : o.en));
  const U = k => L(D.ui[k]);
  const fill = (s, p) => s.replace(/\{(\w+)\}/g, (_, k) => (k in p ? p[k] : '{' + k + '}'));
  const reduced = () => (typeof REDUCED !== 'undefined' && REDUCED);
  const byId = id => D.industries.find(i => i.id === id);
  const TABS = ['today', 'trends', 'agentic', 'stories', 'outlook'];
  const TAB_ICON = { today: 'spark', trends: 'radar', agentic: 'hub', stories: 'globe', outlook: 'rocket' };
  const MONTHS = { en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], ar: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'] };
  function fmtDate(d, short) {
    if (!d) return U('undated');
    const [y, m, day] = String(d).split('-').map(Number), M = MONTHS[ar() ? 'ar' : 'en'];
    if (!m) return String(y);
    const mm = short && !ar() ? M[m - 1].slice(0, 3) : M[m - 1];
    return day ? `${day} ${mm} ${y}` : `${mm} ${y}`;
  }
  const num = v => (Number.isInteger(v) ? String(v) : String(v)); // Latin digits in both languages, as the rest of the kiosk

  /* icons this page needs beyond the kiosk's own set (24×24, stroked like ic()) */
  const IC = {
    face: '<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3"/><circle cx="12" cy="10.5" r="3"/><path d="M7.8 17a4.8 4.8 0 0 1 8.4 0"/>',
    doc: '<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4M9.5 12h6M9.5 15.5h6M9.5 8.5h2.5"/>',
    precheck: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V2.8h6V4M8.5 13l2.3 2.3 4.7-4.7"/>',
    flow: '<path d="M3 7h12M11 3l4 4-4 4M21 17H9M13 13l-4 4 4 4"/>',
    stamp: '<path d="M9.5 3h5v4.5L13.4 11h-2.8L9.5 7.5z"/><path d="M5 14h14v3H5zM6 20.5h12"/>',
    phoneid: '<rect x="6" y="2.5" width="12" height="19" rx="2.5"/><circle cx="12" cy="9.5" r="2.2"/><path d="M8.9 14.8a3.6 3.6 0 0 1 6.2 0M10.5 18.5h3"/>',
    walk: '<path d="M4 20 9 4M20 20 15 4M12 5.5v2M12 10.5v2M12 15.5v2.5"/>',
    network: '<circle cx="5" cy="6" r="2"/><circle cx="19" cy="6" r="2"/><circle cx="12" cy="19" r="2"/><circle cx="12" cy="11" r="2"/><path d="M6.8 6.9l3.5 2.9M17.2 6.9l-3.5 2.9M12 13v4"/>',
    scale: '<path d="M12 3v18M7.5 21h9M5 6.5h14M5 6.5l-2.6 6a2.8 2.8 0 0 0 5.2 0zM19 6.5l-2.6 6a2.8 2.8 0 0 0 5.2 0z"/>',
    city: '<path d="M3 21h18M5 21V9.5l5-3V21M10 21V4l6 3.2V21M16 21v-8.5h3V21"/><path d="M7 12.5h1M7 15.5h1M12.5 9h1M12.5 12h1M12.5 15h1"/>',
    signal: '<rect x="8" y="2.5" width="8" height="15.5" rx="2.5"/><circle cx="12" cy="6.3" r="1.3"/><circle cx="12" cy="10.2" r="1.3"/><circle cx="12" cy="14.1" r="1.3"/><path d="M12 18v3.5"/>',
    storm: '<path d="M7 16a4.5 4.5 0 1 1 .9-8.9A5.5 5.5 0 0 1 18.5 9a3.5 3.5 0 0 1-.5 7"/><path d="M12.5 12.5l-2 4h3l-2 4"/>',
    tender: '<path d="M14 3H6v18h6"/><path d="M14 3l4 4v5"/><circle cx="17" cy="17.5" r="3.5"/><path d="M17 16v3M9 9h5M9 12.5h4"/>',
    server: '<rect x="4" y="3.5" width="16" height="7" rx="1.5"/><rect x="4" y="13.5" width="16" height="7" rx="1.5"/><path d="M8 7h.01M8 17h.01M12 7h4M12 17h4"/>',
    twin: '<path d="M9 6.5l5-3 5 3v6l-5 3-5-3z"/><path d="M9 6.5l5 3 5-3M14 9.5v6"/><path d="M5 11v5.5l5 3 2.5-1.5" stroke-dasharray="2 2"/>',
    bell: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
    baby: '<circle cx="12" cy="8.5" r="4.5"/><path d="M10.4 8.6h.01M13.6 8.6h.01M10.6 10.6c.8.6 2 .6 2.8 0"/><path d="M6 21c.5-3.5 3-5.5 6-5.5s5.5 2 6 5.5"/>',
    flowchart: '<rect x="3" y="3" width="7" height="5" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="16" width="7" height="5" rx="1"/><path d="M10 5.5h4M6.5 8v5.5h11V16"/>',
    gift: '<rect x="4" y="9" width="16" height="12" rx="1.5"/><path d="M3 9h18M12 9v12M12 9C10 5 6 5 6 7.5S10 9 12 9zM12 9c2-4 6-4 6-1.5S14 9 12 9z"/>',
    chart: '<path d="M4 20V4M4 20h16"/><path d="M7.5 15l4-4 3 3 5-6"/>',
    gate: '<path d="M4 21V8.5l8-5 8 5V21"/><path d="M9 21v-7h6v7M3 21h18"/>',
    wrench: '<path d="M15 4.5a4.5 4.5 0 0 0-5.6 5.8L3.6 16.1a2 2 0 0 0 2.8 2.8l5.8-5.8A4.5 4.5 0 0 0 18.5 8l-2.6 2.6-2.5-.4-.4-2.5L15.6 5z"/>',
    bag: '<rect x="5" y="7" width="14" height="13" rx="2"/><path d="M9 7V4.5h6V7M9.5 11v5M14.5 11v5M7.5 20v1.5M16.5 20v1.5"/>',
    tractor: '<path d="M3 16v-6h5l2-4h4v10"/><path d="M14 12h6.5v4"/><circle cx="7" cy="17" r="2.2"/><circle cx="17" cy="17" r="2.2"/>',
    ship: '<path d="M4 14h16l-2 5H6z"/><path d="M7 14V9.5h10V14M10 9.5V6h4v3.5"/><path d="M3 21.5c1.5 0 1.5-.8 3-.8s1.5.8 3 .8 1.5-.8 3-.8 1.5.8 3 .8 1.5-.8 3-.8 1.5.8 3 .8"/>',
    route: '<circle cx="6" cy="18" r="2"/><circle cx="18" cy="6" r="2"/><path d="M8 18h7a3.5 3.5 0 0 0 0-7H9a3.5 3.5 0 0 1 0-7h7"/>',
    truck: '<path d="M2.5 6h11v10h-11zM13.5 9.5h4l3 3.5V16h-7z"/><circle cx="6.5" cy="17.5" r="1.8"/><circle cx="16.5" cy="17.5" r="1.8"/>',
    crane: '<path d="M6 21V4h14M6 8.5 10.5 4M16 4v6M14 10h4v3h-4zM3 21h7"/>',
    drone: '<circle cx="5" cy="5" r="2.2"/><circle cx="19" cy="5" r="2.2"/><circle cx="5" cy="19" r="2.2"/><circle cx="19" cy="19" r="2.2"/><rect x="9" y="9" width="6" height="6" rx="1.5"/><path d="M6.6 6.6 9 9M17.4 6.6 15 9M6.6 17.4 9 15M17.4 17.4 15 15"/>',
    hub: '<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="8.5" stroke-dasharray="2.6 2.6"/><path d="M12 3.5V9M12 15v5.5M3.5 12H9M15 12h5.5"/>',
    pause: '<path d="M8.5 5v14M15.5 5v14"/>',
    prev: '<path d="M15 5l-7 7 7 7"/>',
    next: '<path d="M9 5l7 7-7 7"/>',
    qr: '<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 14h2v2M14 18h2v2M18 18h2v2"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>'
  };
  const icon = (name, cls = '') => (IC[name] ? `<svg class="ic ic-${name} ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[name]}</svg>` : ic(name, cls));

  /* ------------------------------------------------------------------ sources */
  const srcShort = id => { const s = D.sources[id]; if (!s) return ''; const p = L(s.publisher).split(/[,(،]/)[0].trim(); return `${p}${s.date ? ' · ' + fmtDate(s.date, true) : ''}`; };
  const srcBtn = (ids, cls = '') => `<span class="ind-srcs ${cls}">${ids.map(id => `<button class="ind-src" data-ind-src="${esc(id)}">${icon('link')}<span>${esc(srcShort(id))}</span></button>`).join('')}</span>`;
  function openSource(id) {
    const s = D.sources[id]; if (!s) return;
    const ind = byId(S.id) || D.industries[0];
    openModal({ colors: [ind.accent, '#1d6dff'], icon: 'globe', title: s.title, labels: `<span class="pill">${esc(U('source'))}</span><span class="pill">${esc(s.date ? fmtDate(s.date) : U('undated'))}</span>`, body: `
      <div><section><h4>${esc(U('source'))}</h4><dl class="kv"><dt>${esc(ar() ? 'الجهة' : 'Publisher')}</dt><dd>${esc(L(s.publisher))}</dd><dt>${esc(U('published'))}</dt><dd>${esc(s.date ? fmtDate(s.date) : U('undated'))}</dd></dl>
        <p class="small ind-check">${icon('check')} ${esc(fill(U('accessed'), { d: fmtDate(s.checked) }))}${s.check === 'index' ? ' · ' + esc(U('viaIndex')) : ''}</p></section></div>
      <div><div class="side-box course-qr"><h4>${esc(U('openSource'))}</h4><canvas id="indSrcQr" width="300" height="300" aria-label="${esc(s.url)}"></canvas><p class="small" dir="ltr">${esc(s.url.replace(/^https?:\/\//, ''))}</p><a class="btn btn-ghost btn-sm" href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${ic('arrow')} ${esc(U('openPage'))}</a></div>
        <p class="disclaimer">${ic('info')}<span>${esc(U('sourceDisclaimer'))}</span></p></div>` });
    const cv = document.getElementById('indSrcQr');
    try { const x = cv.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 300, 300); QR.draw(x, QR.encode(s.url), 0, 0, 300); }
    catch (e) { cv.replaceWith(Object.assign(document.createElement('p'), { textContent: s.url })); }
  }

  /* ------------------------------------------------------------------ hub */
  const credit = key => { const im = D.images[key]; return im && im.credit ? `${im.credit.author} · ${im.credit.license}` : ''; };
  function hubHTML() {
    return `<div class="xp xi ig">${expTabs()}
      ${pageHead(U('kicker'), U('hubTitle'), U('hubText'))}
      <div class="ig-grid">${D.industries.map((ind, i) => `
        <button class="ig-card" data-ind-open="${ind.id}" style="--acc:${ind.accent};--d:${i * 90}ms">
          <span class="ig-img" aria-hidden="true"><img src="${esc(D.images[ind.image].src)}" alt="" decoding="async"></span>
          <span class="ig-glow" aria-hidden="true"></span>
          <span class="ig-num" aria-hidden="true">${ind.num}</span>
          <span class="ig-body">
            <span class="ig-ic">${icon(ind.icon)}</span>
            <span class="ig-title">${esc(L(ind.title))}</span>
            <span class="ig-text">${esc(L(ind.tagline))}</span>
            <span class="ig-cta">${esc(U('explore'))} ${ic('arrow')}</span>
          </span>
        </button>`).join('')}</div>
      <p class="ig-credits">${icon('camera')} <span>${esc(U('photos'))}: ${D.industries.map(ind => esc(`${L(ind.title)}: ${credit(ind.image)}`)).join(' · ')} · Wikimedia Commons</span></p>
    </div>`;
  }

  /* ------------------------------------------------------------------ hero statistics */
  /* the featured row on this kiosk's AI Across Industries page */
  function hubSection() {
    if (!D) return '';
    return `<div class="ig-grid xf-grid">${D.industries.map((ind, i) => `
        <button class="ig-card" data-ind-open="${ind.id}" style="--acc:${ind.accent};--d:${i * 90}ms">
          <span class="ig-img" aria-hidden="true"><img src="${esc(D.images[ind.image].src)}" alt="" decoding="async"></span>
          <span class="ig-glow" aria-hidden="true"></span>
          <span class="ig-num" aria-hidden="true">${ind.num}</span>
          <span class="ig-body">
            <span class="ig-ic">${icon(ind.icon)}</span>
            <span class="ig-title">${esc(L(ind.title))}</span>
            <span class="ig-text">${esc(L(ind.tagline))}</span>
            <span class="ig-cta">${esc(U('explore'))} ${ic('arrow')}</span>
          </span>
        </button>`).join('')}</div>
      <p class="ig-credits">${icon('camera')} <span>${esc(U('photos'))}: ${D.industries.map(ind => esc(`${L(ind.title)}: ${credit(ind.image)}`)).join(' · ')} · Wikimedia Commons</span></p>`;
  }
  /* back to this kiosk's AI Across Industries page (featured row + SAS catalogue) */
  function toHub() { S.id = null; if (typeof renderIndustries === 'function') renderIndustries(); else if (bound) render(bound); }

  function statHTML(st, i) {
    const lab = `<p class="sv-label">${esc(L(st.label))}</p>`, src = srcBtn(st.src, 'sv-src');
    let vis = '';
    if (st.viz === 'ring') {
      const r = 42, c = 2 * Math.PI * r;
      vis = `<div class="sv-ring${st.tone === 'gold' ? ' gold' : ''}"><svg viewBox="0 0 100 100" aria-hidden="true"><circle class="sv-ring-bg" cx="50" cy="50" r="${r}"/><circle class="sv-ring-fg" cx="50" cy="50" r="${r}" style="--c:${c.toFixed(1)};--v:${(c * (1 - st.value / 100)).toFixed(1)}"/></svg><b><span data-count="${st.value}">${num(st.value)}</span><small>${esc(L(st.unit))}</small></b></div>`;
    } else if (st.viz === 'compare') {
      const max = Math.max(st.from, st.to);
      vis = `<div class="sv-cmp">${[['from', st.from], ['to', st.to]].map(([k, v]) => `<div class="sv-bar ${k}"><span class="sv-bar-l">${esc(L(st[k + 'Label']))}</span><span class="sv-bar-t"><i style="--w:${(v / max * 100).toFixed(1)}%"></i></span><b>${num(v)}${st.unit ? `<small>${esc(L(st.unit))}</small>` : ''}</b></div>`).join('')}</div>`;
    } else if (st.viz === 'dots') {
      const lit = st.lit || 0, soon = st.soon || 0;
      vis = `<div class="sv-dots-wrap"><b class="sv-big"><span data-count="${st.value}">${num(st.value)}</span></b><div class="sv-dots" aria-hidden="true">${Array.from({ length: st.value }, (_, k) => `<i class="${k < lit ? 'on' : k < lit + soon ? 'soon' : ''}" style="--k:${k}"></i>`).join('')}</div></div>
        ${st.legend ? `<p class="sv-legend">${st.legend.map((l, k) => `<span><i class="${['on', 'soon', ''][k]}"></i>${esc(L(l))}</span>`).join('')}</p>` : ''}`;
    } else if (st.viz === 'year') {
      vis = `<div class="sv-year"><b class="sv-big">${num(st.value)}</b><span class="sv-year-track" aria-hidden="true"><i></i></span></div>`;
    } else {
      vis = `<div class="sv-count"><b class="sv-big">${st.approx ? '<span class="sv-approx">≈</span>' : ''}<span data-count="${st.value}">${num(st.value)}</span></b><span class="sv-unit">${esc(L(st.unit))}</span>${st.delta ? `<span class="sv-delta">${ic('arrow')}${esc(L(st.delta))}</span>` : ''}</div>`;
    }
    return `<article class="sv sv--${st.viz}" style="--i:${i}">${vis}${lab}${src}</article>`;
  }

  /* ------------------------------------------------------------------ industry page */
  function pageHTML(ind) {
    const im = D.images[ind.image];
    return `<div class="xp xi id" style="--acc:${ind.accent}">
      <nav class="id-top" aria-label="${esc(U('industries'))}">
        <button class="xp-back" data-ind-hub>${ic('arrow')}<span>${esc(U('allIndustries'))}</span></button>
        <div class="id-switch">${D.industries.map(o => `<button class="id-sw${o.id === ind.id ? ' on' : ''}" data-ind-open="${o.id}" style="--acc:${o.accent}"${o.id === ind.id ? ' aria-current="page"' : ''}><b>${o.num}</b><span>${esc(L(o.title))}</span></button>`).join('')}</div>
      </nav>
      <header class="id-hero">
        <span class="id-hero-img" aria-hidden="true"><img src="${esc(im.src)}" alt="" decoding="async"></span>
        <div class="id-hero-copy">
          <p class="id-kicker"><b>${ind.num}</b>${esc(U('hubTitle'))}</p>
          <h2>${esc(L(ind.title))}</h2>
          <p class="id-tagline">${esc(L(ind.tagline))}</p>
          <p class="id-intro">${esc(L(ind.intro))}</p>
        </div>
        <div class="id-stats">${ind.stats.map(statHTML).join('')}</div>
        ${im.credit ? `<span class="id-credit">${icon('camera')} ${esc(credit(ind.image))}</span>` : ''}
      </header>
      <div class="id-tabs" role="tablist" aria-label="${esc(U('sections'))}">${TABS.map(t => `<button class="id-tab${S.tab === t ? ' on' : ''}" role="tab" id="idt-${t}" aria-controls="idPanel" aria-selected="${S.tab === t}" data-ind-tab="${t}">${icon(TAB_ICON[t])}<span>${esc(L(D.ui.tabs[t]))}</span></button>`).join('')}</div>
      <section class="id-panel" id="idPanel" role="tabpanel" aria-labelledby="idt-${S.tab}">${panelHTML(ind)}</section>
      <footer class="id-foot">
        <span>${icon('check')} ${esc(fill(U('lastUpdated'), { d: fmtDate(D.lastUpdated) }))}</span>
        <span class="id-foot-nav">${navBtn(ind, -1)}${navBtn(ind, 1)}</span>
      </footer>
    </div>`;
  }
  function navBtn(ind, dir) {
    const i = D.industries.indexOf(ind), o = D.industries[(i + dir + D.industries.length) % D.industries.length];
    return `<button class="id-nav ${dir < 0 ? 'prev' : 'next'}" data-ind-open="${o.id}" aria-label="${esc(U(dir < 0 ? 'prevIndustry' : 'nextIndustry'))}: ${esc(L(o.title))}">${dir < 0 ? icon('prev') : ''}<span><small>${esc(U(dir < 0 ? 'prevIndustry' : 'nextIndustry'))}</small>${esc(L(o.title))}</span>${dir > 0 ? icon('next') : ''}</button>`;
  }

  function panelHTML(ind) {
    return { today: todayHTML, trends: trendsHTML, agentic: agenticHTML, stories: storiesHTML, outlook: outlookHTML }[S.tab](ind);
  }

  /* --- AI Today */
  function todayHTML(ind) {
    return `<p class="id-lead">${esc(U('todayLead'))}</p>
      <div class="it-grid" style="--cols:${ind.today.length > 6 ? 4 : 3}">${ind.today.map((u, i) => { const o = !!S.open[u.id]; return `
        <button class="it-card${o ? ' open' : ''}" data-ind-card="${u.id}" aria-expanded="${o}" style="--i:${i}">
          <span class="it-ic">${icon(u.icon)}</span>
          <span class="it-title">${esc(L(u.title))}</span>
          <span class="it-text">${esc(L(u.text))}</span>
          <span class="it-value"><small>${esc(U('value'))}</small>${esc(L(u.value))}</span>
          <span class="it-more" aria-hidden="true">${ic(o ? 'close' : 'expand')}</span>
        </button>`; }).join('')}</div>
      <p class="id-note">${ic('info')} ${esc(U('todayNote'))}</p>`;
  }

  /* --- Emerging trends: an indicative horizon */
  function trendsHTML(ind) {
    const sel = ind.trends.find(t => t.id === S.trend) || ind.trends[0];
    const cols = ['now', 'next', 'later'];
    return `<p class="id-lead">${esc(U('trendsLead'))}</p>
      <div class="tr-wrap">
        <div class="tr-board">
          <div class="tr-axis" aria-hidden="true"><i></i></div>
          ${cols.map((h, k) => `<div class="tr-col" style="--k:${k}"><h4><span class="tr-dot"></span>${esc(L(D.ui.horizons[h]))}</h4>
            ${ind.trends.filter(t => t.horizon === h).map((t, i) => `<button class="tr-chip${t === sel ? ' on' : ''}" data-ind-trend="${t.id}" aria-pressed="${t === sel}" style="--i:${i}">${icon(t.icon)}<span>${esc(L(t.title))}</span></button>`).join('')}</div>`).join('')}
        </div>
        <aside class="tr-detail" aria-live="polite">
          <span class="tr-detail-ic">${icon(sel.icon)}</span>
          <span class="tr-h">${esc(L(D.ui.horizons[sel.horizon]))}</span>
          <h3>${esc(L(sel.title))}</h3>
          <p>${esc(L(sel.text))}</p>
        </aside>
      </div>
      <p class="id-note">${ic('info')} ${esc(U('horizonNote'))}</p>`;
  }

  /* --- Agentic AI: an animated orchestration diagram, different for each industry */
  const rtl = () => document.documentElement.dir === 'rtl';
  const X = x => (rtl() ? VW - x : x);
  function nodesOf(A) {
    const n = { trigger: { ...A.trigger, kind: 'trigger' }, orch: { ...A.orch, kind: 'orch' }, human: { ...A.human, kind: 'human' } };
    A.agents.forEach(a => { n[a.id] = { ...a, kind: 'agent' }; });
    A.outputs.forEach(o => { n[o.id] = { ...o, kind: 'out' }; });
    return n;
  }
  function edgePath(a, b, layout) {
    const x1 = X(a.x), y1 = a.y, x2 = X(b.x), y2 = b.y;
    if (layout === 'corridor' || layout === 'radial') return `M${x1} ${y1} L${x2} ${y2}`;
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1;
    const bend = layout === 'network' ? .16 : .1;
    return `M${x1} ${y1} Q${(mx - dy / len * len * bend).toFixed(1)} ${(my + dx / len * len * bend).toFixed(1)} ${x2} ${y2}`;
  }
  function decorSVG(A) {
    const L2 = A.layout;
    if (L2 === 'corridor') {
      const xs = A.agents.filter(a => a.y > 200).map(a => X(a.x));
      return `<g class="ad-deco"><path d="M${X(320)} 240 H${X(890)} M${X(320)} 340 H${X(890)}"/>${xs.map(x => `<path d="M${x - 46} 236 v-10 M${x + 46} 236 v-10 M${x - 46} 344 v10 M${x + 46} 344 v10"/>`).join('')}</g>`;
    }
    if (L2 === 'radial') {
      const o = A.orch;
      return `<g class="ad-deco"><ellipse cx="${X(o.x)}" cy="${o.y}" rx="118" ry="96"/><ellipse cx="${X(o.x)}" cy="${o.y}" rx="222" ry="200"/></g>`;
    }
    if (L2 === 'arc') {
      return `<g class="ad-deco"><path d="M${X(150)} 270 Q${X(500)} 430 ${X(850)} 270"/><path class="ad-track" d="M${X(110)} 418 H${X(890)}"/></g>`;
    }
    const m = A.map || [];
    const pts = [m[0], m[1], m[2], { x: 670, y: 440 }, m[3]].filter(Boolean);
    const d = pts.map((p, k) => `${k ? 'L' : 'M'}${X(p.x)} ${p.y}`).join(' ');
    return `<g class="ad-deco"><path class="ad-road" d="${d}"/><path class="ad-road-c" d="${d}"/></g>`;
  }
  function agenticHTML(ind) {
    const A = ind.agentic, N = nodesOf(A), steps = A.steps, k = Math.min(S.step, steps.length - 1);
    const pairs = []; steps.forEach(s => s.edges.forEach(([a, b]) => { if (!pairs.some(p => p[0] === a && p[1] === b)) pairs.push([a, b]); }));
    const live = new Set(steps[k].edges.flat()), on = new Set(steps[k].edges.map(e => e.join('>')));
    const pos = n => `left:${(X(n.x) / VW * 100).toFixed(2)}%;top:${(n.y / VH * 100).toFixed(2)}%`;
    const agentBtn = a => `<button class="ad-node ad-agent${S.agent === a.id ? ' sel' : ''}${live.has(a.id) ? ' live' : ''}" data-ind-agent="${a.id}" data-node="${a.id}" aria-pressed="${S.agent === a.id}" style="${pos(a)}"><span class="ad-ic">${icon(a.icon)}</span><span class="ad-name">${esc(L(a.name))}</span></button>`;
    const sel = A.agents.find(a => a.id === S.agent);
    const track = A.track ? `<div class="ad-ticks" aria-hidden="true">${A.track.map((t, i) => `<span class="ad-tick${A.trackOfStep[k] === i ? ' on' : ''}" data-tick="${i}" style="left:${(X(110 + i * 195) / VW * 100).toFixed(2)}%;top:${(418 / VH * 100).toFixed(2)}%">${esc(L(t))}</span>`).join('')}</div>` : '';
    const map = A.map ? `<div class="ad-map" aria-hidden="true">${A.map.map(m => `<span class="ad-place${m.storm ? ' storm' : ''}" style="left:${(X(m.x) / VW * 100).toFixed(2)}%;top:${(m.y / VH * 100).toFixed(2)}%">${m.storm ? icon('storm') : ''}${esc(L(m.label))}</span>`).join('')}</div>` : '';
    return `<div class="ad-head">
        <div><h3>${icon('hub')} ${esc(L(A.title))}</h3><p class="ad-scn"><b>${esc(U('scenario'))}:</b> ${esc(L(A.scenario))}</p></div>
        <span class="ad-badge">${icon('bulb')}${esc(U('illustrative'))}</span>
      </div>
      <div class="ad-wrap">
        <div class="ad-stage-scroll"><div class="ad-stage ad-${A.layout}" data-layout="${A.layout}">
          <svg class="ad-svg" viewBox="0 0 ${VW} ${VH}" preserveAspectRatio="none" aria-hidden="true">
            <defs><linearGradient id="adg" x1="0" x2="1"><stop offset="0" stop-color="#2e8bff"/><stop offset="1" stop-color="#46d2ff"/></linearGradient></defs>
            ${decorSVG(A)}
            ${pairs.map(([a, b]) => { const d = edgePath(N[a], N[b], A.layout), id = `ade-${a}-${b}`; return `<path class="ad-edge${on.has(a + '>' + b) ? ' on' : ''}${b === 'human' || a === 'human' ? ' hum' : ''}" id="${id}" data-edge="${a}>${b}" d="${d}"/>`; }).join('')}
            ${reduced() ? '' : pairs.map(([a, b]) => `<circle class="ad-pulse${on.has(a + '>' + b) ? ' on' : ''}" data-pulse="${a}>${b}" r="5"><animateMotion dur="1.8s" repeatCount="indefinite" path="${edgePath(N[a], N[b], A.layout)}"/></circle>`).join('')}
          </svg>
          ${track}${map}
          <div class="ad-node ad-trigger${live.has('trigger') ? ' live' : ''}" data-node="trigger" style="${pos(N.trigger)}"><span class="ad-ic">${icon(A.trigger.icon)}</span><span class="ad-name"><small>${esc(U('event'))}</small>${esc(L(A.trigger.label))}</span></div>
          <button class="ad-node ad-orch${live.has('orch') ? ' live' : ''}${!S.agent ? ' sel' : ''}" data-ind-agent="" data-node="orch" style="${pos(N.orch)}"><span class="ad-ic">${icon('hub')}</span><span class="ad-name"><small>${esc(U('orchestrator'))}</small>${esc(L(A.orch.label))}</span></button>
          ${A.agents.map(agentBtn).join('')}
          ${A.outputs.map(o => `<div class="ad-node ad-out${live.has(o.id) ? ' live' : ''}" data-node="${o.id}" style="${pos(o)}"><span class="ad-ic">${icon(o.icon)}</span><span class="ad-name"><small>${esc(U('outcome'))}</small>${esc(L(o.label))}</span></div>`).join('')}
          <div class="ad-node ad-human${live.has('human') ? ' live' : ''}" data-node="human" style="${pos(N.human)}"><span class="ad-ic">${ic('user')}</span><span class="ad-name"><small>${esc(U('human'))}</small>${esc(L(A.human.label))}</span></div>
        </div></div>
        <aside class="ad-side">
          <div class="ad-ctrl">
            <div class="ad-ctrl-top"><small class="ad-stepno">${esc(fill(U('step'), { n: k + 1, t: steps.length }))}</small>
              <div class="ad-dots">${steps.map((_, i) => `<button class="ad-dot${i === k ? ' on' : ''}" data-ind-step="${i}" aria-label="${esc(fill(U('step'), { n: i + 1, t: steps.length }))}"></button>`).join('')}</div></div>
            <p class="ad-stepmsg">${esc(L(steps[k].text))}</p>
            <div class="ad-btns">
              <button class="icon-btn" data-ind-step="prev" aria-label="${esc(U('prev'))}">${icon('prev')}</button>
              <button class="btn btn-ghost btn-sm ad-play" data-ind-step="play" aria-pressed="${S.playing && !reduced()}">${icon(S.playing && !reduced() ? 'pause' : 'play')}<span>${esc(U(S.playing && !reduced() ? 'pause' : 'play'))}</span></button>
              <button class="icon-btn" data-ind-step="next" aria-label="${esc(U('next'))}">${icon('next')}</button>
            </div>
          </div>
          <div class="ad-detail" aria-live="polite">${sideHTML(A, sel)}</div>
        </aside>
      </div>
      <p class="id-note">${ic('info')} ${esc(U('illustrativeNote'))}</p>`;
  }
  function sideHTML(A, sel) {
    const chips = `<div class="ad-chips" role="group" aria-label="${esc(U('agents'))}">${A.agents.map(a => `<button class="ad-chip${S.agent === a.id ? ' on' : ''}" data-ind-agent="${a.id}" aria-pressed="${S.agent === a.id}">${icon(a.icon)}<span>${esc(L(a.name))}</span></button>`).join('')}</div>`;
    const human = `<div class="ad-hum">${ic('user')}<div><b>${esc(U('human'))}: ${esc(L(A.human.label))}</b><span>${esc(L(A.human.text))}</span></div></div>`;
    if (!sel) return `<div class="ad-card"><span class="ad-card-ic">${icon('hub')}</span><small>${esc(U('orchestrator'))}</small><h4>${esc(L(A.orch.label))}</h4><p>${esc(U('orchestratorRole'))}</p></div>
      <p class="ad-pick">${esc(U('selectAgent'))}</p>${chips}${human}`;
    return `<div class="ad-card agent"><span class="ad-card-ic">${icon(sel.icon)}</span><small>${esc(U('agents'))}</small><h4>${esc(L(sel.name))}</h4>
        <h5>${esc(U('role'))}</h5><p>${esc(L(sel.role))}</p>
        <h5>${esc(U('responsibilities'))}</h5><ul>${sel.tasks.map(t => `<li>${ic('check')}${esc(L(t))}</li>`).join('')}</ul>
        <h5>${esc(U('value'))}</h5><p class="ad-val">${esc(L(sel.value))}</p></div>
      ${chips}${human}`;
  }

  /* --- Global success stories */
  function storiesHTML(ind) {
    const present = ['operational', 'pilot', 'development', 'future'].filter(s => ind.stories.some(x => x.status === s));
    const list = ind.stories.filter(s => S.filter === 'all' || s.status === S.filter);
    return `<p class="id-lead">${esc(U('storiesLead'))}</p>
      <div class="st-filter" role="group">${['all', ...present].map(f => `<button class="st-f${S.filter === f ? ' on' : ''} ${f}" data-ind-filter="${f}" aria-pressed="${S.filter === f}">${f === 'all' ? esc(U('all')) : `<i class="st-dot ${f}"></i>${esc(L(D.ui.status[f]))}`}<b>${f === 'all' ? ind.stories.length : ind.stories.filter(s => s.status === f).length}</b></button>`).join('')}</div>
      <div class="st-grid">${list.map((s, i) => { const o = S.story === s.id; return `
        <article class="st-card${o ? ' open' : ''}" style="--i:${i}">
          <button class="st-head" data-ind-story="${s.id}" aria-expanded="${o}">
            <span class="st-meta"><span class="st-badge ${s.status}"><i class="st-dot ${s.status}"></i>${esc(L(D.ui.status[s.status]))}</span><span class="st-date">${ic('calendar')}${esc(s.date ? fmtDate(s.date) : U('undated'))}</span></span>
            <span class="st-where">${ic('pin')}${esc(L(s.country))}<span>·</span>${esc(L(s.org))}</span>
            <span class="st-title">${esc(L(s.title))}</span>
            ${s.outcomes[0] ? `<span class="st-key">${esc(L(s.outcomes[0]))}</span>` : ''}
            <span class="st-more">${esc(U('readMore'))} ${ic(o ? 'close' : 'expand')}</span>
          </button>
          ${o ? `<div class="st-body">
            <div class="st-sec"><h5>${icon('alert')}${esc(U('challenge'))}</h5><p>${esc(L(s.challenge))}</p></div>
            <div class="st-sec"><h5>${icon('spark')}${esc(U('application'))}</h5><p>${esc(L(s.application))}</p></div>
            <div class="st-sec"><h5>${icon('chart')}${esc(U('outcomes'))}</h5>${s.outcomes.length ? `<ul>${s.outcomes.map(x => `<li>${esc(L(x))}${x.src ? ` <button class="st-cite" data-ind-src="${esc(x.src)}">${esc(srcShort(x.src))}</button>` : ''}</li>`).join('')}</ul>` : `<p class="st-none">${esc(U('noOutcomes'))}</p>`}</div>
            <div class="st-sec"><h5>${icon('link')}${esc(U('sources'))}</h5>${srcBtn(s.src)}</div>
          </div>` : ''}
        </article>`; }).join('')}</div>`;
  }

  /* --- Future outlook */
  function outlookHTML(ind) {
    const hs = ['near', 'mid', 'long'];
    return `<p class="id-lead">${esc(U('outlookLead'))}</p>
      <div class="ol-line">
        <div class="ol-axis" aria-hidden="true"><i></i></div>
        ${hs.map((h, k) => `<div class="ol-col" style="--k:${k}"><h4><span class="ol-node"></span>${esc(L(D.ui.outlookHorizons[h]))}</h4>
          ${ind.outlook.filter(o => o.h === h).map((o, i) => `<div class="ol-card" style="--i:${k * 2 + i}"><h5>${esc(L(o.title))}</h5><p>${esc(L(o.text))}</p></div>`).join('')}</div>`).join('')}
      </div>`;
  }

  /* ------------------------------------------------------------------ behaviour */
  function countUp(root) {
    if (reduced()) return;
    root.querySelectorAll('[data-count]').forEach(el => {
      const end = parseFloat(el.dataset.count), dec = (String(end).split('.')[1] || '').length, t0 = performance.now(), dur = 1300;
      const f = now => { const p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3); el.textContent = (end * e).toFixed(dec); if (p < 1 && el.isConnected) requestAnimationFrame(f); };
      el.textContent = (0).toFixed(dec); requestAnimationFrame(f);
    });
  }
  function hideBrokenImages(root) { root.querySelectorAll('img').forEach(img => img.addEventListener('error', () => img.parentNode && img.parentNode.classList.add('noimg'), { once: true })); }

  function bind(root) { if (!bound || bound !== root) { root.addEventListener('click', onClick); bound = root; } }
  function render(root) {
    if (!D) { root.innerHTML = ''; return; }
    bind(root);
    const ind = byId(S.id);
    root.innerHTML = ind ? pageHTML(ind) : hubHTML();
    hideBrokenImages(root);
    requestAnimationFrame(() => root.querySelectorAll('.id-hero, .ig-grid').forEach(n => n.classList.add('in')));
    if (ind) countUp(root);
    schedule();
  }
  function rerenderPanel() {
    const root = bound, ind = byId(S.id); if (!root || !ind) return;
    const p = root.querySelector('#idPanel'); if (!p) return render(root);
    p.innerHTML = panelHTML(ind); p.setAttribute('aria-labelledby', 'idt-' + S.tab);
    root.querySelectorAll('.id-tab').forEach(b => { const on = b.dataset.indTab === S.tab; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
    schedule();
  }
  /* move the agentic animation to step k without rebuilding the diagram */
  function setStep(k) {
    const ind = byId(S.id); if (!ind || !bound) return;
    const A = ind.agentic, n = A.steps.length; S.step = ((k % n) + n) % n;
    const st = A.steps[S.step], live = new Set(st.edges.flat()), on = new Set(st.edges.map(e => e.join('>')));
    const root = bound;
    root.querySelectorAll('.ad-edge').forEach(e => e.classList.toggle('on', on.has(e.dataset.edge)));
    root.querySelectorAll('.ad-pulse').forEach(e => e.classList.toggle('on', on.has(e.dataset.pulse)));
    root.querySelectorAll('.ad-node[data-node]').forEach(e => e.classList.toggle('live', live.has(e.dataset.node)));
    root.querySelectorAll('.ad-tick').forEach(e => e.classList.toggle('on', A.trackOfStep && A.trackOfStep[S.step] === +e.dataset.tick));
    root.querySelectorAll('.ad-dot').forEach((e, i) => e.classList.toggle('on', i === S.step));
    const no = root.querySelector('.ad-stepno'), msg = root.querySelector('.ad-stepmsg');
    if (no) no.textContent = fill(U('step'), { n: S.step + 1, t: n });
    if (msg) msg.textContent = L(st.text);
  }
  function schedule() {
    clearInterval(timer); timer = 0;
    if (reduced() || !S.playing || S.tab !== 'agentic' || !byId(S.id)) return;
    timer = setInterval(() => {
      const active = bound && bound.isConnected && typeof state !== 'undefined' && state.view === 'industries' && !document.hidden;
      if (!active || S.tab !== 'agentic') { clearInterval(timer); timer = 0; return; }
      setStep(S.step + 1);
    }, 3600);
  }
  function setPlaying(on) {
    S.playing = on;
    const b = bound && bound.querySelector('.ad-play');
    if (b) { b.setAttribute('aria-pressed', on); b.innerHTML = `${icon(on ? 'pause' : 'play')}<span>${esc(U(on ? 'pause' : 'play'))}</span>`; }
    schedule();
  }

  function onClick(e) {
    const t = e.target.closest('[data-ind-open],[data-ind-hub],[data-ind-tab],[data-ind-card],[data-ind-trend],[data-ind-agent],[data-ind-step],[data-ind-story],[data-ind-filter],[data-ind-src]');
    if (!t || !bound.contains(t)) return;
    const d = t.dataset;
    if ('indSrc' in d) return openSource(d.indSrc);
    if ('indOpen' in d) { if (d.indOpen !== S.id) Object.assign(S, { id: d.indOpen, tab: S.id ? S.tab : 'today', step: 0, agent: null, trend: null, filter: 'all', open: {}, story: null }); render(bound); scrollTop(); return; }
    if ('indHub' in d) { toHub(); scrollTop(); return; }
    if ('indTab' in d) { S.tab = d.indTab; if (S.tab === 'agentic') { S.step = 0; S.playing = !reduced(); } rerenderPanel(); showPanel(); return; }
    if ('indCard' in d) { S.open[d.indCard] = !S.open[d.indCard]; const on = S.open[d.indCard]; t.classList.toggle('open', on); t.setAttribute('aria-expanded', on); const m = t.querySelector('.it-more'); if (m) m.innerHTML = ic(on ? 'close' : 'expand'); return; }
    if ('indTrend' in d) { S.trend = d.indTrend; rerenderPanel(); return; }
    if ('indAgent' in d) { S.agent = d.indAgent || null; setPlaying(false); const ind = byId(S.id); bound.querySelector('.ad-detail').innerHTML = sideHTML(ind.agentic, ind.agentic.agents.find(a => a.id === S.agent)); bound.querySelectorAll('.ad-agent, .ad-orch').forEach(n => { const on = n.classList.contains('ad-orch') ? !S.agent : n.dataset.indAgent === S.agent; n.classList.toggle('sel', on); if (n.classList.contains('ad-agent')) n.setAttribute('aria-pressed', on); }); return; }
    if ('indStep' in d) {
      if (d.indStep === 'play') return setPlaying(!reduced() && !S.playing);
      setPlaying(false);
      if (d.indStep === 'prev') return setStep(S.step - 1);
      if (d.indStep === 'next') return setStep(S.step + 1);
      return setStep(+d.indStep);
    }
    if ('indStory' in d) { S.story = S.story === d.indStory ? null : d.indStory; rerenderPanel(); return; }
    if ('indFilter' in d) { S.filter = d.indFilter; S.story = null; rerenderPanel(); }
  }
  /* after choosing a section, bring the section tabs to the top so its content is in view */
  function showPanel() {
    const tabs = bound && bound.querySelector('.id-tabs'); if (!tabs) return;
    if (tabs.getBoundingClientRect().top > window.innerHeight * .3) tabs.scrollIntoView({ block: 'start', behavior: reduced() ? 'auto' : 'smooth' });
  }
  function scrollTop() { const sc = bound && bound.closest('.view-scroll'); if (sc) sc.scrollTop = 0; window.scrollTo(0, 0); }

  /* entering AI Across Industries from the Explore page or the menu always starts at the four industries */
  document.addEventListener('click', e => { const n = e.target.closest('[data-action="nav"]'); if (n && n.dataset.view === 'industries') { S.id = null; S.tab = 'today'; } }, true);

  window.FEAT_IND = { render, bind, hubSection, isOpen: () => !!(D && byId(S.id)), count: () => (D ? D.industries.length : 0), icon, industries: () => (D ? D.industries : []), reset: () => { Object.assign(S, { id: null, tab: 'today', step: 0, playing: true, agent: null, trend: null, filter: 'all', open: {}, story: null }); clearInterval(timer); timer = 0; } };
})();
