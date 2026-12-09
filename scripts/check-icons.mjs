// Checks every Iconify icon the site uses, so broken icons are caught before visitors see alt text.
//
// For each https://api.iconify.design/... URL found in the site's HTML, JS and CSS it checks:
//   1. the URL uses the current format  /<set>/<name>.svg  (the old  /<set>:<name>.svg  form
//      stopped working in 2026 and now returns an error), and
//   2. the URL answers 200 with an SVG image.
//
// Usage: node scripts/check-icons.mjs
// Exits 1 and lists the problems if any icon fails. No packages needed (Node 18+).

import { readdir, readFile } from 'node:fs/promises';
import { dirname, extname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SCANNED_EXTENSIONS = new Set(['.html', '.js', '.css', '.scss']);
const SKIPPED_DIRS = new Set(['.git', 'node_modules', 'scripts']);
const ICON_URL = /https:\/\/api\.iconify\.design\/[^"'`\s)>]+/g;
const OLD_FORMAT = /^https:\/\/api\.iconify\.design\/[a-z0-9-]+:/;

// Iconify rate-limits bursts (HTTP 429). Space requests out and retry politely so a
// rate limit is never reported as a broken icon.
const DELAY_BETWEEN_REQUESTS_MS = 150;
const RATE_LIMIT_RETRIES = 4;
const DEFAULT_RETRY_WAIT_S = 5;

const log = (msg) => console.log(`[icons] ${msg}`);
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** Fetches a URL, waiting and retrying when the server answers 429 Too Many Requests. */
async function fetchWithRetry(url) {
  for (let attempt = 0; ; attempt++) {
    const res = await fetch(url, { headers: { 'User-Agent': 'legacy-portfolio-icon-check' } });
    if (res.status !== 429 || attempt === RATE_LIMIT_RETRIES) return res;
    const waitS = Number(res.headers.get('retry-after')) || DEFAULT_RETRY_WAIT_S * (attempt + 1);
    log(`rate limited; waiting ${waitS}s before retrying ${url.replace('https://api.iconify.design/', '')}`);
    await sleep(waitS * 1000);
  }
}

/** Lists the site files to scan, skipping tooling and dependency folders. */
async function siteFiles(dir = ROOT) {
  const files = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!SKIPPED_DIRS.has(entry.name)) files.push(...(await siteFiles(path)));
    } else if (SCANNED_EXTENSIONS.has(extname(entry.name))) {
      files.push(path);
    }
  }
  return files;
}

/** Maps each icon URL to the files that use it. */
async function findIconUrls() {
  const uses = new Map();
  for (const file of await siteFiles()) {
    const text = await readFile(file, 'utf8');
    for (const [url] of text.matchAll(ICON_URL)) {
      const where = relative(ROOT, file).replace(/\\/g, '/');
      if (!uses.has(url)) uses.set(url, new Set());
      uses.get(url).add(where);
    }
  }
  return uses;
}

/** Returns a problem description for one URL, or null if it is fine. */
async function checkUrl(url) {
  if (OLD_FORMAT.test(url)) return 'old <set>:<name> format; use <set>/<name>';
  let res;
  try {
    res = await fetchWithRetry(url);
  } catch (err) {
    return `request failed: ${err.message}`;
  }
  if (res.status !== 200) return `HTTP ${res.status}`;
  const type = res.headers.get('content-type') || '';
  const body = await res.text();
  if (!type.includes('svg') || !body.includes('<svg')) return `not an SVG (${type || 'no content type'})`;
  return null;
}

async function main() {
  const uses = await findIconUrls();
  if (uses.size === 0) throw new Error('No Iconify URLs found. Has the site moved?');
  log(`checking ${uses.size} unique icon URLs`);

  const problems = [];
  for (const [url, files] of uses) {
    const problem = await checkUrl(url);
    const short = url.replace('https://api.iconify.design/', '');
    if (problem) {
      problems.push(`${short}: ${problem} (in ${[...files].join(', ')})`);
      log(`FAIL ${short}: ${problem}`);
    } else {
      log(`ok   ${short}`);
    }
    await sleep(DELAY_BETWEEN_REQUESTS_MS);
  }

  if (problems.length) {
    console.error(`\n[icons] ${problems.length} broken icon(s):\n  ${problems.join('\n  ')}`);
    process.exit(1);
  }
  log(`all ${uses.size} icons OK`);
}

main().catch((err) => {
  console.error(`[icons] failed: ${err.message}`);
  process.exit(1);
});
