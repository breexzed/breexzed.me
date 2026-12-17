---
title: "Make Ghostty the default terminal in Hyprland"
date: 2026-10-28
tags:
  - linux
  - hyprland
  - ghostty
  - terminals
---

- Ghostty 1.3.1 from COPR scottames/ghostty (sudo dnf copr enable scottames/ghostty;
  sudo dnf install ghostty). omarchy-install-terminal can't do it: omarchy-pkg-add
  calls pacman. Config copied by hand: config/ghostty -> ~/.config/ghostty.
- bin/omarchy-default-terminal wrote only ~/.config/xdg-terminals.list, but
  xdg-terminal-exec reads ~/.config/hyprland-xdg-terminals.list first, so a stale
  Hyprland list (Alacritty, kitty) silently won. Now writes both. Original: *.orig
  Check: omarchy-default-terminal ghostty; xdg-terminal-exec --print-id   (want: com.mitchellh.ghostty.desktop)
