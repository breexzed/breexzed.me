// Local dev server: build, serve dist/, and rebuild when source files change.
// Usage: `npm run dev` (watch) or `npm run serve` (no watch).
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const PORT = Number(process.env.PORT || 8081);
const WATCH = !process.argv.includes('--no-watch');
const WATCH_PATHS = ['content', 'css', 'static', 'build.mjs', 'scripts/cards.mjs'].map((p) => path.join(ROOT, p)).filter((p) => fs.existsSync(p));

const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8', '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.webp': 'image/webp', '.ico': 'image/x-icon', '.woff2': 'font/woff2',
};

function build() {
  const result = spawnSync(process.execPath, [path.join(ROOT, 'build.mjs')], {
    cwd: ROOT,
    stdio: 'inherit',
    env: { ...process.env, PREVIEW: '1' },
  });
  return result.status === 0;
}

function serve() {
  http.createServer((req, res) => {
    let pathname;
    try {
      pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    } catch {
      res.writeHead(400, { 'Content-Type': 'text/plain' });
      return res.end('Bad request');
    }
    if (pathname.includes('\0')) {
      res.writeHead(400, { 'Content-Type': 'text/plain' });
      return res.end('Bad request');
    }
    let file = path.join(DIST, pathname);
    if (file !== DIST && !file.startsWith(DIST + path.sep)) {
      res.writeHead(403, { 'Content-Type': 'text/plain' });
      return res.end('Forbidden');
    }
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
    if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) {
      const notFound = path.join(DIST, '404.html');
      res.writeHead(404, { 'Content-Type': MIME['.html'] });
      return res.end(fs.existsSync(notFound) ? fs.readFileSync(notFound) : 'Not found');
    }
    res.writeHead(200, {
      'Content-Type': MIME[path.extname(file)] || 'application/octet-stream',
      'Cache-Control': 'no-cache',
    });
    fs.createReadStream(file).pipe(res);
  }).listen(PORT, () => {
    console.log(`\nServing http://localhost:${PORT}${WATCH ? ' (watching for changes)' : ''}`);
  });
}

if (!build()) process.exit(1);
serve();

if (WATCH) {
  let timer;
  const rebuild = () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      console.log('\nchange detected, rebuilding...');
      build();
    }, 100);
  };
  for (const target of WATCH_PATHS) {
    if (fs.statSync(target).isDirectory()) {
      fs.watch(target, { recursive: true }, (event, changed) => {
        if (changed && changed.includes('.obsidian')) return;
        rebuild();
      });
    } else {
      const dir = path.dirname(target);
      const name = path.basename(target);
      fs.watch(dir, (event, changed) => { if (changed === name) rebuild(); });
    }
  }
}
