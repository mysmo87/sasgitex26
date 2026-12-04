'use strict';
/* Staff list of saved passports: GET api/passports/export with the staff key (PASSPORT_ADMIN_TOKEN).
   The key lives only in this page's memory; nothing is written to browser storage. */
(function () {
  const $ = id => document.getElementById(id);
  let key = '', rows = [];
  const when = iso => (iso ? new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Dubai' }) : '');
  const day = iso => (iso ? new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '');
  const cell = (text, cls) => { const td = document.createElement('td'); if (cls) td.className = cls; td.textContent = text || ''; return td; };

  /* passport images: thumbnails load (with the staff key) only when their row scrolls into view */
  const thumbs = new Map(); // ref -> object URL
  const authed = path => fetch(path, { headers: { Authorization: `Bearer ${key}` }, cache: 'no-store' });
  const saveBlob = (blob, name) => { const url = URL.createObjectURL(blob), a = document.createElement('a'); a.href = url; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 5000); };
  const fileName = r => `${r.passport}${r.name ? ' ' + String(r.name).replace(/[\\/:*?"<>|]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 60) : ''}.jpg`;
  const seen = 'IntersectionObserver' in window ? new IntersectionObserver(entries => entries.forEach(e => { if (e.isIntersecting) { seen.unobserve(e.target); loadThumb(e.target); } }), { rootMargin: '200px' }) : null;
  async function loadThumb(box) {
    const ref = box.dataset.ref;
    if (!thumbs.has(ref)) {
      try { const res = await authed(`api/passports/export/${ref}/image`); if (!res.ok) throw new Error(); thumbs.set(ref, URL.createObjectURL(await res.blob())); } catch { return; }
    }
    const img = document.createElement('img'); img.alt = `Passport ${ref}`; img.src = thumbs.get(ref);
    box.querySelector('.ph').replaceWith(img);
  }
  function imageCell(r) {
    const td = document.createElement('td'); td.className = 's-img';
    if (!r.image) { td.append(el('span', 's-noimg', 'No image')); return td; }
    const box = el('div', 's-thumb'); box.dataset.ref = r.passport; box.append(el('span', 'ph'));
    const btn = el('button', 's-dl', 'Download'); btn.type = 'button'; btn.title = `Download the passport image for ${r.passport}`;
    btn.addEventListener('click', async () => {
      btn.disabled = true;
      try { const res = await authed(`api/passports/export/${r.passport}/image`); if (!res.ok) throw new Error(); saveBlob(await res.blob(), fileName(r)); }
      catch { window.alert('The image could not be downloaded. Try again.'); }
      btn.disabled = false;
    });
    box.append(btn); td.append(box);
    if (thumbs.has(r.passport) || !seen) loadThumb(box); else seen.observe(box);
    return td;
  }
  function forgetThumbs() { thumbs.forEach(u => URL.revokeObjectURL(u)); thumbs.clear(); if (seen) seen.disconnect(); }

  function render() {
    const q = $('sFilter').value.trim().toLowerCase();
    const shown = q ? rows.filter(r => [r.name, r.email, r.organization, r.track, r.passport].join(' ').toLowerCase().includes(q)) : rows;
    $('sRows').replaceChildren(...shown.flatMap(r => {
      const tr = document.createElement('tr');
      const refCell = cell(r.passport, 'mono'), more = el('button', 's-more', 'Details');
      more.type = 'button'; more.setAttribute('aria-expanded', String(openRows.has(r.passport)));
      more.addEventListener('click', () => { if (openRows.has(r.passport)) openRows.delete(r.passport); else openRows.add(r.passport); render(); });
      refCell.append(more);
      tr.append(imageCell(r), refCell, cell(when(r.created)), cell(r.name), cell(r.email), cell(r.organization), cell(r.track), cell(r.level), cell(r.attended), cell(day(r.deleteAfter)));
      return openRows.has(r.passport) ? [tr, detailRow(r)] : [tr];
    }));
    $('sCount').textContent = q ? `${shown.length} of ${rows.length} saved passports` : `${rows.length} saved passport${rows.length === 1 ? '' : 's'}`;
  }
  /* ---------- a saved passport in full: everything the visitor agreed to save ---------- */
  const openRows = new Set();
  const LEVEL = { beginner: 'Beginner', intermediate: 'Intermediate', advanced: 'Advanced' };
  function detailRow(r) {
    const tr = document.createElement('tr'); tr.className = 's-detail';
    const td = document.createElement('td'); td.colSpan = 10;
    const wrap = el('div', 's-det'), pic = el('div', 's-det-img'), body = el('div');
    if (r.image) {
      const img = document.createElement('img'); img.alt = `Passport ${r.passport}`;
      const set = () => { if (thumbs.has(r.passport)) img.src = thumbs.get(r.passport); };
      set(); if (!img.src) authed(`api/passports/export/${r.passport}/image`).then(res => (res.ok ? res.blob() : null)).then(b => { if (b) { thumbs.set(r.passport, URL.createObjectURL(b)); set(); } }).catch(() => {});
      const dl = el('button', 's-dl', 'Download image'); dl.type = 'button';
      dl.addEventListener('click', async () => { try { const res = await authed(`api/passports/export/${r.passport}/image`); if (!res.ok) throw new Error(); saveBlob(await res.blob(), fileName(r)); } catch { window.alert('The image could not be downloaded. Try again.'); } });
      pic.append(img, dl);
    } else pic.append(el('span', 's-noimg', 'No image'));
    const grid = el('dl', 's-grid');
    const item = (k, v, href) => { if (!v) return; const d = el('div'); const dd = el('dd'); if (href) { const a = el('a', null, v); a.href = href; dd.append(a); } else dd.textContent = v; d.append(el('dt', null, k), dd); grid.append(d); };
    item('Passport', r.passport); item('Name', r.name); item('Email', r.email, r.email ? `mailto:${r.email}` : null); item('Organization', r.organization);
    item('Learning track', r.track); item('Second track', r.secondTrack); item('Level', r.level); item('Recommended by', r.recommendedBy);
    item('Session attended', r.attended || 'None'); item('Avatar', r.avatar); item('Saved', when(r.created)); item('Last updated', r.updated && r.updated !== r.created ? when(r.updated) : '');
    item('Consent given', when(r.consentAt)); item('Deleted automatically', day(r.deleteAfter));
    body.append(grid);
    const auto = e => { e.dir = 'auto'; return e; }; // Arabic journeys read right to left
    if (r.summary) body.append(el('h4', null, 'Learning journey'), auto(el('p', 's-sum', r.summary)));
    if (r.stages && r.stages.length) {
      const ol = el('ol', 's-stages');
      r.stages.forEach(st => {
        const li = el('li'); li.append(el('b', null, st.stage));
        if (st.topic) li.append(auto(el('span', null, st.topic)));
        if (st.courses.length) { const ul = el('ul'); st.courses.forEach(c => { const x = el('li'); if (c.url) { const a = el('a', null, c.title); a.href = c.url; a.target = '_blank'; a.rel = 'noopener noreferrer'; x.append(a); } else x.textContent = c.title; if (c.provider) x.append(document.createTextNode(` · ${c.provider}${c.level ? ' · ' + (LEVEL[c.level] || c.level) : ''}`)); ul.append(x); }); li.append(ul); }
        if (st.next) { const nx = el('span', 'nx'); nx.append(document.createTextNode('Next step: '), auto(el('bdi', null, st.next))); li.append(nx); }
        ol.append(li);
      });
      body.append(el('h4', null, 'Courses by stage'), ol);
    }
    if (r.consentText) { const c = el('p', 's-consent'); c.append(document.createTextNode('What they agreed to: '), auto(el('bdi', null, r.consentText))); body.append(c); }
    wrap.append(pic, body); td.append(wrap); tr.append(td);
    return tr;
  }

  /* ---------- Interactions (anonymous counts) ---------- */
  const ORDER = ['journey_generated', 'passport_created', 'passport_deleted', 'avatar_ai_created', 'big_screen_shown', 'session_attended', 'fekra_proposal_saved', 'fekra_pdf_downloaded'];
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const n = v => (v || 0).toLocaleString('en-GB');
  function bars(title, counts) {
    const box = el('div', 'i-box'); box.append(el('h3', null, title));
    const entries = Object.entries(counts || {}).sort((a, b) => b[1] - a[1]);
    if (!entries.length) { box.append(el('p', 'i-empty', 'No data yet')); return box; }
    const max = entries[0][1], total = entries.reduce((s, [, v]) => s + v, 0);
    entries.forEach(([label, v]) => {
      const row = el('div', 'i-row'); row.title = `${label}: ${n(v)} (${Math.round(v / total * 100)}%)`;
      const bar = el('span', 'bar'), fill = el('i'); fill.style.width = `${Math.max(2, v / max * 100)}%`; bar.append(fill);
      row.append(el('span', 'lbl', label), el('span', 'val', `${n(v)} · ${Math.round(v / total * 100)}%`), bar);
      box.append(row);
    });
    return box;
  }
  function renderInteractions(s) {
    const L = s.labels || {};
    const tiles = ORDER.map(t => {
      const tile = el('div', 'i-tile' + (t === 'journey_generated' ? ' hero' : ''));
      tile.append(el('small', null, L[t] || t), el('b', null, n(s.totals[t])), el('span', null, `Today: ${n(s.todayTotals[t])}`));
      return tile;
    });
    if (s.conversion != null) { const c = el('div', 'i-tile'); c.append(el('small', null, 'Journeys that ended in a passport'), el('b', null, `${s.conversion}%`), el('span', null, 'All time')); tiles.splice(2, 0, c); }
    $('iTiles').replaceChildren(...tiles);
    $('iBreak').replaceChildren(
      bars('Journeys by learning track', s.journeys.byTrack), bars('Journeys by level', s.journeys.byLevel),
      bars('Journeys by role', s.journeys.byRole), bars('Passports by avatar', s.passports.byAvatar),
      bars('Recommended by', s.journeys.bySource));
    renderMore(s);
    const cols = ['visit_started', 'journey_generated', 'passport_created', 'passport_deleted', 'avatar_ai_created', 'big_screen_shown', 'phone_opened'];
    $('iDaysHead').replaceChildren(el('th', null, 'Day'), ...cols.map(c => el('th', null, L[c] || c)));
    $('iDays').replaceChildren(...(s.byDay.length ? s.byDay : [{ date: 'No interactions yet' }]).map(d => {
      const tr = document.createElement('tr'); tr.append(cell(d.date === 'No interactions yet' ? d.date : day(d.date + 'T12:00:00Z'), 'mono'), ...cols.map(c => cell(d.date === 'No interactions yet' ? '' : n(d[c]), 'n'))); return tr;
    }));
  }
  const mins = sec => (sec == null ? '—' : sec < 60 ? `${sec} s` : `${Math.floor(sec / 60)} min ${String(sec % 60).padStart(2, '0')} s`);
  function tile(label, value, sub, hero) { const t = el('div', 'i-tile' + (hero ? ' hero' : '')); t.append(el('small', null, label), el('b', null, value), el('span', null, sub || '')); return t; }
  function funnelBox(steps) {
    const box = el('div', 'i-box i-funnel'); box.append(el('h3', null, 'From visit to QR scan'));
    const base = (steps[0] && steps[0].count) || Math.max(0, ...steps.map(x => x.count)) || 0;
    if (!steps.some(x => x.count)) { box.append(el('p', 'i-empty', 'No data yet')); return box; }
    steps.forEach(x => {
      const row = el('div', 'i-row'), pct = base ? Math.round(x.count / base * 100) : 0;
      const bar = el('span', 'bar'), fill = el('i'); fill.style.width = `${Math.max(2, Math.min(100, pct))}%`; bar.append(fill);
      row.append(el('span', 'lbl', x.label), el('span', 'val', `${n(x.count)}${base ? ` · ${pct}%` : ''}`), bar); box.append(row);
    });
    return box;
  }
  function hoursBox(hours, basis) {
    const wrap = el('div'); wrap.append(el('h3', 'i-sub', 'Busiest hours'), el('p', 'i-note', `${basis === 'visits' ? 'Visits' : 'All interactions'} by hour of the day, in Dubai time.`));
    const grid = el('div', 'i-hours'), max = Math.max(1, ...hours);
    hours.forEach((v, h) => { const c = el('div'); c.title = `${String(h).padStart(2, '0')}:00 to ${String(h).padStart(2, '0')}:59 · ${n(v)}`; const b = el('i'); b.style.height = `${Math.round(v / max * 100)}%`; c.append(b, el('span', null, h % 3 === 0 ? String(h).padStart(2, '0') : '')); grid.append(c); });
    wrap.append(grid); return wrap;
  }
  function renderMore(s) {
    const box = $('iMore'); if (!s.visits) { box.replaceChildren(); return; }
    const T = s.totals, v = s.visits, ph = s.phone || {}, as = s.assistant || {}, top = s.top || {};
    const visitorTiles = el('div', 'i-tiles');
    visitorTiles.append(
      tile('Visits', n(v.count), `Today: ${n(s.todayTotals.visit_started)}`, true),
      tile('Average time per visit', mins(v.averageSeconds), `Median: ${mins(v.medianSeconds)}`),
      tile('Pages viewed', n(T.page_viewed), v.count ? `${(T.page_viewed / v.count || 0).toFixed(1)} per visit` : ''),
      tile('QR codes scanned on phones', n(ph.opened), `${n(ph.saved)} saved passports · ${n(ph.list)} course lists`),
      tile('Passports created on the kiosk', n(T.passport_generated), `${n(s.totals.passport_created)} saved with SAS`),
      tile('AI Assistant questions', n(T.assistant_asked), `${n(as.typed)} typed · ${n(as.suggested)} suggested`),
      tile('Courses opened', n((T.course_opened || 0) + (ph.courses || 0)), `${n(T.course_opened)} on the kiosk · ${n(ph.courses)} on phones`),
      tile('Passports downloaded', n(T.passport_downloaded), `${n(ph.images)} saved on phones · ${n(ph.shared)} shared`));
    const flow = el('div', 'i-grid');
    flow.append(funnelBox(s.funnel || []), bars('Journey started from', top.wizardFrom), bars('Journeys left before the result, at', top.wizardClosedAt), bars('How visits ended', v.byReason), bars('Language used', v.byLang));
    const content = el('div', 'i-grid');
    content.append(bars('Pages', top.pages), bars('Home buttons', top.homeActions), bars('Interests chosen', top.interests), bars('Recommended interests chosen', top.interestsRecommended),
      bars('Demos opened', top.demos), bars('Courses opened on the kiosk', top.courses), bars('Courses opened on phones', top.phoneCourses), bars('Booth sessions opened', top.sessions),
      bars('Learning tracks opened', top.tracks), bars('Industries explored', top.industries), bars('Industry sections', top.industryTabs), bars('Role paths', top.rolePaths), bars('Headlines opened', top.news));
    const fekra = el('div', 'i-tiles');
    fekra.append(tile('Fekra messages', n(T.fekra_message)), tile('Fekra research runs', n(T.fekra_research)), tile('Fekra reviews opened', n(T.fekra_review)),
      tile('Language switches', n(v.languageSwitches)), tile('QR destinations previewed', n(T.qr_previewed)));
    box.replaceChildren(
      el('h3', 'i-sub', 'Visitors'), el('p', 'i-note', 'A visit starts with the first tap after the kiosk was cleared and ends at the reset button, after inactivity, or with Done after the passport. A person who comes back counts again.'), visitorTiles,
      el('h3', 'i-sub', 'The journey, step by step'), flow,
      hoursBox(s.hours || [], s.hoursBasis),
      el('h3', 'i-sub', 'What visitors looked at'), content,
      el('h3', 'i-sub', 'Fekra and more'), fekra);
  }
  async function loadInteractions() {
    $('iErr').hidden = true;
    try {
      const res = await fetch('api/interactions', { headers: { Authorization: `Bearer ${key}` }, cache: 'no-store' });
      const out = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(out.error || 'The interaction counts could not be loaded.');
      renderInteractions(out);
      if (!out.storage.persistent) { $('iErr').textContent = 'Temporary storage: interaction counts are lost whenever the server is redeployed. Attach a volume on Railway and set DATA_DIR.'; $('iErr').hidden = false; }
    } catch (e) { $('iErr').textContent = e.message; $('iErr').hidden = false; }
    $('sInter').hidden = false;
  }

  function fail(msg) { const e = $('sErr'); e.textContent = msg; e.hidden = false; }
  /* ---------- Fekra proposals and who downloaded them ---------- */
  let proposals = [];
  const STATUS = { draft: 'Draft', under_review: 'Under review', finalized: 'Finalized' };
  function renderFekra() {
    const q = $('fFilter').value.trim().toLowerCase();
    const shown = q ? proposals.filter(p => [p.ref, p.title, ...p.downloads.map(d => d.email || '')].join(' ').toLowerCase().includes(q)) : proposals;
    $('fRows').replaceChildren(...shown.map(p => {
      const tr = document.createElement('tr');
      const emails = [...new Set(p.downloads.map(d => d.email).filter(Boolean))];
      const last = p.downloads[0];
      tr.append(cell(p.ref, 'mono'), cell(p.title || '(untitled)'), cell(STATUS[p.status] || p.status), cell(when(p.updatedAt)), cell(emails.join(', ') || '—'), cell(last ? when(last.at) + (p.downloads.length > 1 ? ` (${p.downloads.length} times)` : '') : '—'));
      const pdfCell = document.createElement('td');
      if (p.pdfAt) {
        const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'j-btn'; btn.textContent = 'Download PDF';
        btn.addEventListener('click', () => downloadPdf(p.ref, btn));
        pdfCell.append(btn);
      } else pdfCell.textContent = '—';
      tr.append(pdfCell);
      return tr;
    }));
    const withEmail = proposals.filter(p => p.downloads.some(d => d.email)).length;
    $('fCount').textContent = `${proposals.length} Fekra proposal${proposals.length === 1 ? '' : 's'} · ${withEmail} downloaded with an email`;
  }
  async function loadFekra() {
    try {
      const res = await fetch('api/fekra/export', { headers: { Authorization: `Bearer ${key}` }, cache: 'no-store' });
      const out = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(out.error || 'The Fekra proposals could not be loaded.');
      proposals = out.proposals || [];
      const warn = [];
      if (!out.storage || !out.storage.persistent) warn.push('Temporary storage: proposals are lost whenever the server is redeployed. Attach a volume on Railway and set DATA_DIR.');
      $('fWarn').textContent = warn.join(' '); $('fWarn').hidden = !warn.length;
      renderFekra();
    } catch (e) { $('fWarn').textContent = e.message; $('fWarn').hidden = false; }
    $('sFekra').hidden = false;
  }
  /* the copy of the PDF the person downloaded, to attach when the team emails it to them */
  async function downloadPdf(ref, btn) {
    btn.disabled = true;
    try {
      const res = await fetch(`api/fekra/export/${encodeURIComponent(ref)}/pdf`, { headers: { Authorization: `Bearer ${key}` }, cache: 'no-store' });
      if (!res.ok) throw new Error();
      const blob = await res.blob(), url = URL.createObjectURL(blob), a = document.createElement('a');
      a.href = url; a.download = `Fekra-${ref}.pdf`;
      document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 5000);
    } catch { window.alert('The PDF could not be downloaded. Try again.'); }
    btn.disabled = false;
  }
  $('fFilter').addEventListener('input', renderFekra);
  $('fCsv').addEventListener('click', async () => {
    const btn = $('fCsv'); btn.disabled = true;
    try {
      const res = await fetch('api/fekra/export?format=csv', { headers: { Authorization: `Bearer ${key}` }, cache: 'no-store' });
      if (!res.ok) throw new Error();
      const blob = await res.blob(), url = URL.createObjectURL(blob), a = document.createElement('a');
      a.href = url; a.download = `fekra-proposals-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 5000);
    } catch { window.alert('The Fekra CSV could not be downloaded. Try again.'); }
    btn.disabled = false;
  });

  async function load() {
    $('sErr').hidden = true;
    let res;
    try { res = await fetch('api/passports/export', { headers: { Authorization: `Bearer ${key}` }, cache: 'no-store' }); }
    catch { return fail('The server could not be reached. Check the connection and try again.'); }
    const out = await res.json().catch(() => ({}));
    if (res.status === 401) { key = ''; return fail('The staff key is not correct.'); }
    if (out.reason === 'not_configured') return fail('Staff access is not set up: set PASSPORT_ADMIN_TOKEN (at least 20 characters) in the server’s variables.');
    if (out.reason === 'no_store') return fail('Saving passports is turned off on this server (PASSPORT_SAVE=off).');
    if (!res.ok) return fail(out.error || 'The list could not be loaded.');
    rows = out.passports || [];
    $('sInfo').textContent = `Each passport is deleted automatically ${out.storage.retentionDays} days after it was saved, or sooner if the visitor deletes it from their phone.`;
    $('sWarn').hidden = !!out.storage.persistent;
    $('sLogin').hidden = true; $('sList').hidden = false; $('sReset').hidden = false;
    render();
    loadInteractions();
    loadFekra();
  }
  $('sForm').addEventListener('submit', e => { e.preventDefault(); key = $('sKey').value.trim(); $('sKey').value = ''; if (key) load(); });
  $('sFilter').addEventListener('input', render);
  $('sLock').addEventListener('click', () => { openRows.clear(); forgetThumbs(); key = ''; rows = []; $('sRows').replaceChildren(); $('sFilter').value = ''; $('sList').hidden = true; $('sInter').hidden = true; $('sFekra').hidden = true; $('sReset').hidden = true; $('rMsg').hidden = true; $('rConfirm').value = ''; proposals = []; $('fRows').replaceChildren(); $('fFilter').value = ''; $('iTiles').replaceChildren(); $('iBreak').replaceChildren(); $('iDays').replaceChildren(); $('sLogin').hidden = false; $('sKey').focus(); });
  /* reset: deletes the ticked data on the server (POST api/staff/reset), then reloads the page's lists */
  const rReady = () => { $('rGo').disabled = $('rConfirm').value.trim() !== 'RESET' || !['rPass', 'rInter', 'rFekra'].some(id => $(id).checked); };
  ['rConfirm', 'rPass', 'rInter', 'rFekra'].forEach(id => $(id).addEventListener('input', rReady));
  $('rForm').addEventListener('submit', async e => {
    e.preventDefault(); rReady(); if ($('rGo').disabled) return;
    const msg = $('rMsg'), btn = $('rGo'); btn.disabled = true; msg.hidden = false; msg.className = 's-msg'; msg.textContent = 'Deleting…';
    try {
      const res = await fetch('api/staff/reset', { method: 'POST', headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' }, cache: 'no-store',
        body: JSON.stringify({ confirm: 'RESET', passports: $('rPass').checked, interactions: $('rInter').checked, fekra: $('rFekra').checked }) });
      const out = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(out.error || 'The reset failed.');
      const r = out.removed || {}, parts = [];
      if ('passports' in r) parts.push(`${r.passports} saved passport${r.passports === 1 ? '' : 's'}`);
      if ('interactions' in r) parts.push(`${r.interactions} interaction${r.interactions === 1 ? '' : 's'}`);
      if ('fekra' in r) parts.push(`${r.fekra} Fekra proposal${r.fekra === 1 ? '' : 's'}`);
      msg.className = 's-msg ok'; msg.textContent = `Done. Deleted ${parts.join(', ') || 'nothing'}.`;
      $('rConfirm').value = ''; forgetThumbs(); load();
    } catch (err) { msg.className = 's-msg err'; msg.textContent = err.message; }
    rReady();
  });
  $('iCsv').addEventListener('click', async () => {
    const btn = $('iCsv'); btn.disabled = true;
    try {
      const res = await fetch('api/interactions?format=csv', { headers: { Authorization: `Bearer ${key}` }, cache: 'no-store' });
      if (!res.ok) throw new Error();
      const blob = await res.blob(), url = URL.createObjectURL(blob), a = document.createElement('a');
      a.href = url; a.download = `agentic-ai-interactions-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 5000);
    } catch { window.alert('The interactions CSV could not be downloaded. Try again.'); }
    btn.disabled = false;
  });
  $('sZip').addEventListener('click', async () => {
    const btn = $('sZip'), label = btn.textContent; btn.disabled = true; btn.textContent = 'Preparing ZIP…';
    try {
      const res = await authed('api/passports/export/images.zip');
      if (!res.ok) throw new Error();
      saveBlob(await res.blob(), `agentic-ai-passport-images-${new Date().toISOString().slice(0, 10)}.zip`);
    } catch { window.alert('The images could not be downloaded. Try again.'); }
    btn.disabled = false; btn.textContent = label;
  });
  $('sCsv').addEventListener('click', async () => {
    const btn = $('sCsv'); btn.disabled = true;
    try {
      const res = await fetch('api/passports/export?format=csv', { headers: { Authorization: `Bearer ${key}` }, cache: 'no-store' });
      if (!res.ok) throw new Error();
      const blob = await res.blob(), url = URL.createObjectURL(blob), a = document.createElement('a');
      a.href = url; a.download = `agentic-ai-passports-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 5000);
    } catch { window.alert('The CSV could not be downloaded. Try again.'); }
    btn.disabled = false;
  });
})();
