---
title: "Fix Omarchy's Wi-Fi share QR on open networks"
date: 2026-10-23
tags:
  - linux
  - omarchy
  - nmcli
  - bug
---

- bin/omarchy-network-qr read five nmcli fields from one --get-values call by
  position. An open network (a guest network with a captive portal) has no
  802-11-wireless-security setting, so nmcli prints only ssid + hidden; "no" landed
  in key-mgmt and the script died with "Could not read the Wi-Fi password".
  Now one nmcli call per field. Original: omarchy-network-qr.orig.
  Check: omarchy-network-qr --meta | head -1   (want: meta <iface> nopass <ssid>)
- The QR itself also needs qrencode (sudo dnf install qrencode).
