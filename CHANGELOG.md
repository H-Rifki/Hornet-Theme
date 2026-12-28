# Hornet Theme

## V1.0.5

- All Time sebagai pilihan lalai. Jumlah penggunaan WAN daripada vnStat 2 dengan masa rekod terakhir dan amaran rekod lama.
- Current Session dan kelajuan langsung dikekalkan. Tiada perubahan kepada pangkalan data modem.
- Memerlukan vnStat 2 dengan rekod WAN dalam storan kekal untuk jumlah merentasi reboot.

## V1.0.4

- Live Ping setiap 1 saat, bar isyarat dan rangkaian setiap 3 saat semasa Overview kelihatan. Sela sama untuk Performance ON dan OFF.
- Lima bar dan warna dinamik mengikut kualiti isyarat dan ping. Performance ON mematikan animasi denyutan.
- Bacaan ping dan modem berjalan berasingan. Permintaan yang belum selesai tidak diulang.
- Tetapan Ping 1.1.1.1 / QMI kekal tersedia. Paparan bergantung pada data modem. Ujian simulasi sahaja.

## V1.0.3

- Performance Mode hanya mengawal kesan visual. Jadual ON/OFF dalam Theme Settings menunjukkan empat kesan dan menyerlahkan pilihan semasa.
- Live Ping dan bar isyarat kekal aktif selagi suis Ping 1.1.1.1 / QMI dihidupkan.
- Ikon pengguna dan mangga pada borang login. Butang mata tetap tersedia.
- Untuk LuCI ucode. APK tidak ditandatangani. Ujian pelayar menggunakan simulasi, belum diuji pada modem fizikal.

## V1.0.2

- Lima bar isyarat di sebelah Ping. Label 4G, 4G+5G atau 5G mengikut laporan modem yang disokong.
- Buang kad Connected devices, CPU load, Memory dan Temperature yang berasingan daripada Overview serta Customize Overview. Susunan lama ditapis tanpa perlu reset.
- Ujian Chromium menggunakan data simulasi. Sokongan bacaan Byte-Ultra belum disahkan pada perkakasan. Memerlukan LuCI ucode. Pakej APK tidak ditandatangani.

## V1.0.1

[Tonton pratonton simulasi](https://github.com/H-Rifki/Hornet-Theme/releases/download/V1.0.1/Hornet-Preview.mp4) · [Galeri dan panduan pemasangan](https://github.com/H-Rifki/Hornet-Theme/tree/V1.0.1#readme)

- Logo emas, latar sarang lebah, hostname pengguna dan login HORNET THEME.
- Kad Router Status, Storage, Quick actions dan Download / Upload yang lebih padat.
- Tetapan animasi dan Performance mode. Ping ke 1.1.1.1 setiap 15 saat semasa Overview aktif boleh dimatikan. QMI bergantung pada sokongan modem.
- Untuk LuCI ucode. APK tidak ditandatangani. Ujian pelayar menggunakan simulasi. Belum diuji pada perkakasan sebenar.

## 1.0.0-r6 · 22 Disember 2026

- Susunan Overview r5 kekal. Kad Download / Upload di atas menunjukkan WAN utama, kelajuan semasa dalam Mbps, jumlah setiap arah dan **Total usage** tanpa graf mini.
- **Current Session** menggunakan kaunter peranti WAN sejak kaunter bermula atau ditetapkan semula. Pilihan Today, Yesterday, This Week, This Month dan Custom Date menggunakan rekod setempat yang terhad kepada bacaan semasa Overview aktif. Tempoh tanpa rekod dipaparkan sebagai —. Rekod ini tidak sesuai untuk pengiraan bil.
- **Network traffic** mempunyai garisan melengkung emas dan turquoise, isian beransur pudar serta bacaan Mbps. Dua skala berasingan membolehkan kelajuan kecil dilihat. Bandingkan nombor Mbps untuk mengetahui perbezaan kelajuan.
- Pilih **Auto**, **Manual**, **Multi-interface** sehingga empat graf atau **All WAN** untuk jumlah sambungan WAN yang dikesan. Peranti L3 sama dikira sekali. Semak nama sambungan yang dipaparkan jika menggunakan VPN atau konfigurasi tersuai.
- Menu masa menawarkan 10s, **30s** (lalai), 1m, 5m dan 15m. Pelayar mengingati pilihan masa. Data dikemas kini setiap saat semasa halaman aktif, dengan tempoh graf berkembang mengikut data yang tersedia.
- Footer halaman dan log masuk memaparkan **Powered by** diikuti nama, versi dan revisi firmware jika tersedia. Maklumat branch LuCI dibuang.

[Panduan SSH](https://github.com/H-Rifki/Hornet-Theme#pemasangan-ssh) · [Rekod pembangunan](https://github.com/H-Rifki/Hornet-Theme/blob/main/DEVELOPMENT.md)

APK tidak ditandatangani. Ujian menggunakan simulasi dalam Chromium. Pemasangan pada AW1000 sebenar belum disahkan.

## 1.0.0-r5 · 22 Disember 2026

### Apa yang baharu

- Buka **Theme Settings** melalui ikon palet di sebelah mod gelap atau **System → Hornet Theme**. Hanya **Customize Overview** berada di bawah Overview.
- Pilih warna aksen melalui palet atau kod HEX. Gunakan logo Hornet asal atau pilih gambar JPEG, PNG atau WebP sehingga 10 MB. Hidupkan atau matikan panel lut sinar dan laraskan tahapnya dari 0 hingga 100%.
- **Border Lights** menyediakan pratonton langsung, suis animasi, warna bebas, kelajuan 0.25× hingga 5× dan 1 hingga 10 cahaya setiap kad. Lalainya satu cahaya emas pada 1×. Pilih **All cards** atau nama kad. Tetapan khusus kad diutamakan sehingga anda memilih **Use global settings** atau **Clear card overrides**.
- Susunan lalai ialah Download / Upload → System information → Interfaces → Connected devices → CPU load → Network traffic → Memory → Wireless. Seret pemegang atau gunakan anak panah untuk menyusun semula. Animasi menghormati pilihan kurangkan gerakan pada peranti.
- Susunan tersuai terdahulu dikekalkan. Pilih **Reset → Save layout** untuk menggunakan susunan baharu. Enam kad tambahan dan pratetap r4 masih tersedia.
- Bahagian bawah memaparkan versi LuCI dan firmware yang dilaporkan oleh sistem termasuk revisi jika tersedia.

### Sebelum memasang

Tetapan dan gambar latar disimpan dalam pelayar bagi alamat modem tersebut. Memadam data laman turut memadam pilihan ini. APK tidak ditandatangani. Ujian menggunakan data simulasi dalam Chromium. Pemasangan pada AW1000 sebenar belum disahkan.

[Panduan pemasangan](https://github.com/H-Rifki/Hornet-Theme#pemasangan-ssh) · [Rekod pembangunan](https://github.com/H-Rifki/Hornet-Theme/blob/main/DEVELOPMENT.md)

## 1.0.0-r4

Pratetap dashboard, pilihan kad, sehingga empat graf trafik dan maklumat antara muka rangkaian.

## 1.0.0-r3

Tema Hornet dengan logo asal, paparan responsif dan pakej IPK serta APK.
