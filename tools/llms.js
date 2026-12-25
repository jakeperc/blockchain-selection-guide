/**
 * llms.txt + guide.md
 * -----------------------------------------------------------------------------
 * The page draws its matrix, profiles and model with JavaScript, so a reader
 * that does not run scripts (most AI fetchers) sees the section intros and
 * nothing else. This writes two plain-text files beside index.html:
 *
 *   llms.txt   what the guide is, how to read its scores, what they are not,
 *              and how to link to a section or a shared state
 *   guide.md   the whole guide as text, straight from src/data/*.js
 *
 * Nothing here is typed twice. Counts, lists, bands, medians and examples are
 * computed from the real data; the prose around them is src/llms/llms.txt.tpl.
 * Sentences the template quotes from the page are checked against the page
 * source, so an edit to the page that leaves a stale quote fails the build.
 *
 * Output is ASCII only: the host serves .txt with no charset header.
 */
const fs = require('fs');
const path = require('path');

const SRC = path.join(__dirname, '..', 'src');
const read = (rel) => fs.readFileSync(path.join(SRC, rel), 'utf8');

const DATA = ['platforms', 'use-cases', 'graveyard', 'wizard', 'mortality', 'vendor-kit', 'glossary'];
const NAMES = ['PF', 'PFIDX', 'UC', 'GY', 'WIZQ', 'MORTQ', 'CASES', 'MORTMAX', 'BANDS', 'bandFor', 'VK', 'GLOSSARY'];

/* If the host serves .md without a content type, change this to '.txt'. */
const GUIDE_EXT = '.md';
const MAX_LLMS_BYTES = 10 * 1024;

const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten',
  'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
const word = (n) => WORDS[n] || String(n);

function loadData() {
  const src = DATA.map((f) => read(`data/${f}.js`)).join('\n');
  // Same trick as tools/calibrate.js: the data files are plain browser globals.
  return new Function(`${src}\nreturn {${NAMES.join(',')}};`)();
}

/* FITWORD and GENERIC live in js/helpers.js beside DOM code; lift just them. */
function loadFitWords() {
  const h = read('js/helpers.js');
  const grab = (name) => {
    const m = h.match(new RegExp(`const ${name}=(\\[[\\s\\S]*?\\]);`));
    if (!m) throw new Error(`llms: could not find ${name} in js/helpers.js`);
    return new Function(`return ${m[1]};`)();
  };
  return { FITWORD: grab('FITWORD'), GENERIC: grab('GENERIC') };
}

/* Fold to ASCII. Code points are numbers, never literal symbols or unicode
   escapes: some tools decode an escape into the raw (even invisible) character,
   and a zero-width one inside a regex class would change what it matches. */
const cp = (...codes) => String.fromCodePoint(...codes);
const oneOf = (...codes) => new RegExp('[' + cp(...codes) + ']', 'g');
const around = (...codes) => new RegExp('\\s*[' + cp(...codes) + ']\\s*', 'g');

const FOLD = [
  [oneOf(0x2018, 0x2019, 0x2032), "'"],
  [oneOf(0x201C, 0x201D, 0x2033), '"'],
  [around(0x2014), ' - '],
  [oneOf(0x2010, 0x2011, 0x2012, 0x2013, 0x2212), '-'],
  [oneOf(0x2026), '...'],
  [around(0x00B7), ', '],
  [oneOf(0x2192), '->'],
  [oneOf(0x00D7), 'x'],
  [oneOf(0x2265), '>='],
  [oneOf(0x2264), '<='],
  [oneOf(0x20AC), 'EUR '],
  [oneOf(0x00A3), 'GBP '],
  [oneOf(0x2122, 0x00AE), ''],
  [oneOf(0x00A0, 0x2009, 0x202F), ' '],
];
const COMBINING_MARKS = new RegExp('[' + cp(0x0300) + '-' + cp(0x036F) + ']', 'g');

