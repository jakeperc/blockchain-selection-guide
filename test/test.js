#!/usr/bin/env node
/**
 * Enterprise Blockchain Selection Guide — test suite
 * -----------------------------------------------------------------------------
 * Runs against the BUILT artifact (dist/index.html) so it tests what ships.
 *   npm run build && npm test
 *
 * Requires jsdom (devDependency only — nothing ships to the browser).
 */
const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');

const FILE = path.join(__dirname, '..', 'dist', 'index.html');
if (!fs.existsSync(FILE)) {
  console.error('dist/index.html not found — run `node build.js` first.');
  process.exit(1);
}

let pass = 0, fail = 0;
const results = [];
function check(name, actual, expected) {
  const ok = JSON.stringify(actual) === JSON.stringify(expected);
  ok ? pass++ : fail++;
  results.push({ ok, name, actual, expected });
}
function truthy(name, v) { check(name, !!v, true); }

const dom = new JSDOM(fs.readFileSync(FILE, 'utf8'), {
  runScripts: 'dangerously',
  pretendToBeVisual: true,
  // A real origin, or localStorage throws and the persistence tests silently
  // exercise the fallback path instead of the feature.
  url: 'https://localhost/',
  beforeParse(w) {
    w.IntersectionObserver = class { observe() {} unobserve() {} disconnect() {} };
  },
});
const { window } = dom;
const d = window.document;
const errors = [];
window.addEventListener('error', (e) => errors.push(e.message));
window.scrollTo = () => {};

