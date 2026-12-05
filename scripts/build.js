import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const requiredResourceFields = [
  "id",
  "name",
  "category",
  "bestFor",
  "url",
  "cost",
  "incomeLimit",
  "eligibility",
  "languages",
  "whatToBring",
  "notes",
  "lastVerified",
];

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function escapeMarkdown(value) {
  return String(value).replaceAll("|", "\\|");
}

async function readJson(relativePath) {
  const raw = await readFile(path.join(root, relativePath), "utf8");
  return JSON.parse(raw);
}

function assertResourceData(data) {
  if (!data.meta || !Array.isArray(data.resources)) {
    throw new Error("resources.json must contain meta and a resources array");
  }
  if (data.resources.length < 10) {
    throw new Error("Expected at least 10 resources");
  }
  const ids = new Set();
  for (const resource of data.resources) {
    for (const field of requiredResourceFields) {
      if (!(field in resource)) {
        throw new Error(`${resource.id || "unknown resource"} is missing ${field}`);
      }
    }
    if (ids.has(resource.id)) {
      throw new Error(`Duplicate resource id: ${resource.id}`);
    }
    ids.add(resource.id);
    if (!Array.isArray(resource.whatToBring) || resource.whatToBring.length < 3) {
      throw new Error(`${resource.id} needs at least three what-to-bring items`);
    }
  }
}

function renderResourceCard(resource) {
  const searchText = [
    resource.name,
    resource.category,
    resource.bestFor,
    resource.incomeLimit,
    resource.eligibility,
    resource.languages,
    resource.notes,
  ]
    .join(" ")
    .toLowerCase();

  const phoneLink = resource.phone
    ? `\n    <a class="text-link" href="tel:${escapeHtml(resource.phone.replace(/[^\d+]/g, ""))}">Call ${escapeHtml(resource.phone)}</a>`
    : "";

  return `<article class="resource-card" data-category="${escapeHtml(resource.category)}" data-search="${escapeHtml(searchText)}">
  <div class="card-topline">
    <span class="badge">${escapeHtml(resource.category)}</span>
    <span class="cost">${escapeHtml(resource.cost)}</span>
  </div>
  <h3><a href="${escapeHtml(resource.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(resource.name)}</a></h3>
  <p class="best-for">${escapeHtml(resource.bestFor)}</p>
  <dl class="facts">
    <dt>Income limit</dt>
    <dd>${escapeHtml(resource.incomeLimit)}</dd>
    <dt>Eligibility</dt>
    <dd>${escapeHtml(resource.eligibility)}</dd>
    <dt>Languages</dt>
    <dd>${escapeHtml(resource.languages)}</dd>
  </dl>
  <details>
    <summary>What to bring or have ready</summary>
    <ul>
      ${resource.whatToBring.map((item) => `<li>${escapeHtml(item)}</li>`).join("\n      ")}
    </ul>
  </details>
  <p class="notes">${escapeHtml(resource.notes)}</p>
  <div class="card-links">
    <a class="button button-small" href="${escapeHtml(resource.url)}" target="_blank" rel="noopener noreferrer">Official page</a>${phoneLink}
  </div>
  <p class="verified">Last verified: ${escapeHtml(resource.lastVerified)}</p>
</article>`;
}

function renderIndex(data) {
  const { meta, resources } = data;
  const categories = ["All", ...new Set(resources.map((resource) => resource.category))];
  const filterButtons = categories
    .map(
      (category, index) =>
        `<button class="filter-button${index === 0 ? " is-active" : ""}" type="button" data-filter="${escapeHtml(category)}">${escapeHtml(category)}</button>`,
    )
    .join("\n        ");

  const cards = resources.map(renderResourceCard).join("\n\n");

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(meta.title)} | Asdale Dynamics, LLC</title>
  <meta name="description" content="A plain-language directory of genuinely free federal and Indiana tax-prep help: IRS Free File, VITA, AARP Tax-Aide, state programs, and self-filing tools.">
  <link rel="stylesheet" href="assets/styles.css">
  <script src="assets/app.js" defer></script>
