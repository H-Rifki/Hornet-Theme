# Hornet Theme · 1.0.0-r3

Tema LuCI untuk OpenWrt dengan paparan telefon dan desktop, penggunaan WAN, graf trafik 1–60 saat dan susun atur Overview yang boleh diubah.

![Pratonton dengan data simulasi](preview.png)

## Pasang melalui SSH

Untuk OpenWrt dengan LuCI berasaskan ucode, akaun root, Internet, repositori yang berfungsi dan tema sandaran. Buka satu sesi SSH sehingga LuCI boleh diakses. Uji pada satu modem dahulu. Pemasangan ini mengubah tema dan memulakan semula rpcd. Firmware tidak diflash.

Arahan berikut memerlukan repositori awam Zairifki/Hornet-Theme dengan fail di akar cabang main. Gunakan hanya jika anda mempercayai sumber ini. Pakej APK tidak ditandatangani. Skrip menyemak SHA-256 sebelum menggunakan --allow-untrusted.

```sh
(
  set -e
  d=$(mktemp -d /tmp/hn.XXXXXX)
  trap 'rm -rf "$d"' EXIT
  cd "$d"
  wget -O install.sh https://raw.githubusercontent.com/Zairifki/Hornet-Theme/main/install.sh
  echo 'f1135f02275936c94ddfe8783786e2c1e16e4da4f6cfc516a31f12f356e42e14  install.sh' | sha256sum -c -
  sh install.sh
)
```

Jika menggunakan repositori persendirian, pindahkan install.sh dan kedua-dua pakej ke folder /tmp/Hornet-Theme pada modem. Jalankan `sh /tmp/Hornet-Theme/install.sh local`. Mod ini masih memerlukan Internet untuk indeks pakej dan kebergantungan.

Skrip memilih APK atau IPK mengikut pengurus pakej. LuCI lama yang hanya menyokong Lua tidak disokong. Jika terdapat ralat, semak log dan status sebelum mengulang. Jumlah data berdasarkan kaunter WAN dan boleh ditetapkan semula apabila sambungan dimulakan semula. Paparan plugin berasingan mungkin berbeza.

## Kembali ke Bootstrap dan buang Hornet

Pastikan Bootstrap tersedia. Jalankan blok pertama dan pastikan LuCI boleh dibuka.

```sh
test -r /usr/share/ucode/luci/template/themes/bootstrap/header.ut &&
test -d /www/luci-static/bootstrap &&
uci set luci.main.mediaurlbase=/luci-static/bootstrap &&
uci commit luci &&
/etc/init.d/rpcd restart
```

Untuk membuang pakej selepas itu, jalankan

```sh
if [ "$(uci -q get luci.main.mediaurlbase)" = /luci-static/bootstrap ]; then
  if command -v apk >/dev/null; then apk del luci-theme-hornet
  else opkg remove luci-theme-hornet; fi
fi
```

## Kredit

Diubah suai daripada [luci-theme-carbon](https://github.com/mrjoechen/luci-theme-carbon) untuk Hornet. Lihat LICENSE untuk Apache License 2.0. Logo Hornet dibekalkan oleh pemilik projek. Pratonton dan ujian menggunakan data simulasi.
