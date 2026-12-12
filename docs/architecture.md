# Arsitektur Unbound Web Manager

Dokumen ini menjelaskan struktur aplikasi dan batas aman perubahan konfigurasi. Aplikasi ditujukan untuk Ubuntu Server dengan systemd.

## Komponen

| Lokasi | Tanggung jawab |
|---|---|
| `public/` | Halaman PHP, API terautentikasi, JavaScript, Tailwind CSS hasil build, Chart.js, dan aset ikon lokal. |
| `app/` | Bootstrap sesi dan database, fungsi domain, layout, validasi, dan pembungkus proses sistem. |
| `bin/manage.py` | Daftar operasi administratif yang diizinkan. Helper dijalankan sebagai root melalui sudoers dengan argumen tetap dan validasi input. |
| `bin/monitor.py` | Pengumpulan metrik sistem dan resolver untuk dashboard. |
| `bin/worker.php` | Pekerjaan terjadwal aplikasi. |
| `database/schema.sql` | Skema dan migrasi database aplikasi. |
| `install.sh`, `update.sh` | Instalasi awal dan pembaruan Ubuntu. |
| `unbound.conf.example` | Contoh konfigurasi dasar. Tinjau alamat interface, ACL, trust anchor, root hints, dan kontrol sebelum dipakai. |

PHP menangani UI dan sesi admin. Operasi privileged tidak dijalankan langsung oleh PHP: API meneruskan operasi bernama ke `unbound-web-manage`; helper memvalidasi file, memakai file sementara, memeriksa konfigurasi dengan `unbound-checkconf`, dan baru menerapkan perubahan yang lolos pemeriksaan.

Bootstrap mengatur zona waktu PHP ke `Asia/Jakarta` dan setiap koneksi MySQL menetapkan zona waktu sesi ke UTC+7. Ini menjaga fungsi tanggal SQL (`NOW()`, `FROM_UNIXTIME()`, dan `UNIX_TIMESTAMP()`) tetap sejalan dengan waktu aplikasi meskipun MySQL berjalan dengan zona waktu sistem berbeda.

## Tampilan dan aset

