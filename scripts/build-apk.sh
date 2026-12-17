#!/bin/sh
# Run under Alpine apk-tools v3; candidate only, no package publication.
set -eu
out=${1:-candidate}
cd "$out"
test "$(cat root/usr/share/hornet/version)" = 1.0.0-r4
apk mkpkg --info 'name:luci-theme-hornet' --info 'version:1.0.0-r4' \
  --info 'arch:noarch' --info 'description:Hornet theme for LuCI with configurable dashboard' \
  --info 'license:Apache-2.0' --info 'maintainer:Hornet' \
  --info 'depends:luci-base luci-mod-status ucode-mod-fs ucode-mod-uci' \
  --script 'post-install:control/postinst' --script 'post-upgrade:control/postinst' \
  --script 'pre-deinstall:control/prerm' --files root \
  --output luci-theme-hornet-1.0.0-r4.apk
apk adbdump luci-theme-hornet-1.0.0-r4.apk > apk-metadata.txt
grep -F 'luci-theme-hornet' apk-metadata.txt
grep -F '1.0.0-r4' apk-metadata.txt
sha256sum luci-theme-hornet-1.0.0-r4.apk luci-theme-hornet_1.0.0-r4_all.ipk > SHA256SUMS
sha256sum -c SHA256SUMS
