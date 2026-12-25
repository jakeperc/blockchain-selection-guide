# Enterprise Blockchain Selection Guide

**Which ledger for which problem — and how often projects like yours survive.**

A decision console covering 9 platforms, 12 problem classes, and a 14-case mortality
model derived from documented shutdowns. Companion piece to the Certified Blockchain
Expert™ certification.

**Live: [blockchain-selection.jakepercy.com](https://blockchain-selection.jakepercy.com/)**

Built by Jake Percy, Cincinnati OH.

---

## Quick start

```bash
npm install          # jsdom, dev-only — nothing ships to the browser
npm run build        # src/ -> dist/index.html
npm test             # 173 assertions against the BUILT file
npm run check        # contrast audit + mortality calibration
npm run dev          # rebuild on save
npm run og           # regenerate the share card (only after a design/copy change)
```

Open `dist/index.html` directly in a browser — no server needed.

---

## Deploying

A merge to `main` deploys. `.github/workflows/pages.yml` runs `npm run verify` (contrast,
calibration, build, tests) and publishes `dist/` to GitHub Pages. Nothing deploys if a
check fails. `dist/` is build output and is not in git.

| File in `dist/` | Why it exists |
| --- | --- |
| `index.html` | the guide — self-contained, no runtime deps |
| `llms.txt` `guide.md` | the guide as plain text, for readers that run no scripts |
| `favicon.ico` `favicon.svg` `apple-touch-icon.png` `icon-192.png` `icon-512.png` | tab, home-screen and install icons, drawn at build time by `tools/icons.js` |
| `og-image.png` | the 1200×630 link preview card |
| `site.webmanifest` | name and icons for "add to home screen" |
| `robots.txt` `sitemap.xml` | crawler hints |

Two constants at the top of `build.js` matter. `SITE_URL` is the published address; it
drives `<link rel="canonical">`, `og:url`, `og:image` and the sitemap. `REVISED` is the
date of the last facts pass; move it with the "Revised" label in `src/body/masthead.html`
and `src/body/footer.html`, and only when content was really re-checked.

---

## Architecture

The site ships as **one self-contained HTML file**. No framework, no bundler, no
runtime dependencies, no build toolchain to rot. `build.js` is ~120 lines of plain
Node that concatenates `src/` in a declared order.

That constraint is deliberate: this file will still build and run in ten years.

```
enterprise-blockchain-selection-guide/
├── build.js                  concatenates src/ -> dist/index.html
├── dist/
│   └── index.html            the deployable (built, not in git)
├── src/
│   ├── head.html             meta, fonts, <head> open
│   ├── styles/               01-14, numeric prefix = cascade order
│   │   ├── 01-tokens.css     ← all colour lives here, nowhere else
│   │   ├── 02-base.css
│   │   ├── 03-masthead.css … 12-mortality.css
│   │   ├── 13-color-system.css   platform hues, heat map, category badges
│   │   ├── 14-footer.css … 15-responsive.css
│   │   ├── 16-charts.css         the three evidence charts
│   │   ├── 17-advisor.css        demo CTA, vendor kit, glossary popover
│   │   └── 18-print.css          the Decision Brief (print / save-as-PDF)
│   ├── body/
│   │   ├── masthead.html
│   │   ├── nav.html
│   │   ├── sections/01-selector.html … 08-method.html
│   │   └── footer.html
│   ├── data/                 ← content lives here; edit these, not the JS
│   │   ├── platforms.js      PF[]   — 9 platforms, fixed order
│   │   ├── use-cases.js      UC[]   — 12 problem classes + category colours
│   │   ├── graveyard.js      GY[]   — 7 documented shutdowns
│   │   ├── wizard.js         WIZQ[] — 7-question platform selector
│   │   ├── mortality.js      MORTQ[], CASES[], BANDS[] — the risk model
│   │   ├── vendor-kit.js     VK[]   — 10 questions for the vendor
│   │   └── glossary.js       GLOSSARY[] — plain-English definitions
│   └── js/                   rendering & interaction, one file per feature
│       ├── charts.js         evidence charts, derived live from CASES/MORTQ
│       ├── share.js          ?cell / ?m / ?w deep links + copy-link buttons
│       ├── vendor.js         the interrogation kit
│       └── glossary.js       in-place term marking + definition popover
├── test/test.js              jsdom suite, runs against dist/
└── tools/
    ├── contrast.js           WCAG audit of every colour pair, both themes
    └── calibrate.js          re-derives the mortality model's separation
```

**Order matters.** The arrays in `build.js` are the CSS cascade order and the JS
execution order. Data files must precede logic; `js/init.js` runs last and calls
every renderer. Add new files to the manifest in `build.js`.

---

## Editing content

### Adding a platform

1. Append to `PF` in `src/data/platforms.js`.
2. **Append a score to every `fits` array in `src/data/use-cases.js`** — one entry
   per platform, in `PF` order. The matrix reads positionally; a short array
   silently renders wrong.
3. Add `--pf-<id>` and `--pfd-<id>` tokens to *both* palettes in `01-tokens.css`.
   The deep variant is the glyph colour on the heat-map tint; solve it with
   `tools/contrast.js` rather than eyeballing.
4. Add point weights for the new platform in `src/data/wizard.js`.
5. `npm run check && npm test`.

### Adding a use case

Append to `UC` in `src/data/use-cases.js` with a `fits` array of exactly
`PF.length` scores (0–3). `kick` must be one of the keys in `CATC` or the badge
falls back to the Finance hue.

### Adding a mortality case

Append to `CASES` in `src/data/mortality.js`. `a` is an array of **option indices**
(not risk values), one per question. Then run `node tools/calibrate.js` — it will
tell you whether the new case contradicts the model, and it prints the medians.

> If the medians change, update the numbers quoted in the "How this is calibrated"
> box in `src/body/sections/06-mortality.html`. The page states them as fact.

### Changing colour

Edit `src/styles/01-tokens.css` only, then run `node tools/contrast.js`. It parses
the real stylesheet, so it can't drift from what ships. It checks 82 pairs across
both themes and exits non-zero on any WCAG AA failure.

### llms.txt and guide.md

The matrix, profiles and model are drawn by script, so a reader that runs none
(most AI fetchers) sees only the section intros. Every build also writes two
plain-text files beside `index.html`, both from `tools/llms.js`:

- `llms.txt` — what the guide is, how to read its scores, what they are not, and
  how to link to a section or a shared state. Prose lives in
  `src/llms/llms.txt.tpl`; every count, list, band, median and example is filled
  from `src/data/`.
- `guide.md` — the whole guide as text, generated from `src/data/`.

Nothing in them is typed twice, so adding a platform or a case needs no edit
here. Two things do: the template **quotes the page**, and the build fails if a
quoted sentence is no longer in the page source — reword the quote when you
reword the page. And the opening blockquote must match the summary of this guide on
the author's home site, which checks it. Both files are ASCII only, because the host sends `.txt` with no
charset.

---

## A note on enhancement code

Two bugs in this codebase came from the same mistake: an animation that owned the only
path to a correct final state. A count-up left the score stale when `requestAnimationFrame`
was suspended; an IntersectionObserver left every chart invisible when it never reported
an intersection. Both look fine in a foreground tab on a fast machine.

The rule the code now follows: **decoration may never be the only way content becomes
correct.** Either the final state is written synchronously and the animation is layered
on top, or there is a guaranteed fallback. Where a mechanism cannot signal its own
failure — a suspended observer is indistinguishable from a working one — prefer the
dumber mechanism that can.

---

## Editorial standard

This project holds a **zero-fabrication** rule. Every named deployment, shutdown,
date and figure comes from public reporting. Where evidence is thin, ratings stay
conservative and the copy says so.

The mortality model is explicitly framed as structured pattern-matching against
14 hand-coded cases — *not* a probability. Two cases inside it (CHESS at 11, dead;
Spunta at 10, alive) are called out on the page as the honest counterexamples.
**Do not let anyone quietly turn the score into a percentage.**

Fit ratings are judgments, not measurements: production evidence, architectural
match, ecosystem depth. Statuses change — re-verify before citing.

---

## Testing

`npm test` runs 173 assertions against `dist/index.html`, including:

- structural counts (12 use cases, 9 platforms, 108 matrix cells, 7 sections)
- every matrix cell tapped, checked for `undefined`/`NaN` leakage
- all three wizard paths, including the "use a database" verdict
- **every mortality case replayed** — no survivor may land in the graveyard band
  and no failure in the survivor band
- calibration anchors pinned (we.trade 22, TradeLens 19, CHESS 11, MediLedger 4)
- 300 randomised mortality draws
- colour system coverage, theme toggle, filters, accordions
- chart pins: every calibration dot at its exact position, page-computed medians
  locked to the published 21 / 8, timeline bar spans, factor sort order
- preset flows, deep-link round trips in fresh DOMs, clipboard URL composition
- citation coverage (all seven graveyard sources present, https, `rel="noopener"`)
- the vendor kit, demo CTA, cross-links, cost/exit lines and glossary marking
- **cross-reference guard**: any visible "§NN" must match a real section number
- chart reveal on scroll, in both directions (rects stubbed — jsdom has no layout)

Tests run against the built artifact, so a broken build fails the tests.

---

## Runtime notes

Single static file. No server-side anything. Ships with `<meta name="theme-color">`
and respects `prefers-color-scheme` with a manual toggle.

**Fonts** load from Google Fonts (Inter, Inter Tight, JetBrains Mono) — the one
external dependency. To go fully self-contained, download the woff2 files, drop a
`@font-face` block into `01-tokens.css`, and delete the `<link>` tags from
`src/head.html`.

**Theme persistence:** the toggle remembers a visitor's choice in `localStorage`
(`ebsg-theme`). Storage access is wrapped, so a sandboxed preview still works and simply
forgets the choice.

---

## Roadmap

Deferred features from the original scope, in priority order:

1. **Cost-structure checklist** — the line items vendors leave out of the pitch
   (audits, node ops, legal opinions on token classification, integration
   middleware, consortium fees).
2. **Vendor interrogation kit** — 10 questions that make a vendor sweat, each with
   "what a good answer sounds like / what a bad one sounds like."
3. **Exit-cost row per platform profile** — what leaving actually looks like.
   R3's Solana pivot made this concrete rather than theoretical.
4. ~~Deep-link state so specific matrix cells are shareable~~ — shipped in 1.2.0
   (`?cell=`, plus `?m=` and `?w=` for full assessment states).
5. ~~Print stylesheet~~ — shipped in 1.2.0 as the Decision Brief.

---

## Rights and disclaimer

© 2026 Jake Percy. All rights reserved. The source is public so the ratings, their
evidence and the model can be read and checked. It is not open source.

Not investment advice, not legal advice, and not a substitute for a real requirements
analysis. Not affiliated with or endorsed by any platform named.

## How it stays current

- Once a month a scheduled routine checks whether any deployment, shutdown or status named in the guide has changed. If so, it drafts an update on a `refresh/<date>` branch; if not, it pushes nothing.
- Every quarter it re-checks every named entry, and only then moves the revision date without other changes.
- A draft goes live only when the owner merges it. A rating change needs its evidence in `CHANGELOG.md`.
- `.github/workflows/freshness.yml` checks the live guide every day and fails when it is more than 100 days old.