function ascii(s) {
  let out = String(s);
  for (const [re, to] of FOLD) out = out.replace(re, to);
  return out.normalize('NFKD').replace(COMBINING_MARKS, '');
}

function assertPlain(name, text) {
  const bad = text.match(/[^\x00-\x7F]/);
  if (bad) throw new Error(`llms: ${name} has a non-ASCII character ${JSON.stringify(bad[0])} (U+${bad[0].codePointAt(0).toString(16)}); add it to ascii() in tools/llms.js`);
  const open = text.match(/\{\{[^}]*\}\}/);
  if (open) throw new Error(`llms: ${name} has an unresolved placeholder ${open[0]}`);
}

/* The page text with tags and entities flattened, for checking quotes. */
function pageText() {
  const files = [
    'body/masthead.html', 'body/sections/06-mortality.html', 'body/sections/08-method.html', 'js/wizard.js',
  ];
  return ascii(files.map(read).join('\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&').replace(/&mdash;/g, ' - ').replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' '));
}

/* A sentence ends at a full stop followed by a space or the end of the text. */
const firstSentence = (s) => {
  const i = s.search(/\.(\s|$)/);
  return i < 0 ? s : s.slice(0, i + 1);
};

const median = (xs) => {
  const s = [...xs].sort((a, b) => a - b);
  return s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2;
};

function facts({ siteUrl, revised, version }) {
  const d = loadData();
  const { FITWORD, GENERIC } = loadFitWords();
  const risk = (a) => a.reduce((t, oi, i) => t + d.MORTQ[i].o[oi].r, 0);
  const cases = d.CASES.map((c) => ({ ...c, score: risk(c.a), band: d.bandFor(risk(c.a)).name }));
  const dead = cases.filter((c) => c.fate === 'dead');
  const live = cases.filter((c) => c.fate === 'live');

  // The cases the page itself calls out: a failure outside the two high bands,
  // a survivor outside the lowest one.
  const lowBand = d.BANDS[0].max;
  const midBand = d.BANDS[1].max;
  const against = [
    ...dead.filter((c) => c.score <= midBand).map((c) => `${c.n} failed at ${c.score}`),
    ...live.filter((c) => c.score > lowBand).map((c) => `${c.n} is alive at ${c.score}`),
  ];

  let lo = 0;
  const bands = d.BANDS.map((b) => {
    const hi = Math.min(b.max, d.MORTMAX);
    const s = `${lo}-${hi} ${b.name}`;
    lo = hi + 1;
    return s;
  });

  const noted = d.UC.reduce((t, u) => t + Object.keys(u.cellNotes || {}).length, 0);
  const cellUc = d.UC.find((u) => u.cellNotes && Object.keys(u.cellNotes).length) || d.UC[0];
  const cellPf = Object.keys(cellUc.cellNotes || {})[0] || d.PF[0].id;
  const wizSample = (read('js/wizard.js').match(/const WIZ_SAMPLE=\[([\d,]+)\]/) || [])[1];
  if (!wizSample) throw new Error('llms: could not find WIZ_SAMPLE in js/wizard.js');

  return {
    d, FITWORD, GENERIC, cases, dead, live,
    fill: {
      site: siteUrl,
      version,
      revised,
      guideExt: GUIDE_EXT,
      platformsWord: word(d.PF.length),
      classesWord: word(d.UC.length),
      casesWord: word(d.CASES.length),
      platformList: d.PF.map((p) => `${p.name} (id ${p.id}; ${p.kv.Type.toLowerCase()})`).join('; '),
      classList: d.UC.map((u) => `${u.title} (id ${u.id})`).join('; '),
      fitScale: FITWORD.map((w, i) => `${i} ${w}`).join(', '),
      cellNoteCount: noted,
      cellCount: d.PF.length * d.UC.length,
      factorCount: d.MORTQ.length,
      mortMax: d.MORTMAX,
      bands: bands.join('; '),
      bandMeanings: d.BANDS.map((b) => `${b.name}: ${firstSentence(b.lede)}`).join(' '),
      deadNames: dead.map((c) => c.n).join(', '),
      liveNames: live.map((c) => c.n).join(', '),
      mortExampleScore: cases[0].score,
      mortExampleBand: cases[0].band,
      deadCount: word(dead.length),
      liveCount: word(live.length),
      deadMedian: median(dead.map((c) => c.score)),
      liveMedian: median(live.map((c) => c.score)),
      counterexamples: against.join('; '),
      wizardCount: d.WIZQ.length,
      graveCount: d.GY.length,
      vendorCount: d.VK.length,
      cellExample: `${cellUc.id}:${cellPf}`,
      mortExample: cases[0].a.join(''),
      mortExampleName: cases[0].n,
      wizExample: wizSample.replace(/,/g, ''),
    },
  };
}

