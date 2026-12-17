---
title: "Power profiles on Fedora with tuned-ppd"
date: 2026-10-23
tags:
  - linux
  - fedora
  - power-management
---

- The Try Omarchy VM shipped stubs ("The VM uses Windows power management"): the
  power panel and menu said "Managed by the host computer" on this laptop.
  Restored the upstream GitHub v4.0.4 versions (hash-checked), VM copies kept as *.orig:
  bin/omarchy-powerprofiles-{list,set}, shell/plugins/menu/Menu.qml,
  shell/plugins/panels/power/Panel.qml
- Added bin/powerprofilesctl: a stand-in for get/list/set over the
  org.freedesktop.UPower.PowerProfiles D-Bus API that tuned-ppd serves (Fedora uses
  tuned + tuned-ppd; the real powerprofilesctl is in power-profiles-daemon, which
  conflicts). It steps aside if /usr/bin/powerprofilesctl ever exists.
- Seeded ~/.local/state/omarchy/powerprofiles/{ac,battery} = balanced, so upstream's
  "AC defaults to performance" rule changes nothing until you pick a profile.
  Check: powerprofilesctl list; tuned-adm active
- Other VM-only stubs still in place (not power): omarchy-screensaver,
  omarchy-toggle-nightlight + services/nightlight (needs hyprsunset, not installed),
  omarchy-update-*. Compare against upstream before touching.