</head>
<body>
  <a class="skip-link" href="#main">Skip to content</a>
  <header class="site-header">
    <div class="wrap header-inner">
      <a class="brand" href="index.html">
        <span class="brand-mark" aria-hidden="true">$0</span>
        <span>Free Tax Prep Help</span>
      </a>
      <nav aria-label="Main navigation">
        <a href="#directory">Find help</a>
        <a href="checklist.html">Printable checklist</a>
        <a href="docs/state-free-file-programs.md">Other states</a>
        <a href="#guides">Guides</a>
      </nav>
    </div>
  </header>

  <main id="main">
    <section class="hero">
      <div class="wrap hero-grid">
        <div>
          <p class="eyebrow">Federal + Indiana, in plain English</p>
          <h1>You should not have to pay $250 to get a $400 refund.</h1>
          <p class="lede">This is a short, honest directory of genuinely free tax-prep help for people who cannot afford a paid preparer. No sign-up, no affiliate links, no upsell.</p>
          <div class="hero-actions">
            <a class="button" href="#directory">Find free help</a>
            <a class="button button-secondary" href="checklist.html">Print the checklist</a>
          </div>
          <p class="review-line">Last reviewed ${escapeHtml(meta.lastReviewed)}. ${escapeHtml(meta.reviewNote)}</p>
        </div>
        <aside class="hero-card" aria-label="Quick start">
          <h2>Start with three questions</h2>
          <ol>
            <li><strong>Do you want help in person?</strong> VITA, TCE, AARP Tax-Aide, and Indiana community sites are free.</li>
            <li><strong>Do you want to file yourself?</strong> IRS Free File, INfreefile, MyFreeTaxes, and Cash App Taxes are free options.</li>
            <li><strong>Do you have a tax problem, not a return?</strong> The Indiana Legal Services tax clinic may help.</li>
          </ol>
          <p class="small">Not sure? Read <a href="docs/vita-and-tax-aide.md">VITA and Tax-Aide</a> or <a href="docs/federal-free-file.md">Federal Free File</a> first.</p>
        </aside>
      </div>
    </section>

    <section class="wrap season-banner" aria-labelledby="season-status">
      <p class="eyebrow">Season status</p>
      <p id="season-status">${escapeHtml(meta.seasonStatus)}</p>
    </section>

    <section class="wrap section" id="directory">
      <div class="section-heading">
        <div>
          <p class="eyebrow">The directory</p>
          <h2>${resources.length} free options, checked and explained</h2>
        </div>
        <p class="section-note">Each entry lists income limits, eligibility, languages, and what to bring. Limits reflect the most recent published season unless the entry says otherwise.</p>
      </div>

      <div class="toolbar" role="search" aria-label="Filter the directory">
        <label class="search-label" for="resource-search">Search this directory</label>
        <input id="resource-search" type="search" aria-describedby="search-hint" autocomplete="off">
        <p class="search-hint" id="search-hint">Try VITA, Spanish, $67,000, or self-employed.</p>
        <div class="filters" role="group" aria-label="Filter by type">
        ${filterButtons}
        </div>
        <p class="result-count" id="result-count" aria-live="polite">Showing all ${resources.length} options.</p>
      </div>

      <noscript>
        <p class="callout">The search and filter buttons need JavaScript. Every option is still listed below and every official link works without it.</p>
      </noscript>

      <div class="resource-grid" id="resource-grid">
