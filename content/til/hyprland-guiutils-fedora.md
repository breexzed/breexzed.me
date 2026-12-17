---
title: "Install hyprland-guiutils on Fedora without replacing Hyprland"
date: 2026-10-19
tags:
  - linux
  - fedora
  - hyprland
  - dnf
---

- hyprland-guiutils (hyprland-dialog, hyprland-run, update screen) from COPR
  sdegler/hyprland, with excludepkgs=hyprland,hyprland-devel,hyprland-git,
  xdg-desktop-portal-hyprland so it never replaces ashbuk's Hyprland.
- Trap: ashbuk's hyprland vendors its libs in /usr/libexec/hyprland/vendor/lib64
  and still Provides their sonames, so dnf skips the real lib packages. Install
  them by name: hyprutils hyprtoolkit hyprlang hyprgraphics aquamarine.
  Check: ldd $(command -v hyprland-dialog) | grep 'not found'  (empty = good)
