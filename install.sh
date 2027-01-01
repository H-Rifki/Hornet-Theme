#!/bin/sh
# Hornet Theme V1.0.5 for OpenWrt LuCI. No firmware flashing.
set -eu
umask 077
fail() { echo "$*" >&2; exit 1; }
[ "$(id -u)" = 0 ] || fail "Use a root SSH session."
[ -r /etc/openwrt_release ] && [ -d /usr/share/ucode/luci/template/themes ] || fail "OpenWrt with ucode-based LuCI is required."
command -v sha256sum >/dev/null || fail "sha256sum is required."
command -v uci >/dev/null || fail "uci is required."
[ -z "$(uci -q changes luci)" ] || fail "Save or discard pending LuCI changes first."
old=$(uci -q get luci.main.mediaurlbase) || fail "Cannot find the current LuCI theme."
fallback=$old
if [ "$old" = /luci-static/hornet ]; then fallback=/luci-static/bootstrap; fi
[ -r "/usr/share/ucode/luci/template/themes/${fallback##*/}/header.ut" ] && [ -d "/www$fallback" ] || fail "Install a fallback theme first."
if command -v apk >/dev/null && command -v opkg >/dev/null; then
 fail "Both apk and opkg were found. Check the firmware before continuing."
elif command -v apk >/dev/null; then
 pm=apk
 file=luci-theme-hornet-1.0.5.apk
elif command -v opkg >/dev/null; then
 pm=opkg
 file=luci-theme-hornet_1.0.5_all.ipk
else fail "Neither apk nor opkg was found."; fi
echo "Package $file. Fallback theme $fallback."
tmp=$(mktemp -d /tmp/hornet.XXXXXX)
trap 'rm -rf "$tmp"' EXIT
trap 'exit 1' INT TERM HUP
pkg="$tmp/$file"
base=https://github.com/H-Rifki/Hornet-Theme/releases/download/V1.0.5
download() {
 if command -v curl >/dev/null; then
  if curl -fsSL --proto '=https' --retry 3 --connect-timeout 15 --max-time 180 -o "$tmp/$1" "$base/$1"; then return 0; fi
 fi
 wget -T 30 -O "$tmp/$1" "$base/$1"
}
case "${1:-online}" in
 local) cp "$(dirname "$0")/$file" "$pkg"; cp "$(dirname "$0")/SHA256SUMS" "$tmp/SHA256SUMS" ;;
 online) download SHA256SUMS && download "$file" || fail "Could not download release V1.0.5." ;;
 *) fail "Run sh install.sh or sh install.sh local" ;;
esac
hash=$(awk -v name="$file" '$2==name {print $1}' "$tmp/SHA256SUMS")
[ "${#hash}" = 64 ] || fail "Missing or invalid SHA-256 checksum."
printf '%s  %s\n' "$hash" "$pkg" | sha256sum -c - || fail "SHA-256 checksum mismatch."
restore() {
 uci set "luci.main.mediaurlbase=$fallback" && uci commit luci
 rm -f /tmp/luci-indexcache /tmp/luci-indexcache.*
 /etc/init.d/rpcd restart || :
 fail "Installation failed. Check package status and fallback theme $fallback."
}
if [ "$pm" = apk ]; then
 apk update || fail "Check Internet access and the package repository for apk."
 apk add --allow-untrusted "$pkg" || restore
 apk info -e luci-theme-hornet >/dev/null || restore
else
 opkg update || fail "Check Internet access and the package repository for opkg."
 opkg install "$pkg" || restore
 opkg status luci-theme-hornet | grep -q '^Status: .* installed$' || restore
fi
[ "$(cat /usr/share/hornet/version)" = 1.0.5 ] || restore
for f in /usr/share/ucode/luci/template/themes/hornet/header.ut /www/luci-static/resources/menu-hornet.js /www/luci-static/hornet/hornet.css /www/luci-static/hornet/hornet.js; do
 [ -s "$f" ] || restore
done
# Keep an explicit language preference on upgrade.
case "$(uci -q get luci.main.lang || :)" in
 ''|auto) uci set luci.main.lang=en || restore ;;
esac
if [ -z "$(uci -q get luci.main.hornet_ui_lang || :)" ]; then
 uci set luci.main.hornet_ui_lang=en || restore
fi
uci set luci.main.mediaurlbase=/luci-static/hornet && uci commit luci || restore
rm -f /tmp/luci-indexcache /tmp/luci-indexcache.*
/etc/init.d/rpcd restart || restore
echo "Hornet Theme V1.0.5 is active. Reload LuCI."
