# Changelog

## 1.4.2 — 2026-12-25

The four entries 1.4.0 could not reconfirm, checked again, plus one new change. No rating or model score changes.

- **Ripple's central-bank pilots** now carry their own dates and outcomes. Georgia's ran March 2024 to February 2025 (National
  Bank of Georgia, fintech strategy); the bank reported further pilot work in October 2026 and expects no nationwide launch in
  the coming years (AnewZ). Palau's stablecoin test ran in 2023 on the public XRP Ledger, not a private one, and a national
  version would need new legislation (Palau Public Auditor, report 2025-005). Bhutan's status could not be confirmed.
- **MediLedger**: the sale of its DSCSA product-verification system to NABP was announced in June 2023; the network now runs
  contracts and chargebacks (Chronicled). The entry still described the old business.
- **IBM Food Trust**: shown as "unconfirmed" in the use-case library. IBM's product page has redirected to its home page since
  January 2025 (Internet Archive). No shutdown notice was found, so it is not marked dead and still counts as live in the case set.
- **Spunta** reconfirmed in production. **Fixed:** the entry called it Bank-of-Italy-coordinated; ABI Lab's own page says ABI Lab
  coordinates it.
- **Hivemapper**: Bee Maps ended its agreement with the Hivemapper Foundation (announced 16 Jul 2026) and set its app's rewards
  to switch from HONEY to USDC from August 2026 (Bee Maps).

## 1.4.1 — 2026-12-25

- New address: `blockchain-selection.jakepercy.com`, served by GitHub Pages. The old address redirects.
- **Fixed:** the machine-readable revision date (`dateModified`, the sitemap, `llms.txt`, `guide.md`) still said 2026-08-10.
  It now says 2026-12-24, the date of the 1.4.0 facts pass. The date printed on the page was already right.

## 1.4.0 — 2026-12-24

A facts pass: entries that had moved since August. No layout or model changes.

- **Corda Protocol** is live, not "launching H1 2026": first vault (EPIC) announced 16 Nov 2026 (corda.xyz press release).
- **Drex**: Brazil's central bank switched the Hyperledger Besu platform off on 10 Nov 2025, reportedly over privacy and
  security (Finsiders Brasil / Blocknews; no official central bank statement found). Now marked dead. **Rating change:** Besu
  for CBDC goes from 3 to 2, because Drex was its evidence and "strong" means proven in production.
- **HQLAx** is migrating from Corda to Canton; first Canton securities-lending trade reported Dec 2026 (Securities Finance Times).
- **Visa** USDC settlement launched for US banks 16 Dec 2025 (Visa press release); pilot -> live.
- **JPM Coin** deposit token is on Base and Ethereum (J.P. Morgan newsroom; dates from The Block).
- **Project Helvetia** runs until at least June 2028 (SNB FAQ). **mBridge**: Saudi exit (Ledger Insights, citing the FT).
- **Contour**: revived 2024, sold to XDC Ventures Oct 2025 (Global Trade Review). It stays in the graveyard: the network
  the card describes did shut down.
- Not reconfirmed this pass, left as they were: IBM Food Trust, MediLedger, Spunta and the Ripple CBDC pilots (no 2026
  status source found). Komgo was reconfirmed active.

## Unreleased before 1.4.0 (shipped with it)

**Readable without JavaScript.** The matrix, profiles and mortality model are drawn
by script, so an AI fetcher saw the section intros and nothing else. The build now
writes `llms.txt` (what the guide is, how to read the scores, what they are not, how
to link to a cell or a diagnosis) and `guide.md` (the whole guide as text), both
generated from `src/data/` by `tools/llms.js`. A `<noscript>` line under the masthead
and a `<link rel="alternate">` in the head point to them. No change to the page for
anyone running scripts.

## 1.3.1 — 2026-08-16

The Fit Matrix pass. It was the most interactive thing on the page and the least
forthcoming about it.

**The reasoning panel now answers where you are looking.** Selecting a cell wrote its
explanation into a note that sat after the table and below the legend — about 700px
under a top-row cell, against a table already taller than a laptop viewport. There was
no scroll position where a cell and its reasoning were both on screen, so clicking read
as nothing happening. The note now rides a sticky rail beside the table on desktop,
pins under the nav *above* the table between 600 and 919px, and keeps the bottom-sheet
treatment on phones, where the stacked table pins its own header and the thumb is
already at the bottom of the screen.

