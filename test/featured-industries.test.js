'use strict';
/* Featured industries on AI Across Industries: the content layer (public/data/featured-industries.js) and how it is wired in
   next to the official SAS industry catalogue (public/data/industries.js, tested elsewhere). */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const D = require('../public/data/featured-industries.js');

const PUB = path.join(__dirname, '..', 'public');
const AR = /[\u0600-\u06FF]/;
const STATUSES = ['operational', 'pilot', 'development', 'future'];

/* every {en, ar} pair in the data, with where it was found */
function pairs(o, at = 'data', out = []) {
  if (Array.isArray(o)) o.forEach((x, i) => pairs(x, `${at}[${i}]`, out));
  else if (o && typeof o === 'object') {
    if ('en' in o && typeof o.en === 'string') out.push({ at, v: o });
    Object.entries(o).forEach(([k, v]) => { if (k !== 'en' && k !== 'ar') pairs(v, `${at}.${k}`, out); });
  }
  return out;
}
/* every string a visitor can read (not URLs, ids, dates or image paths) */
function texts(o, out = []) {
  if (typeof o === 'string') out.push(o);
  else if (Array.isArray(o)) o.forEach(x => texts(x, out));
  else if (o && typeof o === 'object') Object.entries(o).forEach(([k, v]) => { if (!['url', 'src', 'page', 'licenseUrl', 'id', 'radar', 'checked', 'date', 'check', 'icon', 'layout', 'image', 'accent', 'status', 'horizon', 'h'].includes(k)) texts(v, out); });
  return out;
}

test('exactly four industries, in order, with the titles and descriptions of the brief', () => {
  assert.deepEqual(D.industries.map(i => [i.num, i.title.en, i.tagline.en]), [
    ['01', 'Border Security & Immigration', 'Intelligent borders, secure identities and seamless passenger journeys.'],
    ['02', 'Government & Smart Cities', 'Proactive public services and intelligent urban ecosystems.'],
    ['03', 'Aviation & Airports', 'Intelligent airport operations and next-generation travel experiences.'],
    ['04', 'Transportation & Logistics', 'Intelligent mobility, connected supply chains and optimized operations.']
  ]);
});

test('every text is in English and Arabic', () => {
  const all = pairs(D);
  assert.ok(all.length > 400, `only ${all.length} bilingual texts found`);
  all.forEach(({ at, v }) => {
    assert.ok(v.en.trim(), `${at}: English missing`);
    assert.ok(typeof v.ar === 'string' && v.ar.trim(), `${at}: Arabic missing`);
    if (/[A-Za-z]{3}/.test(v.en)) assert.match(v.ar, AR, `${at}: Arabic text has no Arabic letters`);
    assert.ok(!/[A-Za-z]{2,}[\u0620-\u064A]|[\u0620-\u064A][A-Za-z]{2,}/.test(v.ar), `${at}: Latin letters glued to Arabic: ${v.ar}`);
  });
});

test('each industry page has the five sections, filled', () => {
  D.industries.forEach(ind => {
    assert.ok(ind.stats.length >= 2 && ind.stats.length <= 3, ind.id + ' stats');
    assert.ok(ind.today.length >= 6, ind.id + ' AI today');
    assert.ok(ind.trends.length >= 5, ind.id + ' trends');
    ind.trends.forEach(t => assert.ok(['now', 'next', 'later'].includes(t.horizon), t.id));
    assert.ok(ind.stories.length >= 3, ind.id + ' stories');
    assert.ok(ind.outlook.length >= 3, ind.id + ' outlook');
    ind.outlook.forEach(o => assert.ok(['near', 'mid', 'long'].includes(o.h), o.title.en));
    assert.equal(ind.agentic.agents.length, 5, ind.id + ' agents');
    assert.ok(fs.existsSync(path.join(PUB, D.images[ind.image].src)), ind.id + ' photo');
  });
});

