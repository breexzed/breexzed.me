# Breexzed

> Infrastructure engineer focused on Linux systems, Go, observability, and server operations for small teams.

I learn by rebuilding core systems from first principles (raw TCP/HTTP in Go, `/proc` process monitors, `cgroup v2` service counters). When shipping production software, I reach for boring, proven tools (Linux, Go, Node.js, standard libraries, plain-file stores, `systemd`, key-only SSH) to solve real problems fast without unnecessary dependencies.

Currently funded by a 3-month Open Research Institute grant building open discourse and federated knowledge tooling (Noöscope, Freenet). Available for Linux server audits, hardening, cloud cost reduction, and plain-English runbooks, as well as infrastructure and systems engineering collaborations. Contact: hello@breexzed.me

Every page and post has a clean Markdown twin: append `.md` to any URL (for example `https://www.breexzed.me/projects.md` or `https://www.breexzed.me/writing/server-audit.md`). The HTML page is canonical.

## Proof of Work

- [Projects](https://www.breexzed.me/projects/): full index of shipped tools and architecture notes (`projects.md`)
- [Noöscope v0.2 (Open Research Institute)](https://github.com/Open-Research-Institute/nooscope): rebuilt into a modular `server/` CLI, plain-file store with SHA-256 sync, and static `client/` map/lexicon viewer; tested live on 13,330 posts
- [Case Study: ORI Talk Server Security Audit](https://www.breexzed.me/case-study/ori-talk-server/): 11 issues found on a live server, high-risk root SSH exposure closed the same day, report and runbook handed over (`case-study/ori-talk-server.md`)
- [Pulsed](https://github.com/breexzed/pulsed): Linux process monitor in Go reading directly from `/proc`, zero external dependencies, CI on every push
- [svcstat](https://github.com/breexzed/svcstat): systemd service memory and task counters in Go read from `cgroup v2` and verified against `systemctl show`
- [httpd-go](https://github.com/breexzed/httpd-go): HTTP/1.1 server built from raw TCP sockets in Go (RFC 9112)
- [wtp (Willingness To Pay)](https://github.com/breexzed/WTP-Signal-Extractor): Python + LLM transcript verifier that checks every extracted quote against source text; 41 quotes checked across 3 real runs, 0 invented, 90 tests

## Work With Me

- [Server Work & Rates](https://www.breexzed.me/offer/): Linux server audits (from $150), full setup/hardening ($600-$700), cutting bloated cloud bills, `systemd` supervision, tested backups, and plain-English runbooks so your team never depends on me (`offer.md`)

## Writing

{{writing}}

{{tils}}

## Context & Feeds

- [Now](https://www.breexzed.me/now/): active projects and current focus (`now.md`)
- [About](https://www.breexzed.me/about/): background, lineage, and philosophy (`about.md`)
- [Manifesto](https://www.breexzed.me/manifesto/): personal thesis on agency and becoming (`manifesto.md`)
- [People](https://www.breexzed.me/people/): builders and writers whose work I respect (`people.md`)
- [Linux Setup](https://www.breexzed.me/setup/): daily Fedora + Hyprland machine notes (`setup.md`)
- [Full Corpus](https://www.breexzed.me/llms-full.txt): complete text of every published post and page in one file
- [Atom Feed](https://www.breexzed.me/feed.xml): RSS/Atom updates
