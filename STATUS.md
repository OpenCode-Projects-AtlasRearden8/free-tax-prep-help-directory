# Status

## What was built

A local-first directory of genuinely free federal and Indiana tax-prep help, built as Markdown plus static HTML.

- 12 resource entries covering IRS Free File, Free File Fillable Forms, VITA, TCE, AARP Foundation Tax-Aide, Indiana INfreefile, Purdue Extension VITA, CoAction VITA, United Way of South Central Indiana, MyFreeTaxes, Cash App Taxes, and the Indiana Legal Services Low Income Taxpayer Clinic.
- Each entry records income limits, eligibility, languages, what to bring, official links, and a last-verified date.
- A searchable and filterable static directory at `index.html`.
- A printable document checklist at `checklist.html`, generated from `data/checklist.json`.
- Five substantive Markdown guides in `docs/` totaling more than 7,000 words.
- A stale-link maintenance checklist for quarterly reviews.
- A dependency-free Node.js build script and an offline test suite.
- MIT License with the required Asdale Dynamics, LLC copyright line.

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
- The test suite checks required data fields, unique IDs, HTTPS links, dates, at least 10 resources, at least 35 checklist items, the exact MIT copyright line, README usage commands, the Asdale Dynamics, LLC credit, at least three guides with 3,000 or more words total, local links in Markdown and generated HTML, generated content, and unfinished-content markers.
- The five guides total more than 7,000 words and contain working local links.
- The static site was served locally and the generated pages were requested successfully during verification.

## Known gaps

- Figures reflect the 2026 filing season and tax year 2025 returns. The 2027 filing season limits were not published at the time of this review and must be checked in January.
- External links were verified against official pages during the review, but the automated tests do not fetch remote URLs because the suite must pass offline.
- Local Indiana site hours, phone numbers, and appointment rules change frequently. The directory links to official locators and program pages instead of trying to mirror every local schedule.
- The full directory is in English. Individual entries note when Spanish or other language support may be available, but the site itself is not translated.
- The site has no backend, accounts, or e-filing capability. It is an educational directory, not tax software.
- Search and category filters need JavaScript. All resource content remains visible without JavaScript, and every official link works without it.
- The directory does not replace a tax professional for complex returns, audits, or legal disputes.

## Maintenance

Use `docs/stale-link-maintenance.md` for the quarterly review. Update `data/resources.json`, run `npm run build`, run `npm test`, and review the generated pages before committing.

Last reviewed: 2026-12-04.
