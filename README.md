# breexzed.me

Source for [breexzed.me](https://www.breexzed.me): writing, TILs, projects, and server work.
Markdown files in `content/` are built into a static site with one small Node script.

## Quick start

```bash
npm install
npm run dev      # rebuild on change + serve at http://localhost:8081
npm run build    # production build -> dist/
npm run serve    # build once and serve
npm run cards    # re-render all preview cards (needs Chromium)
```

Requires Node 20+. Chromium is optional and only used for preview cards.

## Authoring

### Writing

Add `content/writing/<slug>.md`:

```md
---
title: My post
date: 2026-12-17
tags: [linux, go]
excerpt: One or two lines for lists and search.
description: Optional meta description; otherwise excerpt or first paragraph.
card: true
---

Post body in Markdown.
```

- `card: true` opts into a custom OG image at `static/assets/og/writing/<slug>.png`.
  The build renders it automatically when missing or when `title`/`formula` change, if Chromium is available.
  Run `npm run cards` to force-render every opted-in card and `home.png` (for example after editing `assets-src/og/card.html`).
  Source hashes live in `assets-src/og/cards.json`; `formula:` is the optional short subtitle on the card.
- `status: draft` excludes the post from the build.
- `id:` + `parent:` attaches a child post (build-log stages) to another post.
- Copying an old post with an `id:` also needs a `/node/<id>/` redirect in `vercel.json`; the build enforces it.

### TILs

Add `content/til/<slug>.md`:

```md
---
title: "Short fix title"
date: 2026-12-17
tags: [linux, fedora]
---

What broke, what fixed it, commands.
```

TILs generate individual pages, tag pages, index links, feed entries, and `.md` copies.
There is no draft flag for TILs. Quote titles containing `:`.

### Standalone pages

Edit `content/index.md`, `about.md`, `setup.md`, `offer.md`, `projects.md`, `manifesto.md`, or `case-study-ori.md`.
Their `description:` frontmatter is the meta description; if absent, the first paragraph is used.
`{{latest_posts}}`, `{{til_list}}`, and `{{greentext}}` are filled at build time.

## What the build does

- Renders HTML pages with canonical URLs, meta, Open Graph/Twitter cards, and schema.org JSON-LD.
- Generates a clean `.md` copy of every post, TIL, standalone page, and archive (`/page.md`).
- Builds tag pages, year archives, TIL pages and TIL tags.
- Writes `feed.xml` (posts + TILs), `sitemap.xml`, `robots.txt`, `llms.txt`, and `llms-full.txt`.
- Inlines CSS, preloads fonts, hashes assets for long-term caching.
- Checks the build and exits non-zero on broken internal links or fragments, broken redirect targets, missing assets, or missing legacy anchors.
- Writes `dist/`; nothing is served from source.

## Layout

| Path | What it is |
|---|---|
| `content/` | Source Markdown: `writing/`, `til/`, standalone pages |
| `build.mjs` | Static generator, feed/sitemap/llms discovery files, build checks |
| `scripts/dev.mjs` | Local server + file watcher (`npm run dev`) |
| `scripts/cards.mjs` | Preview-card renderer and card manifest |
| `scripts/codeberg-pages.sh` | Manual Codeberg Pages mirror deploy |
| `css/style.css` | Inlined stylesheet |
| `static/` | Copied to `dist/` as-is (fonts, images, OG cards, favicon) |
| `assets-src/` | Originals used to produce static assets and cards |
| `vercel.json` | Redirects and response headers |

## Mirrors

Canonical links always point to `breexzed.me`.

- GitHub Pages mirror: automatic on push to `main` via `.github/workflows/pages.yml`.
- Codeberg Pages mirror: `npm run pages:codeberg` from a clean worktree.
