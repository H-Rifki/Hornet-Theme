# Hornet Theme · 1.0.0-r4

Tema LuCI untuk OpenWrt dengan paparan telefon dan desktop, penggunaan WAN, graf trafik 1–60 saat dan susun atur Overview yang boleh diubah.

**Release terkini: [1.0.0-r4](https://github.com/Zairifki/Hornet-Theme/releases/tag/v1.0.0-r4).** Gunakan [panduan SSH r4](#ssh-pasang-r4) di bawah untuk versi terkini.

## Pasang melalui SSH — pemasang r3 (versi terdahulu)

Log masuk ke modem sebagai `root`, salin blok di bawah dan tekan Enter. Modem akan mengambil pakej APK atau IPK yang sesuai terus dari GitHub, memasangnya dan mengaktifkan Hornet. Anda tidak perlu memuat turun atau memindahkan fail secara manual.

```sh
(
  set -e
  umask 077
  f=$(mktemp /tmp/hn.XXXXXX)
  trap 'rm -f "$f"' EXIT
  download() {
    if command -v curl >/dev/null 2>&1; then
      if curl -fL --proto '=https' --proto-redir '=https' --retry 3 --connect-timeout 15 --max-time "$3" -o "$1" "$2"; then
        return 0
      fi
      echo "CURL gagal; mencuba WGET." >&2
    fi
    if command -v wget >/dev/null 2>&1; then
      for attempt in 1 2 3; do
        rm -f "$1"
        if wget -T 30 -O "$1" "$2"; then return 0; fi
        sleep 2
      done
    fi
    rm -f "$1"
    echo "Download gagal. Semak sambungan GitHub, DNS dan proxy." >&2
    return 1
  }
  download "$f" 'https://raw.githubusercontent.com/Zairifki/Hornet-Theme/main/install.sh' 180
  echo "f1135f02275936c94ddfe8783786e2c1e16e4da4f6cfc516a31f12f356e42e14  $f" | sha256sum -c -
  sh "$f"
)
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

## Release r4

[Release r4](https://github.com/Zairifki/Hornet-Theme/releases/tag/v1.0.0-r4) ialah GitHub Latest Release atas permintaan pemilik projek selepas menggunakan tema ini. Pemasang automatik di atas kekal pada r3. Pada satu AW1000, CURL berjaya memuat turun IPK r4, SHA256 sepadan dan OPKG berjaya menaik taraf r3 ke r4. Ujian paparan dan keserasian penuh belum disahkan. Keserasian dan rollback pada semua peranti belum disahkan; simpan sandaran dan pastikan akses SSH serta tema alternatif berfungsi.

### SSH: pasang r4

Pastikan akses SSH, tema Bootstrap, sandaran konfigurasi dan ruang mencukupi. APK tidak ditandatangani; jalankan blok ini untuk APK hanya jika mempercayai sumber dan menerima risiko `--allow-untrusted` bagi fail tempatan yang disahkan checksum. Blok tidak mengaktifkan tema secara eksplisit. Jika dependency belum tersedia, semak feed sepadan dengan firmware; jangan paksa pemasangan.

```sh
(
  set -e
  umask 077
  test "$(id -u)" = 0
  test -r /usr/share/ucode/luci/template/themes/bootstrap/header.ut
  test -d /www/luci-static/bootstrap
  d=$(mktemp -d /tmp/hornet.XXXXXX)
  trap 'rm -rf "$d"' EXIT
  cd "$d"
  download() {
    if command -v curl >/dev/null 2>&1; then
      if curl -fL --proto '=https' --proto-redir '=https' --retry 3 --connect-timeout 15 --max-time "$3" -o "$1" "$2"; then
        return 0
      fi
      echo "CURL gagal; mencuba WGET." >&2
    fi
    if command -v wget >/dev/null 2>&1; then
      for attempt in 1 2 3; do
        rm -f "$1"
        if wget -T 30 -O "$1" "$2"; then return 0; fi
        sleep 2
      done
    fi
    rm -f "$1"
    echo "Download gagal. Semak sambungan GitHub, DNS dan proxy." >&2
    return 1
  }
  if command -v opkg >/dev/null 2>&1 && ! command -v apk >/dev/null 2>&1; then
    pm=opkg
    f='luci-theme-hornet_1.0.0-r4_all.ipk'
    hash='7bf6826cd6d8ca672d391e464b4a0fedd1c4132fc9afbcbe3c4e870c972ebf7a'
  elif command -v apk >/dev/null 2>&1 && ! command -v opkg >/dev/null 2>&1; then
    pm=apk
    f='luci-theme-hornet-1.0.0-r4.apk'
    hash='ae42dfaa017cc5d5c5aad08f9f68f7d826f1cfc0ec5efff56e187c98c4ff2111'
  else
    echo "Pengurus pakej tidak jelas; hentikan dan semak firmware." >&2
    exit 1
  fi
  download "$f" "https://github.com/Zairifki/Hornet-Theme/releases/download/v1.0.0-r4/$f" 180
  printf '%s  %s\n' "$hash" "$f" | sha256sum -c -
  if [ "$pm" = opkg ]; then
    opkg install "./$f"
  else
    apk add --allow-untrusted "./$f"
  fi
)
```

Selepas pemasangan, pilih Hornet melalui LuCI → System → System → Language and Style. Kekalkan sesi SSH sehingga LuCI berfungsi. Jika paparan gagal, kembali ke Bootstrap menggunakan panduan di atas.

### Jika WGET timeout

Pada AW1000 yang diuji, `wget` ialah pautan ke `uclient-fetch`. CURL berjaya mencapai GitHub dan aset release walaupun WGET timeout. Panduan ini memilih CURL dahulu dengan retry dan menggunakan WGET sebagai fallback. Ini tidak membuktikan bug dalam uclient-fetch atau membaiki downloader OPKG secara sistem. Jangan ubah symlink WGET, DNS atau Passwall2 semata-mata kerana masalah ini. Jika kedua-dua downloader gagal, semak rangkaian atau pindahkan fail secara manual dan sahkan SHA256 sebelum pemasangan.
