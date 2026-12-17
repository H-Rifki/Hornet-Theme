# Hornet Theme · 1.0.0-r3

Tema LuCI untuk OpenWrt dengan paparan telefon dan desktop, penggunaan WAN, graf trafik 1–60 saat dan susun atur Overview yang boleh diubah.

## Pasang melalui SSH

Log masuk ke modem sebagai `root`, salin satu baris di bawah dan tekan Enter. Modem akan mengambil pakej APK atau IPK yang sesuai terus dari GitHub, memasangnya dan mengaktifkan Hornet. Anda tidak perlu memuat turun atau memindahkan fail secara manual.

```sh
(f=$(mktemp /tmp/hn.XXXXXX) || exit 1; trap 'rm -f "$f"' EXIT; wget -O "$f" https://raw.githubusercontent.com/Zairifki/Hornet-Theme/main/install.sh && echo "f1135f02275936c94ddfe8783786e2c1e16e4da4f6cfc516a31f12f356e42e14  $f" | sha256sum -c - && sh "$f")
```

Tunggu sehingga tertera **Hornet Theme 1.0.0-r3 aktif.** Muat semula LuCI dan pastikan halaman boleh dibuka sebelum menutup sesi SSH. Jika berlaku ralat, semak mesej dalam terminal sebelum mencuba lagi.

### Keperluan dan kesan pemasangan

- Gunakan OpenWrt dengan LuCI berasaskan ucode, tema sandaran, sambungan Internet dan repositori pakej yang berfungsi.
- Arahan menyemak SHA-256 skrip sebelum menjalankannya. Skrip menyemak SHA-256 pakej sebelum pemasangan. APK ini tidak ditandatangani dan dipasang dengan `--allow-untrusted`. Jalankan hanya jika anda mempercayai sumber ini.
- Pemasangan memulakan semula `rpcd` dan membersihkan fail pemasangan sementara di `/tmp`. Firmware kekal seperti sedia ada.

## Pratonton

![Pratonton dengan data simulasi](preview.png)

Jumlah data berdasarkan kaunter WAN dan boleh ditetapkan semula apabila sambungan dimulakan semula. Paparan plugin berasingan mungkin berbeza.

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

## Release beta r4

Untuk mencuba versi beta 1.0.0-r4, lihat [arahan pemasangan SSH terus pada release r4](https://github.com/Zairifki/Hornet-Theme/releases/tag/v1.0.0-r4#pasang-melalui-ssh-pada-openwrt). Ini versi ujian, belum diuji pada AW1000 sebenar; pemasang automatik di atas kekal pada versi stabil r3.
