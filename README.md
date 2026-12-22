# Hornet Theme · 1.0.0-r5

Tema LuCI untuk OpenWrt dengan Overview yang boleh disusun, latar pilihan pengguna dan cahaya bergerak di tepi kad.

**[Muat turun r5](https://github.com/H-Rifki/Hornet-Theme/releases/tag/v1.0.0-r5)** · [Changelog](CHANGELOG.md) · [Rekod kerja dan cara membina](DEVELOPMENT.md) · [Ujian GitHub Actions](https://github.com/H-Rifki/Hornet-Theme/actions/workflows/theme-r5.yml)

## Baharu dalam r5

- Pilih ikon palet pada header atau **System → Hornet Theme** untuk menukar warna, gambar, mod gelap dan ketelusan.
- Dalam **Border Lights**, pilih **All cards** atau satu kad. Laraskan warna, kelajuan 0.25× hingga 5× dan bilangan cahaya 1 hingga 10. Tetapan khusus kad mengatasi tetapan umum.
- Tekan **Customize Overview** di bawah kad terakhir. Seret atau gunakan anak panah. Untuk mendapatkan susunan lalai baharu, tekan **Reset → Save layout**.
- Gambar latar dan pilihan tema disimpan dalam pelayar pada alamat modem yang digunakan. Gunakan **Reset → Save** dalam Theme Settings untuk kembali kepada logo Hornet dan satu cahaya emas.

## Pemasangan SSH

Gunakan SSH root pada OpenWrt dengan LuCI berasaskan ucode, tema sandaran Bootstrap dan akses Internet. Simpan perubahan LuCI sebelum memasang. Pastikan sesi SSH kekal terbuka sehingga LuCI boleh dimuat semula. Pemasang memilih IPK atau APK, menyemak SHA-256 pakej daripada keluaran r5, mengaktifkan Hornet dan memulakan semula rpcd. APK tidak ditandatangani dan dipasang dengan --allow-untrusted. Jalankan hanya jika anda mempercayai sumber ini.

```sh
(
  set -eu
  umask 077
  f=$(mktemp /tmp/hornet-install.XXXXXX)
  trap 'rm -f "$f"' EXIT
  url=https://github.com/H-Rifki/Hornet-Theme/releases/download/v1.0.0-r5/install.sh
  if ! command -v curl >/dev/null || ! curl -fsSL --proto '=https' --retry 3 --connect-timeout 15 --max-time 180 -o "$f" "$url"; then
    wget -T 30 -O "$f" "$url"
  fi
  printf '%s  %s\n' 'a09ff82bd40f12662aa47589ea05017d879c941bb99477e51129f5e04cd67152' "$f" | sha256sum -c -
  sh "$f"
)
```

Jika berjaya, terminal memaparkan **Hornet Theme 1.0.0-r5 aktif**. Muat semula LuCI. Jika GitHub timeout, muat turun install.sh, SHA256SUMS dan pakej yang sepadan daripada [keluaran r5](https://github.com/H-Rifki/Hornet-Theme/releases/tag/v1.0.0-r5), pindahkan ke direktori yang sama di modem dan jalankan `sh install.sh local`. Kemas kini indeks pengurus pakej masih memerlukan akses ke repositori firmware.

Fail IPK dan APK r3 di akar repositori ialah arkib lama untuk pembangunan. Pilih aset **Releases** bagi pemasangan r5. [Keluaran r4](https://github.com/H-Rifki/Hornet-Theme/releases/tag/v1.0.0-r4) masih tersedia.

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
