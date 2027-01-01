# Hornet Theme V1.0.5

An OpenWrt LuCI theme for WAN usage, router health and storage. The interface defaults to English. Use the language selector to change it.

[Simulation](https://github.com/H-Rifki/Hornet-Theme/raw/V1.0.5/docs/V1.0.1/Hornet-Preview.mp4) · [Eight HD screenshots](docs/V1.0.1/Hornet-8-Paparan.zip) · [Download V1.0.5](https://github.com/H-Rifki/Hornet-Theme/releases/tag/V1.0.5) · [SSH installation](#ssh-installation)

## Total usage · V1.0.5

**All Time** reads vnStat 2 totals for the active WAN every 60 seconds while Overview is visible. For history across reboots, store the database persistently. Check the record date and vnstatd if readings look stale. The theme reads the summary without installing vnStat or writing to its database.

**Current Session** shows device counters. Mbps readings always use live data. A dash means no record is available. Date filters use partial browser history.

## Live Ping and signal bars · V1.0.4

Both performance settings check 1.1.1.1 every second and update signal and network type every three seconds. Hidden tabs pause polling. Outstanding requests do not overlap. The modem may refresh more slowly.

Mint indicates 0–30 ms, light green 31–60 ms, yellow 61–100 ms, orange 101–150 ms and red above 150 ms. Timeout means no reply. Gray bars mean no valid reading. Network labels depend on modem reports.

## Performance Mode · V1.0.3

Choose the palette icon → Performance mode → Save. Turning it on disables honeycomb motion, border lights, logo animation, blur and pulse effects. Turning it off restores individual choices subject to reduced-motion preferences. The Ping 1.1.1.1 / QMI switch is independent.

| Performance on | Performance off |
|---|---|
| ![ON](docs/V1.0.3/performance-true.png) | ![OFF](docs/V1.0.3/performance-false.png) |

![Username, lock and password visibility controls](docs/V1.0.3/login-fields.png)

## Overview previews · V1.0.4

| LTE | NSA | SA |
|---|---|---|
| ![LTE](docs/V1.0.4/lte.png) | ![NSA](docs/V1.0.4/nsa.png) | ![SA](docs/V1.0.4/sa.png) |

Simulated signal and ping values illustrate the active connection. Router Status combines CPU, memory and temperature. Storage shows system and temporary files. Separate device, CPU, memory and temperature cards have been removed from saved layouts.

## V1.0.1 gallery

| Login | Overview | Router status | Temperature warning |
|---|---|---|---|
| [![01-Login](docs/V1.0.1/01-Login.png)](docs/V1.0.1/01-Login.png) | [![02-Overview](docs/V1.0.1/02-Overview.png)](docs/V1.0.1/02-Overview.png) | [![03-Status](docs/V1.0.1/03-Status.png)](docs/V1.0.1/03-Status.png) | [![04-Warning](docs/V1.0.1/04-Warning.png)](docs/V1.0.1/04-Warning.png) |

| Quick actions | Menu | Settings | Accent color |
|---|---|---|---|
| [![05-Actions](docs/V1.0.1/05-Actions.png)](docs/V1.0.1/05-Actions.png) | [![06-Menu](docs/V1.0.1/06-Menu.png)](docs/V1.0.1/06-Menu.png) | [![07-Settings](docs/V1.0.1/07-Settings.png)](docs/V1.0.1/07-Settings.png) | [![08-Accent](docs/V1.0.1/08-Accent.png)](docs/V1.0.1/08-Accent.png) |

These simulations vary with the device, LuCI version and settings. [Contact sheet](docs/V1.0.1/Hornet-Detail.png) · [Video](docs/V1.0.1/Hornet-Preview.mp4) · [Changelog](CHANGELOG.md) · [Tests](https://github.com/H-Rifki/Hornet-Theme/actions/workflows/theme-release.yml)

## Features and preferences

- Login displays HORNET THEME. After login the sidebar and top bar use the device hostname.
- Router Status indicates a warning at 80% or 75°C and critical at 95% or 85°C. Actual hardware limits vary. Storage shows available space and marks missing readings.
- Quick actions open Backup, Reboot and theme settings where available. LuCI handles confirmation.
- Overview sends one ping per second. Signal sources include telstra-cell status, aw1000-leds samples and uqmi via network.wwan.device. Turn off Ping 1.1.1.1 / QMI to stop polling. Online status uses the WAN interface.
- Use the palette or **System → Hornet Theme** for colors, honeycomb background, image, dark mode, opacity and animation. The traffic view supports four interfaces.
- Border Lights supports all cards or a specific card, color, 0.25×–5× speed and 1–10 lights. Per-card settings take priority.
- In Customize Overview, drag or use arrows. Reset → Save layout applies the latest order. Preferences and images are browser-local per modem address. Reset → Save restores the Hornet logo and one gold light.

## SSH installation

Use root SSH, ucode LuCI, Bootstrap fallback and Internet access. Save pending changes and keep SSH open until LuCI works. The installer detects IPK or APK, verifies V1.0.5 checksums, activates Hornet and restarts rpcd. APKs are unsigned and use --allow-untrusted. Proceed only if you trust the source. Hardware installation remains unverified. Lua-only LuCI is incompatible.

The English installer in this checkout has SHA-256 `8d8a381f52d7a529f88898b2a7042202f7eab22e314c32b9bab42158f496c44a`. Run `sh install.sh` from a verified checkout. The following historical command uses the original [V1.0.5 installer](https://github.com/H-Rifki/Hornet-Theme/releases/download/V1.0.5/install.sh) and its original checksum. Its messages may appear in Malay.

```sh
(
  set -eu
  umask 077
  f=$(mktemp /tmp/hornet-install.XXXXXX)
  trap 'rm -f "$f"' EXIT
  url=https://github.com/H-Rifki/Hornet-Theme/releases/download/V1.0.5/install.sh
  if ! command -v curl >/dev/null || ! curl -fsSL --proto '=https' --retry 3 --connect-timeout 15 --max-time 180 -o "$f" "$url"; then
    wget -T 30 -O "$f" "$url"
  fi
  printf '%s  %s\n' 'fbe4e89f012c5004bba0e220c4692ffbfc72f73742124a79d6e46427532cfaed' "$f" | sha256sum -c -
  sh "$f"
)
```

Reload LuCI after activation. For local installation, keep the installer, release SHA256SUMS and matching release package together on the modem and run `sh install.sh local`. Package indexes still need repository access. Older root-level packages are build inputs.

## Bootstrap recovery

If LuCI cannot load, use SSH to switch back to the installed Bootstrap theme.

```sh
test -r /usr/share/ucode/luci/template/themes/bootstrap/header.ut &&
test -d /www/luci-static/bootstrap &&
uci set luci.main.mediaurlbase=/luci-static/bootstrap &&
uci commit luci &&
/etc/init.d/rpcd restart
```

Confirm Bootstrap loads before optionally removing Hornet.

```sh
if [ "$(uci -q get luci.main.mediaurlbase)" = /luci-static/bootstrap ]; then
  if command -v apk >/dev/null 2>&1; then apk del luci-theme-hornet
  else opkg remove luci-theme-hornet; fi
fi
```

## Credits and tests

Adapted from [luci-theme-carbon](https://github.com/mrjoechen/luci-theme-carbon) under Apache License 2.0. See LICENSE. The project owner supplied the Hornet logo. Chromium tests use simulated data. Test on hardware before deployment.
