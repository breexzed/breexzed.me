---
title: Projects
description: "Things I've built, with code."
---

# Projects

### [Noöscope, Open Research Institute](https://github.com/Open-Research-Institute/nooscope) — *Nov 2026 – present* {#nooscope}

`JavaScript · Node.js · Plain-file store · Static web client`

A modular pipeline for collecting internet discourse into plain-file stores and exploring it through standalone 2D semantic maps and word-count viewers. [Live app](https://openresearchinstitute.org/nooscope/).

- **[v0.2 rewrite (`server/`, `client/`, plain-file store)](https://github.com/Open-Research-Institute/nooscope/pull/21):** rebuilt the project into a clean split with no database and no lock-in: a Node CLI (`collect`, `derive`, `serve`, `sync` with SHA-256 verification), a read-only plain-file store (`sources/` and `derived/`), and a static browser client.
- **Multi-platform collectors:** collects threads and posts from Hacker News, Bluesky, YouTube, [Substack](https://github.com/Open-Research-Institute/nooscope/pull/10), and [X / Community Archive](https://github.com/Open-Research-Institute/nooscope/pull/3), tested live on 13,330 posts.
- **Docs & CI:** wrote the [embedding-based similarity guide](https://github.com/Open-Research-Institute/nooscope/pull/23) and tightened [deploy CI](https://github.com/Open-Research-Institute/nooscope/pull/24).

### [Pulsed](https://github.com/breexzed/pulsed) — *Oct 2026 – present* {#pulsed}

`Go · Linux /proc · standard library only`

A Linux process monitor in Go, built from /proc up.

- Lists every process from `/proc`, including names with spaces and `)`.
- Reads only `/proc` and the Go standard library; CI runs the tests on every push.
- Next: measure how many short-lived processes a once-per-second read misses, then try eBPF.

### [svcstat](https://github.com/breexzed/svcstat) — *Oct 2026 – Nov 2026* {#svcstat}

`Go · systemd · cgroup v2 · standard library only`

Memory and task counters for a systemd service, read from its cgroup.

- Asks systemd for the unit's state and cgroup path, and refuses to read counters for a unit that isn't loaded and running: a stopped unit also has an empty cgroup path.
- Reads `memory.current`, `memory.peak` and `pids.current` from `/sys/fs/cgroup`, and checks every number against `systemctl show`.
- Never prints 0 on a failed read. No result is better than a wrong one.

### [httpd-go](https://github.com/breexzed/httpd-go) — *Sep 2026* {#httpd-go}

`Go · TCP · HTTP/1.1 (RFC 9112)`

A small HTTP server in Go. Built from raw TCP.

- Parses the request line and headers, with a limit on header size.
- Reads request bodies using Content-Length.
- Keep-alive, so each request doesn't open a new TCP connection.
- Logs the client IP and duration of each request.

Build log: [Building An HTTP Server From Scratch](/writing/http-server-from-scratch/).

### [wtp (Willingness To Pay)](https://github.com/breexzed/WTP-Signal-Extractor) — *Apr 2026 – Oct 2026* {#wtp}

`Python · LLM APIs · GitHub Actions`

Find out whether people would pay, from interview and YouTube transcripts. Built with Claude, for my own process.

- Checks every quote the model returns against the transcript. Across 3 real runs: 41 quotes, 28 exact, 6 near-exact, 7 stitched together, 0 invented.
- v0.6.2, 90 tests, CI on Python 3.11 and 3.14.
