# Unbound Web Manager

## Minimum Server :
- OS : Ubuntu Server 22.04 LTS (jammy)
- CPU : 4 Core / 4vCore
- Ram : 4GiB
- Disk : 40Gib

Panel untuk monitor dan kontrol Unbound di Ubuntu Server 22.04 LTS. Login diperlukan untuk membuka panel.

[Instalasi](#instalasi-awal) · [Pembaruan](#pembaruan) · [Fitur](#fitur) · [Blocklist dan Whitelist](#blocklist-dan-whitelist) · [Screenshot](#screenshot) · [Dukungan](#dukungan)

Dokumentasi proyek: [Arsitektur dan batas fitur](docs/architecture.md), [operasi Unbound](docs/unbound-operations.md), dan [metrik Zabbix](docs/zabbix.md).
Aturan pengembangan dan spesifikasi produk: [AGENTS.md](AGENTS.md).

Logo aplikasi dan favicon berasal dari gambar statis di `public/assets/img/`; tidak ada pengaturan atau upload logo dari panel. Logo dipakai bersama oleh sidebar, header mobile, dan halaman autentikasi.

## Instalasi awal

### Dependensi

- **Server.** Ubuntu 22.04 LTS dengan systemd, akses `sudo`, Unbound, serta koneksi ke APT dan GitHub.
- **Dipasang oleh installer.** Nginx, MySQL 8, PHP 8.4 CLI/FPM dengan PDO MySQL, OpenSSL, dan Argon2id, serta Git, Python 3, curl, rsync, cron, iproute2, dan dnsperf. Installer menambahkan PPA Ondřej jika PHP 8.4 belum tersedia.
- **Dipasang oleh installer.** Unbound dan `unbound-anchor` (jika belum ada) bersama dependensi panel.
- **Opsional.** UFW untuk Firewall, dan Zabbix Agent atau Agent 2 untuk ekspor metrik.

### Perilaku waktu dan DNSSEC

Installer mengatur timezone sistem ke **Asia/Jakarta (WIB, UTC+7)** dan mempertahankan layanan NTP yang sudah aktif (`chrony` atau `systemd-timesyncd`). Jika keduanya tidak aktif, installer mengaktifkan `chrony` dan memakai fallback bila provider utama gagal. Sinkronisasi jam dapat memerlukan waktu setelah daemon aktif. Menjalankan ulang `install.sh` pada panel yang sudah terpasang masuk ke mode perbaikan dengan backup dan rollback, sambil mempertahankan akun, database, serta konfigurasi operator. Pada pemasangan panel pertama, installer menyiapkan trust anchor dan mengaktifkan validasi DNSSEC ketat di Unbound. Pembaruan panel mempertahankan pilihan konfigurasi DNSSEC yang sudah ada.

### Siapkan Unbound (opsional sebelum instalasi panel)

```bash
sudo apt update &&
sudo apt install -y git unbound unbound-anchor &&
sudo systemctl enable --now unbound &&
sudo unbound-checkconf /etc/unbound/unbound.conf
```

Lewati langkah ini bila ingin installer memasang Unbound. Gunakan [unbound.conf.example](unbound.conf.example) sebagai acuan dan sesuaikan IP, ACL, serta ukuran cache. Contoh memakai upstream DoT Google, Cloudflare, dan OpenDNS pada TCP 853. DNSSEC menggunakan validator ketat dan trust anchor `/var/lib/unbound/root.key`. Installer tidak menimpa konfigurasi host yang sudah ada. Periksa file root hints dan sertifikat kontrol yang dirujuk contoh; aktifkan `remote-control` lokal agar panel dapat membaca statistik DNS.

### Pasang panel web

```bash
cd ~ &&
git clone --branch main https://github.com/ekiguistian/Unbound_DNS_Web-Manager.git &&
cd Unbound_DNS_Web-Manager &&
sudo bash ./install.sh
```

Masukkan email pemulihan saat diminta, lalu buka URL HTTPS dan login dengan akun awal yang ditampilkan. Untuk instalasi noninteraktif, isi `RECOVERY_EMAIL` melalui environment. Panel memakai TCP 443 dan sertifikat HTTPS self-signed. Gunakan `WEB_HOST` jika perlu menentukan alamat panel sendiri.

### Jika unduhan paket PHP gagal dengan HTTP 503

Jika PPA Ondřej mengembalikan `503 Service Unavailable` saat mengunduh paket PHP 8.4 dan installer berhenti dengan `exit 100`, jalankan kembali dari folder repo:

```bash
sudo apt-get update && sudo bash ./install.sh
```

Jika pesan `503` masih muncul, tunggu beberapa menit lalu ulangi perintah yang sama.

## Pembaruan

Panel menghitung versi dari riwayat utama `main` mulai **1.0.30**. Setiap commit baru di jalur itu menambah angka terakhir versi satu kali. MySQL menyimpan versi, hash lengkap, serta waktu pengecekan dan pemasangan.

### Lewat panel

Buka **Pembaruan → Cek pembaruan**, periksa versi dan hash, lalu pilih **Pasang pembaruan**. Panel mengambil commit dari GitHub ke `/opt/www/unbound-web/.updates/` dan menjalankan `update.sh` melalui systemd. Jika gagal, cek `sudo journalctl -u unbound-web-update -n 50`.

### Manual lewat terminal

Perbarui checkout lokal, lalu jalankan `update.sh`. Script mengambil dan memverifikasi `main` terbaru sebelum memasang. Contoh:

```bash
cd ~/Unbound_DNS_Web-Manager &&
git switch main &&
git pull --ff-only origin main &&
sudo bash ./update.sh
```

Pembaruan membuat cadangan aplikasi, konfigurasi sistem, jadwal cron, helper root, dan database sebelum migrasi. Jika pembaruan gagal, installer memulihkan cadangan dan melaporkan setiap langkah rollback yang tidak berhasil; cadangan tetap disimpan di `/var/backups/unbound-web/updates/`. Pembaruan berjalan tanpa meminta email. Menjalankan ulang `install.sh` pada panel terpasang memakai mode perbaikan yang sama. Akun, database, dan konfigurasi operator tetap dipertahankan.

## Fitur

| Menu | Fungsi |
|---|---|
| **Monitor** | Sampel live diperbarui setiap detik dan grafik live dibatasi ke 30 detik terakhir. Tren mencakup QPS, cache, latensi, CPU, RAM, disk, trafik interface, total kueri/jawaban, dan load average. Rasio serta komposisi ditampilkan sebagai pie; CPU dan RAM memakai progress bar animasi. Grafik trafik interface memakai multi-axis RX/TX. |
| **Unbound** | Cek, simpan, reload, start/stop, root hints, DNSSEC, dan sertifikat TLS remote-control. Instalasi baru mengaktifkan DNSSEC ketat. Perubahan konfigurasi yang berhasil disimpan ke file dan database. |
| **Interface & Reverse DNS** | Baca interface, zona reverse, dan record PTR yang ditulis di bagian `server:` pada `/etc/unbound/unbound.conf`. Loopback hanya bisa dibaca. IP lain bisa diedit per interface. Perubahan IP me-restart Unbound, sementara perubahan zona dan PTR memakai reload saat layanan aktif. Data tersimpan ke database. |
| **Log langsung** | Baca 40 entri journal terakhir dan ikuti log baru. Pencatatan kueri dan jawaban diatur terpisah. Gunakan **Hentikan log** untuk menutup sesi. |
| **Jadwal / Uji DNS** | Lihat status pemantauan dan jadwal filter. Jalankan satu tes dnsperf dalam satu waktu ke IPv4 privat atau loopback, maksimal 16 klien, 4 thread, dan 1.000 QPS. |
| **Zabbix Agent** | Edit konfigurasi agen atau aktifkan item `unbound.web.metrics` untuk total query, total reply, QPS, dan metrik Linux. Lihat [panduan item dan grafik Zabbix](docs/zabbix.md). |
| **Firewall** | Kelola rule, status, dan reload UFW. Tombol **Aktifkan/Terapkan baseline UFW** menambahkan allow incoming TCP 22, 443, 853 dan TCP/UDP 53, lalu menetapkan incoming deny, outgoing allow, routed deny. Tidak ada deteksi port SSH; rule dan kebijakan yang sudah ada selain kebijakan baseline tetap dipertahankan. |
| **Akun** | Username dikunci ke `admin`. Login pertama dan migrasi akun lama meminta rotasi password; penggantian password dari sesi aktif tidak meminta password lama. Atur email dan SMTP pemulihan serta gunakan OTP untuk pemulihan password. |

Menu **Last 30 Days** menyajikan riwayat CPU, memori, total query, total reply, dan rata-rata QPS. Worker menyimpan satu sampel ringkas per menit ke MySQL dengan retensi rolling 30 hari; grafik mengagregasi data per 15 menit agar respons tetap ringan. Data tersimpan tetap ada setelah reboot, lalu koleksi berlanjut saat layanan monitoring aktif kembali. Ketika server benar-benar mati, tidak ada sampel baru yang dapat diambil. Bahasa default UI adalah English; gunakan pemilih bahasa di header untuk beralih ke Bahasa Indonesia.

Tema **Sistem** mengikuti OS. Pilih **Terang** atau **Gelap** untuk menyimpan pilihan di browser.

UI memakai pola layout sidebar dan header TailAdmin, Tailwind CSS yang dibundel lokal, vanilla JavaScript, Font Awesome Free lokal, dan Chart.js lokal. Panel tidak mengambil stylesheet ikon dari CDN. Tampilan tersedia dalam tema terang, gelap, dan sistem serta menyesuaikan layar ponsel.

### Akun dan pemulihan

Password baru harus 4–12 karakter. Username selalu `admin` dan tidak dapat diubah. Akun bawaan dan akun yang dimigrasikan mewajibkan password baru sebelum membuka fitur panel; setelah login, perubahan password tidak membutuhkan password lama. Di menu **Akun**, simpan email pemulihan dan pengaturan SMTP. Gunakan **STARTTLS** atau **SSL/TLS** untuk SMTP dengan autentikasi. Mode **None** mendukung relay tanpa autentikasi. Klik **Tes SMTP** untuk mengirim pesan tes ke email pemulihan.

Dari halaman masuk, pilih **Lupa password** dan masukkan email pemulihan. Masukkan kode OTP dari email pada browser yang sama dalam 10 menit.

## Blocklist dan Whitelist

### Tambahkan sumber
File sumber bisa menggunakan format txt,json dan csv

1. Buka **Unbound → Blocklist & Whitelist**.
2. Di **Sumber blocklist**, isi nama dan URL HTTPS publik. Sumber mendukung daftar domain, hosts, URL, Adblock, CSV, dan JSON.
3. Isi **URL sumber whitelist** untuk daftar pengecualian dari URL, atau masukkan domain secara langsung di **Whitelist manual**.

### Aktifkan dan sinkronkan filter
- Untuk memuat file whitelist dan blocklist kedalam Konfigurasi server, gunakan tombol masukan blocklist / whitelist, pada bagian bawah control. lalu lakukan sinkronisasi.

- Klik **Sinkronkan sekarang** untuk menerapkan perubahan sumber. Filter aktif juga disinkronkan setiap hari pukul 03.15 waktu server. Tombol **Nonaktifkan** menghapus include untuk filter terkait.

### Contoh URL sumber
Url dibawah juga bisa digunakan sebagai sumber, untuk kebutuhan produksi anda silahkan gunakan sumber yang anda sukai dan sumber terpercaya.

**Whitelist** · [Buka daftar domain Eki Guistian](https://raw.githubusercontent.com/ekiguistian/whitelist-host/refs/heads/main/whitelist-domain.txt)

```text
https://raw.githubusercontent.com/ekiguistian/whitelist-host/refs/heads/main/whitelist-domain.txt
```

**Blocklist** · [Buka daftar hosts StevenBlack](https://raw.githubusercontent.com/StevenBlack/hosts/master/alternates/fakenews-gambling-porn-social-only/hosts)

```text
https://raw.githubusercontent.com/StevenBlack/hosts/master/alternates/fakenews-gambling-porn-social-only/hosts
```

Hasil konversi ada di `/var/lib/unbound-web-filters/`. Log ada di `/var/log/unbound-web-filters.log`. Untuk daftar jutaan domain, sediakan RAM tambahan saat validasi dan reload.

## Screenshot
<table>
  <tr>
    <th scope="col">Login · Gelap</th>
    <th scope="col">Login · Terang</th>
  </tr>
  <tr>
    <td><a href="docs/screenshots/login-gelap.png"><img src="docs/screenshots/login-gelap.png" width="260" alt="Halaman login dalam tema gelap"></a></td>
    <td><a href="docs/screenshots/login-terang.png"><img src="docs/screenshots/login-terang.png" width="260" alt="Halaman login dalam tema terang"></a></td>
  </tr>
  <tr>
    <th scope="col">Monitor · Gelap</th>
    <th scope="col">Monitor · Terang</th>
  </tr>
  <tr>
    <td><a href="docs/screenshots/monitoring-dns.png"><img src="docs/screenshots/monitoring-dns.png" width="260" alt="Statistik DNS dalam tema gelap"></a></td>
    <td><a href="docs/screenshots/monitoring-dns-terang.png"><img src="docs/screenshots/monitoring-dns-terang.png" width="260" alt="Statistik DNS dalam tema terang"></a></td>
  </tr>
  <tr>
    <th scope="col">Kontrol Unbound</th>
    <th scope="col">Zabbix Agent</th>
  </tr>
  <tr>
    <td><a href="docs/screenshots/kontrol-unbound.png"><img src="docs/screenshots/kontrol-unbound.png" width="260" alt="Kontrol Unbound dan keamanan DNS"></a></td>
    <td><a href="docs/screenshots/zabbix-agent.png"><img src="docs/screenshots/zabbix-agent.png" width="260" alt="Pengaturan ekspor statistik Unbound ke Zabbix"></a></td>
  </tr>
  <tr>
    <th scope="col">Firewall UFW</th>
    <th scope="col">Pembaruan panel</th>
  </tr>
  <tr>
    <td><a href="docs/screenshots/firewall-ufw.png"><img src="docs/screenshots/firewall-ufw.png" width="260" alt="Status UFW dan daftar aturan firewall"></a></td>
    <td><a href="docs/screenshots/pembaruan.png"><img src="docs/screenshots/pembaruan.png" width="260" alt="Versi panel dan hash commit pada menu Pembaruan"></a></td>
  </tr>
</table>

<a id="dukungan"></a>

## Dukungan anda berarti bagi saya untuk mengembangkan dan menemukan lebih banyak inspirasi.

[Traktir Eki Segelas Kopi](https://app.midtrans.com/payment-links/b45ec2c9-80f7-4dd8-b2e9-e18d430d192e-7l5NTR4t)

<a href="https://app.midtrans.com/payment-links/b45ec2c9-80f7-4dd8-b2e9-e18d430d192e-7l5NTR4t">
  <img src="./G025119549_Payment_Link_b45ec2c9-80f7-4dd8-b2e9-e18d430d192e-7l5NTR4t.png" alt="QR Traktir Eki Segelas Kopi" width="320" />
</a>

## Distribusi dan pengembangan

- Baca panduan pengembangan dan cara mengirim perubahan. [CONTRIBUTING.md](CONTRIBUTING.md)
- Batasi akses panel ke jaringan admin atau VPN dan izinkan kueri DNS dari subnet klien. Panduan produksi dan pelaporan kerentanan tersedia di [SECURITY.md](SECURITY.md).

### Atribusi

System ini di buat dan hasil ide oleh Eki Guistian, Anda boleh memakai dan memodifikasi dengan syarat tetap membuka code ke public dan mencatumkan sumber dari Eki guistian. sesuai aturan opensource. Ketentuan lisensi repositori tercantum di [LICENSE](LICENSE), dan lisensi komponen eksternal tercantum di [THIRD-PARTY.txt](public/assets/THIRD-PARTY.txt).