test('every statistic and outcome cites a listed source; nothing is unsourced', () => {
  const used = new Set();
  D.industries.forEach(ind => {
    ind.stats.forEach(s => { assert.ok(s.src && s.src.length, `${ind.id}/${s.id}: no source`); s.src.forEach(id => { assert.ok(D.sources[id], `${ind.id}/${s.id}: unknown source ${id}`); used.add(id); }); });
    ind.stories.forEach(st => {
      assert.ok(STATUSES.includes(st.status), `${st.id}: status ${st.status}`);
      assert.ok(st.date === null || /^\d{4}(-\d{2}(-\d{2})?)?$/.test(st.date), `${st.id}: date ${st.date}`);
      ['country', 'org', 'title', 'challenge', 'application'].forEach(k => assert.ok(st[k] && st[k].en && st[k].ar, `${st.id}: ${k}`));
      assert.ok(st.src.length, `${st.id}: no source`);
      st.src.forEach(id => { assert.ok(D.sources[id], `${st.id}: unknown source ${id}`); used.add(id); });
      st.outcomes.forEach((o, i) => { assert.ok(o.src, `${st.id}: outcome ${i} has no source`); assert.ok(st.src.includes(o.src), `${st.id}: outcome ${i} cites ${o.src}, which is not in the story's sources`); });
    });
  });
  Object.entries(D.sources).forEach(([id, s]) => {
    assert.match(s.url, /^https:\/\//, id);
    assert.ok(s.title && s.publisher.en && s.publisher.ar, id);
    assert.ok(s.date === null || /^\d{4}(-\d{2}(-\d{2})?)?$/.test(s.date), `${id}: date`);
    assert.match(s.checked, /^\d{4}-\d{2}-\d{2}$/, `${id}: checked`);
    assert.ok(['direct', 'index'].includes(s.check), `${id}: check`);
    assert.ok(used.has(id), `${id} is listed but never cited`);
  });
});

test('each industry has its own agentic scenario, wired correctly and ending with a person', () => {
  const layouts = D.industries.map(i => i.agentic.layout);
  assert.equal(new Set(layouts).size, 4, 'four different diagram layouts');
  assert.equal(new Set(D.industries.map(i => i.agentic.trigger.label.en)).size, 4, 'four different scenarios');
  D.industries.forEach(ind => {
    const A = ind.agentic, nodes = new Set(['trigger', 'orch', 'human', ...A.agents.map(a => a.id), ...A.outputs.map(o => o.id)]);
    [A.trigger, A.orch, A.human, ...A.agents, ...A.outputs].forEach(n => assert.ok(n.x >= 40 && n.x <= 960 && n.y >= 40 && n.y <= 520, `${ind.id}: node off the diagram`));
    const touched = new Set();
    A.steps.forEach((s, i) => s.edges.forEach(([a, b]) => { assert.ok(nodes.has(a) && nodes.has(b), `${ind.id} step ${i}: ${a}>${b}`); touched.add(a); touched.add(b); }));
    nodes.forEach(n => assert.ok(touched.has(n), `${ind.id}: ${n} never takes part in the scenario`));
    assert.ok(A.steps[A.steps.length - 1].edges.some(e => e.includes('human')), `${ind.id}: the last step must be the human decision`);
    A.agents.forEach(a => { assert.ok(a.role.en && a.value.en && a.tasks.length >= 2, `${ind.id}/${a.id}`); });
    if (A.track) assert.equal(A.trackOfStep.length, A.steps.length, `${ind.id}: track steps`);
  });
  assert.equal(D.ui.illustrative.en, 'Illustrative future-state concept');
});

test('vendor-neutral: no SAS and no commercial AI or technology vendor anywhere a visitor can read', () => {
  const words = texts({ ...D, sources: Object.values(D.sources).map(s => ({ title: s.title, publisher: s.publisher })) }).join('\n');
  ['SAS', 'Microsoft', 'Google', 'Amazon', 'AWS', 'IBM', 'Oracle', 'NVIDIA', 'OpenAI', 'Anthropic', 'Claude', 'Salesforce', 'Palantir', 'Thales', 'Searidge', 'Kongsberg', 'Wärtsilä', 'Siemens', 'Cisco', 'Hapag', 'Aurrigo', 'GE Aerospace', 'PortXchange', 'Pronto']
    .forEach(v => assert.ok(!new RegExp(`\\b${v}\\b`).test(words), `mentions ${v}`));
});

test('GDRFA appears only in sourced facts (its published Red Carpet results), never in this kiosk\'s own wording', () => {
  const sourced = new Set();
  D.industries.forEach(ind => {
    ind.stats.forEach(st => pairs(st).forEach(p => sourced.add(p.v)));
    ind.stories.forEach(st => pairs(st).forEach(p => sourced.add(p.v)));
  });
  pairs(D).filter(({ v }) => /GDRFA|الإدارة العامة للإقامة|الإدارة العامة للهوية/.test(v.en + v.ar)).forEach(({ at, v }) => assert.ok(sourced.has(v), `${at}: ${v.en}`));
  D.industries.forEach(ind => assert.ok(!/GDRFA/.test(JSON.stringify([ind.agentic, ind.today, ind.trends, ind.outlook])), ind.id));
  assert.ok(!/GDRFA|الإدارة العامة/.test(JSON.stringify(D.ui)), 'the page wording names no organisation');
});

test('photos are free-licensed, credited, and the Radar keys are unique', () => {
  Object.values(D.images).forEach(im => {
    assert.ok(im.credit && im.credit.author && /^(CC0|CC BY(-SA)? \d\.\d)$/.test(im.credit.license), im.src);
    assert.match(im.credit.page, /^https:\/\/commons\.wikimedia\.org\/wiki\/File:/, im.src);
  });
  const keys = D.industries.flatMap(i => [i.radar.sector, ...i.trends.map(t => t.radar)]);
  assert.equal(new Set(keys).size, keys.length, 'radar keys repeat');
});

test('loaded before app.js, shown as a featured row above the SAS catalogue, which stays', () => {
  const html = fs.readFileSync(path.join(PUB, 'index.html'), 'utf8');
  const a = html.indexOf('data/featured-industries.js'), b = html.indexOf('featured-industries-ui.js'), c = html.indexOf('src="app.js"');
  assert.ok(a > 0 && a < b && b < c, 'script order');
  assert.ok(html.includes('data/industries.js'), 'the official SAS industry catalogue is still loaded');
  const app = fs.readFileSync(path.join(PUB, 'app.js'), 'utf8');
  assert.ok(app.includes('FEAT_IND.hubSection()') && app.includes('FEAT_IND.render(root)'), 'featured row and pages wired in');
  assert.ok(app.includes('industryDetailHTML(d)') && app.includes('class="xi-grid"'), 'SAS catalogue and its pages kept');
  new Function(fs.readFileSync(path.join(PUB, 'featured-industries-ui.js'), 'utf8')); // parses
});
