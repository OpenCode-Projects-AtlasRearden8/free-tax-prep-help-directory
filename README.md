# Free Tax Prep Help Directory

A plain-language, local-first directory of genuinely free federal and Indiana tax-prep help for people who cannot afford a paid preparer. It covers IRS Free File, VITA, TCE, AARP Foundation Tax-Aide, Indiana state programs, free self-filing tools, and a free tax clinic for disputes.

Every entry notes income limits, eligibility, languages, and what to bring. The project also includes a printable document checklist, a stale-link maintenance checklist, and an offline test suite that checks the data and the generated site.

Built and maintained by **Asdale Dynamics, LLC**. Licensed under the MIT License.

## Who this is for

- Low- and moderate-income households who need a free return
- Older adults who want help with retirement income
- Students, gig workers, and self-employed filers with basic returns
- Limited-English-speaking taxpayers looking for language support
- Anyone who has been quoted a preparation fee that is too large for their refund

This directory is educational, not tax advice. It is not affiliated with the IRS, AARP, United Way, Purdue Extension, CoAction, Indiana Legal Services, or any software vendor.

## What is inside

- [index.html](index.html) - the static directory with search, category filters, and full resource cards
- [checklist.html](checklist.html) - the printable document checklist
- [resources.md](resources.md) - a Markdown version of the directory
- [data/resources.json](data/resources.json) - the source of truth for every resource entry
- [data/checklist.json](data/checklist.json) - the source of truth for the printable checklist
- [docs/federal-free-file.md](docs/federal-free-file.md) - how IRS Free File works and who qualifies
- [docs/vita-and-tax-aide.md](docs/vita-and-tax-aide.md) - VITA, TCE, and AARP Tax-Aide in plain English
- [docs/indiana-free-tax-help.md](docs/indiana-free-tax-help.md) - INfreefile, Purdue Extension, CoAction, United Way, and the LITC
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

## Updating the directory

1. Edit `data/resources.json`.
2. Update the `lastVerified` date for the entry you checked.
3. Update `meta.lastReviewed` and `meta.reviewNote` if the overall review changed.
4. Run `npm run build`.
5. Run `npm test`.
6. Review `index.html`, `checklist.html`, and `resources.md` in a browser before committing.

The build script refuses to run if a required resource field is missing or if an entry has fewer than three what-to-bring items.

For the full maintenance routine, read [docs/stale-link-maintenance.md](docs/stale-link-maintenance.md).

## Verification

The test suite runs offline. It checks:

- Required fields and unique IDs in `data/resources.json`
- At least 10 resources and at least three what-to-bring items per resource
- Valid dates and official HTTPS links
- README usage commands, the exact MIT copyright line, and the Asdale Dynamics, LLC credit
- At least three guides with 3,000 or more words in total
- Working local links in the Markdown guides and generated HTML
- Generated HTML contains every resource and the printable checklist
- No unfinished markers or filler text

Run:

```bash
npm test
```

## License

MIT License. See [LICENSE](LICENSE).

Copyright (c) 2026 Asdale Dynamics, LLC.
