#!/usr/bin/env node
/**
 * Contrast auditor
 * -----------------------------------------------------------------------------
 * Parses the real tokens out of src/styles/01-tokens.css and checks every pair
 * that actually appears on screen, in BOTH themes, against WCAG AA (4.5:1).
 *
 *   node tools/contrast.js
 *
 * Run this after ANY colour change. It reads the stylesheet, so it can never
 * drift from what ships.
 */
const fs = require('fs');
const path = require('path');

const CSS = fs.readFileSync(path.join(__dirname, '..', 'src', 'styles', '01-tokens.css'), 'utf8');

function parseBlock(selector) {
  const i = CSS.indexOf(selector);
  if (i < 0) throw new Error(`token block not found: ${selector}`);
  const open = CSS.indexOf('{', i);
  const close = CSS.indexOf('}', open);
  const body = CSS.slice(open + 1, close);
  const out = {};
  for (const m of body.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) out[m[1]] = m[2].trim();
  return out;
}

const LIGHT = parseBlock(':root{');
const DARK = { ...LIGHT, ...parseBlock(':root[data-theme="dark"]') };

const hex = (v) => (/^#([0-9a-f]{6})$/i.test(v) ? v : null);

function lum(h) {
  const c = h.replace('#', '');
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(c.slice(i, i + 2), 16) / 255);
  const f = (x) => (x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4));
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}
function ratio(a, b) {
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
}
function over(fg, bg, alpha) {
  const p = (h) => [0, 2, 4].map((i) => parseInt(h.replace('#', '').slice(i, i + 2), 16));
  const [f, g] = [p(fg), p(bg)];
  return '#' + f.map((v, i) => Math.round(v * alpha + g[i] * (1 - alpha)).toString(16).padStart(2, '0')).join('');
}

const PLATFORMS = ['fabric', 'corda', 'besu', 'bitcoin', 'ethereum', 'solana', 'hedera', 'stellar', 'xrpl'];
const CATS = ['ops', 'fin', 'pay', 'cap', 'inf', 'con', 'sov', 'corp'];
const HEAT = 0.20;   // strong-fit cell tint, keep in sync with 13-color-system.css
const HEAT2 = 0.11;  // viable-fit cell tint (same file)
const BADGE = 0.13;  // category badge tint (13-color-system.css)
const SOFT = 0.13;   // status soft tint — dark theme uses .13, light .10; test worst case

let fail = 0, total = 0;
function test(label, fg, bg, min = 4.5) {
  if (!hex(fg) || !hex(bg)) return;
  total++;
  const r = ratio(fg, bg);
  const ok = r >= min;
  if (!ok) { fail++; console.log(`  FAIL ${label.padEnd(42)} ${r.toFixed(2)}:1  (need ${min})`); }
  return r;
}

for (const [name, T] of [['LIGHT', LIGHT], ['DARK', DARK]]) {
  console.log(`\n--- ${name} ---`);
  const { '--paper': paper, '--card': card, '--card2': card2 } = T;

  // Core text
  test('body on ground', T['--ink'], paper);
  test('secondary on ground', T['--ink2'], paper);
  test('tertiary on ground', T['--ink3'], paper);
  test('body on card', T['--ink'], card);
  test('secondary on card', T['--ink2'], card);
  test('tertiary on inset', T['--ink3'], card2);
  test('accent on card', T['--accent'], card);

  // Status colours on card and on their own soft tints
  for (const s of ['green', 'red', 'amber', 'orange']) {
    test(`${s} text on card`, T[`--${s}`], card);
    test(`${s} on own tint`, T[`--${s}`], over(T[`--${s}`], card, SOFT));
  }

  // Platform identity hues: as text on cards and column headers. They no longer
  // tint matrix cells — the grid runs one accent ramp so a rating reads the
  // same in every column — so there is one heat pair to clear, not nine.
  for (const p of PLATFORMS) {
    const c = T[`--pf-${p}`];
    test(`pf ${p} on card`, c, card);
    test(`pf ${p} deep on card`, T[`--pfd-${p}`], card);
  }
  test('heat glyph on strong tint', T['--accent-deep'], over(T['--accent'], card, HEAT));
  test('heat glyph on viable tint', T['--accent-deep'], over(T['--accent'], card, HEAT2));

  // Category badges
  for (const k of CATS) {
    const c = T[`--cat-${k}`];
    const deep = T[`--catd-${k}`] || c;
    test(`cat ${k} on own badge`, deep, over(c, card, BADGE));
  }

  console.log(`  ${total} pairs checked so far`);
}

console.log(`\n${total - fail}/${total} pairs pass WCAG AA (4.5:1)`);
if (fail) { console.log(`${fail} FAILING — fix tokens before shipping.`); process.exit(1); }
console.log('All colour pairs pass.\n');
