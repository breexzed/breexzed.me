// Static build: content/*.md -> dist/**/index.html, wrapped in one template.
// No framework, no client JS; emits pages, discovery files, and runs link checks.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import matter from 'gray-matter';
import { marked } from 'marked';
import { ensureCards } from './scripts/cards.mjs';

const ROOT = path.dirname(new URL(import.meta.url).pathname);
const CONTENT = path.join(ROOT, 'content');
const OUT = path.join(ROOT, 'dist');
const SITE = {
  name: 'Breexzed',
  subtitle: 'Infrastructure engineering · Linux, Go, from the kernel up',
  tagline: 'Infrastructure engineering · Linux, Go, from the kernel up.',
  // Primary home. Canonical links always point here, so mirrors don't compete in search.
  canonical: 'https://www.breexzed.me',
  // Where *this* build is served. Absolute URLs (cards, sitemap, feeds) use it, so a mirror
  // (GitHub Pages) still has working previews if the domain is down. Set by the Pages workflow.
  url: (process.env.SITE_URL || 'https://www.breexzed.me').replace(/\/+$/, ''),
  card: '/assets/og/home.png',    // default card; per-page cards rendered by `npm run cards`
};

// Sub-path the site is served under: '' on breexzed.me, '/<repo>' on a GitHub Pages project site.
// Pages and content are written with root-relative links ("/writing/"); withBase() prefixes them.
const BASE = (process.env.BASE || '').replace(/\/+$/, '');
const withBase = (html) => BASE ? html.replace(/(href="|src="|url\(')\/(?!\/)/g, `$1${BASE}/`) : html;

// First real paragraph of a markdown body, flattened to ~160 chars, for preview descriptions.
const summarize = (md) => {
  const para = md.split(/\n\s*\n/).map((b) => b.trim()).find((b) => b && !/^(#|>|```|\||-|!\[|<)/.test(b)) || '';
  const text = para.replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[*_`]/g, '').replace(/\s+/g, ' ').trim();
  return text.length > 160 ? text.slice(0, 157).replace(/\s+\S*$/, '') + '…' : text;
};

// Every heading gets a stable id; h2s also carry a "##" permalink (hung in the margin by CSS).
const slugify = (s) => s.toLowerCase().replace(/<[^>]+>/g, '').replace(/&[a-z]+;/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
marked.use({
  renderer: {
    heading(text, level, raw) {
      // `### Title {#id}` pins a stable id (used for links into the work section).
      const pinned = text.match(/\s*\{#([a-z0-9-]+)\}\s*$/);
      if (pinned) text = text.slice(0, pinned.index);
      const id = pinned ? pinned[1] : slugify(raw);
      const mark = level === 2 ? `<a class="hx" href="#${id}" aria-label="Link to this section"><span>#</span><span>#</span></a> ` : '';
      return `<h${level} id="${id}">${mark}${text}</h${level}>\n`;
    },
    // ```console blocks read as a terminal: prompt in accent, command bright, output dimmed.
    code(text, lang) {
      if (lang !== 'console') return false;
      const lines = text.split('\n').map((l) => {
        const m = l.match(/^(\S+@\S+?\$ )(.*)$/);
        return m ? `<span class="ps1">${esc(m[1])}</span><span class="cmd">${esc(m[2])}</span>` : `<span class="out">${esc(l)}</span>`;
      });
      return `<pre class="console"><code>${lines.join('\n')}</code></pre>\n`;
    },
    // Content images never block first paint.
    image(href, title, text) {
      return `<img src="${href}" alt="${esc(text)}"${title ? ` title="${esc(title)}"` : ''} loading="lazy" decoding="async">`;
    },
  },
});

// CSS is ~2KB: inlining it saves a render-blocking round trip on every first visit.
const CSS = fs.readFileSync(path.join(ROOT, 'css', 'style.css'), 'utf8')
  .replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ').replace(/\s*([{}:;,>+])\s*/g, '$1').replace(/;}/g, '}').trim();

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

// Structured data (schema.org JSON-LD): who the site is about, and what each post is.
const PERSON = {
  '@type': 'Person',
  '@id': `${SITE.canonical}/#person`,
  name: SITE.name,
  url: `${SITE.canonical}/`,
  image: `${SITE.canonical}/assets/portrait.webp`,
  jobTitle: 'Infrastructure engineer',
  email: 'hello@breexzed.me',
  description: SITE.tagline,
  knowsAbout: ['Linux', 'Go', 'Linux server hardening', 'systemd', 'cgroups', 'SSH', 'Infrastructure engineering'],
  sameAs: ['https://github.com/breexzed', 'https://x.com/breexzed_', 'https://mastodon.social/@breexzed', 'https://codeberg.org/Breexzed'],
};
const ld = (graph) => ({ '@context': 'https://schema.org', '@graph': graph });
const mdPath = (rel) => rel ? `/${rel}.md` : '/index.md';
// Clean Markdown twin for every page (add .md to the URL), readable by LLM crawlers and readers.
const mdDoc = ({ title, rel, description, date = '', updated = '', tags = [], body }) => {
  const h1 = (body.match(/^#\s+(.+)$/m) || [, title])[1].trim();
  const rest = body.trim().replace(/^#\s+.*\r?\n(?:\r?\n)?/m, '').trim();
  return [
    `# ${h1}`, '',
    `Title: ${h1}`,
    `Canonical URL: ${SITE.canonical}/${rel ? rel + '/' : ''}`,
    ...(date ? [`Published: ${date}`] : []),
    ...(updated && updated !== date ? [`Updated: ${updated}`] : []),
    ...(tags.length ? [`Tags: ${tags.join(', ')}`] : []),
    `Author: ${SITE.name}`,
    'Language: en', '',
    ...(description ? [`> ${description}`, ''] : []),
    rest, '',
  ].join('\n');
};
const breadcrumb = (items) => ({
  '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, href], i) => ({ '@type': 'ListItem', position: i + 1, name, item: `${SITE.canonical}${href}` })),
});
const WEBSITE = {
  '@type': 'WebSite',
  '@id': `${SITE.canonical}/#site`,
  url: `${SITE.canonical}/`,
  name: SITE.name,
  description: SITE.tagline,
  inLanguage: 'en',
  publisher: { '@id': PERSON['@id'] },
};
const webPageLd = (rel, title, description) => ld([
  { '@type': 'WebPage', '@id': `${SITE.canonical}/${rel}/#page`, url: `${SITE.canonical}/${rel}/`,
    name: title, description, inLanguage: 'en', isPartOf: { '@id': WEBSITE['@id'] } },
  breadcrumb([['Home', '/'], [title, `/${rel}/`]]),
]);
const collectionLd = (rel, title, description) => ld([
  { '@type': 'CollectionPage', '@id': `${SITE.canonical}/${rel}/#page`, url: `${SITE.canonical}/${rel}/`,
    name: title, description, inLanguage: 'en', isPartOf: { '@id': WEBSITE['@id'] } },
  breadcrumb([['Home', '/'], [title, `/${rel}/`]]),
]);

// Card URL carries a short content hash: previewers (Discord, X) cache by URL, so a
// re-rendered card gets a new URL and is fetched fresh instead of serving the stale one.
function cardUrl(card, base = SITE.url) {
  const file = path.join(ROOT, 'static', card);
  if (!fs.existsSync(file)) { console.warn(`missing card ${card}, falling back to default (run npm run cards)`); return cardUrl(SITE.card, base); }
  const v = crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex').slice(0, 8);
  return `${base}${card}?v=${v}`;
}

function page({ title, headTitle, description, body, cls = '', rel = '', type = 'website', card = SITE.card, published = '', updated = '', tags = [], jsonld = null, md = false, article = false }) {
  const pageUrl = SITE.url + '/' + (rel ? rel + '/' : '');
  const canonical = `${SITE.canonical}/${rel ? rel + '/' : ''}`;
  const ogTitle = esc(headTitle || (title === 'Home' ? SITE.name : `${title} · ${SITE.name}`));
  const desc = esc(description || SITE.tagline);
  const ogImage = cardUrl(card);
  const imageAlt = esc(headTitle || (title === 'Home' ? `${SITE.name}: ${SITE.tagline}` : `${title} — ${SITE.name}`));
  return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${esc(headTitle || `${title} | ${SITE.name}`)}</title>
    <meta name="description" content="${desc}">
    <meta name="author" content="${SITE.name}">
    <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">
    <link rel="canonical" href="${canonical}">
    <link rel="alternate" hreflang="en" href="${canonical}">
    <link rel="alternate" hreflang="x-default" href="${canonical}">
    ${md ? `<link rel="alternate" type="text/markdown" href="${mdPath(rel)}">\n    ` : ''}<link rel="me" href="https://mastodon.social/@breexzed">
    <meta name="theme-color" content="#4fd66b">
    <meta name="color-scheme" content="dark">
    <meta property="og:type" content="${type}">
    <meta property="og:site_name" content="${SITE.name}">
    <meta property="og:locale" content="en_US">
    <meta property="og:title" content="${ogTitle}">
    <meta property="og:description" content="${desc}">
    <meta property="og:url" content="${pageUrl}">
    <meta property="og:image" content="${ogImage}">
    <meta property="og:image:secure_url" content="${ogImage}">
    <meta property="og:image:width" content="1200">
    <meta property="og:image:height" content="630">
    <meta property="og:image:alt" content="${imageAlt}">
    ${published ? `<meta property="article:published_time" content="${published}">\n    <meta property="article:modified_time" content="${updated || published}">\n    <meta property="article:author" content="${SITE.canonical}/">\n    ` : ''}${tags.map((t) => `<meta property="article:tag" content="${esc(t)}">\n    `).join('')}<meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:site" content="@breexzed_">
    <meta name="twitter:creator" content="@breexzed_">
    <meta name="twitter:title" content="${ogTitle}">
    <meta name="twitter:description" content="${desc}">
    <meta name="twitter:image" content="${ogImage}">
    <meta name="twitter:image:alt" content="${imageAlt}">
    <link rel="alternate" type="application/atom+xml" title="${SITE.name}" href="/feed.xml">
    <link rel="icon" type="image/png" sizes="32x32" href="/favicon.png">${jsonld ? `\n    <script type="application/ld+json">${JSON.stringify(jsonld).replace(/</g, '\\u003c')}</script>` : ''}
    <link rel="preload" href="/fonts/departure-mono/DepartureMono-Regular.woff2" as="font" type="font/woff2" crossorigin>
    <link rel="preload" href="/fonts/ibm-plex/IBMPlexSans-Regular-Latin1.woff2" as="font" type="font/woff2" crossorigin>
    <script>
      (() => {
        let saved = null;
        try { saved = localStorage.getItem('breexzed-theme'); } catch {}
        if (saved === 'one-dark' || (!saved && matchMedia('(prefers-color-scheme: light)').matches)) document.documentElement.dataset.theme = 'one-dark';
      })();
    </script>
    <style>${CSS}</style>
</head>
<body${cls ? ` class="${cls}"` : ''}>
    <a class="skip" href="#main">Skip to content</a>
    <div class="container">
        <header>
            <div class="site-head">
                <p class="site-name"><a href="/">${SITE.name}</a></p>
                <button class="theme-toggle" type="button" aria-pressed="false" aria-label="Switch to One Dark theme" title="Switch to One Dark theme"><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><circle cx="12" cy="12" r="9.25" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M12 2a10 10 0 1 0 0 20V2z" fill="currentColor"/></svg></button>
            </div>
            <p class="subtitle">${esc(SITE.subtitle)}</p>
            <nav class="site-nav" aria-label="Main">
                <a href="/">Home</a>
                <a href="/offer/" class="cta">Server work</a>
                <a href="/projects/">Projects</a>
                <a href="/writing/">Writing</a>
                <a href="/til/">TILs</a>
                <a href="/about/">About</a>
            </nav>
            <div class="site-social">
                <span>Find me:</span>
                <a href="https://github.com/breexzed" aria-label="GitHub"><span class="icon" aria-hidden="true"><svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/></svg></span><span class="label">GitHub</span></a>
                <a href="https://x.com/breexzed_" aria-label="X"><span class="icon" aria-hidden="true"><svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M14.234 10.162 22.977 0h-2.072l-7.591 8.824L7.251 0H.258l9.168 13.343L.258 24H2.33l8.016-9.318L16.749 24h6.993zm-2.837 3.299-.929-1.329L3.076 1.56h3.182l5.965 8.532.929 1.329 7.754 11.09h-3.182z"/></svg></span><span class="label">X</span></a>
                <a href="https://mastodon.social/@breexzed" rel="me" aria-label="Mastodon"><span class="icon" aria-hidden="true"><svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M23.268 5.313c-.35-2.578-2.617-4.61-5.304-5.004C17.51.242 15.792 0 11.813 0h-.03c-3.98 0-4.835.242-5.288.309C3.882.692 1.496 2.518.917 5.127.64 6.412.61 7.837.661 9.143c.074 1.874.088 3.745.26 5.611.118 1.24.325 2.47.62 3.68.55 2.237 2.777 4.098 4.96 4.857 2.336.792 4.849.923 7.256.38.265-.061.527-.132.786-.213.585-.184 1.27-.39 1.774-.753a.057.057 0 0 0 .023-.043v-1.809a.052.052 0 0 0-.02-.041.053.053 0 0 0-.046-.01 20.282 20.282 0 0 1-4.709.545c-2.73 0-3.463-1.284-3.674-1.818a5.593 5.593 0 0 1-.319-1.433.053.053 0 0 1 .066-.054c1.517.363 3.072.546 4.632.546.376 0 .75 0 1.125-.01 1.57-.044 3.224-.124 4.768-.422.038-.008.077-.015.11-.024 2.435-.464 4.753-1.92 4.989-5.604.008-.145.03-1.52.03-1.67.002-.512.167-3.63-.024-5.545zm-3.748 9.195h-2.561V8.29c0-1.309-.55-1.976-1.67-1.976-1.23 0-1.846.79-1.846 2.35v3.403h-2.546V8.663c0-1.56-.617-2.35-1.848-2.35-1.112 0-1.668.668-1.67 1.977v6.218H4.822V8.102c0-1.31.337-2.35 1.011-3.12.696-.77 1.608-1.164 2.74-1.164 1.311 0 2.302.5 2.962 1.498l.638 1.06.638-1.06c.66-.999 1.65-1.498 2.96-1.498 1.13 0 2.043.395 2.74 1.164.675.77 1.012 1.81 1.012 3.12z"/></svg></span><span class="label">Mastodon</span></a>
                <a href="https://codeberg.org/Breexzed" rel="me" aria-label="Codeberg"><span class="icon" aria-hidden="true"><svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M11.999.747A11.974 11.974 0 0 0 0 12.75c0 2.254.635 4.465 1.833 6.376L11.837 6.19c.072-.092.251-.092.323 0l4.178 5.402h-2.992l.065.239h3.113l.882 1.138h-3.674l.103.374h3.86l.777 1.003h-4.358l.135.483h4.593l.695.894h-5.038l.165.589h5.326l.609.785h-5.717l.182.65h6.038l.562.727h-6.397l.183.65h6.717A12.003 12.003 0 0 0 24 12.75 11.977 11.977 0 0 0 11.999.747z"/></svg></span><span class="label">Codeberg</span></a>
                <a href="/feed.xml" aria-label="RSS"><span class="icon" aria-hidden="true"><svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M19.199 24C19.199 13.467 10.533 4.8 0 4.8V0c13.165 0 24 10.835 24 24h-4.801zM3.291 17.415c1.814 0 3.293 1.479 3.293 3.295 0 1.813-1.485 3.29-3.301 3.29C1.47 24 0 22.526 0 20.71s1.475-3.294 3.291-3.295zM15.909 24h-4.665c0-6.169-5.075-11.245-11.244-11.245V8.09c8.727 0 15.909 7.184 15.909 15.91z"/></svg></span><span class="label">RSS</span></a>
            </div>
        </header>

        <main id="main">
${article ? `<article>\n${body}\n</article>` : body}
        </main>

        <footer>
            <hr>
            <p>Signed: <strong>${SITE.name}</strong></p>
            <p><small>Work with me: <a href="/offer/">Server setup, security & documentation</a> · Source: <a href="https://github.com/breexzed/breexzed.me">github.com/breexzed/breexzed.me</a> · <a href="/feed.xml">Feed</a></small></p>
        </footer>
    </div>
    <script>
      (() => {
        const key = 'breexzed-theme';
        const root = document.documentElement;
        const button = document.querySelector('.theme-toggle');
        if (!button) return;
        const light = matchMedia('(prefers-color-scheme: light)');
        const savedTheme = () => { try { return localStorage.getItem(key); } catch { return null; } };
        const sync = () => {
          const on = root.dataset.theme === 'one-dark';
          const label = on ? 'Switch to default theme' : 'Switch to One Dark theme';
          button.setAttribute('aria-pressed', String(on));
          button.setAttribute('aria-label', label);
          button.title = label;
        };
        const applySystem = () => {
          const saved = savedTheme();
          if (saved === 'one-dark' || (!saved && light.matches)) root.dataset.theme = 'one-dark';
          else delete root.dataset.theme;
          sync();
        };
        button.addEventListener('click', () => {
          const on = root.dataset.theme === 'one-dark';
          try { localStorage.setItem(key, on ? 'default' : 'one-dark'); } catch {}
          if (on) delete root.dataset.theme;
          else root.dataset.theme = 'one-dark';
          sync();
        });
        if (light.addEventListener) light.addEventListener('change', () => { if (!savedTheme()) applySystem(); });
        applySystem();
      })();
    </script>
</body>
</html>
`;
}

// Every same-site asset reference gets ?v=<content hash>, so assets can be cached for a
// year (vercel.json) and a changed file still reaches visitors: new bytes -> new URL.
const hashCache = new Map();
function versionAssets(html) {
  return html.replace(/(["'(])(\/(?:assets|fonts)\/[^"')?#\s]+|\/favicon\.png)(?=["')])/g, (m, pre, ref) => {
    const file = path.join(OUT, ref);
    if (!fs.existsSync(file)) { problems.push(`missing asset ${ref}`); return m; }
    if (!hashCache.has(ref)) hashCache.set(ref, crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex').slice(0, 8));
    return `${pre}${ref}?v=${hashCache.get(ref)}`;
  });
}
const problems = [];

function write(rel, html, mdText) {
  html = withBase(versionAssets(html));
  const file = path.join(OUT, rel, 'index.html');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
  if (mdText !== undefined) {
    fs.writeFileSync(path.join(OUT, rel ? `${rel}.md` : 'index.md'), mdText);
  }
}

function copyDir(src, dst) {
  fs.cpSync(src, dst, { recursive: true });
}

// --- load writing ---------------------------------------------------------
const posts = fs.readdirSync(path.join(CONTENT, 'writing'))
  .filter((f) => f.endsWith('.md'))
  .map((f) => {
    const { data, content } = matter(fs.readFileSync(path.join(CONTENT, 'writing', f), 'utf8'));
    if (data.status && data.status !== 'published') return null;
    const date = data.date instanceof Date ? data.date.toISOString().slice(0, 10) : String(data.date || '');
    return { slug: f.replace(/\.md$/, ''), id: data.id, parent: data.parent, data, content, date };
  })
  .filter(Boolean);

const byId = new Map(posts.map((p) => [p.id, p]));
const url = (p) => `/writing/${p.slug}/`;
// Top-level = parent is root (or absent). Children (e.g. build-log stages) hang off their parent.
const topLevel = posts
  .filter((p) => !p.parent || p.parent === 'root' || !byId.has(p.parent))
  .sort((a, b) => b.date.localeCompare(a.date) || a.data.title.localeCompare(b.data.title));
const childrenOf = (p) => posts.filter((c) => p.id && c.parent === p.id).sort((a, b) => a.slug.localeCompare(b.slug));

const fmtDate = (d) => new Date(d + 'T00:00:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
const tagSlug = (t) => String(t).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const excerptOf = (p) => p.data.excerpt ? summarize(p.data.excerpt) : summarize(p.content);
const listTitle = (p) => p.data.list_title || p.data.title;
const postItemHtml = (p) => `<li><a class="t" href="${url(p)}">${esc(listTitle(p))}</a> <span class="m">${fmtDate(p.date)}</span><span class="x">${esc(excerptOf(p))}</span></li>`;
const postItem = (p) => `- **[${listTitle(p)}](${url(p)})** — *${fmtDate(p.date)}*`;
const listMd = (ps) => ps.map(postItem).join('\n\n'); // loose list = <li><p>, as in the reference

const years = [...new Set(topLevel.map((p) => p.date.slice(0, 4)))].sort().reverse();
const tagIndex = new Map();
for (const p of posts) {
  for (const t of p.data.tags || []) {
    const s = tagSlug(t);
    if (!tagIndex.has(s)) tagIndex.set(s, { name: t, items: [] });
    tagIndex.get(s).items.push(p);
  }
}

// --- TILs: one file per fix under content/til/ ------------------------------
const til = fs.readdirSync(path.join(CONTENT, 'til'))
  .filter((f) => f.endsWith('.md'))
  .map((f) => {
    const { data, content } = matter(fs.readFileSync(path.join(CONTENT, 'til', f), 'utf8'));
    const date = data.date instanceof Date ? data.date.toISOString().slice(0, 10) : String(data.date || '');
    return { slug: f.replace(/\.md$/, ''), title: data.title, date, tags: data.tags || [], body: content.trim() };
  })
  .sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title));

// --- reset output ---------------------------------------------------------
// Opted-in post cards (`card: true`) are rendered only when missing or out of date.
ensureCards();
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
copyDir(path.join(ROOT, 'static'), OUT);

// --- writing pages --------------------------------------------------------
for (const p of posts) {
  const parent = p.parent ? byId.get(p.parent) : undefined;
  const kids = childrenOf(p);
  let md = '';
  if (parent) md += `[← ${parent.data.title}](${url(parent)})\n\n`;
  md += `# ${p.data.title}\n\n`;
  md += `*${fmtDate(p.date)}*${p.data.tags ? ' · ' + p.data.tags.map((t) => `[\`${t}\`](/tags/${tagSlug(t)}/)`).join(' ') : ''}\n\n`;
  if (p.data.visual) md += `![${p.data.title}](${p.data.visual})\n\n`;
  md += p.content.trim() + '\n';
  if (kids.length) md += `\n## Stages\n\n${listMd(kids)}\n`;
  // Search snippets cut off around 160 chars: a hand-written `description:` wins; otherwise the
  // excerpt (or first paragraph) is trimmed at a word boundary. The full excerpt stays for on-site use.
  const description = p.data.description || summarize(p.data.excerpt || p.content);
  const postUrl = `${SITE.canonical}${url(p)}`;
  const customCard = p.data.card === true;
  const cardFile = customCard ? `/assets/og/writing/${p.slug}.png` : SITE.card;
  const postImg = cardUrl(cardFile, SITE.canonical);
  const postBody = marked.parse(md).replace(`<em>${fmtDate(p.date)}</em>`, `<time datetime="${p.date}">${fmtDate(p.date)}</time>`);
  write(`writing/${p.slug}`, page({
    title: p.data.title, description, body: postBody, rel: `writing/${p.slug}`, type: 'article',
    card: cardFile, published: p.date, updated: p.data.updated ? String(p.data.updated) : p.date,
    tags: p.data.tags || [], article: true, md: true,
    jsonld: ld([{ '@type': 'BlogPosting', '@id': `${postUrl}#post`, headline: p.data.title, description, url: postUrl,
      mainEntityOfPage: postUrl, image: postImg, inLanguage: 'en',
      datePublished: p.date, dateModified: p.data.updated ? String(p.data.updated) : p.date,
      keywords: (p.data.tags || []).join(', ') || undefined,
      author: { '@id': PERSON['@id'] }, publisher: { '@id': PERSON['@id'] }, isPartOf: { '@id': WEBSITE['@id'] } },
      PERSON, breadcrumb([['Home', '/'], ['Writing', '/writing/'], [p.data.title, url(p)]])]),
  }), mdDoc({ title: p.data.title, rel: `writing/${p.slug}`, description, date: p.date, updated: p.data.updated ? String(p.data.updated) : '', tags: p.data.tags || [], body: md }));
}

// archive, grouped by year, with excerpts and an RSS link
let archiveHtml = '<h1>Writing</h1>\n';
for (const y of years) {
  const yp = topLevel.filter((p) => p.date.startsWith(y));
  archiveHtml += `<h2 id="${y}">${y}</h2>\n<ul class="sel">\n${yp.map((p) => postItemHtml(p) + childrenOf(p).map(postItemHtml).join('')).join('\n')}\n</ul>\n`;
}
const writingDesc = `Every post by ${SITE.name}, newest first: Linux, Go, infrastructure, and what I learn building them.`;
write('writing', page({
  rel: 'writing',
  title: 'Writing',
  description: writingDesc,
  body: archiveHtml,
  md: true,
  jsonld: collectionLd('writing', 'Writing', writingDesc),
}), mdDoc({ title: 'Writing', rel: 'writing', description: writingDesc,
  body: `# Writing\n\n${topLevel.flatMap((p) => [postItem(p), ...childrenOf(p).map(postItem)]).join('\n\n')}\n` }));

// tags index + tag pages
for (const [slug, { name, items }] of tagIndex) {
  const sorted = [...items].sort((a, b) => b.date.localeCompare(a.date));
  const body = `<h1>${esc(name)}</h1>\n<p>${sorted.length} post${sorted.length === 1 ? '' : 's'} tagged <code>${esc(name)}</code>.</p>\n<ul class="sel">\n${sorted.map(postItemHtml).join('\n')}\n</ul>\n<p class="seeall"><a href="/tags/">All tags →</a></p>`;
  write(`tags/${slug}`, page({
    title: `Tagged: ${name}`, description: `Posts tagged ${name} by ${SITE.name}.`,
    body, rel: `tags/${slug}`,
  }));
}
write('tags', page({
  rel: 'tags',
  title: 'Tags',
  description: `Every topic ${SITE.name} writes about.`,
  body: `<h1>Tags</h1>\n<ul class="sel">\n${[...tagIndex].sort((a, b) => b[1].items.length - a[1].items.length || a[0].localeCompare(b[0])).map(([slug, { name, items }]) => `<li><a class="t" href="/tags/${slug}/">${esc(name)}</a> <span class="m">${items.length}</span></li>`).join('\n')}\n</ul>`,
}));

// year archive pages
for (const y of years) {
  const yp = topLevel.filter((p) => p.date.startsWith(y));
  const body = `<h1>${y}</h1>\n<ul class="sel">\n${yp.map((p) => postItemHtml(p) + childrenOf(p).map(postItemHtml).join('')).join('\n')}\n</ul>\n<p class="seeall"><a href="/writing/">All writing →</a></p>`;
  write(y, page({ rel: y, title: y, description: `Posts from ${y} by ${SITE.name}.`, body }));
}

// --- TIL pages, index, tag pages ------------------------------------------
const tilExcerpt = (t) => {
  const text = t.body.replace(/^\s*[-*]\s+/gm, '').replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[*_`]/g, '').replace(/\s+/g, ' ').trim();
  return text.length > 160 ? text.slice(0, 157).replace(/\s+\S*$/, '') + '…' : text;
};
const tilItemHtml = (t) => `<li><a class="t" href="/til/${t.slug}/">${esc(t.title)}</a> <span class="m">${fmtDate(t.date)}</span><span class="x">${esc(tilExcerpt(t))}</span></li>`;
for (const t of til) {
  const tilUrl = `${SITE.canonical}/til/${t.slug}/`;
  const md = `# ${t.title}\n\n*${fmtDate(t.date)}* · ${t.tags.map((tg) => `[\`${tg}\`](/til/tags/${tagSlug(tg)}/)`).join(' ')}\n\n${t.body}\n\nFrom the [Linux setup log](/setup/).\n`;
  const desc = tilExcerpt(t);
  const bodyHtml = marked.parse(md).replace(`<em>${fmtDate(t.date)}</em>`, `<time datetime="${t.date}">${fmtDate(t.date)}</time>`);
  write(`til/${t.slug}`, page({
    title: t.title, description: desc, body: bodyHtml, rel: `til/${t.slug}`, type: 'article', published: t.date, tags: t.tags,
    article: true, md: true,
    jsonld: ld([{ '@type': 'TechArticle', '@id': `${tilUrl}#entry`, headline: t.title, description: desc, url: tilUrl,
      mainEntityOfPage: tilUrl, image: cardUrl(SITE.card, SITE.canonical), inLanguage: 'en',
      datePublished: t.date, dateModified: t.date, keywords: t.tags.join(', '),
      author: { '@id': PERSON['@id'] }, publisher: { '@id': PERSON['@id'] }, isPartOf: { '@id': WEBSITE['@id'] } },
      PERSON, breadcrumb([['Home', '/'], ['TILs', '/til/'], [t.title, `/til/${t.slug}/`]])]),
  }), mdDoc({ title: t.title, rel: `til/${t.slug}`, description: desc, date: t.date, tags: t.tags, body: md }));
}
const tilTagIndex = new Map();
for (const t of til) for (const tg of t.tags) {
  const s = tagSlug(tg);
  if (!tilTagIndex.has(s)) tilTagIndex.set(s, { name: tg, items: [] });
  tilTagIndex.get(s).items.push(t);
}
for (const [slug, { name, items }] of tilTagIndex) {
  const body = `<h1>TILs tagged <code>${esc(name)}</code></h1>\n<ul class="sel">\n${items.map(tilItemHtml).join('\n')}\n</ul>\n<p class="seeall"><a href="/til/">All TILs →</a></p>`;
  write(`til/tags/${slug}`, page({ rel: `til/tags/${slug}`, title: `TILs tagged ${name}`, description: `Linux fixes tagged ${name} by ${SITE.name}.`, body }));
}
const tilDesc = `Small Linux fixes from ${SITE.name}'s daily machine, one page each.`;
write('til', page({
  rel: 'til',
  title: 'TILs',
  description: tilDesc,
  body: `<h1>TILs</h1>\n<p>Small fixes from running Linux daily. Each one also lives in the <a href="/setup/">Linux setup log</a>.</p>\n<ul class="sel">\n${til.map(tilItemHtml).join('\n')}\n</ul>`,
  md: true,
  jsonld: collectionLd('til', 'TILs', tilDesc),
}), mdDoc({ title: 'TILs', rel: 'til', description: tilDesc,
  body: `# TILs\n\nSmall fixes from running Linux daily. Each one also lives in the [Linux setup log](/setup/).\n\n${til.map((t) => `- [${t.title}](/til/${t.slug}/) — ${fmtDate(t.date)}`).join('\n')}\n` }));

// --- standalone pages -----------------------------------------------------
// Home is the one page: voice, now, work, writing. The greentext lives in its frontmatter.
const home = matter(fs.readFileSync(path.join(CONTENT, 'index.md'), 'utf8')).data;
const vars = {
  latest_posts: topLevel.slice(0, 5).map(postItemHtml).join('\n'),
  greentext: `<div class="greentext">\n${(home.greentext || []).map((l) => `<span>&gt; ${esc(l)}</span>`).join('\n')}\n</div>\n`,
  til_list: til.map((t) => `- [${t.title}](/til/${t.slug}/) — ${fmtDate(t.date)}`).join('\n'),
};
const standaloneDocs = new Map();
for (const [file, rel] of [['index.md', ''], ['about.md', 'about'], ['setup.md', 'setup'], ['offer.md', 'offer'], ['projects.md', 'projects'], ['manifesto.md', 'manifesto'], ['case-study-ori.md', 'case-study/ori-talk-server']]) {
  const { data, content } = matter(fs.readFileSync(path.join(CONTENT, file), 'utf8'));
  const md = content.replace(/\{\{(\w+)\}\}/g, (_, k) => vars[k] ?? `{{${k}}}`);
  const description = data.description || summarize(md);
  let jsonld = webPageLd(rel, data.title, description);
  if (rel === '') jsonld = ld([WEBSITE, PERSON]);
  else if (rel === 'about') jsonld = ld([
    { '@type': 'ProfilePage', '@id': `${SITE.canonical}/about/#page`, url: `${SITE.canonical}/about/`, name: data.title,
      description, inLanguage: 'en', isPartOf: { '@id': WEBSITE['@id'] }, mainEntity: { '@id': PERSON['@id'] } },
    PERSON, breadcrumb([['Home', '/'], ['About', '/about/']]),
  ]);
  else if (rel === 'offer') jsonld = ld([
    { '@type': 'WebPage', '@id': `${SITE.canonical}/offer/#page`, url: `${SITE.canonical}/offer/`, name: data.title,
      description, inLanguage: 'en', isPartOf: { '@id': WEBSITE['@id'] },
      mainEntity: { '@id': `${SITE.canonical}/offer/#service` } },
    { '@type': 'Service', '@id': `${SITE.canonical}/offer/#service`, name: 'Server setup, security and documentation',
      serviceType: 'Linux server setup, hardening and documentation', description,
      provider: { '@id': PERSON['@id'] }, url: `${SITE.canonical}/offer/` },
    PERSON, breadcrumb([['Home', '/'], [data.title, '/offer/']]),
  ]);
  write(rel, page({
    title: data.title, headTitle: data.head_title, description, body: marked.parse(md), cls: rel || 'home', rel,
    card: SITE.card, jsonld, md: true, article: rel === 'case-study/ori-talk-server',
  }), mdDoc({ title: data.title, rel, description, body: md }));
  standaloneDocs.set(rel, { title: data.title, description, md });
}

// /portfolio/ was its own page until 2026-11-13; now it forwards to the home page's work section,
// keeping the fragment, so shared links like /portfolio/#pulsed still land on Pulsed. Static, so
// it works on every mirror (GitHub Pages, Codeberg), not just hosts with server redirects.
fs.mkdirSync(path.join(OUT, 'portfolio'), { recursive: true });
fs.writeFileSync(path.join(OUT, 'portfolio', 'index.html'), withBase(`<!doctype html>
<meta charset="utf-8">
<title>Moved to the home page</title>
<link rel="canonical" href="${SITE.url}/projects/">
<meta name="robots" content="noindex">
<meta http-equiv="refresh" content="0; url=${BASE}/projects/">
<script>location.replace('${BASE}/projects/' + location.hash)</script>
<p>The portfolio is now the <a href="/projects/">projects page</a>.</p>
`));

// 404 for static hosts (GitHub Pages / Vercel both pick up 404.html)
fs.writeFileSync(path.join(OUT, '404.html'), withBase(versionAssets(page({
  title: 'Not found',
  body: marked.parse('# 404\n\nYou found an unmade room. This page has not taken shape yet.\n\n[Return home](/)\n'),
}))));

// --- feed: Atom 1.0 at /feed.xml -----------------------------------------
// ids are the absolute post URLs and must never change, or readers show every post as new.
const xml = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[c]);
const stamp = (d) => `${d}T00:00:00Z`;
const feedHtml = (md) => marked.parse(md)
  .replace(/<a class="hx"[^>]*>.*?<\/a> /g, '')                       // no literal "##" in readers
  .replace(/(href|src)="\/(?!\/)/g, `$1="${SITE.canonical}/`);          // readers have no base URL
const feedEntries = [
  ...posts.map((p) => ({
    date: p.date, updated: p.data.updated ? String(p.data.updated) : p.date, title: p.data.title, href: url(p),
    summary: p.data.excerpt ? summarize(p.data.excerpt) : summarize(p.content), categories: p.data.tags || [],
    html: feedHtml((p.data.visual ? `![${p.data.title}](${p.data.visual})\n\n` : '') + p.content.trim()),
  })),
  ...til.map((t) => ({
    date: t.date, updated: t.date, title: t.title, href: `/til/${t.slug}/`, summary: tilExcerpt(t), categories: t.tags,
    html: feedHtml(`*${fmtDate(t.date)}* · ${t.tags.map((tg) => `[\`${tg}\`](/til/tags/${tagSlug(tg)}/)`).join(' ')}\n\n${t.body}\n\nFrom the [Linux setup log](/setup/).`),
  })),
].sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title));
fs.writeFileSync(path.join(OUT, 'feed.xml'), `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <title>${xml(SITE.name)}</title>
  <subtitle>${xml(SITE.tagline)}</subtitle>
  <id>${SITE.canonical}/</id>
  <link rel="self" type="application/atom+xml" href="${SITE.canonical}/feed.xml"/>
  <link rel="alternate" type="text/html" href="${SITE.canonical}/"/>
  <updated>${stamp(feedEntries[0]?.date || '1970-01-01')}</updated>
  <author><name>${xml(SITE.name)}</name><uri>${SITE.canonical}/</uri></author>
${feedEntries.map((e) => `  <entry>
    <title>${xml(e.title)}</title>
    <id>${SITE.canonical}${e.href}</id>
    <link rel="alternate" type="text/html" href="${SITE.canonical}${e.href}"/>
    <published>${stamp(e.date)}</published>
    <updated>${stamp(e.updated)}</updated>
    <summary>${xml(e.summary)}</summary>
${e.categories.map((t) => `    <category term="${xml(t)}"/>`).join('\n')}
    <content type="html">${xml(e.html)}</content>
  </entry>`).join('\n')}
</feed>
`);

// --- discovery files: sitemap, robots, llms ------------------------------
const pages = ['', 'offer', 'projects', 'writing', 'til', 'about', 'manifesto', 'setup', 'tags', 'case-study/ori-talk-server',
  ...[...tagIndex.keys()].map((s) => `tags/${s}`), ...years,
  ...posts.map((p) => `writing/${p.slug}`),
  ...til.map((t) => `til/${t.slug}`), ...[...tilTagIndex.keys()].map((s) => `til/tags/${s}`)];
const lastmod = (rel) => {
  const p = posts.find((x) => `writing/${x.slug}` === rel);
  const t = til.find((x) => `til/${x.slug}` === rel);
  return t?.date || p?.date || topLevel.map((x) => x.date).sort().at(-1);
};
fs.writeFileSync(path.join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map((rel) => `  <url><loc>${SITE.url}/${rel ? rel + '/' : ''}</loc><lastmod>${lastmod(rel)}</lastmod></url>`).join('\n')}
</urlset>
`);
fs.writeFileSync(path.join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE.url}/sitemap.xml\n`);

// llms.txt (llmstxt.org shape): what this is, where things are. llms-full.txt: every post's text.
const postLine = (p) => `- [${p.data.title}](${SITE.url}${url(p)}): ${p.data.excerpt ? summarize(p.data.excerpt) : summarize(p.content)}`;
fs.writeFileSync(path.join(OUT, 'llms.txt'), `# ${SITE.name}

> ${SITE.tagline} Personal site: writing, build logs, and work. Static HTML, one page per post.

Every page and post has a clean Markdown copy: add \`.md\` to the page URL (for example ${SITE.url}/writing/server-audit.md). The HTML page is canonical.

## Writing

${topLevel.flatMap((p) => [postLine(p), ...childrenOf(p).map((k) => '  ' + postLine(k))]).join('\n')}

## TILs

- [TILs](${SITE.url}/til/): one page per fix from the Linux setup log
${til.map((t) => `- [${t.title}](${SITE.url}/til/${t.slug}/): ${tilExcerpt(t)}`).join('\n')}

## Pages

- [Home](${SITE.url}/): who I am, what I'm doing now, work (with evidence), skills, latest writing, contact
- [Work with me](${SITE.url}/offer/): Linux server setup, hardening and documentation for small teams: steps, prices, contact
- [Projects](${SITE.url}/projects/): everything I've built, with code and details
- [Writing](${SITE.url}/writing/): every post, group by year
- [Tags](${SITE.url}/tags/): every topic
- [Case study: ORI talk server security audit](${SITE.url}/case-study/ori-talk-server/): 11 issues found, high-risk fixed same day, report and runbook handed over
- [About](${SITE.url}/about/): whoami
- [Linux setup](${SITE.url}/setup/): Fedora 44 with a Hyprland desktop built from parts of Omarchy
- [Full text of all posts](${SITE.url}/llms-full.txt)
- [Atom feed](${SITE.url}/feed.xml)
`);
fs.writeFileSync(path.join(OUT, 'llms-full.txt'), [...posts.map((p) =>
  `# ${p.data.title}\n\nURL: ${SITE.url}${url(p)}\nDate: ${p.date}\n\n${p.content.trim()}\n`), ...til.map((t) =>
  `# ${t.title}\n\nURL: ${SITE.url}/til/${t.slug}/\nDate: ${t.date}\n\n${t.body}\n`), ...[...standaloneDocs].map(([rel, { title, md }]) =>
  `# ${title}\n\nURL: ${SITE.url}/${rel ? rel + '/' : ''}\n\n${md.trim()}\n`)].join('\n---\n\n'));

// --- checks (fail the build rather than ship a broken link) ---------------
const exists = (dest) => {
  const clean = dest.split('#')[0].replace(/^\//, '');
  return fs.existsSync(path.join(OUT, clean, 'index.html')) || fs.existsSync(path.join(OUT, clean));
};
const vercel = JSON.parse(fs.readFileSync(path.join(ROOT, 'vercel.json'), 'utf8'));
const redirects = new Map(vercel.redirects.map((r) => [r.source, r.destination]));
for (const p of posts) {
  // trailingSlash:true means Vercel matches redirect sources after adding the slash.
  if (p.id && redirects.get(`/node/${p.id}/`) !== url(p)) problems.push(`vercel.json: /node/${p.id}/ must redirect to ${url(p)} (old link)`);
}
for (const [src, dest] of redirects) {
  if (!src.endsWith('/') && !/\.[a-z]+$/.test(src)) problems.push(`vercel.json: source ${src} needs a trailing slash (trailingSlash:true)`);
  if (!exists(dest)) problems.push(`vercel.json: ${src} -> ${dest}, which is not in dist/`);
}
const builtHome = fs.readFileSync(path.join(OUT, 'index.html'), 'utf8');
for (const id of ['work', 'pulsed', 'svcstat', 'notable-things-i-ve-done'])
  if (!builtHome.includes(`id="${id}"`)) problems.push(`index.md: old links point at #${id}, but no heading has that id`);
const builtProjects = fs.readFileSync(path.join(OUT, 'projects', 'index.html'), 'utf8');
for (const id of ['pulsed', 'svcstat', 'httpd-go', 'wtp'])
  if (!builtProjects.includes(`id="${id}"`)) problems.push(`projects.md: old /portfolio/#${id} links forward here, but no heading has that id`);

// Every internal href/src in the generated HTML must resolve to a file, and every
// fragment to an id in that file. External links and mailto/tel are ignored.
let linksChecked = 0;
const htmlCache = new Map();
const readHtml = (file) => {
  if (!htmlCache.has(file)) htmlCache.set(file, fs.readFileSync(file, 'utf8'));
  return htmlCache.get(file);
};
function walkHtml(dir) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) walkHtml(full);
    else if (ent.name.endsWith('.html')) checkHtml(full);
  }
}
function checkHtml(file) {
  const rel = path.relative(OUT, file).split(path.sep).join('/');
  const html = readHtml(file);
  const pagePath = BASE ? `${BASE}/${rel.replace(/index\.html$/, '')}` : `/${rel.replace(/index\.html$/, '')}`;
  const base = new URL(`https://local.test${pagePath}`);
  for (const m of html.matchAll(/\b(?:href|src)="([^"]+)"/g)) {
    const raw = m[1].replace(/&amp;/g, '&');
    if (!raw || raw.startsWith('//') || /^[a-z][a-z0-9+.-]*:/i.test(raw)) continue;
    if (raw.startsWith('#')) {
      const id = decodeURIComponent(raw.slice(1));
      if (id) {
        linksChecked++;
        if (!html.includes(`id="${id}"`)) problems.push(`${rel}: broken fragment ${raw}`);
      }
      continue;
    }
    let target;
    try { target = new URL(raw, base); } catch { problems.push(`${rel}: invalid link ${raw}`); continue; }
    if (target.origin !== base.origin) continue;
    linksChecked++;
    let pathname = decodeURIComponent(target.pathname);
    if (BASE) {
      if (pathname === BASE) pathname = '/';
      else if (pathname.startsWith(BASE + '/')) pathname = pathname.slice(BASE.length);
    }
    let targetFile = path.join(OUT, pathname.replace(/^\/+/, ''));
    if (pathname.endsWith('/') || (fs.existsSync(targetFile) && fs.statSync(targetFile).isDirectory())) {
      targetFile = path.join(targetFile, 'index.html');
    }
    if (!fs.existsSync(targetFile) || fs.statSync(targetFile).isDirectory()) {
      problems.push(`${rel}: broken internal link ${raw}`);
      continue;
    }
    if (target.hash && targetFile.endsWith('.html')) {
      const id = decodeURIComponent(target.hash.slice(1));
      if (id && !readHtml(targetFile).includes(`id="${id}"`)) problems.push(`${rel}: broken fragment ${raw}`);
    }
  }
}
walkHtml(OUT);

if (problems.length) { console.error('build check failed:\n  ' + problems.join('\n  ')); process.exit(1); }

console.log(`built ${posts.length} writing pages + ${til.length} TIL pages + archives + home/about/portfolio-forward/404 + feed/sitemap/robots/llms -> ${path.relative(process.cwd(), OUT) || OUT}; ${redirects.size} redirects, ${linksChecked} links checked`);
