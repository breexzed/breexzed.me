---
title: ORI talk server security audit
head_title: ORI talk server security audit | Breexzed
description: A security audit of the Open Research Institute's talk server. 11 issues found, the high-risk one fixed the same day, report and runbook handed over.
---

# ORI talk server security audit

**Organization:** [Open Research Institute](https://openresearchinstitute.org/)  
**Scope:** security audit of a shared talk server, then fix what the audit found  
**Time:** one afternoon for the audit; the high-risk issue fixed the same day  
**Result:** 11 issues found, rated high, medium or low. High-risk issue closed, report and runbook handed over.

## What the logs showed

The server had been taking SSH guesses from the internet for days. Since 27 November:

- 4,708 `[preauth]` SSH log lines
- 755 unique IP addresses trying to log in
- 1,565 of those attempts targeted `root`

## The high-risk issue

`PermitRootLogin yes` was set. Key-only, but root was allowed. I had been logging in directly as `root` with one SSH key on a laptop. A stolen laptop meant full control of the server: the app, the data, everything.

## What changed

- `PermitRootLogin no`
- Admins now log in as their own users and use `sudo`. A stolen key gets a normal user, not root.
- The full report (11 issues, rated high/medium/low in plain words) and a runbook were handed over so the team can run the server without calling me.

## Read the full write-up

[How I found it: maximum authentication attempts exceeded for root →](/writing/server-audit/)
