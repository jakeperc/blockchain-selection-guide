#!/usr/bin/env node
/**
 * Mortality model calibration
 * -----------------------------------------------------------------------------
 * Reads the REAL MORTQ / CASES / BANDS out of src/data/mortality.js and reports
 * whether the model still separates failures from survivors.
 *
 *   node tools/calibrate.js
 *
 * Run this whenever you add a case, add a factor, or change a risk weight.
 * If you change the medians, update the numbers quoted in the "How this is
 * calibrated" box in src/body/sections/06-mortality.html — the page states them
 * as fact and they must not drift.
 *
 * Exits non-zero if any documented project lands on the wrong side of the model.
 */
const fs = require('fs');
const path = require('path');

const src = fs.readFileSync(path.join(__dirname, '..', 'src', 'data', 'mortality.js'), 'utf8');
const sandbox = {};
new Function('exports', src + '\nexports.MORTQ=MORTQ;exports.CASES=CASES;exports.BANDS=BANDS;exports.MORTMAX=MORTMAX;exports.bandFor=bandFor;')(sandbox);
const { MORTQ, CASES, BANDS, MORTMAX, bandFor } = sandbox;

const risk = (a) => a.reduce((t, oi, i) => t + MORTQ[i].o[oi].r, 0);
const med = (xs) => {
  const s = [...xs].sort((a, b) => a - b);
  return s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2;
};

const scored = CASES.map((c) => ({ ...c, s: risk(c.a), band: bandFor(risk(c.a)).name }));
const dead = scored.filter((c) => c.fate === 'dead');
const live = scored.filter((c) => c.fate === 'live');

console.log(`\nFactors: ${MORTQ.length}   Max score: ${MORTMAX}   Cases: ${CASES.length}\n`);

const row = (c) => `  ${String(c.s).padStart(2)}/${MORTMAX}  ${c.n.padEnd(20)} ${c.band}`;
console.log('FAILURES');
dead.sort((a, b) => a.s - b.s).forEach((c) => console.log(row(c)));
console.log('\nSURVIVORS');
live.sort((a, b) => a.s - b.s).forEach((c) => console.log(row(c)));

const dm = med(dead.map((c) => c.s));
const lm = med(live.map((c) => c.s));
console.log(`\nMedian — failures ${dm}, survivors ${lm}   (separation ${dm - lm})`);
console.log(`Range  — failures ${Math.min(...dead.map(c=>c.s))}-${Math.max(...dead.map(c=>c.s))}, survivors ${Math.min(...live.map(c=>c.s))}-${Math.max(...live.map(c=>c.s))}`);

console.log('\nBAND OCCUPANCY');
BANDS.forEach((b) => {
  const inBand = scored.filter((c) => c.band === b.name);
  const d = inBand.filter((c) => c.fate === 'dead').length;
  const l = inBand.filter((c) => c.fate === 'live').length;
  console.log(`  ${b.name.padEnd(20)} ${d} dead / ${l} live   ${inBand.map((c) => c.n).join(', ') || '—'}`);
});

console.log('\nFACTOR DISCRIMINATION (mean risk, failures vs survivors)');
MORTQ.forEach((q, i) => {
  const dmean = dead.reduce((t, c) => t + q.o[c.a[i]].r, 0) / dead.length;
  const lmean = live.reduce((t, c) => t + q.o[c.a[i]].r, 0) / live.length;
  const gap = dmean - lmean;
  const bar = '█'.repeat(Math.max(0, Math.round(gap * 8)));
  console.log(`  ${String(i + 1).padStart(2)}. ${q.q.slice(0, 44).padEnd(46)} ${dmean.toFixed(2)} vs ${lmean.toFixed(2)}  ${gap >= 0 ? '+' : ''}${gap.toFixed(2)} ${bar}`);
});

const contradictions = scored.filter(
  (c) => (c.fate === 'live' && c.band === 'Graveyard profile') ||
         (c.fate === 'dead' && c.band === 'Survivor profile')
);
console.log('');
if (contradictions.length) {
  contradictions.forEach((c) => console.log(`  CONTRADICTION: ${c.n} (${c.fate}) scored ${c.s} -> ${c.band}`));
  process.exit(1);
}
console.log('Model is self-consistent: no survivor in the graveyard band, no failure in the survivor band.\n');