function renderLlms(f) {
  const tpl = read('llms/llms.txt.tpl');
  const out = ascii(tpl.replace(/\{\{(\w+)\}\}/g, (all, k) => (k in f.fill ? f.fill[k] : all)));
  assertPlain('llms.txt', out);

  // Every quoted sentence must still be on the page.
  const page = pageText();
  for (const [, q] of out.matchAll(/"([^"\n]{30,})"/g)) {
    if (!page.includes(q)) {
      throw new Error(`llms: src/llms/llms.txt.tpl quotes a sentence the page no longer says:\n  "${q}"`);
    }
  }
  const bytes = Buffer.byteLength(out);
  if (bytes > MAX_LLMS_BYTES) throw new Error(`llms: llms.txt is ${bytes} bytes; the cap is ${MAX_LLMS_BYTES}`);
  return out;
}

function renderGuide(f) {
  const { d, FITWORD, GENERIC, cases, fill } = f;
  const L = [];
  const fit = (n) => `${n} ${FITWORD[n]}`;

  L.push('# Enterprise Blockchain Selection Guide: full text', '');
  L.push(`By Jake Percy. Version ${fill.version}, revised ${fill.revised}. Page: ${fill.site}`, '');
  L.push('This file is generated from the same data the page draws. Fit ratings are the author\'s judgments, not measurements. The mortality score is pattern-matching against precedent, not a probability, and is not a percentage. Statuses change; verify before you cite. Not investment advice, not legal advice, and not a substitute for a real requirements analysis.', '');

  L.push('## Fit matrix', '');
  L.push(`Scale: ${FITWORD.map((w, i) => `${i} = ${w}`).join(', ')}.`, '');
  L.push(`| Problem class | ${d.PF.map((p) => p.code).join(' | ')} |`);
  L.push(`|---|${d.PF.map(() => '---').join('|')}|`);
  d.UC.forEach((u) => L.push(`| ${u.title} | ${u.fits.join(' | ')} |`));
  L.push('', `Column codes: ${d.PF.map((p) => `${p.code} = ${p.name}`).join('; ')}.`, '');
  L.push('A cell without its own rationale shows the standard sentence for its level:', '');
  GENERIC.forEach((g, i) => L.push(`- ${fit(i)}: ${g}`));
  L.push('');

  L.push('## Problem classes', '');
  d.UC.forEach((u) => {
    L.push(`### ${u.title}`, '');
    L.push(`Category: ${u.kick}. Id: ${u.id}.`, '');
    L.push(`The problem: ${u.problem}`, '');
    L.push(`Do you need a blockchain? ${u.need}`, '');
    L.push('Ratings:', '');
    d.PF.forEach((p, i) => {
      const note = u.cellNotes && u.cellNotes[p.id];
      L.push(`- ${p.name}: ${fit(u.fits[i])}${note ? `. ${note}` : ''}`);
    });
    L.push('', 'Examples:', '');
    (u.examples || []).forEach(([status, text]) => L.push(`- [${status}] ${text}`));
    if (u.lesson) L.push('', `Lesson: ${u.lesson}`);
    L.push('');
  });

  L.push('## Platforms', '');
  d.PF.forEach((p) => {
    L.push(`### ${p.name} (${p.code})`, '');
    Object.entries(p.kv).forEach(([k, v]) => L.push(`- ${k}: ${v}`));
    L.push('', `Best for: ${p.best}`, '', `Watch: ${p.watch}`, '', `Running it and leaving it: ${p.cx}`, '');
  });

  L.push('## Documented cases', '');
  L.push(`The ${fill.casesWord} projects the mortality model is calibrated on. Score is out of ${d.MORTMAX}; higher means the structure looks more like the failures.`, '');
  L.push('| Project | Fate | Platform and period | Score | Band |', '|---|---|---|---|---|');
  [...cases].sort((a, b) => b.score - a.score).forEach((c) => {
    L.push(`| ${c.n} | ${c.fate === 'dead' ? 'shut down' : 'live'} | ${c.s} | ${c.score} | ${c.band} |`);
  });
  L.push('');
  cases.forEach((c) => L.push(`- ${c.n}: ${c.w}`));
  L.push('');

  L.push('## Graveyard', '');
  d.GY.forEach((g) => L.push(`- ${g.n} (${g.s}): ${g.p} Source: ${g.src.label}, ${g.src.url}`));
  L.push('');

  L.push('## Mortality model', '');
  L.push(`${d.MORTQ.length} questions, each option worth 0 to 3 risk points, total out of ${d.MORTMAX}. Bands: ${fill.bands}.`, '');
  d.MORTQ.forEach((q, i) => {
    L.push(`### ${i + 1}. ${q.q}`, '');
    if (q.h) L.push(q.h, '');
    q.o.forEach((o, oi) => L.push(`- Option ${oi} (${o.r} points): ${o.t}${o.fix ? ` If this is you: ${o.fix}` : ''}`));
    L.push('');
  });
  L.push('### Bands', '');
  d.BANDS.forEach((b) => L.push(`- ${b.name}: ${b.lede}`));
  L.push('');

  L.push('## Selector questions', '');
  d.WIZQ.forEach((q, i) => {
    L.push(`### ${i + 1}. ${q.q}`, '');
    if (q.hint) L.push(q.hint, '');
    q.opts.forEach((o, oi) => L.push(`- Option ${oi}: ${o.t}${o.s ? ` (${o.s})` : ''}`));
    L.push('');
  });

  L.push('## Vendor interrogation kit', '');
  d.VK.forEach((v, i) => {
    L.push(`### ${i + 1}. ${v.q}`, '');
    L.push(`Why it matters: ${v.why}`, '', `A good answer: ${v.good}`, '', `A bad answer: ${v.bad}`, '');
  });

  L.push('## Glossary', '');
  d.GLOSSARY.forEach((g) => L.push(`- ${g.t}: ${g.d}`));
  L.push('');

  const out = ascii(L.join('\n')).replace(/<[^>]+>/g, '').replace(/\n{3,}/g, '\n\n');
  assertPlain(`guide${GUIDE_EXT}`, out);
  return out;
}

function writeLlms(dist, meta) {
  const f = facts(meta);
  fs.writeFileSync(path.join(dist, 'llms.txt'), renderLlms(f));
  fs.writeFileSync(path.join(dist, `guide${GUIDE_EXT}`), renderGuide(f));
  return ['llms.txt', `guide${GUIDE_EXT}`];
}

module.exports = { writeLlms, GUIDE_EXT };

if (require.main === module) {
  const pkg = require('../package.json');
  const f = facts({ siteUrl: 'https://blockchain-selection.jakepercy.com/', revised: 'DRY-RUN', version: pkg.version });
  process.stdout.write(renderLlms(f));
}
