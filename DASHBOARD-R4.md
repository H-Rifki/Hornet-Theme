# Hornet Theme 1.0.0-r4 — candidate only

Original Hornet dashboard enhancement. The stable r3 installer, packages and main branch are unchanged. No firmware rebuild is required for theme development.

- Default Overview: Download / Upload, then full-width System information; desktop stats and phone-responsive cards follow.
- Presets: Default, Home Wi-Fi, Multi-WAN; show/hide, move items, reset, save locally.
- Up to four live traffic charts, each independently selecting a real logical interface. Device RPCs are deduplicated per poll; unavailable/reset counters clear history.
- Connection count, uptime, Wi-Fi, interface details, discovered MACs, and optional thermal reading. Missing RPC data is not replaced by simulated numbers. Topology is a read-only list of active network interfaces in this candidate.
- Preserves existing custom r3 layouts where possible; untouched r3 defaults migrate to the new default.
- Reuses the checksum-pinned r3 IPK and overlays six reviewed files. The r4 candidate is not a firmware image.
- ACL adds only two read-only file paths for count and temperature. No new config writes or modem commands.
- CI validates JavaScript behavior, tests desktop/mobile viewport geometry in Chromium, packages an IPK and an unsigned APK using apk-tools v3, and retains candidate artifacts and checksums. It never publishes a release.
- Router validation still required: installation/upgrade/rollback on supported opkg and apk LuCI routers; actual modem and interface availability; visual and resource checks on AW1000 Gen1. Do not deploy untested packages to the production router.

Local: `node tests/dashboard.test.cjs dashboard-src/www/luci-static/hornet/hornet.js`; `python3 scripts/build-dashboard.py` (requires the repository's original IPK).
