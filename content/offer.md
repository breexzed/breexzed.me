---
title: Work with me
head_title: Server setup, security & documentation for small teams | Breexzed
description: Linux server setup, hardening and documentation for small teams, from real servers I run.
---

# Server setup, security & documentation for small teams

Your product runs on a server nobody really owns, or you need one built properly from day one. I make it secure, recoverable and documented, then hand it back to you.

**Availability:** two slots open in January 2027.

## If any answer is "not sure", this is for you

- Who can get into our server right now?
- If it died tonight, could we get back up?
- Would we know if something broke?
- If the person who set it up left, could anyone else run it?

## What you get

1. **Health check** (if you already have a server running). I look, I don't touch. A short report: every issue rated high, medium or low, in plain words.
2. **Lock-down** (or **setup** from scratch). I fix what the report found, one change at a time: key-only access, only the ports you need, automatic security updates, backups tested by restoring one.
3. **Operating manual.** What runs where, how to get in, what to do when it breaks. The test: your team follows it without calling me.
4. **Handover.** A walkthrough call, then I remove my own access.

While I work: my own login (never root), every action recorded, a snapshot before any change.

## Past work

- **Dec 2026 — ORI talk server audit** ([Open Research Institute](https://openresearchinstitute.org/)). Security audit of a shared talk server. 11 issues found; the high-risk one fixed the same day. Report and runbook handed over. [Case study](/case-study/ori-talk-server/) · [Write-up](/writing/server-audit/).

- **Nov 2026 — Nooscope** (Open Research Institute). Community Archive collector and bring-your-own backend. First run: 40 tweets, 34 kept, 0 problems. Backend tested live on 13,330 posts.

- **Oct 2026 – Nov 2026 — svcstat** (open source). Memory and task counters for systemd services, read from cgroup v2 and checked against `systemctl show`. [Code](https://github.com/breexzed/svcstat).

- **Oct 2026 – present — Pulsed** (open source). Linux process monitor in Go, built from /proc up. [Code](https://github.com/breexzed/pulsed).

## Price

| Service | Time | USD | NGN |
|---|---|---|---|
| Health check | 1–2 days | $150 | ₦120,000 |
| Full path (steps 1–4) | 1–2 weeks | $600 | ₦480,000 |
| Setup from scratch | 3–5 days | $700 | ₦560,000 |
| Ongoing support | monthly | $120/mo | ₦100,000/mo |

Per server. Not included: app code changes, 24/7 on-call.

## More than a server?

I also build and run backends and the runtime under them: APIs, workers, deployment.

Most recently:

- [Nooscope's bring-your-own-backend](https://github.com/Open-Research-Institute/nooscope/pull/4)

Tell me what you need and I'll give you a price for that job.

## Next step

[A 20-minute call](mailto:hello@breexzed.me?subject=Server%20health%20check) to understand what you need and what you run today. No commitment.

**[Email me: hello@breexzed.me](mailto:hello@breexzed.me?subject=Server%20health%20check)**
