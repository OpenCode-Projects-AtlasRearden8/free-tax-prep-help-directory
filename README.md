# Free Tax Prep Help Directory

A local-first, plain-language directory of genuinely free federal and Indiana tax-prep help for people who cannot afford a paid preparer. It covers IRS Free File, VITA, TCE, AARP Foundation Tax-Aide, Indiana state programs, free self-filing tools, and a free tax clinic for disputes. A separate guide shows how to find state free-file programs outside Indiana.

Every entry notes income limits, eligibility, languages, and what to bring. The project also includes a printable document checklist, a stale-link maintenance checklist, and an offline test suite that checks the data and the generated site.

Built and maintained by **Asdale Dynamics, LLC**. Licensed under the MIT License.

## The problem

A single parent in Marion County, Indiana, earning $34,000 as a home-health aide paid a chain tax preparer $260 and did not know that VITA or IRS Free File could have prepared the return, including the Earned Income Tax Credit, for $0. A fee like that can be most of a modest refund.

This directory exists to make the free door easier to find than the paid one. It is written in plain English, with no sign-up, no affiliate links, no trackers, and no upsell.

## Who this is for

- Low- and moderate-income households who need a free return
- Older adults who want help with retirement income
- Students, gig workers, and self-employed filers with basic returns
- Limited-English-speaking taxpayers looking for language support
- Anyone who has been quoted a preparation fee that is too large for their refund

This directory is educational, not tax advice. It is not affiliated with the IRS, AARP, United Way, Purdue Extension, CoAction, Indiana Legal Services, or any software vendor.

## Scope and season status

The directory covers federal programs and Indiana state programs in depth. The [state free-file guide](docs/state-free-file-programs.md) explains how to find the equivalent page in another state, which states have sponsored State Free File programs, and which states have no individual income tax.

The most recent completed season is 2026, covering tax year 2025 returns. The next season opens in late January 2027. IRS Free File and Fillable Forms are currently closed. The IRS page posts a $95,000 AGI figure for guided software, but as of December 4, 2026, it has not tied that figure to a tax year; the 2026 season used $89,000. Treat the next season's limits as unconfirmed until the IRS publishes its 2027 partner list and the Indiana Department of Revenue posts its 2027 vendor rules.

## What makes this different

- **Official links only.** Every entry points to the IRS, a state revenue department, or a named nonprofit program. There are no affiliate links or referral codes.
- **The facts that matter.** Each entry lists income limits, eligibility, languages, what to bring, and the date it was last verified.
- **A printable checklist.** The [checklist page](checklist.html) is designed to print and carry to an appointment.
- **A maintenance routine.** The [stale-link checklist](docs/stale-link-maintenance.md) explains how to recheck limits, phone numbers, and links every quarter.
- **Offline tests.** The build and test suite run without network access, so a contributor can verify the site before publishing.
- **Local-first design.** No external fonts, analytics, trackers, or third-party scripts. The site works from a local folder, and the resource list remains readable without JavaScript.

## What is inside

- [index.html](index.html) - the static directory with search, category filters, and full resource cards
- [checklist.html](checklist.html) - the printable document checklist
- [resources.md](resources.md) - a Markdown version of the directory
- [data/resources.json](data/resources.json) - the source of truth for every resource entry
- [data/checklist.json](data/checklist.json) - the source of truth for the printable checklist
- [docs/federal-free-file.md](docs/federal-free-file.md) - how IRS Free File works, including the $89,000 and $95,000 figures
- [docs/vita-and-tax-aide.md](docs/vita-and-tax-aide.md) - VITA, TCE, and AARP Tax-Aide in plain English
- [docs/indiana-free-tax-help.md](docs/indiana-free-tax-help.md) - INfreefile, Purdue Extension, CoAction, United Way, and the LITC
- [docs/state-free-file-programs.md](docs/state-free-file-programs.md) - how to find free state filing outside Indiana
- [docs/document-checklist.md](docs/document-checklist.md) - what to gather and what to do when a document is missing
- [docs/stale-link-maintenance.md](docs/stale-link-maintenance.md) - the quarterly routine for keeping links and limits current
- [scripts/build.js](scripts/build.js) - builds the HTML and Markdown from the data files
- [tests/verify.test.js](tests/verify.test.js) - offline tests for data integrity, content, links, and generated output

## Usage

Requirements: Node.js 18 or newer and Python 3 for the local preview server. There are no npm dependencies to install.

From the repository root:

```bash
npm test
npm run build
python3 -m http.server 8000
```

Open `http://localhost:8000` in your browser. Stop the server with `Ctrl+C`.

Build and test in one command:

```bash
npm run check
```

Print the checklist: open `http://localhost:8000/checklist.html` and use the browser's Print command.

If you do not want to run a server, open `index.html` directly in a browser. The relative links and local styles still work.

## Verification

The test suite runs offline. It checks:

- Required fields, unique IDs, and valid dates in `data/resources.json`
- At least 10 resources and at least three what-to-bring items per resource
- HTTPS links, the season-status text, and the exact MIT copyright line
- README usage commands and the Asdale Dynamics, LLC credit
- At least three guides with 3,000 or more words in total; the current six guides total more than 9,000 words
- Working local links in the Markdown guides, README, and generated HTML
- Generated HTML contains every resource, every guide link, and the printable checklist
- No unfinished markers, filler text, or obvious secrets
- No workflow files

The current suite has 11 tests and passes with `npm test`. The static site was also served locally, and the main pages and assets returned HTTP 200.

Run:

```bash
npm test
```

## Updating the directory

1. Edit `data/resources.json`.
2. Update the `lastVerified` date for the entry you checked.
3. Update `meta.lastReviewed`, `meta.reviewNote`, and `meta.seasonStatus` if the overall review changed.
4. Run `npm run build`.
5. Run `npm test`.
6. Review `index.html`, `checklist.html`, and `resources.md` in a browser before committing.

The build script refuses to run if a required resource field is missing or if an entry has fewer than three what-to-bring items. It also regenerates the Markdown directory and the printable checklist, so do not edit the generated files by hand.

For the full maintenance routine, read [docs/stale-link-maintenance.md](docs/stale-link-maintenance.md).

## Data model

Each resource in `data/resources.json` has an `id`, `name`, `category`, `bestFor`, `url`, optional `phone`, `cost`, `incomeLimit`, `eligibility`, `languages`, `whatToBring`, `notes`, and `lastVerified`. The `meta` object holds the title, tagline, review date, season status, review note, and disclaimer.

The build script escapes all values before inserting them into HTML, so apostrophes and ampersands in program names do not break the page. The checklist is generated from `data/checklist.json`, which keeps the printable page and the guide in sync.

## License

MIT License. See [LICENSE](LICENSE).

Copyright (c) 2026 Asdale Dynamics, LLC.
