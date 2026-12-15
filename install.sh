#!/bin/sh
# Hornet Theme 1.0.0-r3 for OpenWrt LuCI. No firmware flashing.
set -eu
umask 077
fail() { echo "$*" >&2; exit 1; }
[ "$(id -u)" = 0 ] || fail "Gunakan SSH root."
[ -r /etc/openwrt_release ] && [ -d /usr/share/ucode/luci/template/themes ] || fail "Perlu OpenWrt dengan LuCI ucode."
command -v sha256sum >/dev/null || fail "sha256sum diperlukan."
command -v uci >/dev/null || fail "uci diperlukan."
[ -z "$(uci -q changes luci)" ] || fail "Simpan atau batalkan perubahan LuCI dahulu."
old=$(uci -q get luci.main.mediaurlbase) || fail "Tema LuCI semasa tidak ditemui."
fallback=$old
if [ "$old" = /luci-static/hornet ]; then fallback=/luci-static/bootstrap; fi
[ -r "/usr/share/ucode/luci/template/themes/${fallback##*/}/header.ut" ] && [ -d "/www$fallback" ] || fail "Pastikan tema sandaran tersedia dahulu."
if command -v apk >/dev/null; then
 pm=apk
 file=luci-theme-hornet-1.0.0-r3.apk
 hash=65e06f261e80496ad0e1c2266d2990a43da88f7c6ffb8ccb42fbbc2b1daa9ec2
elif command -v opkg >/dev/null; then
 pm=opkg
 file=luci-theme-hornet_1.0.0-r3_all.ipk
 hash=86adba6ca22416a126b04a38353015179d86af3d37f023328c7fad4f2388bee4
else fail "Tiada apk atau opkg."; fi
echo "Pakej $file. Tema sandaran $fallback."
tmp=$(mktemp -d /tmp/hornet.XXXXXX)
trap 'rm -rf "$tmp"' EXIT
trap 'exit 1' INT TERM HUP
pkg="$tmp/$file"
case "${1:-online}" in
 local) cp "$(dirname "$0")/$file" "$pkg" ;;
 online)
 url="https://raw.githubusercontent.com/Zairifki/Hornet-Theme/main/$file"
 if command -v curl >/dev/null; then curl -fsSL --proto '=https' -o "$pkg" "$url"
 else wget -O "$pkg" "$url"; fi ;;
 *) fail "Gunakan sh install.sh atau sh install.sh local" ;;
esac
printf '%s  %s\n' "$hash" "$pkg" | sha256sum -c - || fail "SHA256 tidak sepadan."
restore() {
 uci set "luci.main.mediaurlbase=$fallback" && uci commit luci
 rm -f /tmp/luci-indexcache /tmp/luci-indexcache.*
 /etc/init.d/rpcd restart || :
 fail "Pemasangan gagal. Semak status pakej dan tema sandaran $fallback."
}
if [ "$pm" = apk ]; then
 apk update || fail "Semak Internet dan repositori apk."
 apk add --allow-untrusted "$pkg" || restore
 apk info -e luci-theme-hornet >/dev/null || restore
else
 opkg update || fail "Semak Internet dan repositori opkg."
 opkg install "$pkg" || restore
 opkg status luci-theme-hornet | grep -q '^Status: .* installed$' || restore
fi
[ "$(cat /usr/share/hornet/version)" = 1.0.0-r3 ] || restore
for f in /usr/share/ucode/luci/template/themes/hornet/header.ut /www/luci-static/resources/menu-hornet.js /www/luci-static/hornet/hornet.css /www/luci-static/hornet/hornet.js; do
 [ -s "$f" ] || restore
done
uci set luci.main.mediaurlbase=/luci-static/hornet && uci commit luci || restore
rm -f /tmp/luci-indexcache /tmp/luci-indexcache.*
/etc/init.d/rpcd restart || restore
echo "Hornet Theme 1.0.0-r3 aktif. Muat semula LuCI."