Two containing-block traps came with that, both worth naming because they present as
sticky simply not working: a sticky element travels only inside its own parent's box,
so `align-items:start` on the desktop grid shrank the rail to the note's own height and
killed the pin, and wrapping the note in that rail also stole the travel room the phone
bottom-sheet had been getting from the section. The rail stretches; the phone drops the
wrapper's box with `display:contents`.

**One heat scale.** Every cell carried its platform's hue, so a single rating rendered
in nine colours — equal mix percentages of different hues do not read as equal weight,
and comparison along a row is the entire job of the table. Ratings now run one accent
ramp and platform identity stays on the column header, where it was already doing the
work. A new `--accent-deep` token carries the glyph: the plain accent cleared AA on a
20% tint by 0.03, too thin to defend.

**A crosshair for the active cell.** Twelve rows by nine columns loses your place the
moment you look away from the cell you selected, so the row, the column and the column
header mark themselves. Each highlight is a background *image* layered over the existing
fill — the heat tint stays legible underneath, and the sticky header keeps the opaque
background it needs to stop rows showing through the column labels.

**The legend moved above the table**, being the key to the glyphs rather than a footnote
to them.

## 1.3.0 — 2026-08-11

The advisor pass. The guide could show evidence; it could not yet tell you what to do
with it, explain its own vocabulary, or prove itself to someone with sixty seconds.

**Vendor Interrogation Kit (new §07)**
- Ten questions to take into a vendor meeting, each anchored to a project in the
  graveyard: the questions whose answers were, in hindsight, already visible. Every
  entry carries why it matters, what a strong answer sounds like, and what a weak one
  sounds like. Closed titles carry the value on their own, so the section works as a
  ten-line skim.
- Deliberately not a restatement of the Mortality Model: that scores *your structure*,
  this interrogates *the counterparty*. Half the questions cover ground the model does
  not touch — demo-vs-production ratio, full cost at your volume, a reference who left,
  a rehearsed data export, and asking the vendor to argue the database case against
  their own product.
- One-tap plain-text export for pasting into RFP prep.
- Placed after the Mortality Model rather than before the Graveyard: it is the "what do
  I do about it" step that follows a diagnosis, and it keeps graveyard → mortality
  intact.

**The sixty-second path**
- A demo call-to-action in the masthead runs the model against a documented failure in
  one tap — score rolls up, band stamps, the nearest-match finder identifies the case
  itself, the marker drops onto the calibration strip. It points at the strongest moment
  the page already had rather than building a new one.

**Journey cross-links** — the tools were dead ends; now each one hands off. Verdict
platforms link to their profile (with a `:target` highlight, since the jump lands among
nine near-identical cards); the wizard points to the structural test and the model
points back to the selector, each nudge disappearing once the other tool is done; the
matrix note opens the full use-case entry.

**Plain-English glossary** — about twenty terms (letter of credit, DvP, nostro,
composability, serialization…) defined in place, tap to read. Marked per *container*
rather than per section, so each card explains itself however the reader arrives, with a
strict skip-list keeping definitions out of headings, links, and anything a renderer
rewrites.

**Cost & exit on every platform profile** — what drives spend and what leaving actually
costs, qualitative and architecture-derived. No prices: those move, and this page does
not ship claims it cannot source.

**Fixed — two latent failures in enhancement code**
- The score count-up left the headline at its previous value if `requestAnimationFrame`
  was suspended (backgrounded tab), showing a wrong number beside a correct band. A
  timeout now guarantees the final value; the roll-up is decoration, the score is not.
- Chart entrance animations were driven by IntersectionObserver, which strands every
  chart invisible if it never reports an intersecting entry — and a suspended observer
  cannot be told from a working one, because both report the initial state immediately.
  Replaced with a plain scroll-position check: one mechanism, no undetectable failure.
- A cross-reference to "§07" in the factor-chart caption would have silently pointed at
  the wrong section after renumbering. A test now fails on any `§NN` the reader can see
  that does not match a real section number.

**Rejected during planning** (three red-team passes, recorded because the reasoning is
part of the work)
- An auto-generated "Decision Brief" section: a memo assembled from sixteen generic
  questions reads as a lead-generation quiz to precisely the audience this is for, and
  duplicated results already on screen. Its two good ideas shipped small — the demo CTA
  and the cross-links.
