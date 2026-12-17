---
title: "Fix time sync on Fedora: chronyd instead of systemd-timesyncd"
date: 2026-10-21
tags:
  - linux
  - fedora
  - chrony
  - systemd
---

- bin/omarchy-update-time: restarts chronyd and runs `sudo chronyc makestep`
  instead of restarting systemd-timesyncd (Arch's daemon; disabled on Fedora,
  so the menu item did nothing). Original: *.orig
- Found because chronyd was disabled and the clock was 7 days slow:
  gateway.discord.gg's cert (notBefore Oct 18) was rejected, so Discord could
  not connect, and rpm flagged new package signatures as "not alive".
  Fix applied: sudo systemctl enable --now chronyd; sudo timedatectl set-ntp true
  Check: timedatectl | grep synchronized   (want: yes)
