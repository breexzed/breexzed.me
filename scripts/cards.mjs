// Render optional post preview cards (1200x630 PNG) from assets-src/og/card.html.
// Posts opt in with `card: true` in frontmatter. The build renders missing or changed
// cards automatically when Chromium is available; `npm run cards` force-renders all.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { execFileSync, spawnSync } from 'node:child_process';
import matter from 'gray-matter';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'assets-src', 'og', 'card.html');
const OUT = path.join(ROOT, 'static', 'assets', 'og');
const WRITING = path.join(ROOT, 'content', 'writing');
const MANIFEST = path.join(ROOT, 'assets-src', 'og', 'cards.json');
const CHROME = process.env.CHROME || 'chromium-browser';

function render(query, file) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  execFileSync(CHROME, [
    '--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files',
    '--virtual-time-budget=2000', '--window-size=1200,630',
    `--screenshot=${file}`, `file://${SRC}?${new URLSearchParams(query)}`,
  ], { stdio: 'ignore' });
  if (!fs.existsSync(file)) throw new Error(`render failed: ${file}`);
  console.log(`${String(fs.statSync(file).size).padStart(7)}  ${path.relative(ROOT, file)}`);
}

function chromeAvailable() {
  const r = spawnSync(CHROME, ['--version'], { stdio: 'ignore' });
  return !r.error && r.status === 0;
}

function loadManifest() {
  try { return JSON.parse(fs.readFileSync(MANIFEST, 'utf8')); } catch { return {}; }
}

function saveManifest(manifest) {
  const sorted = Object.fromEntries(Object.entries(manifest).sort(([a], [b]) => a.localeCompare(b)));
  fs.writeFileSync(MANIFEST, JSON.stringify(sorted, null, 2) + '\n');
}

function cardHash({ slug, title, formula }) {
  return crypto.createHash('sha256').update([slug, title, formula || ''].join('\n')).digest('hex').slice(0, 16);
}

function optedInPosts() {
  if (!fs.existsSync(WRITING)) return [];
  return fs.readdirSync(WRITING).filter((f) => f.endsWith('.md')).map((f) => {
    const { data } = matter(fs.readFileSync(path.join(WRITING, f), 'utf8'));
    if (data.card !== true || (data.status && data.status !== 'published')) return null;
    const slug = f.replace(/\.md$/, '');
    return { slug, title: data.title, formula: data.formula || '', hash: cardHash({ slug, title: data.title, formula: data.formula }) };
  }).filter(Boolean);
}

function postCardPath(slug) {
  return path.join(OUT, 'writing', `${slug}.png`);
}

// Called by build.mjs: only render posts whose card is missing or whose title/formula changed.
export function ensureCards() {
  const manifest = loadManifest();
  const pending = optedInPosts().filter((p) => manifest[p.slug] !== p.hash || !fs.existsSync(postCardPath(p.slug)));
  if (!pending.length) return 0;
  if (!chromeAvailable()) {
    console.warn(`cards: ${pending.length} opted-in card${pending.length === 1 ? '' : 's'} missing or changed; Chromium not found, keeping existing/default cards`);
    return 0;
  }
  for (const p of pending) {
    render({ v: 'field', title: p.title, formula: p.formula, path: `/writing/${p.slug}` }, postCardPath(p.slug));
    manifest[p.slug] = p.hash;
  }
  saveManifest(manifest);
  return pending.length;
}

// CLI (`npm run cards`): force-render home + every opted-in post.
export function renderAllCards() {
  if (!chromeAvailable()) {
    console.error(`cards: Chromium not found (set CHROME to its path)`);
    process.exitCode = 1;
    return;
  }
  render({ v: 'story' }, path.join(OUT, 'home.png'));
  const manifest = {};
  for (const p of optedInPosts()) {
    render({ v: 'field', title: p.title, formula: p.formula, path: `/writing/${p.slug}` }, postCardPath(p.slug));
    manifest[p.slug] = p.hash;
  }
  saveManifest(manifest);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) renderAllCards();