${cards}
      </div>
      <p class="empty-state" id="empty-state" hidden>No match. Try a broader word, or read the <a href="#guides">guides</a>.</p>
    </section>

    <section class="wrap section" id="quick-start">
      <div class="section-heading">
        <div>
          <p class="eyebrow">Before you go</p>
          <h2>What to bring, without the guesswork</h2>
        </div>
      </div>
      <div class="three-col">
        <article class="mini-card">
          <h3>1. Pick the right door</h3>
          <p>In-person VITA and Tax-Aide are best for basic returns and questions. Free File and INfreefile are best if you are comfortable online. The <a href="docs/document-checklist.md">document checklist guide</a> explains the difference.</p>
        </article>
        <article class="mini-card">
          <h3>2. Gather originals</h3>
          <p>Bring photo ID, Social Security cards or ITIN notices, W-2s, 1099s, prior-year returns, and direct-deposit information. Use the <a href="checklist.html">printable checklist</a> so nothing is missing.</p>
        </article>
        <article class="mini-card">
          <h3>3. Verify the current year</h3>
          <p>Income limits change. Open the official page for the program you chose, confirm the limit, and check the site's hours or appointment rules before you travel.</p>
        </article>
      </div>
    </section>

    <section class="wrap section" id="guides">
      <div class="section-heading">
        <div>
          <p class="eyebrow">Plain-language guides</p>
          <h2>Read a little more before you decide</h2>
        </div>
      </div>
      <div class="guide-grid">
        <a class="guide-card" href="docs/federal-free-file.md">
          <span class="guide-tag">Federal</span>
          <h3>IRS Free File, explained</h3>
          <p>Who qualifies, how the $89,000 and $95,000 figures differ, what the partners do not tell you, and when Fillable Forms is the better door.</p>
        </a>
        <a class="guide-card" href="docs/vita-and-tax-aide.md">
          <span class="guide-tag">In person</span>
          <h3>VITA, TCE, and AARP Tax-Aide</h3>
          <p>How free IRS-certified help works, who it is for, what is out of scope, and how to prepare for an appointment.</p>
        </a>
        <a class="guide-card" href="docs/indiana-free-tax-help.md">
          <span class="guide-tag">Indiana</span>
          <h3>Indiana free tax help</h3>
          <p>INfreefile, Purdue Extension VITA, CoAction, United Way sites, and the Low Income Taxpayer Clinic.</p>
        </a>
        <a class="guide-card" href="docs/state-free-file-programs.md">
          <span class="guide-tag">Other states</span>
          <h3>State free-file programs</h3>
          <p>How to find your state revenue department's free-file page, which states sponsor programs, and what to check before you start.</p>
        </a>
        <a class="guide-card" href="docs/document-checklist.md">
          <span class="guide-tag">Checklist</span>
          <h3>Documents to bring</h3>
          <p>A room-by-room guide to the identity, income, credit, health, banking, and Indiana records that free sites ask for.</p>
        </a>
        <a class="guide-card" href="docs/stale-link-maintenance.md">
          <span class="guide-tag">Maintenance</span>
          <h3>Stale-link maintenance</h3>
          <p>The quarterly routine that keeps income limits, phone numbers, and official links from quietly going bad.</p>
        </a>
      </div>
    </section>

    <section class="wrap section">
      <div class="callout callout-strong">
        <h2>Keep this directory honest</h2>
        <p>Every entry has a last-verified date. If a link is dead, a phone number changed, or an income limit moved, use the maintenance checklist and update the data file. The build and test commands are in the README.</p>
        <p><a class="button button-secondary" href="docs/stale-link-maintenance.md">Open the maintenance checklist</a></p>
      </div>
    </section>
  </main>

  <footer class="site-footer">
    <div class="wrap footer-grid">
      <div>
        <p class="footer-brand">Free Tax Prep Help Directory</p>
        <p class="small">Built and maintained by <strong>Asdale Dynamics, LLC</strong>. Licensed under the MIT License.</p>
      </div>
      <div>
        <p class="small">${escapeHtml(meta.disclaimer)}</p>
        <p class="small"><a href="LICENSE">License</a> · <a href="README.md">README</a> · <a href="STATUS.md">Status</a></p>
      </div>
    </div>
  </footer>
</body>
</html>
`;
}

function renderResourcesMarkdown(data) {
  const { meta, resources } = data;
  const tableRows = resources
    .map(
      (resource) =>
        `| [${escapeMarkdown(resource.name)}](${resource.url}) | ${escapeMarkdown(resource.category)} | ${escapeMarkdown(resource.incomeLimit)} | ${escapeMarkdown(resource.languages)} |`,
    )
    .join("\n");

  const entries = resources
    .map(
      (resource) => `### ${resource.name}