Tailwind CSS sudah dibangun ke `public/assets/utilities.css`. JavaScript aplikasi tidak memakai framework. Font Awesome Free 6.7.2 Solid disimpan di `public/assets/fontawesome/`; Chart.js dan skrip tema juga lokal. Halaman memuat aset dari origin panel tanpa CDN. Sidebar, header, kartu, tema, dan drawer mobile mengikuti pola visual [TailAdmin Free](https://github.com/TailAdmin/tailadmin-free-tailwind-dashboard-template), dengan markup PHP dan vanilla JavaScript aplikasi ini.

Untuk memperbarui ikon, sertakan ulang CSS, font WOFF2/TTF, dan lisensi Font Awesome Free. Jangan mengubah URL font relatif di CSS tanpa menyesuaikan lokasi `webfonts/`.

## Monitoring

Dashboard membaca sampel worker lokal setiap detik dan membatasi jendela live ke 30 detik. Chart.js lokal merender grafik RX/TX multi-axis, distribusi tipe kueri dan kode respons, serta komposisi cache, memori, dan disk. CPU dan memori menampilkan tren serta progress bar animasi. Halaman **Last 30 Days** menyimpan CPU, memori, total reply/query, serta rata-rata QPS di `monitoring_history` ke MySQL sekali per menit dan mempertahankan rolling 30 hari. Data grafik historis diagregasi per 15 menit untuk membatasi ukuran respons. Grafik menyesuaikan rentang sumbu X ke sampel yang tersedia; pada riwayat bulanan sumbu tanggal menampilkan hari, sementara rentang satu hari memakai label waktu lokal dengan interval 5 jam di desktop dan 12 jam di ponsel. Data tetap tersimpan saat host reboot atau mati; tidak ada sampel baru ketika host mati, dan koleksi berjalan lagi setelah `unbound-web-monitor.service` start saat boot. Data DNS dapat tidak tersedia bila Unbound mati, kontrol belum dikonfigurasi, atau statistik tidak dapat dibaca; metrik host tetap dapat tampil. Bahasa UI default adalah English, dengan Bahasa Indonesia sebagai opsi. Ekspor Zabbix memakai helper terpisah dan dijelaskan di [zabbix.md](zabbix.md).

## Keamanan konfigurasi

- Batasi akses panel HTTPS ke jaringan administrasi atau VPN.
- Batasi `access-control` Unbound hanya ke loopback dan subnet klien yang dipercaya.
- Perubahan file melalui editor memerlukan revision hash yang sama dengan saat file dibuka.
- Helper memvalidasi sintaks Unbound sebelum mengganti file aktif; file lama dipulihkan bila reload gagal.
- Include yang diedit panel harus berada di bawah `/etc/unbound` dan dimiliki root.
- Setiap perubahan jaringan perlu diuji dari klien yang benar-benar dilayani.

## DNS terenkripsi

Panel menyediakan listener DoT untuk klien melalui TCP/TLS. Listener memerlukan sertifikat dan key yang cocok, interface yang dapat dijangkau, firewall, dan ACL klien yang benar. Installer pembaruan menghapus listener DoH lama dari konfigurasi server dan menyimpan salinannya di `/var/backups/unbound-web/`.

Username panel tetap `admin`. Pemasangan awal dan migrasi mewajibkan password diganti sebelum fitur panel dapat digunakan. Penggantian password dari sesi login tidak meminta password lama.

Unbound mendukung forwarding upstream DoT melalui `forward-zone`, `forward-tls-upstream: yes`, dan alamat upstream dengan port 853 serta nama TLS. Contoh upstream Google, Cloudflare, dan OpenDNS tersedia di `unbound.conf.example`.

Listener DoT menerima koneksi dari klien; forwarder DoT mengirim kueri keluar. Keduanya merupakan pengaturan terpisah.

## Pemulihan

Sebelum mengubah `/etc/unbound/unbound.conf`, simpan salinan konfigurasi beserta include yang dirujuk. Periksa sintaks menggunakan:

```bash
sudo unbound-checkconf /etc/unbound/unbound.conf
sudo systemctl status unbound --no-pager
sudo journalctl -u unbound -n 100 --no-pager
```

Pada pemasangan panel baru, `install.sh` memasang `unbound` dan `unbound-anchor`, mengatur timezone host ke Asia/Jakarta, mempertahankan daemon NTP yang sudah aktif (`chrony` atau `systemd-timesyncd`), atau memasang `chrony` sebagai fallback jika tidak ada daemon aktif atau timesyncd gagal start. Menjalankan ulang `install.sh` pada panel terpasang mengaktifkan backup-first repair mode; akun, database, dan konfigurasi operator dipertahankan. Installer menyiapkan trust anchor dan mengaktifkan validasi DNSSEC ketat pada pemasangan pertama, serta memastikan daemon NTP aktif tanpa mensyaratkan status sinkron segera setelah aktivasi. `update.sh` mengambil dan memverifikasi checkout `main` terbaru sebelum menjalankan repair/update. Pembaruan panel tidak memaksa ulang pengaturan DNSSEC. Installer tidak menggantikan config Unbound host yang sudah ada. Gunakan contoh repo sebagai acuan, sesuaikan alamat server dan ACL, lalu validasi sebelum mengaktifkan.

Grafik tipe kueri dan kode respons membutuhkan `extended-statistics: yes` pada konfigurasi efektif Unbound. Dashboard menawarkan aktivasi yang mencadangkan konfigurasi ke `/var/backups/unbound-web/`, memvalidasi hasil, lalu menerapkan perubahan dan mengembalikan konfigurasi jika reload gagal. Collector menyimpan counter numerik dari `unbound-control stats_noreset`. Riwayat **Last 30 Days** menyajikan satu grafik per section dan ringkasan nilai terbaru.

Sidebar dashboard dapat diciutkan menjadi rail ikon pada desktop dan preferensinya tersimpan di browser. Pada tablet/ponsel, sidebar tampil sebagai drawer dengan tombol tutup, backdrop, dukungan Escape, dan pembatas fokus keyboard.
