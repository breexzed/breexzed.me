// Static build: content/*.md -> dist/**/index.html, wrapped in one template.
// Deliberately small: no framework, no client JS. Mirrors the shape of the
// Freenet/11ty reference site (header + nav, plain <main>, signed footer).
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import matter from 'gray-matter';
import { marked } from 'marked';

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
  description: SITE.tagline,
  knowsAbout: ['Linux', 'Go', 'Linux server hardening', 'systemd', 'cgroups', 'SSH', 'Infrastructure engineering'],
  sameAs: ['https://github.com/breexzed', 'https://x.com/breexzed_', 'https://mastodon.social/@breexzed', 'https://codeberg.org/Breexzed'],
};
const ld = (graph) => ({ '@context': 'https://schema.org', '@graph': graph });

// Card URL carries a short content hash: previewers (Discord, X) cache by URL, so a
// re-rendered card gets a new URL and is fetched fresh instead of serving the stale one.
function cardUrl(card) {
  const file = path.join(ROOT, 'static', card);
  if (!fs.existsSync(file)) { console.warn(`missing card ${card}, falling back to default (run npm run cards)`); return cardUrl(SITE.card); }
  const v = crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex').slice(0, 8);
  return `${SITE.url}${card}?v=${v}`;
}

function page({ title, headTitle, description, body, cls = '', rel = '', type = 'website', card = SITE.card, published = '', jsonld = null }) {
  const pageUrl = SITE.url + '/' + (rel ? rel + '/' : '');
  const ogTitle = esc(headTitle || (title === 'Home' ? SITE.name : `${title} · ${SITE.name}`));
  const desc = esc(description || SITE.tagline);
  return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${esc(headTitle || `${title} | ${SITE.name}`)}</title>
    <meta name="description" content="${desc}">
    <link rel="canonical" href="${SITE.canonical}/${rel ? rel + '/' : ''}">
    <link rel="me" href="https://mastodon.social/@breexzed">
    <meta name="theme-color" content="#4fd66b">
    <meta property="og:type" content="${type}">
    <meta property="og:site_name" content="${SITE.name}">
    <meta property="og:title" content="${ogTitle}">
    <meta property="og:description" content="${desc}">
    <meta property="og:url" content="${pageUrl}">
    <meta property="og:image" content="${cardUrl(card)}">
    <meta property="og:image:width" content="1200">
    <meta property="og:image:height" content="630">
    <meta property="og:image:alt" content="${SITE.name}: ${esc(SITE.tagline)}">
    ${published ? `<meta property="article:published_time" content="${published}">\n    <meta property="article:author" content="${SITE.canonical}/">\n    ` : ''}<meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:site" content="@breexzed_">
    <link rel="alternate" type="application/atom+xml" title="${SITE.name}" href="/feed.xml">
    <link rel="icon" type="image/png" href="/favicon.png">${jsonld ? `\n    <script type="application/ld+json">${JSON.stringify(jsonld).replace(/</g, '\\u003c')}</script>` : ''}
    <link rel="preload" href="/fonts/departure-mono/DepartureMono-Regular.woff2" as="font" type="font/woff2" crossorigin>
    <link rel="preload" href="/fonts/ibm-plex/IBMPlexSans-Regular-Latin1.woff2" as="font" type="font/woff2" crossorigin>
    <style>${CSS}</style>
</head>
<body${cls ? ` class="${cls}"` : ''}>
    <div class="container">
        <header>
            <p class="site-name"><a href="/">${SITE.name}</a></p>
            <p class="subtitle">${esc(SITE.subtitle)}</p>
            <nav>
                <a href="/">Home</a>
                <a href="/writing/">Writing</a>
                <a href="/about/">About</a>
                <a href="/offer/" class="cta">Work with me</a>
            </nav>
        </header>

        <main>
${body}
        </main>

        <footer>
            <hr>
            <p>Signed: <strong>${SITE.name}</strong></p>
            <p><small>Source: <a href="https://github.com/breexzed/breexzed.me">github.com/breexzed/breexzed.me</a> · <a href="/feed.xml">Feed</a></small></p>
        </footer>
    </div>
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

function write(rel, html) {
  html = withBase(versionAssets(html));
  const file = path.join(OUT, rel, 'index.html');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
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

const postItem = (p) => `- **[${p.data.title}](${url(p)})** — *${p.date}*`;
const listMd = (ps) => ps.map(postItem).join('\n\n'); // loose list = <li><p>, as in the reference

// --- reset output ---------------------------------------------------------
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
  md += `*${p.date}*${p.data.tags ? ' · ' + p.data.tags.map((t) => `\`${t}\``).join(' ') : ''}\n\n`;
  if (p.data.visual) md += `![${p.data.title}](${p.data.visual})\n\n`;
  md += p.content.trim() + '\n';
  if (kids.length) md += `\n## Stages\n\n${listMd(kids)}\n`;
  // Search snippets cut off around 160 chars: a hand-written `description:` wins; otherwise the
  // excerpt (or first paragraph) is trimmed at a word boundary. The full excerpt stays for on-site use.
  const description = p.data.description || summarize(p.data.excerpt || p.content);
  const postUrl = `${SITE.canonical}${url(p)}`;
  write(`writing/${p.slug}`, page({
    title: p.data.title, description, body: marked.parse(md), rel: `writing/${p.slug}`, type: 'article',
    card: `/assets/og/writing/${p.slug}.png`, published: p.date,
    jsonld: ld([{ '@type': 'BlogPosting', '@id': `${postUrl}#post`, headline: p.data.title, description, url: postUrl,
      mainEntityOfPage: postUrl, datePublished: p.date, dateModified: p.data.updated ? String(p.data.updated) : p.date,
      keywords: (p.data.tags || []).join(', ') || undefined, author: { '@id': PERSON['@id'] } }, PERSON]),
  }));
}