- **Type:** ${resource.category}
- **Cost:** ${resource.cost}
- **Best for:** ${resource.bestFor}
- **Official page:** ${resource.url}${resource.phone ? `\n- **Phone:** ${resource.phone}` : ""}
- **Income limit:** ${resource.incomeLimit}
- **Eligibility:** ${resource.eligibility}
- **Languages:** ${resource.languages}
- **What to bring or have ready:**
${resource.whatToBring.map((item) => `  - ${item}`).join("\n")}
- **Notes:** ${resource.notes}
- **Last verified:** ${resource.lastVerified}
`,
    )
    .join("\n---\n\n");

  return `# ${meta.title}

${meta.tagline}

Last reviewed: ${meta.lastReviewed}.

${meta.reviewNote}

**Season status:** ${meta.seasonStatus}

${meta.disclaimer}

## Quick comparison

| Program | Type | Income limit | Languages |
| --- | --- | --- | --- |
${tableRows}

## Entries

${entries}
## Guides

- [IRS Free File, explained](docs/federal-free-file.md)
- [VITA, TCE, and AARP Tax-Aide](docs/vita-and-tax-aide.md)
- [Indiana free tax help](docs/indiana-free-tax-help.md)
- [State free-file programs outside Indiana](docs/state-free-file-programs.md)
- [Documents to bring](docs/document-checklist.md)
- [Stale-link maintenance](docs/stale-link-maintenance.md)

## Printable checklist

Open [checklist.html](checklist.html) in a browser and print it.

## License and credit

Copyright (c) 2026 Asdale Dynamics, LLC. Licensed under the MIT License. Built and maintained by Asdale Dynamics, LLC.
`;
}

function renderChecklist(checklist) {
  const sections = checklist.sections
    .map(
      (section) => `<section class="checklist-section">
  <h2>${escapeHtml(section.title)}</h2>
  <ul class="checklist">
    ${section.items.map((item) => `<li><label><input type="checkbox"> <span>${escapeHtml(item)}</span></label></li>`).join("\n    ")}
  </ul>
</section>`,
    )
    .join("\n");

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(checklist.title)} | Free Tax Prep Help Directory</title>
  <meta name="description" content="A printable checklist of identity, income, credit, health, banking, and Indiana documents to bring to a free tax-prep appointment.">
  <link rel="stylesheet" href="assets/styles.css">
</head>
<body class="print-page">
  <a class="skip-link" href="#main">Skip to content</a>
  <header class="site-header no-print">
    <div class="wrap header-inner">
      <a class="brand" href="index.html">
        <span class="brand-mark" aria-hidden="true">$0</span>
        <span>Free Tax Prep Help</span>
      </a>
      <nav aria-label="Main navigation">
        <a href="index.html#directory">Find help</a>
        <a href="checklist.html">Printable checklist</a>
        <a href="docs/document-checklist.md">Checklist guide</a>
      </nav>
    </div>
  </header>

  <main id="main" class="wrap checklist-wrap">
    <div class="checklist-header">
      <p class="eyebrow">Print and bring</p>
      <h1>${escapeHtml(checklist.title)}</h1>
      <p class="lede">${escapeHtml(checklist.subtitle)}</p>
      <p>${escapeHtml(checklist.intro)}</p>
      <div class="no-print">
        <button class="button" type="button" onclick="window.print()">Print this checklist</button>
        <a class="button button-secondary" href="index.html#directory">Back to the directory</a>
      </div>
    </div>

    <div class="checklist-meta">
      <p><strong>Name:</strong> ______________________________</p>
      <p><strong>Appointment date and time:</strong> ______________________________</p>
      <p><strong>Site and phone:</strong> ______________________________</p>
    </div>

${sections}

    <footer class="checklist-footer">
      <p>${escapeHtml(checklist.footer)}</p>
      <p class="small">Free Tax Prep Help Directory · Built by Asdale Dynamics, LLC · MIT License</p>
    </footer>
  </main>
</body>
</html>
`;
}

async function main() {
  const data = await readJson("data/resources.json");
  const checklist = await readJson("data/checklist.json");
  assertResourceData(data);

  await writeFile(path.join(root, "index.html"), renderIndex(data), "utf8");
  await writeFile(path.join(root, "resources.md"), renderResourcesMarkdown(data), "utf8");
  await writeFile(path.join(root, "checklist.html"), renderChecklist(checklist), "utf8");

  console.log(`Built index.html, resources.md, and checklist.html with ${data.resources.length} resources.`);
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
