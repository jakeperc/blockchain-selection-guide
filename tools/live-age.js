/* Fails when the live guide's revision date is too old.
     node tools/live-age.js [--max-days 100]
   Reads dateModified from the page the live site is serving, not from the repository, so it also catches
   an update that was drafted but never merged. Run daily by .github/workflows/freshness.yml. */
const URL_LIVE = 'https://blockchain-selection.jakepercy.com/';
const i = process.argv.indexOf('--max-days');
const limit = i > 0 ? Number(process.argv[i + 1]) : 100;

(async () => {
  const res = await fetch(URL_LIVE, { headers: { 'cache-control': 'no-cache' } });
  if (!res.ok) throw new Error(`${URL_LIVE} answered HTTP ${res.status}`);
  const m = /"dateModified":\s*"(\d{4}-\d{2}-\d{2})"/.exec(await res.text());
  if (!m) throw new Error('no dateModified on the live page');
  const days = Math.floor((Date.now() - Date.parse(`${m[1]}T00:00:00Z`)) / 86400000);
  console.log(`Live guide revised ${m[1]}: ${days} days old (limit ${limit}).`);
  if (days > limit) throw new Error(`The live guide is ${days} days old, more than ${limit}. Merge the open refresh, or run one.`);
})().catch((e) => { console.error(e.message); process.exitCode = 1; });
