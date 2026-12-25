# Enterprise Blockchain Selection Guide

> A practical guide to enterprise blockchain platform selection: {{platformsWord}} platforms, {{classesWord}} problem classes, and a mortality model built from {{casesWord}} documented projects, including when the honest answer is a database. Fit ratings are the author's judgments, not measurements, and the mortality score is pattern-matching against precedent, not a probability.

**What it is.** A single-page field guide by Jake Percy. Its thesis, in the page's words: "Most enterprise blockchain projects didn't fail on technology. They failed on incentives - consortiums of competitors who wouldn't fund shared rails." It maps business problems to the platforms that fit, records what shut down and why, and says so when the answer is a database. Of its purpose the author writes that it is "the map I wish existed when I started the Certified Blockchain Expert curriculum". Version {{version}}, revised {{revised}}.

**Platforms.** {{platformList}}.

**Problem classes.** {{classList}}.

**How to read the fit matrix.** Every platform is rated against every problem class on four levels: {{fitScale}}. The page: "Fit scores weigh production evidence (named deployments that survived), architectural match (privacy model, throughput class, governance), and ecosystem depth. Where evidence is thin, ratings stay conservative." {{cellNoteCount}} of the {{cellCount}} cells carry a rationale written for that cell; the others show a standard sentence for their level.

**How to read the mortality model.** {{factorCount}} questions about how a project is funded, governed and adopted, each scored 0 to 3, for a total out of {{mortMax}}. Bands: {{bands}}. What the bands say, in the guide's words: {{bandMeanings}} It is calibrated on the {{casesWord}} documented projects: the {{deadCount}} failures score a median of {{deadMedian}}, the {{liveCount}} survivors {{liveMedian}}. Shut down: {{deadNames}}. Still running: {{liveNames}}.

**What the scores are not.** The mortality total is not a probability and is not a percentage. The page: "this is fourteen hand-coded cases, not a statistical sample" and "Treat the output as structured pattern-matching against precedent - a prompt for the questions worth asking - not a probability." Cases that sit against the pattern: {{counterexamples}}. The model excludes permissionless token networks. Fit ratings are judgments, not measurements.

**The database verdict.** The selector opens with: "If one trusted party can run a database and outsiders never need to verify state - stop here and build the database." One path through it ends in the verdict "use a database".

**Sourcing and limits.** The page: "Every named deployment and shutdown here is drawn from public reporting through August 2026; entries found to have changed since were updated in December 2026", "Statuses change; verify before you cite", and "Not investment advice, not legal advice, and not a substitute for a real requirements analysis." It is not affiliated with, or endorsed by, any platform named.

**Data and freshness.** Reference content, written by hand and revised by version. Nothing is fetched live and there is no API. The page draws its matrix, profiles and mortality model with JavaScript, so a reader that does not run scripts sees only the section introductions. The whole guide is available as text at the guide link under "Full text" below.

**Author.** Jake Percy, Cincinnati, OH; Certified Blockchain Expert (Blockchain Council). Copyright Jake Percy, all rights reserved. His contact details are in the file linked under Related.

## Sections

- [Selector]({{site}}#wizard): {{wizardCount}} questions that end in a platform shortlist or the database verdict
- [Fit Matrix]({{site}}#matrix): every platform against every problem class
- [Use-Case Library]({{site}}#cases): each problem class with live, pilot and dead examples
- [Platform Profiles]({{site}}#platforms): type, consensus, privacy, governance, best use and what to watch
- [Graveyard]({{site}}#graveyard): {{graveCount}} shut-down projects, each linked to its source
- [Mortality Model]({{site}}#mortality): the questions, the bands and the calibration
- [Vendor Interrogation Kit]({{site}}#vendorkit): {{vendorCount}} questions to put to a vendor, with good and bad answers
- [Method and Sourcing]({{site}}#method): how ratings are made and what the guide is not

## Shareable states

- [One matrix cell]({{site}}?cell={{cellExample}}): "?cell=<problem>:<platform>" opens that cell with its rationale, using the ids given in brackets in the lists above.
- [A mortality diagnosis]({{site}}?m={{mortExample}}): "?m=" plus {{factorCount}} digits, one option index per question (0 is the first option listed under that question in the guide text). This example is the documented coding of {{mortExampleName}}, which scores {{mortExampleScore}} ({{mortExampleBand}}).
- [A selector verdict]({{site}}?w={{wizExample}}): "?w=" plus {{wizardCount}} digits, one option index per question. This example reaches the database verdict.

## Full text

- [guide{{guideExt}}]({{site}}guide{{guideExt}}): the whole guide as plain text: every fit rating and rationale, the platform profiles, the documented cases with their scores, the mortality and selector questions, the vendor questions and the glossary

## Related

- [Enterprise Blockchain Selection Guide]({{site}}): the guide itself
- [Jake Percy](https://jakepercy.com/llms.txt): the author and his other dashboards
