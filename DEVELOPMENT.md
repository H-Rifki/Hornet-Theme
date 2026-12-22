# Rekod pembangunan Hornet Theme

## 1.0.0-r6 · 22 Disember 2026

Asas [r5](https://github.com/H-Rifki/Hornet-Theme/commit/88aee1054b034503f20ef07fec2e3682cb52b7b7). Susunan kad dan pilihan tema kekal. Kod dan skrip binaan disimpan bersama keluaran.

1. Dalam dashboard-src/www/luci-static/hornet/hornet.js, fungsi summary menggunakan nilai rx_bytes dan tx_bytes daripada peranti WAN utama. Kadar Mbps ialah perubahan bait × 0.008 dibahagi tempoh dalam milisaat. Jika kaunter turun, titik pertama sesi seterusnya tidak mempunyai kadar.
2. Sejarah penggunaan mengumpulkan perbezaan kaunter bagi sampel bersebelahan pada hari yang sama, sela kurang empat saat dan peranti yang sama. Hari mengikut waktu pelayar. Minggu bermula Isnin. Custom Date memilih satu tarikh. Pelayar menyimpan sehingga 366 hari yang mempunyai rekod bagi setiap peranti, biasanya setiap 15 saat dan semasa halaman disembunyikan. Padam data laman untuk memadam rekod. Tiada perkhidmatan atau tulisan berkala pada storan modem ditambah.
3. Satu kitaran bacaan sesaat dikongsi oleh ringkasan dan graf. Set peranti mengelakkan RPC berulang. All WAN memilih sambungan aktif berdasarkan nama WAN atau laluan lalai, menapis nama LAN dan protokol terowong lazim, kemudian menyatukan nama peranti L3 yang sama. Ini anggaran bagi konfigurasi kompleks seperti VLAN bersarang, peranti bertindan atau VPN bernama khas. Semak senarai sambungan. Mod manual memilih antara muka logik LuCI.
4. Graf menyimpan sehingga 930 sampel dalam memori untuk 15 minit terkini, mengumpulkan purata mengikut masa dan melukis lengkung SVG. Data graf bermula semula ketika halaman dimuat semula. Tempoh, mod serta pilihan manual disimpan dalam hornet.seconds, hornet.mode dan hornet.manual. Ringkasan atas kekal pada WAN utama apabila pengguna menukar graf.
5. Semak footer.ut pada log masuk dan halaman biasa. Gunakan versi daripada LuCI tanpa teks branch atau nombor firmware tetap.
6. Jalankan arahan binaan di bawah serta python3 tests/installer.py. Ujian pelayar merangkumi pilihan tempoh, empat mod, penapisan VPN dan alias WAN, sejarah kosong, kad r5, skrin telefon dan desktop. Ujian pemasang menggunakan perintah pengganti dalam direktori sementara untuk opkg dan apk serta penolakan checksum salah. GitHub Actions [theme-r6.yml](.github/workflows/theme-r6.yml) membina pakej dan menerbitkan nota daripada CHANGELOG.md pada main. Semak aset keluaran dan uji pada perkakasan sebelum penggunaan meluas.

## 1.0.0-r5 · 22 Disember 2026

1. Sumber r4 diambil daripada tag [v1.0.0-r4](https://github.com/H-Rifki/Hornet-Theme/tree/v1.0.0-r4), komit 2ddece3. Binaan IPK r4 tempatan sepadan dengan SHA-256 keluaran asal `7bf6826cd6d8ca672d391e464b4a0fedd1c4132fc9afbcbe3c4e870c972ebf7a`.
2. Kekalkan IPK r3 dalam akar repositori sebagai asas yang disemak melalui SHA-256. Skrip mengekstrak aset asal termasuk logo, shell LuCI dan skrip pemasangan. Fail dalam `dashboard-src/` menggantikan fail yang sepadan. Jangan gunakan pakej r3 untuk memasang r5.
3. Edit `www/luci-static/hornet/hornet.js` dan `hornet.css` di dalam direktori sumber. Pautan System dan ikon palet berkongsi dialog. Footer menggunakan objek version daripada LuCI. Tiada nombor firmware dikodkan dalam tema.
4. `hornet.layout.2` menyimpan susunan. Susunan lalai lama dikenal pasti sebelum penukaran. `hornet.theme.1` menyimpan warna, imej JPEG yang dikecilkan sehingga 1440 piksel pada sisi terpanjang, ketelusan dan cahaya. Mod gelap menggunakan tetapan shell. Pilihan disimpan dalam pelayar bagi setiap origin. Tiada gambar dihantar ke modem.
5. Cahaya bergerak pada laluan CSS mengikut bucu kad. Satu pusingan pada 1× mengambil 13 saat. Bilangan maksimum ialah 10 per kad Overview. Kawalan navigasi menggunakan satu cahaya bagi mengurangkan beban. Pengguna yang memilih reduced motion mendapat paparan statik.
6. Jalankan ujian tempatan dan [semak GitHub Actions](https://github.com/H-Rifki/Hornet-Theme/actions/workflows/theme-r6.yml). Cabang pembangunan hanya membina artifak. Pada main, selepas ujian berjaya, kerja release menerbitkan IPK, APK, SHA256SUMS dan pemasang mengikut versi. Nota keluaran diambil daripada CHANGELOG.md.

## Bina semula

Gunakan salinan kerja bersih, Python 3.12, Node.js 22, Docker dan direktori candidate yang belum wujud.

```sh
set -eu
node --check dashboard-src/www/luci-static/hornet/hornet.js
node tests/dashboard.test.cjs dashboard-src/www/luci-static/hornet/hornet.js
python3 scripts/build-dashboard.py
sh -n install.sh
npm install --no-save --ignore-scripts playwright@1.56.1
npx playwright install --with-deps chromium
node tests/browser.test.cjs candidate/root
docker run --rm -v "$PWD:/work" -w /work alpine:3.23 sh scripts/build-apk.sh candidate
(cd candidate && sha256sum -c SHA256SUMS)
```

Ujian menggunakan data RPC simulasi, lebar 320, 390 dan 1280 piksel, susunan lama, had graf, data rosak atau tiada, seretan, anak panah, pilihan gambar serta simpan dan batal. Tangkapan skrin ujian terdapat dalam candidate/screenshots.

## Sebelum keluaran seterusnya

- Buka cabang pembangunan daripada main. Ubah nombor versi pada header.ut, usr/share/hornet/version, kedua-dua skrip binaan, pemasang dan aliran kerja. Semak pencetus cabang, nama artifak, tag dan sempadan nota keluaran.
- Tambah entri terkini di atas CHANGELOG.md. Kemas kini README termasuk SHA-256 pemasang. Kekalkan hash asas r3 melainkan proses binaan turut ditukar.
- Semak selepas pemasangan dan naik taraf pada peranti ujian opkg dan apk. Uji log masuk, pilihan tema, kekekalan tetapan selepas muat semula, mod cerah dan gelap, penggunaan CPU pada 10 cahaya, versi footer dan pemulihan Bootstrap. Ujian perkakasan ini masih belum disahkan untuk r5.
- Pastikan keempat-empat aset tersedia di GitHub Releases. Jangan timpa tag yang telah diterbitkan. Rekod pembetulan pada versi seterusnya.
