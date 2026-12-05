# Status

## What was built

A local-first directory of genuinely free federal and Indiana tax-prep help, built as Markdown plus static HTML.

- 12 resource entries covering IRS Free File, Free File Fillable Forms, VITA, TCE, AARP Foundation Tax-Aide, Indiana INfreefile, Purdue Extension VITA, CoAction VITA, United Way of South Central Indiana, MyFreeTaxes, Cash App Taxes, and the Indiana Legal Services Low Income Taxpayer Clinic.
- Each entry records income limits, eligibility, languages, what to bring, official links, and a last-verified date.
- A searchable and filterable static directory at `index.html`, with a prominent season-status banner.
- A printable document checklist at `checklist.html`, generated from `data/checklist.json`.
- Six substantive Markdown guides in `docs/`, including a state free-file finder for people outside Indiana.
- A stale-link maintenance checklist for quarterly reviews.
- A dependency-free Node.js build script and an offline test suite.
- MIT License with the required Asdale Dynamics, LLC copyright line.

## 2026 review pass

- Added a season-status banner and data field so the site does not imply that the closed 2026 season is currently open.
- Updated the IRS Free File entry and guide to distinguish the 2026 season's $89,000 cap from the $95,000 figure the IRS currently posts for the upcoming season.
- Updated Indiana entries to label the 2026-season vendor limits and Marion County/Northwest Indiana figures, and to tell readers to verify 2027 rules.
- Added a state free-file guide covering the State Free File states, no-income-tax states, official examples, and a verification checklist.
- Expanded the README with the problem statement, scope, editorial standards, local-first design, data model, and current verification results.
- Strengthened tests to check the season-status field, guide coverage in the README and index, and every guide link in the generated output.

## How to run it

From the repository root:

```bash
npm test
npm run build
python3 -m http.server 8000
```

Open `http://localhost:8000` in a browser. Stop the server with `Ctrl+C`.

Build and test together:

```bash
npm run check
```

There are no npm dependencies to install. Node.js 18 or newer is required. Python 3 is only needed for the optional local preview server.

## Verification results

- `npm run build` completes and regenerates `index.html`, `resources.md`, and `checklist.html`.
- `npm test` passes all 11 tests offline.
- The test suite checks required data fields, unique IDs, HTTPS links, dates, the season-status field, at least 10 resources, at least 35 checklist items, the exact MIT copyright line, README usage commands, the Asdale Dynamics, LLC credit, guide word counts, local links in Markdown and generated HTML, generated content, guide links from the README and index, and unfinished-content markers.
- The six guides total more than 9,000 words and contain working local links.
- The static site was served locally, and `index.html`, `checklist.html`, `resources.md`, `assets/styles.css`, `assets/app.js`, and the guide pages returned HTTP 200.
- All 11 official resource URLs and the state-example links responded during a manual check on 2026-12-04. CoAction returned a 202 bot-challenge response rather than a normal page body, but the URL is the official page linked by the program.

## Known gaps

- The directory covers federal programs and Indiana state programs in depth. The state free-file guide explains how to find other states' programs, but it is not a full 50-state dataset with a card for every state.
- The 2026 filing season has closed. The 2027 IRS Free File partner list, income limit, and Indiana INfreefile vendor limits were not yet confirmed on 2026-12-04. The site shows the latest published figures and tells readers to verify.
- External links were checked manually during the review, but the automated tests do not fetch remote URLs because the suite must pass offline.
- Local Indiana site hours, phone numbers, and appointment rules change frequently. The directory links to official locators and program pages instead of trying to mirror every local schedule.
- The full directory is in English. Individual entries note when Spanish or other language support may be available, but the site itself is not translated.
- The site has no backend, accounts, or e-filing capability. It is an educational directory, not tax software.
- Search and category filters need JavaScript. All resource content remains visible without JavaScript, and every official link works without it.
- The directory does not replace a tax professional for complex returns, audits, or legal disputes.

## Maintenance

Use `docs/stale-link-maintenance.md` for the quarterly review. Update `data/resources.json`, run `npm run build`, run `npm test`, and review the generated pages before committing. Update `meta.seasonStatus` whenever the filing season opens or closes.

Last reviewed: 2026-12-04.
