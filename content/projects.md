---
title: Projects
description: "What I've built, with code. Linux, Go, from the kernel up."
---

# Projects

### Nooscope, Open Research Institute — *Nov 2026 – present* {#nooscope}

`JavaScript · Node.js · Cloudflare Workers`

A toolkit of instruments to visualize and make sense of how ideas spread. I'm a member of ORI and a contributor to the project.

- **Community Archive collector:** pulls tweets from the last N hours into the project's posts format, attaches replies to the tweets they answer, and reports every skipped tweet with its reason. First real run: 40 tweets, 34 kept, 0 problems.
- **Bring your own backend:** a small Cloudflare Worker on the free plan that saves datasets and shares them by link. Anyone with the link can view; only the owner's password can save. Tested live with 13,330 posts from the last 24 hours.

[code](https://github.com/Open-Research-Institute/nooscope) · [PR #3](https://github.com/Open-Research-Institute/nooscope/pull/3) · [PR #4](https://github.com/Open-Research-Institute/nooscope/pull/4) · [live](https://openresearchinstitute.org/nooscope/)

### Pulsed — *Oct 2026 – present* {#pulsed}

`Go · Linux /proc · standard library only`

A Linux process monitor in Go, built from /proc up.

- Lists processes from /proc and parses /proc/PID/stat, including process names with spaces and ")".
- 125 lines of Go, 136 lines of tests, CI on every push.
- Next: measure how many short-lived processes a once-per-second read misses, then try eBPF.

[code](https://github.com/breexzed/pulsed)

### svcstat — *Oct 2026 – Nov 2026* {#svcstat}

`Go · systemd · cgroup v2 · standard library only`

Memory and task counters for a systemd service, read from its cgroup.

- Asks systemd for the unit's state and cgroup path, and refuses to read counters for a unit that isn't loaded and running: a stopped unit also has an empty cgroup path.
- Reads `memory.current`, `memory.peak` and `pids.current` from `/sys/fs/cgroup`, and checks every number against `systemctl show`.
- Never prints 0 on a failed read. No result is better than a wrong one.

[code](https://github.com/breexzed/svcstat)

### httpd-go — *Sep 2026* {#httpd-go}

`Go · TCP · HTTP/1.1 (RFC 9112)`

A small HTTP server in Go. Built from raw TCP.

- Parses the request line and headers, with a limit on header size.
- Reads request bodies using Content-Length.
- Keep-alive, so each request doesn't open a new TCP connection.
- Logs the client IP and duration of each request.

[code](https://github.com/breexzed/httpd-go) · [build log](/writing/http-server-from-scratch/)

### wtp (Willingness To Pay) — *Apr 2026 – Oct 2026* {#wtp}

`Python · LLM APIs · GitHub Actions`

Find out whether people would pay, from interview and YouTube transcripts. Built with Claude, for my own process.

- Checks every quote the model returns against the transcript. Across 3 real runs: 41 quotes, 28 exact, 6 near-exact, 7 stitched together, 0 invented.
- v0.6.2, 90 tests, CI on Python 3.11 and 3.14.

[code](https://github.com/breexzed/WTP-Signal-Extractor)