// archive
write('writing', page({
  rel: 'writing',
  title: 'Writing',
  description: `Every post by ${SITE.name}, newest first: Linux, Go, infrastructure, and what I learn building them.`,
  body: marked.parse(`# Writing\n\n${topLevel.map((p) => {
    const kids = childrenOf(p);
    return postItem(p) + (kids.length ? '\n' + kids.map((k) => '  ' + postItem(k)).join('\n') : '');
  }).join('\n')}\n`),
}));

// --- standalone pages -----------------------------------------------------
// Home is the one page: voice, now, work, writing. The greentext lives in its frontmatter.
const home = matter(fs.readFileSync(path.join(CONTENT, 'index.md'), 'utf8')).data;
const vars = {
  latest_posts: listMd(topLevel.slice(0, 5)),
  writing_list: topLevel.map((p) => `- [${p.data.title}](${url(p)})`).join('\n'),
  greentext: `<div class="greentext">\n${(home.greentext || []).map((l) => `<span>&gt; ${l}</span>`).join('\n')}\n</div>\n`,
};
for (const [file, rel] of [['index.md', ''], ['about.md', 'about'], ['setup.md', 'setup'], ['offer.md', 'offer'], ['projects.md', 'projects'], ['manifesto.md', 'manifesto']]) {
  const { data, content } = matter(fs.readFileSync(path.join(CONTENT, file), 'utf8'));
  const md = content.replace(/\{\{(\w+)\}\}/g, (_, k) => vars[k] ?? `{{${k}}}`);
  const jsonld = rel === '' ? ld([{ '@type': 'WebSite', '@id': `${SITE.canonical}/#site`, url: `${SITE.canonical}/`, name: SITE.name, description: SITE.tagline, publisher: { '@id': PERSON['@id'] } }, PERSON])
    : rel === 'about' ? ld([{ '@type': 'ProfilePage', url: `${SITE.canonical}/about/`, mainEntity: { '@id': PERSON['@id'] } }, PERSON])
    : null;
  write(rel, page({ title: data.title, headTitle: data.head_title, description: data.description || summarize(content), body: marked.parse(md), cls: rel || 'home', rel, card: SITE.card, jsonld }));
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

// --- feed: Atom 1.0 at /feed.xml (spec and traps: notes/rss/README.md) ----
// ids are the absolute post URLs and must never change, or readers show every post as new.
const xml = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[c]);
const stamp = (d) => `${d}T00:00:00Z`;
const feedPosts = [...posts].sort((a, b) => b.date.localeCompare(a.date) || a.data.title.localeCompare(b.data.title));
const feedHtml = (p) => {
  let md = p.data.visual ? `![${p.data.title}](${p.data.visual})\n\n` : '';
  return marked.parse(md + p.content.trim())
    .replace(/<a class="hx"[^>]*>.*?<\/a> /g, '')                       // no literal "##" in readers
    .replace(/(href|src)="\/(?!\/)/g, `$1="${SITE.canonical}/`);          // readers have no base URL
};
fs.writeFileSync(path.join(OUT, 'feed.xml'), `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <title>${xml(SITE.name)}</title>
  <subtitle>${xml(SITE.tagline)}</subtitle>
  <id>${SITE.canonical}/</id>
  <link rel="self" type="application/atom+xml" href="${SITE.canonical}/feed.xml"/>
  <link rel="alternate" type="text/html" href="${SITE.canonical}/"/>
  <updated>${stamp(feedPosts[0]?.date || '1970-01-01')}</updated>
  <author><name>${xml(SITE.name)}</name><uri>${SITE.canonical}/</uri></author>
${feedPosts.map((p) => `  <entry>
    <title>${xml(p.data.title)}</title>
    <id>${SITE.canonical}${url(p)}</id>
    <link rel="alternate" type="text/html" href="${SITE.canonical}${url(p)}"/>
    <published>${stamp(p.date)}</published>
    <updated>${stamp(p.data.updated ? String(p.data.updated) : p.date)}</updated>
    <summary>${xml(p.data.excerpt ? summarize(p.data.excerpt) : summarize(p.content))}</summary>
${(p.data.tags || []).map((t) => `    <category term="${xml(t)}"/>`).join('\n')}
    <content type="html">${xml(feedHtml(p))}</content>
  </entry>`).join('\n')}
</feed>
`);

// --- discovery files: sitemap, robots, llms ------------------------------
const pages = ['', 'offer', 'projects', 'writing', 'about', 'manifesto', 'setup', ...posts.map((p) => `writing/${p.slug}`)];
const lastmod = (rel) => {
  const p = posts.find((x) => `writing/${x.slug}` === rel);
  return p?.date || topLevel.map((x) => x.date).sort().at(-1);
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

## Writing

${topLevel.flatMap((p) => [postLine(p), ...childrenOf(p).map((k) => '  ' + postLine(k))]).join('\n')}

## Pages

- [Home](${SITE.url}/): who I am, what I'm doing now, work (with evidence), skills, latest writing, contact
- [Work with me](${SITE.url}/offer/): Linux server setup, hardening and documentation for small teams: steps, prices, contact
- [Projects](${SITE.url}/projects/): everything I've built, with code and details
- [About](${SITE.url}/about/): whoami
- [Full text of all posts](${SITE.url}/llms-full.txt)
- [Atom feed](${SITE.url}/feed.xml)
`);
fs.writeFileSync(path.join(OUT, 'llms-full.txt'), posts.map((p) =>
  `# ${p.data.title}\n\nURL: ${SITE.url}${url(p)}\nDate: ${p.date}\n\n${p.content.trim()}\n`).join('\n---\n\n'));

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
if (problems.length) { console.error('build check failed:\n  ' + problems.join('\n  ')); process.exit(1); }

console.log(`built ${posts.length} writing pages + archive + home/about/portfolio-forward/404 + feed/sitemap/robots/llms -> ${path.relative(process.cwd(), OUT) || OUT}; ${redirects.size} redirects checked`);