- Masthead intent chips: a third navigation affordance beside the nav and the section
  subheads. Clutter, not orientation.
- Guided tour, glossary-as-a-section, any live data feed.

Tests: 136 → 163.

## 1.2.0 — 2026-08-10

The evidence pass. The page claimed rigor in prose ("failures median 21, survivors
median 8") but never showed it — this release makes the data visible, tappable, and
sendable. Everything below derives live from the same `CASES`/`MORTQ` arrays the model
scores against, so charts and model cannot drift apart.

**Evidence charts** (all plain HTML/CSS — positioned dots and percentage bars in the
page's existing visual language; no chart library, fully theme-aware)
- *Calibration strip* in the mortality basis box: all fourteen cases on the 0–27 axis,
  failures above, survivors below, both medians marked. Completing the nine questions
  (or loading a preset) drops a "YOU" marker onto the strip at the reader's score.
- *Lifespan timeline* atop the Graveyard: fourteen projects by founding→shutdown year.
  Every failure ends inside 2022–23; Diem's bar is dashed because it never launched.
  Survivor founding years were verified against public reporting before inclusion.
- *Factor dumbbells*: mean risk per factor, failures vs survivors, sorted by gap —
  substantiating the copy's claim that scope discriminates hardest (+2.4) while stack
  choice barely matters (+0.4). A test pins the page-computed medians to the published
  21 / 8.
- Charts animate in on first sight (IntersectionObserver), additively: reduced-motion,
  print, and no-JS-observer contexts always get the final state.

**Demo presets** — nobody evaluating the page will answer nine questions cold.
- "Load a real case: TradeLens" replays the actual coded profile: score counts up to
  19, Elevated risk stamps, and the nearest-neighbour match finds TradeLens itself —
  which doubles as a transparency check on the coding.
- "Load a hypothetical: typical consortium pilot" lands at 23, Graveyard profile.
- The wizard precheck gains "see a sample verdict", one tap to the page's most
  quotable output: *use a database*.

**Shareable states**
- `?cell=rwa:solana`, `?m=302103021` (mortality answers), `?w=0120010` (wizard
  answers) restore full state on load; malformed values are ignored silently.
- Copy-link buttons on the matrix note, the mortality result, and the wizard verdict.
  The address bar itself picks up the state at completion moments, so a plain URL
  copy also captures it.

**The Decision Brief** — print / save-as-PDF (`Ctrl+P` or the button on the result).
- Forces the light palette regardless of theme, hides all interactive chrome, keeps
  chart and heat-map colour (`print-color-adjust`), sensible page breaks, and drops
  an unfinished wizard entirely (a half-filled form is not a finding).

**Receipts**
- Every graveyard card now cites its primary source (CoinDesk, Global Trade Review,
  Ledger Insights, Insurance Journal, The Register, and the Diem Association's own
  statement). Every URL was fetched and confirmed live and on-topic before shipping.
- Survivor founding years for the timeline verified in the same pass: HQLAx and
  MediLedger 2017, Komgo and IBM Food Trust 2018, Kinexys (as JPM Onyx), Spunta and
  The Coupon Bureau 2020.

**Polish**
- Count-up on the headline score for bulk jumps (presets, deep links); single answers
  still snap. Reduced-motion aware.
- `© 2026 Jake Percy · All rights reserved` in the footer.

Tests: 91 → 136 assertions — chart pins (dot positions, medians, bar spans), preset
flows, deep-link round-trips in fresh DOMs, clipboard URL composition, citation
coverage, print-sheet presence.

## 1.1.0 — 2026-08-10

Ship-readiness pass ahead of publishing to jakepercy.com.

**Mobile**
- Below 600px the Fit Matrix no longer scrolls sideways at all. Each row
  restructures: the problem class takes its own line and the nine ratings become
  a full-width strip beneath it (~38px per cell on a 375px phone). The
  platform-code header goes sticky under the nav so columns stay identifiable
  twelve rows deep, and the reasoning note becomes a sticky bottom sheet so
  tapping a cell high in the (now ~900px-tall) section gives feedback where the
  thumb is. One implementation note for posterity: the rating cells need a
  nonzero flex-basis — at basis 0 their hypothetical size is 0, so they "fit"
  on the label's 100% line instead of wrapping, and every cell renders 0px wide.
- From 600px up the matrix stays a table, now `table-layout:fixed` with an
  explicit label width. It had been effectively unusable when narrow: `max-width`
  is advisory on table cells under auto layout, so the problem-class column grew
  to 319px inside a 341px scroller — half of one rating column visible. Fixed
  layout also hands surplus width to the rating columns on desktop rather than
  the label, and widens them further when a filter is applied. A right-edge fade
  (cleared at end of travel) marks the rare in-between widths where it still
  scrolls.
- Mortality Model stacked its verdict panel roughly 3000px below the questions, so
  nine answers produced no visible feedback. Added a sticky running-score bar under
  the nav, and completing the ninth question now scrolls the diagnosis into view.
  Both are phone-only; the wide layout already showed the panel alongside.
- Every interactive target now clears 44px on touch (nav links, theme toggle, matrix
  filters, mortality options).
- Nav link row fades at its trailing edge so it reads as scrollable.
- `text-size-adjust` pinned so iOS stops inflating body copy in landscape.

**Shipping surface**
- Favicon set — `.ico` (16/32/48), inline SVG, apple-touch-icon, 192/512 PWA icons —
  drawn at build time by `tools/icons.js`. Zero dependencies, no binaries in the
  repo: the mark is a 2×2 dot grid ramping bright to dim, the same "strength of fit"
  language the matrix uses.
- Open Graph / Twitter cards with a 1200×630 image. Real typography means a real
  rasteriser, so `npm run og` draws it in a browser canvas and posts it back to a
  local writer; the result is committed at `src/static/og-image.png`.
- Canonical URL, JSON-LD `TechArticle`, web manifest, `robots.txt`, `sitemap.xml`.
  All derive from a single `SITE_URL` constant in `build.js`.
- `theme-color` is now set in the pre-paint bootstrap, so dark-mode users no longer
  get a flash of light browser chrome.

**Accessibility**
- Skip link to the guide body.
- `aria-current` on the active nav link.
- The running-score bar is `aria-hidden`; it mirrors the panel's live region and
  would otherwise announce every update twice.

**Fixed**
- Fonts were requested at discrete weights (400/500/600/700) while the stylesheet
  asks for 550 and 650 in places, so those snapped to the nearest cut. Now requested
  as variable ranges — correct weights, and three font files instead of ten.
- Theme choice now persists across visits (`localStorage`, read in the pre-paint
  bootstrap so there is no wrong-theme flash). A stored choice also stops the
  system-preference listener from overriding it. Storage access is wrapped, so
  sandboxed previews degrade to the old session-only behaviour — which closes the
  "theme not persisted" deviation noted in 1.0.0.

**Removed**
- Earlier working branding throughout; this is Jake Percy's portfolio piece.

Tests: 58 → 91 assertions, covering the emitted assets, meta tags and the new
mobile affordances.

## 1.0.0 — 2026-08-10

Named **Enterprise Blockchain Selection Guide**. (Working title during development
was "Substrate" — dropped because Substrate is Parity's blockchain framework, the
Polkadot SDK, and the collision would confuse exactly the audience this is for.)

Initial release. Extracted from single-file prototype into a modular source tree
with a zero-dependency build.

**Content**
- 9 platform profiles (4 permissioned/consortium, 5 public), each with spec sheet,
  best-for, and an honest watch-out.
- 12 problem classes, each answering "does this actually need a chain?" with
  live/pilot/discontinued status on every named deployment.
- 7-question Problem Selector; "use a database" is a reachable verdict.
- 12x9 Fit Matrix with per-cell reasoning.
- Graveyard: 7 documented shutdowns plus pattern analysis.
- Mortality Model: 9 structural risk factors calibrated against 14 hand-coded
  cases (failures median 21, survivors median 8), with nearest-neighbour matching
  to the closest documented project and a specific mitigation per flagged factor.

**Design**
- Product-grade UI: slate surfaces, soft elevation, rounded geometry, Inter /
  JetBrains Mono, frosted sticky nav.
- Colour system: 9 platform identity hues driving a fit-matrix heat map, 8
  use-case category badges, 4 semantic risk-band colours.
- Light and dark themes, system-preference aware with a manual toggle.
- 82 colour pairs verified against WCAG AA in both themes.

**Known deviations from the single-file ideal**
- Fonts load from Google Fonts. See README for self-hosting.
- Theme choice is not persisted (no localStorage) so the file works in sandboxed
  preview environments.
