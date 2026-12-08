#!/usr/bin/env node
/**
 * Rebrand guard for the Kelana site.
 *
 *   node scripts/check-rebrand.mjs                         run every rule
 *   node scripts/check-rebrand.mjs --write-baseline <ref>  snapshot body structure at a git ref
 *
 * Exits 1 and prints one "FAIL <rule>: <detail>" line per violation.
 */
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const BASELINE = join(ROOT, "scripts/structure-baseline.json");
const PAGES = ["index.html", "destination.html"];
const IMAGES_DIR = "assets/images";
const MAX_JPG = 460800;
const MAX_MP4 = 6291456;

const read = (path) => readFileSync(join(ROOT, path), "utf8");

function walk(dir) {
  return readdirSync(join(ROOT, dir), { withFileTypes: true }).flatMap((entry) => {
    const path = `${dir}/${entry.name}`;
    return entry.isDirectory() ? walk(path) : [path];
  });
}

// Body only; ignore text, src, alt, href, aria-label, style, data-* values.
function fingerprint(html) {
  const body = html.slice(html.indexOf("<body"), html.lastIndexOf("</body>"));
  const tags = [...body.matchAll(/<([a-z0-9-]+)([^>]*)>/gi)].map(([, tag, attrs]) => {
    const cls = /\sclass="([^"]*)"/.exec(attrs)?.[1].trim().split(/\s+/).sort().join(".") ?? "";
    const id = /\sid="([^"]*)"/.exec(attrs)?.[1] ?? "";
    return `${tag.toLowerCase()}.${cls}#${id}`;
  });
  return createHash("sha256").update(tags.join("\n")).digest("hex");
}

if (process.argv[2] === "--write-baseline") {
  const ref = process.argv[3];
  if (!ref) {
    console.error("Usage: --write-baseline <git-ref>");
    process.exit(2);
  }
  const baseline = Object.fromEntries(
    PAGES.map((page) => [page, fingerprint(execFileSync("git", ["show", `${ref}:${page}`], { cwd: ROOT, encoding: "utf8" }))])
  );
  writeFileSync(BASELINE, `${JSON.stringify({ ref, ...baseline }, null, 2)}\n`);
  console.log(`Baseline written from ${ref}`);
  process.exit(0);
}

const failures = [];
const fail = (rule, detail) => failures.push(`FAIL ${rule}: ${detail}`);

// structure
const baseline = JSON.parse(read("scripts/structure-baseline.json"));
for (const page of PAGES) {
  if (fingerprint(read(page)) !== baseline[page]) fail("structure", `${page} body differs from ${baseline.ref}`);
}

// brandStrings
const textFiles = [
  ...PAGES,
  "README.md",
  ...walk("assets").filter((path) => /\.(css|js|json)$/.test(path)),
];
for (const path of textFiles) {
  read(path).split("\n").forEach((line, i) => {
    const hit = line.match(/tripzo|zuno|adom/i);
    if (hit) fail("brandStrings", `${path}:${i + 1} "${hit[0]}"`);
  });
}

// oldAccent
read("assets/css/style.css").split("\n").forEach((line, i) => {
  if (/#3d61fb|#2a4ec7|61,\s*97,\s*251/i.test(line)) fail("oldAccent", `style.css:${i + 1}`);
});

// missingAsset
const sources = [...PAGES, "assets/js/main.js", "assets/js/destination.js", "assets/data/data.json"]
  .map((path) => read(path))
  .join("\n");
const referenced = new Set([...sources.matchAll(/assets\/[A-Za-z0-9_./-]+\.[a-z0-9]+/g)].map(([path]) => path));
for (const path of referenced) {
  if (!existsSync(join(ROOT, path))) fail("missingAsset", path);
}

// unreferencedAsset, size, license
const ledger = existsSync(join(ROOT, "docs/ASSETS.md")) ? read("docs/ASSETS.md") : "";
for (const path of walk(IMAGES_DIR)) {
  const name = relative(IMAGES_DIR, path);
  if (name === ".DS_Store") continue;
  if (!referenced.has(path)) fail("unreferencedAsset", name);
  const bytes = statSync(join(ROOT, path)).size;
  if (/\.jpe?g$/i.test(name) && bytes > MAX_JPG) fail("size", `${name} ${bytes} > ${MAX_JPG}`);
  if (/\.mp4$/i.test(name) && bytes > MAX_MP4) fail("size", `${name} ${bytes} > ${MAX_MP4}`);
  if (name !== "favicon.svg" && !ledger.includes(name)) fail("license", `${name} missing from docs/ASSETS.md`);
}

if (failures.length) {
  console.log(failures.join("\n"));
  console.log(`\n${failures.length} failure(s)`);
  process.exit(1);
}
console.log("All rebrand checks passed");
