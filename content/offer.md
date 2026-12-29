---
title: Work with me
head_title: Server setup, security & documentation for small teams | Breexzed
description: Linux server audits, hardening, and documentation for small teams.
---

# Server work

![Pixel illustration of a Linux server rack with security lock, shield, and runbook](/assets/server-work.webp)

Hi there, thanks for checking out my work.

I audit, harden, or set up Linux servers from scratch for small teams.

When I'm done, you get a plain-English operating manual so your team can run the server without calling me. Then I hand it back and remove my own access.

How I work: my own login (never root), every action recorded, and a snapshot before any change.

## I can help with

- Cutting down your cloud bill by moving off overpriced managed services onto a Linux box you actually control.
- Locking down access: SSH keys only, no root login, firewall rules, and automatic security updates.
- Keeping services up with proper `systemd` supervision, clean restarts, and backups we actually test by restoring.
- Setting up simple alerts so you know when a service crashes or a disk fills up before a user tells you.
- Writing a plain-English runbook for what runs where and how to fix it when it breaks.

## Proof

- **Dec 2026: ORI talk server audit** ([Open Research Institute](https://openresearchinstitute.org/)). Security audit of a shared talk server. 11 issues found; the high-risk one fixed the same day. Report and runbook handed over. [Case study](/case-study/ori-talk-server/) · [Write-up](/writing/server-audit/).

- **Nov–Dec 2026: Noöscope** (Open Research Institute). Rebuilt into v0.2 (`server/` CLI, static `client/`, and plain-file store with SHA-256 sync), tested live on 13,330 posts. [PR #21](https://github.com/Open-Research-Institute/nooscope/pull/21).

- **Open-source Linux tooling:** [Pulsed](https://github.com/breexzed/pulsed) (Go process monitor from `/proc`) and [svcstat](https://github.com/breexzed/svcstat) (systemd cgroup v2 counters).

## Rates & contact

Audits start at $150, full setup/hardening $600–$700 (per server; ongoing support also available).

Email [hello@breexzed.me](mailto:hello@breexzed.me?subject=Server%20work) with what you run.
