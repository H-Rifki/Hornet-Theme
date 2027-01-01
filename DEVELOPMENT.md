# Hornet Theme development record

## 1.0.0-r6 · 22 December 2026

Based on [r5](https://github.com/H-Rifki/Hornet-Theme/commit/88aee1054b034503f20ef07fec2e3682cb52b7b7). The layout and theme options remain intact.

1. In dashboard-src/www/luci-static/hornet/hornet.js, summary reads rx_bytes and tx_bytes on the primary WAN. Mbps equals the byte delta times 0.008 divided by elapsed milliseconds. A counter reset starts a new session without an initial rate.
2. History uses adjacent samples less than four seconds apart on the same device and browser-local day. Weeks begin on Monday. Custom Date selects a single date. The browser retains up to 366 recorded days per device, saving about every 15 seconds and on hide. Clear site data to erase it. No periodic modem writes are needed.
3. Summary and graphs share a one-second poll with deduplicated RPC calls. All WAN uses names and default routes, excludes common LAN and tunnel protocols and counts each L3 device once. Check stacked interfaces, nested VLANs and custom VPN names manually. Manual mode uses logical LuCI interfaces.
4. Graphs keep up to 930 samples over 15 minutes, average by time and render SVG curves. Reload clears graph data. hornet.seconds, hornet.mode and hornet.manual retain choices. The summary stays on the primary WAN.
5. Verify footer.ut on login and normal pages using LuCI version data without hardcoded branch or firmware strings.
6. Run the commands below and `python3 tests/installer.py`. Cover time ranges, four graph modes, VPN and alias filtering, empty history, r5 cards and both screen sizes. The installer tests mock both package managers in temporary directories and reject bad checksums.

## 1.0.0-r5 · 22 December 2026

1. [r4](https://github.com/H-Rifki/Hornet-Theme/tree/v1.0.0-r4) at 2ddece3 produced the release IPK SHA-256 `7bf6826cd6d8ca672d391e464b4a0fedd1c4132fc9afbcbe3c4e870c972ebf7a`.
2. Retain the checksum-verified r3 IPK in the repository root. The builder extracts the original logo, LuCI shell and scripts and overlays dashboard-src.
3. Edit hornet.js and hornet.css under www/luci-static/hornet. The System link and palette share a dialog. The footer reads the LuCI version object.
4. hornet.layout.2 holds the card order and recognizes the previous default. hornet.theme.1 holds colors, JPEGs scaled to 1440 pixels on the long edge, opacity and lights. Dark mode uses the shell. Preferences remain local to the browser origin. Images stay off the modem.
5. CSS paths follow card corners. One cycle takes 13 seconds at 1×. Overview supports ten lights per card. Navigation uses one.
6. Run tests locally and check [Actions](https://github.com/H-Rifki/Hornet-Theme/actions). Development branches produce artifacts. Review release logic on main.

## Rebuild

Start with a clean checkout, Python 3.12, Node.js 22, Docker and a fresh candidate directory.

```sh
set -eu
node --check dashboard-src/www/luci-static/hornet/hornet.js
node tests/dashboard.test.cjs dashboard-src/www/luci-static/hornet/hornet.js
python3 scripts/build-dashboard.py
sh -n install.sh
npm install --no-save --ignore-scripts playwright@1.56.1
npx playwright install --with-deps chromium
node tests/browser.test.cjs candidate/root
docker run --rm -v "$PWD:/work" -w /work alpine:3.23 sh scripts/build-apk.sh candidate
(cd candidate && sha256sum -c SHA256SUMS)
```

Tests use simulated RPC responses at 320, 390 and 1280 pixels. Check old layouts, navigation, images, save and cancel. Screenshots go in candidate/screenshots.

## Before release

- Branch from main. Update header.ut, usr/share/hornet/version, both build scripts, installer and workflow. Check triggers, artifact names, tags and release note boundaries.
- Add a changelog entry and update the README and installer digest. Retain the r3 digest unless the build changes.
- Verify opkg and apk installs and upgrades, login, preferences after reload, light and dark modes, CPU use with ten lights, footer and Bootstrap recovery. Hardware validation for r5 remains pending.
- Verify all four release assets. Publish fixes under a new version and keep existing tags intact.
