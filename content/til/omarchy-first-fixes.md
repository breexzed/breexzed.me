---
title: "Running Omarchy 4.0.4 on Fedora: first fixes"
date: 2026-10-18
tags:
  - linux
  - fedora
  - hyprland
  - omarchy
---

- bin/ held symlinks to /usr/bin in the VM; replaced with the real scripts.
- These theme hooks are no-ops (originals kept as *.orig), so a theme switch
  only touches Hyprland, the Omarchy shell, terminals and btop:
  omarchy-theme-set-{gnome,obsidian,claude,vscode,browser,browser-policy,pi,hermes,t3code,keyboard,keyboard-asus-rog,keyboard-f16}
- default/hypr/bootstrap.lua and paths.lua: fallback for OMARCHY_PATH is
  ~/.local/share/omarchy instead of /usr/share/omarchy (GDM does not set it).
- shell/plugins/services/idle/Service.qml: Try Omarchy VM host-window poll
  disabled (the helper only exists inside the VM; it failed every 5 s).
- shell/plugins/lock: LockView refocuses the password field after a failed
  check; Service re-evaluates `locked` after lock/secure/unlock events
  (stuck-locked bug hid notifications and blocked Super+Ctrl+L). Originals: *.orig
