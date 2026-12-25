# Enterprise Blockchain Selection Guide: instructions for Claude

Static single-page guide at `https://blockchain-selection.jakepercy.com/`, one of Jake Percy's dashboards. A merge to `main` deploys it.

- Content lives in `src/data/`; read `README.md` before adding a platform, use case or case. Never edit `dist/`: it is build output.
- `npm run verify` (contrast, calibration, build, tests) must pass before a pull request. The deploy runs the same command and stops on a failure.
- Zero fabrication: every named deployment, shutdown, date and figure needs a public source. Thin evidence means a conservative rating.
- A rating changes only with evidence, and the change goes in `CHANGELOG.md` with its reason.
- `REVISED` in `build.js` and the "Revised" labels in the masthead and footer move together, and only when content was really re-checked.
- Never present the mortality score as a probability or a percentage.

## Repo rules
- Issue first: a problem gets a GitHub issue, then a fix on a short branch and a pull request that says `Fixes #N`. The owner merges.
- Issue, pull request and commit text is public: no private notes, local paths or personal details.
- No `Co-Authored-By` trailer in commits.
