# Hornet Theme V1.0.1

Tema LuCI untuk OpenWrt dengan paparan penggunaan WAN, suhu penghala dan ruang storan.

**[▶ Tonton video 30 saat](https://github.com/H-Rifki/Hornet-Theme/raw/V1.0.1/docs/V1.0.1/Hornet-Preview.mp4)** · [8 gambar HD](docs/V1.0.1/Hornet-8-Paparan.zip) · [Muat turun V1.0.1](https://github.com/H-Rifki/Hornet-Theme/releases/tag/V1.0.1) · [Pemasangan SSH](#pemasangan-ssh)

| Login | Overview | Router Status | Amaran suhu |
|---|---|---|---|
| [![01-Login](docs/V1.0.1/01-Login.png)](docs/V1.0.1/01-Login.png) | [![02-Overview](docs/V1.0.1/02-Overview.png)](docs/V1.0.1/02-Overview.png) | [![03-Status](docs/V1.0.1/03-Status.png)](docs/V1.0.1/03-Status.png) | [![04-Warning](docs/V1.0.1/04-Warning.png)](docs/V1.0.1/04-Warning.png) |

| Quick actions | Menu | Tetapan | Warna aksen |
|---|---|---|---|
| [![05-Actions](docs/V1.0.1/05-Actions.png)](docs/V1.0.1/05-Actions.png) | [![06-Menu](docs/V1.0.1/06-Menu.png)](docs/V1.0.1/06-Menu.png) | [![07-Settings](docs/V1.0.1/07-Settings.png)](docs/V1.0.1/07-Settings.png) | [![08-Accent](docs/V1.0.1/08-Accent.png)](docs/V1.0.1/08-Accent.png) |

Gambar dan video ialah simulasi reka bentuk. Nilai, ikon dan susun atur sebenar bergantung pada peranti, versi LuCI dan tetapan. [Lihat gambar gabungan](docs/V1.0.1/Hornet-Detail.png) · [Video MP4 dalam repo](docs/V1.0.1/Hornet-Preview.mp4) · [Sejarah keluaran](CHANGELOG.md) · [Ujian](https://github.com/H-Rifki/Hornet-Theme/actions/workflows/theme-release.yml)

## Baharu dalam V1.0.1

- **HORNET THEME** di skrin login. Selepas login, menu sisi dan bar atas menggunakan hostname peranti.
- **Router Status** menggabungkan CPU, memori dan suhu. Warna amaran bermula pada 80% atau 75°C dan kritikal pada 95% atau 85°C. Ini panduan visual tema. Had sebenar bergantung pada perkakasan.
- **Storage** menunjukkan baki dan bar penggunaan sistem serta fail sementara. Bacaan yang tiada ditandakan sebagai tidak tersedia.
- **Quick actions** membuka halaman Backup dan Reboot jika tersedia, serta tetapan tema. Pengesahan kekal di LuCI.
- **Ping** menghantar satu paket ke 1.1.1.1 setiap 15 saat semasa Overview aktif. Isyarat pilihan memerlukan uqmi dan peranti QMI yang disokong pada network.wwan.device. Matikan Ping 1.1.1.1 / QMI atau pilih Performance mode untuk menghentikan semakan ini. Status Online berdasarkan antara muka WAN.
- Latar sarang lebah, ketelusan logo dan animasi boleh dilaras. Download / Upload lebih padat dan graf sehingga empat antara muka dikekalkan.

## Tetapan tema

- Pilih ikon palet pada header atau **System → Hornet Theme** untuk menukar warna, gambar, mod gelap dan ketelusan.
- Dalam **Border Lights**, pilih **All cards** atau satu kad. Laraskan warna, kelajuan 0.25× hingga 5× dan bilangan cahaya 1 hingga 10. Tetapan khusus kad mengatasi tetapan umum.
- Tekan **Customize Overview** di bawah kad terakhir. Seret atau gunakan anak panah. Untuk mendapatkan susunan lalai baharu, tekan **Reset → Save layout**.
- Gambar latar dan pilihan tema disimpan dalam pelayar pada alamat modem yang digunakan. Gunakan **Reset → Save** dalam Theme Settings untuk kembali kepada logo Hornet dan satu cahaya emas.

## Pemasangan SSH

Gunakan SSH root pada OpenWrt dengan LuCI berasaskan ucode, tema sandaran Bootstrap dan akses Internet. Simpan perubahan LuCI sebelum memasang. Pastikan sesi SSH kekal terbuka sehingga LuCI boleh dimuat semula. Pemasang memilih IPK atau APK, menyemak SHA-256 pakej daripada keluaran V1.0.1, mengaktifkan Hornet dan memulakan semula rpcd. APK tidak ditandatangani dan dipasang dengan --allow-untrusted. Jalankan hanya jika anda mempercayai sumber ini.

```sh
(
  set -eu
  umask 077
  f=$(mktemp /tmp/hornet-install.XXXXXX)
  trap 'rm -f "$f"' EXIT
  url=https://github.com/H-Rifki/Hornet-Theme/releases/download/V1.0.1/install.sh
  if ! command -v curl >/dev/null || ! curl -fsSL --proto '=https' --retry 3 --connect-timeout 15 --max-time 180 -o "$f" "$url"; then
    wget -T 30 -O "$f" "$url"
  fi
  printf '%s  %s\n' '2999875153ea8ed1aab2e1ad7255e55395e5d37c888b2044847eda77d82786e1' "$f" | sha256sum -c -
  sh "$f"
)
```

Jika berjaya, terminal memaparkan **Hornet Theme V1.0.1 aktif**. Muat semula LuCI. Jika GitHub timeout, muat turun install.sh, SHA256SUMS dan pakej yang sepadan daripada [keluaran V1.0.1](https://github.com/H-Rifki/Hornet-Theme/releases/tag/V1.0.1), pindahkan ke direktori yang sama di modem dan jalankan `sh install.sh local`. Kemas kini indeks pengurus pakej masih memerlukan akses ke repositori firmware.

Gunakan aset daripada Releases. Pakej lama di akar repo ialah bahan binaan. Pakej V1.0.1 memerlukan LuCI ucode dan belum diuji pada modem fizikal. Jangan pasang pada LuCI lama berasaskan Lua sahaja.

## Pemulihan Bootstrap

Jika LuCI gagal dipaparkan, gunakan SSH untuk mengaktifkan Bootstrap yang telah dipasang.

```sh
test -r /usr/share/ucode/luci/template/themes/bootstrap/header.ut &&
test -d /www/luci-static/bootstrap &&
uci set luci.main.mediaurlbase=/luci-static/bootstrap &&
uci commit luci &&
/etc/init.d/rpcd restart
```

Selepas mengesahkan LuCI boleh dibuka dengan Bootstrap, jika mahu membuang Hornet, jalankan blok ini.

```sh
if [ "$(uci -q get luci.main.mediaurlbase)" = /luci-static/bootstrap ]; then
  if command -v apk >/dev/null 2>&1; then apk del luci-theme-hornet
  else opkg remove luci-theme-hornet; fi
fi
```

## Kredit dan ujian

Diubah suai daripada [luci-theme-carbon](https://github.com/mrjoechen/luci-theme-carbon) untuk Hornet. Lihat LICENSE untuk Apache License 2.0. Logo Hornet dibekalkan oleh pemilik projek. Ujian Chromium menggunakan data simulasi. Ujian pemasangan pada perkakasan sebenar masih diperlukan.
