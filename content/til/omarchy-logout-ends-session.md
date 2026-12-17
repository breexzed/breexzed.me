---
title: "Make Omarchy logout actually end the session"
date: 2026-11-05
tags:
  - linux
  - hyprland
  - omarchy
  - session
---

- bin/omarchy-system-logout ran `uwsm stop`, but uwsm isn't installed (the session is
  /usr/bin/start-hyprland; only a uwsm-app shim exists in ~/.local/bin). The command
  failed into /dev/null, so logout closed every window and left the session up.
  Now: uwsm stop if uwsm exists, else `hyprctl dispatch 'hl.dsp.exit()'` (falls back
  to the legacy `exit` dispatcher; hyprctl returns 7 on an unknown dispatcher).
  Original: omarchy-system-logout.orig
  Check: Omarchy menu -> Logout   (want: back at the login screen)