setTimeout(async () => {
  const $ = (s) => d.querySelector(s);
  const $$ = (s) => [...d.querySelectorAll(s)];

  /* ---------------------------------------------------------------- boot -- */
  check('no script errors on load', errors, []);
  check('sections rendered', $$('main section').length, 8);
  check('nav links', $$('nav.stick a').length, 8);
  check('single theme bootstrap', (fs.readFileSync(FILE, 'utf8').match(/prefers-color-scheme: dark/g) || []).length >= 1, true);

  /* ------------------------------------------------------------- content -- */
  check('use-case cards', $$('.uc-card').length, 12);
  check('platform cards', $$('.pf-card').length, 9);
  check('graveyard cards', $$('.gy-card').length, 7);
  check('matrix rows', $$('#mxTable tbody tr').length, 12);
  check('matrix columns', $$('#mxTable thead th[data-pf]').length, 9);
  check('matrix cells', $$('#mxTable td.cell').length, 108);
  check('mortality questions', $$('#mortQs .mq').length, 9);
  check('mortality options', $$('#mortQs .mopt').length, 36);

  /* --------------------------------------------------------------- colour -- */
  check('every column carries a hue',
    $$('#mxTable thead th[data-pf]').every((t) => (t.getAttribute('style') || '').includes('--c:var(--pf-')),
    true);  check('nine distinct column hues',
    new Set($$('#mxTable thead th[data-pf]').map((t) => t.getAttribute('style'))).size, 9);
  /* Cells deliberately carry no platform hue: one accent heat ramp, so a
     rating means the same thing in every column. Hue lives on the header. */
  check('cells carry no platform hue',
    $$('#mxTable td.cell').filter((c) => (c.getAttribute('style') || '').includes('--c:var(--pf-')).length, 0);
  check('every cell has a heat class',
    $$('#mxTable td.cell button').filter((b) => /\bs[0-3]\b/.test(b.className)).length, 108);
  check('use-case category hues', $$('.uc-card').filter((c) => (c.getAttribute('style') || '').includes('--k:var(--cat-')).length, 12);
  check('platform cards carry hue', $$('.pf-card').filter((c) => (c.getAttribute('style') || '').includes('--c:var(--pf-')).length, 9);
  truthy('no undefined in inline styles', !$$('[style]').some((e) => e.getAttribute('style').includes('undefined')));

  /* --------------------------------------------------------------- matrix -- */
  $('button[data-uc="rwa"][data-pf="solana"]').click();
  truthy('cell tap writes a note', $('#mxNote .who').textContent.includes('Solana'));
  truthy('note adopts platform hue', $('#mxNote').getAttribute('style').includes('--pf-solana'));
  check('crosshair marks the column', $$('#mxTable .colsel').length, 13);  // 12 cells + header
  check('crosshair marks one row', $$('#mxTable tr.rowsel').length, 1);
  truthy('crosshair row holds the selected cell',
    $('#mxTable tr.rowsel').contains($('#mxTable button.sel')));
  // Selecting elsewhere must move the crosshair, not accumulate a second one.
  $('button[data-uc="rwa"][data-pf="corda"]').click();
  check('crosshair follows the selection', $$('#mxTable .colsel').length, 13);
  check('only one cell stays selected', $$('#mxTable button.sel').length, 1);
  let badNotes = 0;
  $$('#mxTable td.cell button').forEach((b) => {
    b.click();
    const t = $('#mxNote').textContent;
    if (/undefined|\bNaN\b/.test(t)) badNotes++;
  });
  check('all 108 cell notes clean', badNotes, 0);

  $('[data-f="perm"]').click();
  check('permissioned filter', $$('#mxTable thead th[data-pf]').length, 3);
  check('filter sets aria-pressed', $('[data-f="perm"]').getAttribute('aria-pressed'), 'true');
  $('[data-f="pub"]').click();
  check('public filter', $$('#mxTable thead th[data-pf]').length, 6);
  $('[data-f="all"]').click();
  truthy('note resets on filter change', $('#mxNote').textContent.includes('Select any cell'));
  check('filter change clears the crosshair', $$('#mxTable .rowsel,#mxTable .colsel').length, 0);

  /* ------------------------------------------------------------ accordion -- */
  $('#uc-depin .uc-head').click();
  truthy('accordion opens', $('#uc-depin').classList.contains('open'));
  check('aria-expanded syncs', $('#uc-depin .uc-head').getAttribute('aria-expanded'), 'true');
  truthy('field note present', !!$('#uc-depin .fieldnote'));

  /* --------------------------------------------------------------- wizard -- */
  const pick = (j) => $$('#wizBody .wiz-opt')[j].click();
  [0, 1, 2, 0, 0, 1, 0].forEach(pick);
  check('database verdict fires', $('#wizBody .stamp').textContent, 'Verdict: use a database');
  check('three ranked results', $$('#wizBody .res-item').length, 3);
  truthy('results carry platform hue', $$('#wizBody .res-item').every((i) => i.hasAttribute('data-pf')));
  $('#wizRestart').click();
  [1, 0, 3, 0, 0, 1, 0].forEach(pick);
  truthy('consortium path picks a permissioned chain',
    ['R3 Corda', 'Hyperledger Fabric'].includes($('#wizBody .res-item .rn').textContent));
  $('#wizRestart').click();
  [2, 2, 0, 1, 1, 0, 2].forEach(pick);
  truthy('payments path picks a public chain',
    ['Solana', 'Stellar', 'XRP Ledger', 'Ethereum'].includes($('#wizBody .res-item .rn').textContent));
  $('#wizRestart').click();
  pick(0);
  $('#wizBack').click();
  check('back button returns to Q1', $('#wizStep').textContent, 'Q1 / 7');

  /* ------------------------------------------------------------ mortality -- */
  const MORTQ = window.eval('MORTQ');
  const CASES = window.eval('CASES');
  const answer = (v) => v.forEach((oi, qi) => $(`#mortQs .mopt[data-q="${qi}"][data-o="${oi}"]`).click());
  const reset = () => $('#mortReset').click();
  const score = () => parseInt($('#mortVal').textContent.trim(), 10);
  const band = () => $('#mortStamp .stamp').textContent;

  check('case set size', CASES.length, 14);
  truthy('empty state before answering', $('#mortOut').textContent.includes('0 of 9'));

  // Every documented project must land on the correct side of the model.
  let contradictions = [];
  CASES.forEach((c) => {
    reset();
    answer(c.a);
    const b = band();
    if ((c.fate === 'live' && b === 'Graveyard profile') ||
        (c.fate === 'dead' && b === 'Survivor profile')) contradictions.push(`${c.n} (${c.fate}) -> ${b}`);
  });
  check('model self-consistent across all cases', contradictions, []);

  // Calibration anchors — these exact scores are the model's published claims.
  const byName = (n) => CASES.find((c) => c.n === n);
  reset(); answer(byName('we.trade').a);
  check('we.trade scores 22', score(), 22);
  check('we.trade band', band(), 'Graveyard profile');
  reset(); answer(byName('TradeLens').a);
  check('TradeLens scores 19', score(), 19);
  check('TradeLens band', band(), 'Elevated risk');
  reset(); answer(byName('CHESS Replacement').a);
  check('CHESS scores 11', score(), 11);
  check('CHESS band', band(), 'Mandate-dependent');
  reset(); answer(byName('MediLedger').a);
  check('MediLedger scores 4', score(), 4);
  check('MediLedger band', band(), 'Survivor profile');

  // Nearest-neighbour: replaying a case should surface itself first.
  reset(); answer(byName('we.trade').a);
  check('nearest match finds itself', $('#mortOut .mort-match .mm-n').textContent, 'we.trade');

  // Extremes.
  reset(); answer(new Array(9).fill(0));
  check('all-safe score', score(), 0);
  truthy('clean sweep note shown', !!$('#mortOut .mort-clean'));
  reset(); answer(new Array(9).fill(3));
  check('all-risk score', score(), 27);
  check('all-risk findings listed', $$('#mortOut .mort-risk').length, 9);
  truthy('every finding carries a fix', $$('#mortOut .mort-risk .mrf').every((x) => x.textContent.trim().length > 25));

  // Fuzz: no undefined/NaN can reach the output on any combination.
  let dirty = 0;
  for (let t = 0; t < 300; t++) {
    reset();
    answer(Array.from({ length: 9 }, () => Math.floor(Math.random() * 4)));
    const txt = ($('#mortOut').textContent + $('#mortStamp').textContent)
      .replace(/exit undefined/g, ''); // legitimate copy in option 09-D
    if (/undefined|\bNaN\b/.test(txt)) dirty++;
  }
  check('300 random draws clean', dirty, 0);
  reset();
  check('reset clears selections', $$('#mortQs .mopt.on').length, 0);

  /* ---------------------------------------------------------------- theme -- */
  const before = d.documentElement.getAttribute('data-theme');
  $('#themeToggle').click();
  truthy('theme toggles', d.documentElement.getAttribute('data-theme') !== before);
  truthy('meta theme-color follows', ['#F7F8FA', '#0C111B'].includes($('meta[name="theme-color"]').getAttribute('content')));
  truthy('toggle label updates', /Switch to (light|dark) mode/.test($('#themeToggle').getAttribute('aria-label')));
  check('theme choice persisted', window.localStorage.getItem('ebsg-theme'),
    d.documentElement.getAttribute('data-theme'));
  $('#themeToggle').click();
  check('persisted choice tracks second toggle', window.localStorage.getItem('ebsg-theme'),
    d.documentElement.getAttribute('data-theme'));

  /* ------------------------------------------------------- shipping surface -- */
  const raw = fs.readFileSync(FILE, 'utf8');
  const meta = (sel, attr = 'content') => (($(sel) || {}).getAttribute || (() => null)).call($(sel) || {}, attr);

  check('no unreplaced build tokens', /\{\{[A-Z_]+\}\}/.test(raw), false);
  truthy('canonical url', $('link[rel="canonical"]'));
  truthy('svg favicon inlined', ($('link[rel="icon"]').getAttribute('href') || '').startsWith('data:image/svg+xml'));
  truthy('ico fallback', $('link[rel="alternate icon"]'));
  truthy('apple touch icon', $('link[rel="apple-touch-icon"]'));
  truthy('web manifest', $('link[rel="manifest"]'));
  check('twitter card type', meta('meta[name="twitter:card"]'), 'summary_large_image');
  truthy('og:title', meta('meta[property="og:title"]'));
  truthy('og:description', meta('meta[property="og:description"]'));
  // Scrapers do not resolve relative image URLs — this one must be absolute.
  truthy('og:image is absolute', /^https?:\/\//.test(meta('meta[property="og:image"]') || ''));
  truthy('structured data parses', (() => {
    try { return !!JSON.parse($('script[type="application/ld+json"]').textContent).headline; }
    catch (e) { return false; }
  })());

  // Sidecar files a browser or crawler fetches by URL.
  ['favicon.ico', 'favicon.svg', 'apple-touch-icon.png', 'icon-192.png', 'icon-512.png',
    'og-image.png', 'site.webmanifest', 'robots.txt', 'sitemap.xml', 'llms.txt', 'guide.md']
    .forEach((f) => truthy(`emits ${f}`, fs.existsSync(path.join(__dirname, '..', 'dist', f))));

  /* ------------------------------------------------------------- responsive -- */
  truthy('skip link first in body', $('body > a.skip'));
  truthy('matrix scroll wrapper', $('.mx-wrap > #mxScroll'));
  truthy('swipe affordance', $('.mx-swipe'));
  // The panel must be a sibling rail, not trailing content — that placement is
  // the whole fix for "clicking a cell looks like nothing happened".
  truthy('reasoning panel sits in the matrix rail', !!$('.mx-layout > .mx-side > #mxNote'));
  truthy('legend precedes the table',
    $('.mx-legend').compareDocumentPosition($('#mxTable')) & 4);
  check('problem-class labels wrapped for width control', $$('#mxTable .ucl').length, 13); // 12 rows + header
  truthy('mortality score bar', $('.mort-qcol > .mort-bar'));
  // The bar mirrors the panel's live region; announcing both would double up.
  check('score bar hidden from AT', $('.mort-bar').getAttribute('aria-hidden'), 'true');

  $('#mortReset').click();
  check('score bar resets', $('#mortBarProg').textContent, '0/9');
  $('#mortQs .mopt[data-q="0"][data-o="3"]').click();
  check('score bar tracks answers', $('#mortBarProg').textContent, '1/9');
  check('score bar tracks score', $('#mortBarVal').textContent, '3/27');
  $('#mortReset').click();

  /* --------------------------------------------------------- evidence layer -- */
  // Charts derive from CASES/MORTQ through the option-index path; these pins
  // fail loudly if anyone ever sums `a` directly.
  check('strip dots', $$('.sdot').length, 14);
  check('strip split', [$$('.sdot.dead').length, $$('.sdot.live').length], [7, 7]);
  const dotLeft = (name) => $(`.sdot[aria-label^="${name}:"]`).style.left;
  check('we.trade dot at 22/27', dotLeft('we.trade'), '81.48%');
  check('TradeLens dot at 19/27', dotLeft('TradeLens'), '70.37%');
  check('CHESS dot at 11/27', dotLeft('CHESS Replacement'), '40.74%');
  check('MediLedger dot at 4/27', dotLeft('MediLedger'), '14.81%');
  check('published medians hold', window.eval('EVSTATS'), { dead: 21, live: 8 });

  check('timeline rows', $$('.tl-row').length, 14);
  check('timeline shutdown marks', $$('.tl-x').length, 7);
  check('Diem bar is never-launched style', $$('.tl-bar.nl').length, 1);
  truthy('TradeLens bar spans 2018-2023',
    $('.tl-row[aria-label^="TradeLens:"] .tl-bar').style.width === '45.45%');

  check('factor rows', $$('.fx-row').length, 9);
  truthy('scope tops the factor sort', $('.fx-row .fx-k').textContent === 'Scope of change');
  truthy('top factor gap labelled', $('.fx-row .fx-d').textContent === '+2.4');

  // Tapping a strip dot fills the shared detail note.
  $('.sdot[aria-label^="Spunta:"]').click();
  truthy('strip note shows the case', $('#stripNote').textContent.includes('Spunta'));

  /* ---------------------------------------------------------------- presets -- */
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  $('#mortReset').click();
  check('presets offered when empty', $$('.mort-preset').length, 2);
  $('.mort-preset[data-preset="tradelens"]').click();
  await wait(700); // the bulk-jump count-up settles inside 480ms
  check('TradeLens preset score', score(), 19);
  check('TradeLens preset band', band(), 'Elevated risk');
  check('preset nearest match finds itself', $('#mortOut .mort-match .mm-n').textContent, 'TradeLens');
  check('YOU marker follows preset', $('#stripYouLbl').textContent, 'YOU · 19');
  truthy('YOU marker positioned', $('#stripYou').style.left === '70.37%' && !$('#stripYou').hidden);
  truthy('share button appears when complete', !$('#mortShare').hidden);
  truthy('print button appears when complete', !$('#mortPrint').hidden);
  reset();
  truthy('YOU marker clears on reset', $('#stripYou').hidden);
  truthy('share button hides on reset', $('#mortShare').hidden);
  $('.mort-preset[data-preset="consortium"]').click();
  await wait(700);
  check('consortium preset band', band(), 'Graveyard profile');
  reset();

  $('#wizSample').click();
  check('sample verdict reaches the database', $('#wizBody .stamp').textContent, 'Verdict: use a database');
  check('verdict marks the card for print', $('#wizCard').getAttribute('data-done'), '1');
  $('#wizRestart').click();
  check('restart clears the print mark', $('#wizCard').getAttribute('data-done'), null);

  /* ---------------------------------------------------------- share & links -- */
  let clipped = null;
  Object.defineProperty(window.navigator, 'clipboard', {
    value: { writeText: (u) => { clipped = u; return Promise.resolve(); } }, configurable: true,
  });
  $('.mort-preset[data-preset="tradelens"]').click();
  await wait(700);
  $('#mortShare').click();
  await wait(20);
  check('copy composes the state URL', clipped, 'https://localhost/?m=133331033');
  check('address bar carries the state', window.location.search, '?m=133331033');
  reset();
  check('reset clears the state URL', window.location.search, '');

  $('button[data-uc="rwa"][data-pf="solana"]').click();
  $('#mxNote .copylink').click();
  await wait(20);
  check('cell copy composes its URL', clipped, 'https://localhost/?cell=rwa:solana');

  const restore = (params, fn) => {
    const dom3 = new JSDOM(fs.readFileSync(FILE, 'utf8'), {
      runScripts: 'dangerously', pretendToBeVisual: true,
      url: 'https://localhost/' + params,
      beforeParse(w) {
        w.IntersectionObserver = class { observe() {} unobserve() {} disconnect() {} };
        w.scrollTo = () => {};
      },
    });
    return wait(700).then(() => fn(dom3.window.document, dom3.window));
  };
  await restore('?m=133331033', (d3) => {
    check('?m restores the diagnosis', d3.querySelector('#mortStamp .stamp').textContent, 'Elevated risk');
    check('?m restores the score', parseInt(d3.querySelector('#mortVal').textContent, 10), 19);
  });
  await restore('?w=0120010', (d3) => {
    check('?w replays to the verdict', d3.querySelector('#wizBody .stamp').textContent, 'Verdict: use a database');
  });
  await restore('?cell=rwa:solana', (d3) => {
    truthy('?cell opens the reasoning', d3.querySelector('#mxNote .who').textContent.includes('Solana'));
  });
  await restore('?m=999999999&w=zzzzzzz&cell=x:y', (d3) => {
    check('malformed params render the default page', d3.querySelectorAll('main section').length, 8);
    truthy('malformed params leave the model empty', d3.querySelector('#mortOut').textContent.includes('0 of 9'));
  });

  /* -------------------------------------------------------- receipts & print -- */
  const GYd = window.eval('GY');
  check('every graveyard case cites a source', GYd.filter((g) => g.src && g.src.label).length, 7);
  truthy('every source link is https', GYd.every((g) => g.src.url.startsWith('https://')));
  check('source links rendered on cards', $$('.gy-src').length, 7);
  truthy('source links open safely', $$('.gy-src').every((a) => a.getAttribute('rel') === 'noopener'));
  truthy('print stylesheet ships', raw.includes('@media print'));
  truthy('print button is print-hidden', raw.includes('.mort-print'));


  /* ------------------------------------------------------------- advisor -- */
  // Cross-reference guard: any "§NN" the reader can SEE must point at a section
  // number that exists. (Source comments are excluded — check rendered text.)
  const secNums = $$('.sec-num').map((s) => s.textContent.trim());
  const shown = (d.body.textContent.match(/§(\d+)/g) || []).map((x) => x.slice(1));
  check('no dangling section cross-references', shown.filter((n) => !secNums.includes(n)), []);

  // Vendor kit
  check('vendor kit cards', $$('.vk-card').length, 10);
  check('kit sits between mortality and method',
    $$('main section').map((s) => s.id).slice(5, 8).join('>'), 'mortality>vendorkit>method');
  truthy('kit questions carry value closed', $$('.vk-q').every((q) => q.textContent.trim().length > 30));
  $('#vkGrid .vk-head').click();
  check('kit accordion opens', $('#vkGrid .vk-card').classList.contains('open'), true);
  check('kit aria syncs', $('#vkGrid .vk-head').getAttribute('aria-expanded'), 'true');

  // Demo CTA — the 30-second path
  truthy('demo CTA present', $('#demoCta'));
  reset();
  $('#demoCta').click();
  await wait(700);
  check('CTA runs the model', score(), 19);
  check('CTA lands in the right band', band(), 'Elevated risk');
  truthy('CTA drops the YOU marker', !$('#stripYou').hidden);

  // Cross-links
  truthy('mortality nudges back to the selector when no verdict exists',
    $('#mortOut .nextstep') && $('#mortOut .nextstep').getAttribute('href') === '#wizard');
  reset();
  $('#wizSample').click();
  truthy('verdict links to platform profiles', $('#wizBody .rn a[href^="#pf-"]'));
  check('platform anchors exist', $$('.pf-card[id^="pf-"]').length, 9);
  $('#wizRestart').click();

  $('button[data-uc="rwa"][data-pf="solana"]').click();
  $('#mxNote .mx-full').click();
  truthy('matrix note opens the use-case entry', $('#uc-rwa').classList.contains('open'));

  // Cost & exit
  check('cost and exit lines', $$('.pf-cx').length, 9);

  // Glossary
  truthy('glossary marks terms', $$('.dfn').length >= 15);
  check('no glossary markup in re-rendered zones',
    $$('#wizBody .dfn, #mxNote .dfn, #mortOut .dfn, #mxTable .dfn').length, 0);
  check('no glossary markup nested in links', $$('a .dfn').length, 0);
  truthy('terms are marked per container, not per section', (() => {
    const per = {};
    $$('.uc-body .dfn').forEach((b) => { per[b.dataset.g] = (per[b.dataset.g] || 0) + 1; });
    return Object.values(per).some((v) => v > 1);
  })());
  const dfn = $('.dfn');
  dfn.click();
  const GL = window.eval('GLOSSARY');
  check('popover shows the definition', $('#dfnPop .dfn-d').textContent, GL[+dfn.dataset.g].d);
  check('term marks itself open', dfn.getAttribute('aria-expanded'), 'true');
  d.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  truthy('escape closes the popover', $('#dfnPop').hidden);
  check('term closes with it', dfn.getAttribute('aria-expanded'), 'false');

  truthy('print hides the new chrome', raw.includes('.demo-cta,.vk-copy,.dfn-pop,.nextstep'));

  /* Chart reveal is scroll-driven, not observer-driven: an IntersectionObserver
     that never reports an intersecting entry would strand every chart invisible,
     and it cannot be told apart from a working one. jsdom has no layout, so the
     rects are stubbed to place the charts on and off screen. */
  check('charts start rewound', $$('.ev-pre').length, 3);
  $$('.ev').forEach((el) => {
    el.getBoundingClientRect = () => ({ top: 100, bottom: 400, left: 0, right: 900, width: 900, height: 300 });
  });
  window.dispatchEvent(new window.Event('scroll'));
  check('scrolling a chart into view reveals it', $$('.ev-pre').length, 0);
  const offscreen = $('#factorChart');
  offscreen.classList.add('ev-pre');
  offscreen.getBoundingClientRect = () => ({ top: 5000, bottom: 5300, left: 0, right: 900, width: 900, height: 300 });
  window.dispatchEvent(new window.Event('scroll'));
  truthy('a chart still below the fold stays rewound', offscreen.classList.contains('ev-pre'));
  offscreen.classList.remove('ev-pre');

  check('no errors after full run', errors, []);

  /* Reload honours the stored choice: a fresh document seeded with 'dark'
     must boot dark from the pre-paint bootstrap, before any toggle exists. */
  const dom2 = new JSDOM(fs.readFileSync(FILE, 'utf8'), {
    runScripts: 'dangerously',
    pretendToBeVisual: true,
    url: 'https://localhost/',
    beforeParse(w) {
      w.IntersectionObserver = class { observe() {} unobserve() {} disconnect() {} };
      w.localStorage.setItem('ebsg-theme', 'dark');
    },
  });
  const d2 = dom2.window.document;
  check('stored theme wins on load', d2.documentElement.getAttribute('data-theme'), 'dark');
  check('stored theme sets chrome colour', d2.querySelector('meta[name="theme-color"]').getAttribute('content'), '#0C111B');

  /* --------------------------------------------------------------- report -- */
  console.log('');
  results.forEach((r) => {
    if (r.ok) console.log(`  \u2713 ${r.name}`);
    else console.log(`  \u2717 ${r.name}\n      expected ${JSON.stringify(r.expected)}\n      actual   ${JSON.stringify(r.actual)}`);
  });
  console.log(`\n  ${pass} passed, ${fail} failed\n`);
  process.exit(fail ? 1 : 0);
}, 500);
