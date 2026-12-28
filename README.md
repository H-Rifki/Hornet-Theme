# Hornet Theme V1.0.5

Tema LuCI untuk OpenWrt dengan paparan penggunaan WAN, suhu penghala dan ruang storan.

**[Video simulasi V1.0.1](https://github.com/H-Rifki/Hornet-Theme/raw/V1.0.5/docs/V1.0.1/Hornet-Preview.mp4)** · [8 gambar HD](docs/V1.0.1/Hornet-8-Paparan.zip) · [Muat turun V1.0.5](https://github.com/H-Rifki/Hornet-Theme/releases/tag/V1.0.5) · [Pemasangan SSH](#pemasangan-ssh)

## Total usage · V1.0.5

**All Time** memaparkan jumlah muat turun dan muat naik vnStat 2 untuk peranti WAN aktif. Tema membaca ringkasan setiap 60 saat ketika Overview dibuka. Rekod merentasi reboot bergantung pada pangkalan data vnStat yang disimpan dalam storan kekal. Semak tarikh rekod dan status vnstatd jika data lama. Tema tidak memasang vnStat, menukar tetapan atau menulis ke pangkalan datanya.

**Current Session** memaparkan kaunter semasa. Kelajuan Mbps sentiasa menggunakan bacaan langsung. Jika rekod tiada, All Time memaparkan tanda —. Pilihan tarikh menggunakan sejarah separa pelayar.

## Live Ping dan bar isyarat · V1.0.4

| Overview | Performance OFF | Performance ON |
|---|---|---|
| Ping ke 1.1.1.1 | 1 saat | 1 saat |
| Isyarat dan jenis rangkaian | 3 saat | 3 saat |
| Warna dinamik | Aktif | Aktif |
| Animasi denyutan | Ikut tetapan gerakan | Mati |

Semakan berhenti apabila tab tersembunyi dan bersambung apabila dibuka semula. Jika permintaan terdahulu masih berjalan, semakan yang sama dilangkau. Sumber modem mungkin mengemas kini data lebih perlahan.

Ping menggunakan hijau mint (0–30 ms), hijau muda (31–60 ms), kuning (61–100 ms), jingga (101–150 ms) dan merah (>150 ms). Timeout bermaksud tiada balasan ping. Bar kelabu menandakan tiada bacaan sah. Label 3G, 4G, 4G+, 4G+5G, 5G atau 5G SA bergantung pada maklumat modem.

## Performance Mode · V1.0.3

| Fungsi | ON | OFF |
|---|---|---|
| Animasi sarang lebah | Mati | Aktif |
| Cahaya sempadan kad | Mati | Aktif |
| Animasi logo | Mati | Aktif |
| Kesan kabur | Mati | Aktif |
| Live Ping dan bar isyarat | Kekal | Kekal |

Pilih ikon palet → Performance mode → Save. OFF mengembalikan pilihan visual asal. Tetapan animasi individu dan pilihan kurangkan gerakan masih dihormati. Ping 1.1.1.1 / QMI mempunyai suis tersendiri. Tetapan disimpan dalam pelayar pada alamat modem yang sama.

| Performance Mode ON | Performance Mode OFF |
|---|---|
| ![ON](docs/V1.0.3/performance-true.png) | ![OFF](docs/V1.0.3/performance-false.png) |

**Pratonton medan login**

![Ikon pengguna, mangga dan butang paparan kata laluan](docs/V1.0.3/login-fields.png)

## Pratonton Overview V1.0.4

| 4G • LTE | 4G+5G • NSA | 5G • SA |
|---|---|---|
| ![LTE](docs/V1.0.4/lte.png) | ![NSA](docs/V1.0.4/nsa.png) | ![SA](docs/V1.0.4/sa.png) |

Simulasi bar isyarat dan ping. Label mengikut sambungan aktif, bukan senarai band pilihan. Bar menggunakan RSRP LTE bagi NSA jika tersedia. Tiada bacaan dipaparkan sebagai —. Tema tidak mengubah band atau mod modem.

CPU, memori dan suhu hanya dalam Router Status. System dan Temporary files kekal di Storage. Kad Connected devices, CPU load, Memory dan Temperature yang berasingan dibuang termasuk daripada susunan tersimpan.

## Arkib pratonton V1.0.1

| Login | Overview | Router Status | Amaran suhu |
|---|---|---|---|
| [![01-Login](docs/V1.0.1/01-Login.png)](docs/V1.0.1/01-Login.png) | [![02-Overview](docs/V1.0.1/02-Overview.png)](docs/V1.0.1/02-Overview.png) | [![03-Status](docs/V1.0.1/03-Status.png)](docs/V1.0.1/03-Status.png) | [![04-Warning](docs/V1.0.1/04-Warning.png)](docs/V1.0.1/04-Warning.png) |

| Quick actions | Menu | Tetapan | Warna aksen |
|---|---|---|---|
| [![05-Actions](docs/V1.0.1/05-Actions.png)](docs/V1.0.1/05-Actions.png) | [![06-Menu](docs/V1.0.1/06-Menu.png)](docs/V1.0.1/06-Menu.png) | [![07-Settings](docs/V1.0.1/07-Settings.png)](docs/V1.0.1/07-Settings.png) | [![08-Accent](docs/V1.0.1/08-Accent.png)](docs/V1.0.1/08-Accent.png) |

Galeri dan video V1.0.1 di atas ialah simulasi reka bentuk. Nilai, ikon dan susun atur sebenar bergantung pada peranti, versi LuCI dan tetapan. [Lihat gambar gabungan](docs/V1.0.1/Hornet-Detail.png) · [Video MP4 dalam repo](docs/V1.0.1/Hornet-Preview.mp4) · [Sejarah keluaran](CHANGELOG.md) · [Ujian](https://github.com/H-Rifki/Hornet-Theme/actions/workflows/theme-release.yml)

## Ciri tema

- **HORNET THEME** di skrin login. Selepas login, menu sisi dan bar atas menggunakan hostname peranti.
- **Router Status** menggabungkan CPU, memori dan suhu. Warna amaran bermula pada 80% atau 75°C dan kritikal pada 95% atau 85°C. Ini panduan visual tema. Had sebenar bergantung pada perkakasan.
- **Storage** menunjukkan baki dan bar penggunaan sistem serta fail sementara. Bacaan yang tiada ditandakan sebagai tidak tersedia.
- **Quick actions** membuka halaman Backup dan Reboot jika tersedia, serta tetapan tema. Pengesahan kekal di LuCI.
- **Ping** menghantar satu paket ke 1.1.1.1 setiap 1 saat semasa Overview aktif. Sumber isyarat yang disokong ialah telstra-cell status, sampel semasa aw1000-leds atau uqmi melalui network.wwan.device. Matikan Ping 1.1.1.1 / QMI untuk menghentikan semakan ini. Status Online berdasarkan antara muka WAN.
- Latar sarang lebah, ketelusan logo dan animasi boleh dilaras. Download / Upload lebih padat dan graf sehingga empat antara muka dikekalkan.

## Tetapan tema

- Pilih ikon palet pada header atau **System → Hornet Theme** untuk menukar warna, gambar, mod gelap dan ketelusan.
- Dalam **Border Lights**, pilih **All cards** atau satu kad. Laraskan warna, kelajuan 0.25× hingga 5× dan bilangan cahaya 1 hingga 10. Tetapan khusus kad mengatasi tetapan umum.
- Tekan **Customize Overview** di bawah kad terakhir. Seret atau gunakan anak panah. Untuk mendapatkan susunan lalai baharu, tekan **Reset → Save layout**.
- Gambar latar dan pilihan tema disimpan dalam pelayar pada alamat modem yang digunakan. Gunakan **Reset → Save** dalam Theme Settings untuk kembali kepada logo Hornet dan satu cahaya emas.

## Pemasangan SSH

Gunakan SSH root pada OpenWrt dengan LuCI berasaskan ucode, tema sandaran Bootstrap dan akses Internet. Simpan perubahan LuCI sebelum memasang. Pastikan sesi SSH kekal terbuka sehingga LuCI boleh dimuat semula. Pemasang memilih IPK atau APK, menyemak SHA-256 pakej daripada keluaran V1.0.5, mengaktifkan Hornet dan memulakan semula rpcd. APK tidak ditandatangani dan dipasang dengan --allow-untrusted. Jalankan hanya jika anda mempercayai sumber ini.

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

Jika berjaya, terminal memaparkan **Hornet Theme V1.0.5 aktif**. Muat semula LuCI. Jika GitHub timeout, muat turun install.sh, SHA256SUMS dan pakej yang sepadan daripada [keluaran V1.0.5](https://github.com/H-Rifki/Hornet-Theme/releases/tag/V1.0.5), pindahkan ke direktori yang sama di modem dan jalankan `sh install.sh local`. Kemas kini indeks pengurus pakej masih memerlukan akses ke repositori firmware.

Gunakan aset daripada Releases. Pakej lama di akar repo ialah bahan binaan. Pakej V1.0.5 memerlukan LuCI ucode dan belum diuji pada modem fizikal. Jangan pasang pada LuCI lama berasaskan Lua sahaja.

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
