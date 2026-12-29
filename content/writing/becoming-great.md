---
title: "Becoming Great"
date: 2026-12-29
tags:
  - personal
status: preview
excerpt: "Short 1-2 line summary shown on Home and /writing/ (delete this line to auto-use the first paragraph)."
---

This post is set to `status: preview`, so it shows up on `http://localhost:8081/writing/becoming-great/` right now, but `npm run build` / Vercel will ignore it until you delete the `status` property (or set it to `published`).

### How to use properties here
- `title`: what readers see (filename `becoming-great.md` sets the URL `/writing/becoming-great/`).
- `date`: `YYYY-MM-DD` publish date.
- `tags`: pick from `personal`, `linux`, `programming`, `security`, `media theory`.
- `status`: `draft` (hidden everywhere) → `preview` (local `localhost:8081` only) → remove line to publish live.
- `excerpt` / `description`: optional — auto-generated from your first paragraph if omitted.

### Linking a visual (previews in Obsidian + live site)
Drop any compressed `.webp` image into `static/assets/`, then embed it like this:

![Retro pixel CRT terminal](/assets/whoami-crt.webp)

Delete all of this placeholder text whenever you're ready to write the real piece.
