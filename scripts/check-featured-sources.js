'use strict';
/* `node scripts/check-featured-sources.js` — checks that every source and photo page cited on the
   featured industry pages still answers. Needs network access and curl (it goes through any proxy
   set in the environment). Run it before an event; it is not part of `npm test`.

   Some official sites (ICAO, OECD, and sites that block traffic from outside their country) refuse
   automated requests or put up a bot check. Those answer 403/429 or time out here even though the
   page is fine in a browser: open those by hand. Sources marked check: 'index' in
   public/data/featured-industries.js are the ones that were confirmed through a search engine for that reason. */
const { execFileSync } = require('node:child_process');
const D = require('../public/data/featured-industries.js');

const urls = [
  ...Object.entries(D.sources).map(([id, s]) => ({ id, url: s.url, check: s.check })),
  ...Object.entries(D.images).map(([id, im]) => ({ id: 'photo:' + id, url: im.credit.page, check: 'direct' }))
];
let bad = 0;
for (const { id, url, check } of urls) {
  let code = '000';
  try {
    code = execFileSync('curl', ['-s', '-o', '/dev/null', '-L', '--max-time', '30', '-A', 'Mozilla/5.0 (source link check)', '-w', '%{http_code}', url], { encoding: 'utf8' }).trim();
  } catch (e) { code = (e.stdout || '000').toString().trim() || '000'; }
  const ok = /^2\d\d$/.test(code), blocked = ['403', '429', '000'].includes(code);
  const note = ok ? 'OK' : blocked ? (check === 'index' ? 'blocked for automated checks (expected; confirmed via search index)' : 'blocked or unreachable: open by hand') : 'BROKEN';
  if (!ok && !(blocked && check === 'index')) bad++;
  console.log(`${ok ? '✓' : blocked ? '?' : '✗'} ${code} ${id.padEnd(22)} ${note}  ${url}`);
}
console.log(bad ? `\n${bad} link(s) need a look.` : '\nAll links answer (or are expected to block automated checks).');
process.exit(bad ? 1 : 0);
