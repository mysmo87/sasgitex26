/* =====================================================================
   SAS GITEX 2026 KIOSK — AI LEARNING PATHS BY ROLE (page)

   A role picker (five roles), the chosen role's description, then "Is this you? Let's get
   started." with the learning paths recommended for it, each opening a QR code for the
   visitor's phone. The kiosk's own curated tracks stay one tap away below. Provider-neutral
   on screen: no provider is named, though the links open the original pages.
   Content: data/role-paths.js (SAS_ROLE_PATHS).

   Loaded before app.js; it uses app.js helpers ($, esc, ic, I18N, REDUCED, QR, openModal,
   DATA, CATALOG, artSVG) only inside functions, at run time. app.js calls
   ROLE_UI.render(root) from renderTracks().
   ===================================================================== */
(function () {
  'use strict';
  const D = window.SAS_ROLE_PATHS;
  const S = { role: null };
  let bound = null;

  const ar = () => I18N.lang === 'ar';
  const L = o => (o == null ? '' : typeof o === 'string' ? o : (ar() ? (o.ar || o.en) : o.en));
  const U = k => L(D.ui[k]);
  const role = () => D.roles.find(r => r.id === S.role) || D.roles[0];

  /* 24×24 stroked icons, drawn like the kiosk's own */
  const IC = {
    code: '<path d="M8 7l-5 5 5 5M16 7l5 5-5 5M13.5 4.5l-3 15"/>',
    insight: '<path d="M4 20V5M4 20h16"/><path d="M7 15l3.5-4 3 2.5L18 8"/><circle cx="17.5" cy="16.5" r="2.6"/><path d="M19.4 18.4L21 20"/>',
    neural: '<circle cx="5" cy="6" r="2"/><circle cx="5" cy="18" r="2"/><circle cx="12" cy="12" r="2.4"/><circle cx="19" cy="6" r="2"/><circle cx="19" cy="18" r="2"/><path d="M6.8 7l3.3 3.6M6.8 17l3.3-3.6M13.9 10.6L17.2 7M13.9 13.4l3.3 3.6M7 6h10M7 18h10"/>',
    server: '<rect x="4" y="3.5" width="16" height="7" rx="1.6"/><rect x="4" y="13.5" width="16" height="7" rx="1.6"/><path d="M8 7h.01M8 17h.01M12 7h4M12 17h4"/>',
    dashboard: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M8 20V9"/><path d="M11 16l2.5-3 2 1.6L19 11"/>',
    pipeline: '<ellipse cx="6" cy="6" rx="3" ry="1.6"/><path d="M3 6v4c0 .9 1.3 1.6 3 1.6s3-.7 3-1.6V6"/><path d="M9 8.5h4a3 3 0 0 1 3 3v1"/><rect x="13" y="13" width="8" height="7" rx="1.6"/><path d="M15.5 16.5h3"/>',
    path: '<rect x="9" y="2.5" width="5" height="4" rx="1"/><rect x="2.5" y="10" width="5" height="4" rx="1"/><rect x="9" y="10" width="5" height="4" rx="1"/><rect x="15.5" y="10" width="5" height="4" rx="1"/><rect x="15.5" y="17.5" width="5" height="4" rx="1"/><path d="M11.5 6.5V10M7.5 12H9M14 12h1.5M18 14v3.5"/>',
    video: '<rect x="2.5" y="4" width="19" height="14" rx="2.2"/><path d="M10 8.2v5.6l4.6-2.8z"/><path d="M6 21h12M9 18.5v2.5M15 18.5v2.5"/>',
    course: '<path d="M2.5 9L12 4.5 21.5 9 12 13.5z"/><path d="M6.5 11v4.5c0 1.5 2.5 3 5.5 3s5.5-1.5 5.5-3V11M21.5 9v5"/>'
  };
  const icon = (name, cls = '') => (IC[name] ? `<svg class="ic ic-${name} ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[name]}</svg>` : ic(name, cls));

  function cardsHTML(r) {
    return r.items.map((it, i) => `<button class="rp-card" data-rp-item="${i}" style="--i:${i}">
        <span class="rp-card-art" aria-hidden="true">${icon(it.type)}</span>
        <span class="rp-card-body">
          <small class="rp-type">${esc(L(D.ui.types[it.type]))}</small>
          <span class="rp-card-title">${esc(L(it.title))}</span>
          <span class="rp-card-text">${esc(L(it.text))}</span>
          <span class="rp-card-foot"><span class="rp-cost ${it.cost}">${esc(L(D.ui.costs[it.cost]))}</span><span class="rp-open">${esc(U('open'))} ${ic('arrow')}</span></span>
        </span>
      </button>`).join('');
  }
  function roleHTML(r) {
    return `<section class="rp-panel" id="rpPanel" role="tabpanel" aria-labelledby="rpt-${r.id}" style="--acc:${r.accent}">
        <span class="rp-panel-ic" aria-hidden="true">${icon(r.icon)}</span>
        <h3>${esc(L(r.title))}</h3>
        <p class="rp-lead">${esc(L(r.lead))}</p>
        <p class="rp-text">${esc(L(r.text))}</p>
      </section>
      <h3 class="rp-start">${esc(U('getStarted'))}</h3>
      <div class="rp-cards" style="--n:${r.items.length}">${cardsHTML(r)}</div>
      ${r.more ? `<div class="rp-more-row"><button class="rp-more" data-rp-more>${esc(L(r.more.label))} ${ic('arrow')}</button></div>` : ''}`;
  }
  function pageHTML() {
    const r = role();
    return `<div class="xp rp">${expTabs()}
      ${pageHead(U('kicker'), U('title'), U('text'))}
      <div class="rp-roles" role="tablist" aria-label="${esc(U('roles'))}">${D.roles.map(o => `
        <button class="rp-role${o === r ? ' on' : ''}" role="tab" id="rpt-${o.id}" aria-controls="rpPanel" aria-selected="${o === r}" data-rp-role="${o.id}" style="--acc:${o.accent}">
          <span class="rp-face" aria-hidden="true">${icon(o.icon)}</span>
          <span class="rp-name">${esc(L(o.title))}</span>
        </button>`).join('')}</div>
      <div class="rp-role-view" id="rpView">${roleHTML(r)}</div>
      <div class="cta-banner rp-cta"><div class="dialog-ic" style="margin:0">${ic('spark')}</div><div><h3>${esc(U('notSure'))}</h3><p>${esc(U('notSureText'))}</p></div><button class="btn btn-gold" data-action="start-journey">${ic('journey')} ${esc(U('startJourney'))}</button></div>
      <section class="rp-curated"><div><h4>${ic('tracks')} ${esc(U('curated'))}</h4><p>${esc(U('curatedText'))}</p></div>
        <div class="rp-tracks">${DATA.tracks.map(t => `<button class="rp-track" data-action="open-track" data-id="${esc(t.id)}"><span class="rp-track-ic" style="--c1:${t.colors[0]};--c2:${t.colors[1]}">${ic(t.icon)}</span><span>${esc(t.title)}</span></button>`).join('')}</div>
      </section>
    </div>`;
  }

  function openLink(url, title, labels, body) {
    const r = role();
    openModal({ colors: [r.accent, '#1d6dff'], icon: 'tracks', title, labels, body: `
      <div>${body}</div>
      <div><div class="side-box course-qr"><h4>${esc(U('scan'))}</h4><canvas id="rpQr" width="300" height="300" aria-label="${esc(U('scan'))}"></canvas><a class="btn btn-ghost btn-sm" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${ic('arrow')} ${esc(U('openPage'))}</a></div>
        <p class="disclaimer">${ic('info')}<span>${esc(U('external'))}</span></p></div>` });
    const cv = document.getElementById('rpQr');
    try { const x = cv.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 300, 300); QR.draw(x, QR.encode(url), 0, 0, 300); }
    catch (e) { cv.replaceWith(Object.assign(document.createElement('p'), { textContent: url })); }
  }
  function openItem(i) {
    const r = role(), it = r.items[i]; if (!it) return;
    openLink(it.url, L(it.title), `<span class="pill">${esc(L(D.ui.types[it.type]))}</span>`,
      `<section><h4>${esc(L(r.title))}</h4><p>${esc(L(it.text))}</p></section><section><dl class="kv"><dt>${esc(U('access'))}</dt><dd>${esc(L(D.ui.costs[it.cost]))}</dd></dl></section>`);
  }

  function setRole(id) {
    if (!D.roles.some(r => r.id === id) || id === role().id) return;
    S.role = id;
    const root = bound, r = role(); if (!root) return;
    root.querySelectorAll('.rp-role').forEach(b => { const on = b.dataset.rpRole === id; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
    root.querySelector('#rpView').innerHTML = roleHTML(r);
  }
  function onClick(e) {
    const t = e.target.closest('[data-rp-role],[data-rp-item],[data-rp-more]');
    if (!t || !bound.contains(t)) return;
    const d = t.dataset, r = role();
    if ('rpRole' in d) return setRole(d.rpRole);
    if ('rpItem' in d) return openItem(+d.rpItem);
    if ('rpMore' in d && r.more) return openLink(r.more.url, L(r.more.label), `<span class="pill">${esc(L(r.title))}</span>`, `<section><h4>${esc(L(r.title))}</h4><p>${esc(L(r.lead))}</p></section>`);
  }
  /* the role tabs also answer the arrow keys */
  function onKey(e) {
    const t = e.target.closest('.rp-role'); if (!t || !['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    const ids = D.roles.map(r => r.id), k = ids.indexOf(t.dataset.rpRole), step = (e.key === 'ArrowRight') !== ar() ? 1 : -1;
    const next = ids[(k + step + ids.length) % ids.length]; setRole(next); const b = bound.querySelector(`[data-rp-role="${next}"]`); if (b) b.focus(); e.preventDefault();
  }

  function render(root) {
    if (!D) { root.innerHTML = ''; return; }
    if (bound !== root) { root.addEventListener('click', onClick); root.addEventListener('keydown', onKey); bound = root; }
    root.innerHTML = pageHTML();
  }
  const paths = () => [...new Set(D.roles.flatMap(r => r.items.filter(i => i.type === 'path').map(i => i.url)))];
  window.ROLE_UI = { render, reset: () => { S.role = null; }, roleCount: () => D.roles.length, pathCount: () => paths().length };
})();
