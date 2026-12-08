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
import { fileURLToPath, pathToFileURL } from "node:url";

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

const ATTR = /([^\s"'>/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g;
const TAG = /<(\/?)([a-z][a-z0-9-]*)((?:\s+[^\s"'>/=]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'>]+))?)*)\s*\/?>/gi;

/**
 * Hash of the body's element tree: opening and closing tags with their
 * class list and id. Text, comments and every other attribute (src, alt,
 * href, aria-*, data-*, style, poster, ...) are ignored.
 */
export function fingerprint(html) {
  const start = html.indexOf("<body");
  const end = html.lastIndexOf("</body>");
  const body = html.slice(start, end === -1 ? undefined : end).replace(/<!--[\s\S]*?-->/g, "");
  const tokens = [...body.matchAll(TAG)].map(([, closing, tag, attrs]) => {
    if (closing) return `/${tag.toLowerCase()}`;
    const values = Object.fromEntries(
      [...attrs.matchAll(ATTR)].map(([, name, dq, sq, bare]) => [name.toLowerCase(), dq ?? sq ?? bare ?? ""])
    );
    const cls = (values.class ?? "").trim().split(/\s+/).filter(Boolean).sort().join(".");
    return `${tag.toLowerCase()}.${cls}#${values.id ?? ""}`;
  });
  return createHash("sha256").update(tokens.join("\n")).digest("hex");
}

/** True when docs/ASSETS.md has a row for exactly this file name. */
export function licenseListed(ledger, name) {
  return ledger.includes(`\`${name}\``);
}

function main() {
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
  if (name !== "favicon.svg" && !licenseListed(ledger, name)) fail("license", `${name} missing from docs/ASSETS.md`);
}

if (failures.length) {
  console.log(failures.join("\n"));
  console.log(`\n${failures.length} failure(s)`);
  process.exit(1);
}
console.log("All rebrand checks passed");
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) main();
