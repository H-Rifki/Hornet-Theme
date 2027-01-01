# Hornet Theme

## V1.0.5

- All Time defaults to vnStat 2 WAN totals with record time and stale-data warnings. Persist the database to retain totals across reboots.
- Current Session and live speed remain available. The theme does not modify modem databases.

## V1.0.4

- Poll ping every second and signal and network every three seconds on a visible Overview, in both performance modes.
- Five bars and dynamic colors reflect link quality. Performance mode disables pulse animation.
- Ping and modem polling run separately without overlapping requests. Ping 1.1.1.1 / QMI remains optional. Simulated tests only.

## V1.0.3

- Performance mode controls visual effects. Theme Settings compares four effects and highlights the current mode.
- Live Ping and signal remain active when Ping 1.1.1.1 / QMI is enabled.
- Added username and lock icons and retained password visibility controls.
- Requires LuCI ucode. Unsigned APK. Simulated browser tests only.

## V1.0.2

- Five signal bars next to Ping with 4G, 4G+5G and 5G labels on supported modems.
- Removed standalone connected devices, CPU load, memory and temperature cards from Overview and customization.
- Simulated Chromium tests. Byte-Ultra readings still need hardware validation.

## V1.0.1

[Preview](https://github.com/H-Rifki/Hornet-Theme/releases/download/V1.0.1/Hornet-Preview.mp4) · [Gallery and guide](README.md)

- Gold logo, honeycomb background, hostname and HORNET THEME login.
- Compact Router Status, Storage, Quick actions and Download / Upload cards.
- Animation and performance settings. Optional Overview ping to 1.1.1.1 every 15 seconds. QMI requires modem support.
- LuCI ucode, unsigned APK and simulated tests only.

## 1.0.0-r6 · 22 December 2026

- Retained the r5 layout. Download / Upload shows primary WAN, Mbps, directional totals and combined usage without a mini graph.
- Current Session uses WAN counters since startup or reset. Today, Yesterday, This Week, This Month and Custom Date use partial local records collected on Overview. A dash indicates missing data. Avoid using these figures for billing.
- Gold and turquoise curves with gradient fills and separate scales show network traffic. Compare numerical Mbps readings.
- Auto, Manual, Multi-interface with four graphs and All WAN modes count each L3 device once. Check custom and VPN names.
- Select 10s, 30s (default), 1m, 5m or 15m. The browser remembers the choice. Active pages update every second.
- Powered by displays firmware name, version and available revision without the LuCI branch.

[SSH guide](README.md#ssh-installation) · [Development](DEVELOPMENT.md). Unsigned APK. Simulated Chromium tests. AW1000 installation remains unverified.

## 1.0.0-r5 · 22 December 2026

- Open Theme Settings from the palette or System → Hornet Theme. Customize Overview remains below the cards.
- Choose a palette color or HEX code, original Hornet logo or JPEG, PNG or WebP up to 10 MB. Adjust panel transparency from 0–100%.
- Border Lights offers preview, animation, custom colors, 0.25×–5× speed and 1–10 lights per card. One gold light at 1× is the default. Per-card overrides take priority until Use global settings or Clear card overrides.
- Default order is Download / Upload, System information, Interfaces, Connected devices, CPU load, Network traffic, Memory and Wireless. Reorder with handles or arrows. Reduced motion is respected.
- Preserve custom layouts. Reset → Save layout restores the new order. Six extra cards and r4 presets remain available.
- Footer shows LuCI and firmware versions and available revision.

Preferences and backgrounds are local to each browser origin. Clearing site data removes them. Unsigned APK. Chromium simulation only. [Installation](README.md#ssh-installation) · [Development](DEVELOPMENT.md)

## 1.0.0-r4

Dashboard presets, card selection, up to four traffic graphs and network interface details.

## 1.0.0-r3

Original logo, responsive design and IPK and APK packages.
