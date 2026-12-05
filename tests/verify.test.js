import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { access, readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

execFileSync(process.execPath, ["scripts/build.js"], { cwd: root, stdio: "pipe" });

async function read(relativePath) {
  return readFile(path.join(root, relativePath), "utf8");
}

async function exists(relativePath) {
  try {
    await access(path.join(root, relativePath));
    return true;
  } catch {
    return false;
  }
}

function stripMarkdown(text) {
  return text
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`[^`]*`/g, " ")
    .replace(/\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/[#>*_|~-]/g, " ");
}

function extractMarkdownLinks(text) {
  const links = [];
  const pattern = /\[[^\]]*\]\(([^)]+)\)/g;
  let match;
  while ((match = pattern.exec(text)) !== null) {
    links.push(match[1].trim().split(/\s+/)[0]);
  }
  return links;
}

function extractHtmlLinks(text) {
  const links = [];
  const pattern = /(?:href|src)="([^"]+)"/g;
  let match;
  while ((match = pattern.exec(text)) !== null) {
    links.push(match[1]);
  }
  return links;
}

function isLocalTarget(target) {
  return (
    target &&
    !target.startsWith("http://") &&
    !target.startsWith("https://") &&
    !target.startsWith("mailto:") &&
    !target.startsWith("tel:") &&
    !target.startsWith("data:") &&
    !target.startsWith("#")
  );
}

async function assertLocalLink(baseDir, target, label) {
  if (!isLocalTarget(target)) return;
  const filePart = target.split("#")[0].split("?")[0];
  if (!filePart) return;
  const resolved = path.resolve(root, baseDir, filePart);
  assert.ok(
    await exists(path.relative(root, resolved)),
    `${label} points to a missing local file: ${target}`,
  );
}

test("idea.md records a concrete problem and a BUILD verdict", async () => {
  const text = await read("idea.md");
  for (const label of ["Problem:", "Who:", "Today:", "Alternatives:", "Why this wins:"]) {
    assert.ok(text.includes(label), `idea.md is missing ${label}`);
  }
  const lines = text.trim().split("\n").filter(Boolean);
  assert.match(lines.at(-1), /^VERDICT: BUILD$/);
  assert.ok(text.length > 500, "idea.md should contain specifics, not a one-line stub");
});

test("resource data is complete, unique, and plausible", async () => {
  const data = JSON.parse(await read("data/resources.json"));
  assert.ok(data.meta.title);
  assert.ok(data.meta.lastReviewed);
  assert.ok(data.meta.reviewNote);
  assert.ok(data.meta.seasonStatus);
  assert.ok(data.meta.disclaimer);
  assert.ok(Array.isArray(data.resources));
  assert.ok(data.resources.length >= 10, "expected at least 10 resources");

  const required = [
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
  const ids = new Set();
  const urls = new Set();

  for (const resource of data.resources) {
    for (const field of required) {
      assert.ok(resource[field] !== undefined, `${resource.id} is missing ${field}`);
    }
    assert.match(resource.id, /^[a-z0-9-]+$/, `bad id: ${resource.id}`);
    assert.ok(!ids.has(resource.id), `duplicate id: ${resource.id}`);
    ids.add(resource.id);
    assert.ok(resource.name.length > 3, `${resource.id} has a short name`);
    assert.ok(resource.bestFor.length > 20, `${resource.id} has a thin bestFor`);
    assert.match(resource.url, /^https:\/\//, `${resource.id} needs an HTTPS URL`);
    assert.ok(!urls.has(resource.url) || resource.id === "tce", `duplicate URL: ${resource.url}`);
    urls.add(resource.url);
    assert.equal(resource.cost, "Free", `${resource.id} should be free`);
    assert.ok(resource.incomeLimit.length > 20, `${resource.id} needs a real income limit`);
    assert.ok(resource.eligibility.length > 20, `${resource.id} needs real eligibility text`);
    assert.ok(resource.languages.length > 10, `${resource.id} needs language details`);
    assert.ok(Array.isArray(resource.whatToBring), `${resource.id} whatToBring must be an array`);
    assert.ok(resource.whatToBring.length >= 3, `${resource.id} needs at least 3 items`);
    assert.ok(resource.whatToBring.every((item) => item.length > 5), `${resource.id} has an empty item`);
    assert.match(resource.lastVerified, /^\d{4}-\d{2}-\d{2}$/, `${resource.id} has a bad date`);
    assert.ok(!Number.isNaN(Date.parse(resource.lastVerified)), `${resource.id} date is invalid`);
  }

  for (const id of [
    "irs-free-file",
    "irs-fillable-forms",
    "vita",
    "aarp-tax-aide",
    "indiana-infreefile",
    "myfreetaxes",
    "cash-app-taxes",
    "indiana-litc",
  ]) {
    assert.ok(ids.has(id), `missing required resource: ${id}`);
  }
});

test("checklist data has enough real sections and items", async () => {
  const checklist = JSON.parse(await read("data/checklist.json"));
  assert.ok(checklist.title);
  assert.ok(checklist.intro.length > 50);
  assert.ok(Array.isArray(checklist.sections));
  assert.ok(checklist.sections.length >= 6, "expected at least 6 checklist sections");
  const totalItems = checklist.sections.reduce((sum, section) => sum + section.items.length, 0);
  assert.ok(totalItems >= 35, "expected at least 35 checklist items");
  for (const section of checklist.sections) {
    assert.ok(section.title.length > 3);
    assert.ok(section.items.length >= 3, `${section.title} needs at least 3 items`);
    assert.ok(section.items.every((item) => item.length > 5), `${section.title} has a thin item`);
  }
});

test("README has copy-paste usage, credit, and license", async () => {
  const text = await read("README.md");
  assert.match(text, /## Usage/);
  assert.match(text, /npm test/);
  assert.match(text, /npm run build/);
  assert.match(text, /python3 -m http\.server 8000/);
  assert.match(text, /Asdale Dynamics, LLC/);
  assert.match(text, /MIT License/);
  assert.match(text, /Copyright \(c\) 2026 Asdale Dynamics, LLC\./);
});

test("LICENSE contains the exact required copyright line", async () => {
  const text = await read("LICENSE");
  assert.ok(text.includes("MIT License"));
  assert.ok(text.includes("Copyright (c) 2026 Asdale Dynamics, LLC"));
  assert.match(text, /Permission is hereby granted, free of charge/);
});

test("guides meet the word and local-link requirements", async () => {
  const files = (await readdir(path.join(root, "docs"))).filter((file) => file.endsWith(".md"));
  assert.ok(files.length >= 3, "expected at least three Markdown guides");
  assert.ok(files.includes("state-free-file-programs.md"), "expected the state free-file guide");

  let totalWords = 0;
  for (const file of files) {
    const text = await read(path.join("docs", file));
    const words = stripMarkdown(text).trim().split(/\s+/).filter(Boolean);
    totalWords += words.length;
    assert.ok(words.length >= 500, `${file} is too thin for a real guide`);

    const localLinks = extractMarkdownLinks(text).filter(isLocalTarget);
    assert.ok(localLinks.length >= 2, `${file} needs at least two local links`);
    for (const target of localLinks) {
      await assertLocalLink("docs", target, file);
    }
  }

  assert.ok(totalWords >= 3000, `guides total ${totalWords} words; need at least 3000`);
  assert.ok(totalWords >= 8000, `guides total ${totalWords} words; expected the expanded set`);
});

test("README links resolve locally and cover every guide", async () => {
  const text = await read("README.md");
  const localLinks = extractMarkdownLinks(text).filter(isLocalTarget);
  assert.ok(localLinks.length >= 5);
  for (const target of localLinks) {
    await assertLocalLink(".", target, "README.md");
  }

  const guideFiles = (await readdir(path.join(root, "docs"))).filter((file) => file.endsWith(".md"));
  for (const file of guideFiles) {
    assert.ok(text.includes(`docs/${file}`), `README.md does not link docs/${file}`);
  }
});

test("generated HTML contains every resource and the printable checklist", async () => {
  const data = JSON.parse(await read("data/resources.json"));
  const checklist = JSON.parse(await read("data/checklist.json"));
  const index = await read("index.html");
  const checklistHtml = await read("checklist.html");
  const resourcesMarkdown = await read("resources.md");

  for (const resource of data.resources) {
    assert.ok(index.includes(resource.name), `index.html is missing ${resource.name}`);
    assert.ok(resourcesMarkdown.includes(resource.name), `resources.md is missing ${resource.name}`);
  }

  for (const section of checklist.sections) {
    assert.ok(checklistHtml.includes(section.title), `checklist.html is missing ${section.title}`);
  }
  assert.ok(checklistHtml.includes("Print this checklist"));
  assert.ok(checklistHtml.includes("Asdale Dynamics, LLC"));
  assert.ok(index.includes("Asdale Dynamics, LLC"));
  assert.ok(index.includes("Last reviewed 2026-12-04"));
  assert.ok(index.includes(data.meta.seasonStatus), "index.html is missing the season status");

  const guideFiles = (await readdir(path.join(root, "docs"))).filter((file) => file.endsWith(".md"));
  for (const file of guideFiles) {
    assert.ok(index.includes(`docs/${file}`), `index.html does not link docs/${file}`);
    assert.ok(resourcesMarkdown.includes(`docs/${file}`), `resources.md does not link docs/${file}`);
  }
});

test("generated HTML and CSS/JS local references resolve", async () => {
  for (const file of ["index.html", "checklist.html"]) {
    const text = await read(file);
    for (const target of extractHtmlLinks(text).filter(isLocalTarget)) {
      await assertLocalLink(".", target, file);
    }
  }
  assert.ok(await exists("assets/styles.css"));
  assert.ok(await exists("assets/app.js"));
});

test("content contains no unfinished markers or filler", async () => {
  const files = [
    "README.md",
    "idea.md",
    "STATUS.md",
    "index.html",
    "checklist.html",
    "resources.md",
    "LICENSE",
    "data/resources.json",
    "data/checklist.json",
    "assets/styles.css",
    "assets/app.js",
    "docs/federal-free-file.md",
    "docs/vita-and-tax-aide.md",
    "docs/indiana-free-tax-help.md",
    "docs/document-checklist.md",
    "docs/stale-link-maintenance.md",
  ];

  const markers = [
    "lorem" + " ipsum",
    "TO" + "DO",
    "T" + "BD",
    "coming" + " soon",
    "under" + " construction",
    "insert" + " content",
    "FIX" + "ME",
  ];

  for (const file of files) {
    if (!(await exists(file))) continue;
    const text = (await read(file)).toLowerCase();
    for (const marker of markers) {
      assert.ok(!text.includes(marker.toLowerCase()), `${file} contains unfinished marker: ${marker}`);
    }
  }
});

test("no workflow files or obvious secrets are present", async () => {
  assert.equal(await exists(".github/workflows"), false, "workflow files are out of scope");

  const candidates = [
    "README.md",
    "idea.md",
    "STATUS.md",
    "index.html",
    "checklist.html",
    "resources.md",
    "data/resources.json",
    "data/checklist.json",
    "assets/styles.css",
    "assets/app.js",
  ];
  const secretPatterns = [/sk-[A-Za-z0-9]{20,}/, /ghp_[A-Za-z0-9]{20,}/, /AKIA[0-9A-Z]{16}/, /BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY/];
  for (const file of candidates) {
    if (!(await exists(file))) continue;
    const text = await read(file);
    for (const pattern of secretPatterns) {
      assert.doesNotMatch(text, pattern, `${file} looks like it contains a secret`);
    }
  }
});
