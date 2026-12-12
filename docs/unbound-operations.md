# Operasi Unbound

Panduan ini membantu memeriksa layanan, menerapkan konfigurasi dasar, dan mengaktifkan forwarding DoT. Langkah yang mengubah jaringan atau file konfigurasi perlu disesuaikan dengan server dan subnet klien.

Worker mengumpulkan sampel live tiap detik; grafik live menampilkan maksimal 30 detik. Halaman **Last 30 Days** menyimpan CPU, memori, total query/reply, dan rata-rata QPS ke MySQL sekali per menit dan menghapus data lebih lama dari rolling 30 hari. Sampel yang sudah tersimpan tetap ada setelah reboot atau server mati karena berada di database persisten; pengumpulan dilanjutkan oleh `unbound-web-monitor.service` setelah boot. Server yang mati tidak dapat menghasilkan sampel baru selama offline.

## Instalasi

Pada instalasi panel baru, `install.sh` meminta APT memasang paket `unbound` dan `unbound-anchor`, mengatur timezone host ke Asia/Jakarta dan mengaktifkan NTP. Installer menyiapkan trust anchor lalu mengaktifkan validasi DNSSEC ketat. Installer tidak menimpa file konfigurasi Unbound host yang sudah ada. Contoh proyek disalin ke `/opt/www/unbound-web/share/unbound.conf.example`.

Periksa paket dan layanan:

```bash
dpkg-query -W unbound
sudo systemctl enable --now unbound
sudo unbound-checkconf /etc/unbound/unbound.conf
```

## Siapkan config berdasarkan server

1. Simpan backup config utama dan direktori include.
2. Catat alamat yang benar-benar dipakai server dengan `ip -brief address`.
3. Pada `unbound.conf.example`, ganti interface contoh dengan alamat server. Jangan gunakan `0.0.0.0` atau `::0` sebagai interface publik kecuali semua akses dibatasi firewall dan ACL secara sengaja.
4. Batasi `access-control` ke loopback dan subnet klien yang diizinkan. Baris `refuse` umum harus diletakkan setelah izin yang diperlukan.
5. Pastikan file root hints, trust anchor, sertifikat remote-control, dan include memang tersedia. Hapus atau komentari opsi yang menunjuk file yang belum disiapkan.
6. Jalankan `sudo unbound-checkconf /etc/unbound/unbound.conf`. Terapkan dengan reload hanya setelah hasil valid.

Editor panel menyimpan konfigurasi hanya setelah validasi sintaks berhasil. Untuk perubahan yang dibuat dari terminal, gunakan backup dan `unbound-checkconf` sebelum reload.

## Aktifkan upstream DoT

Contoh repo memakai Google Public DNS, Cloudflare, dan OpenDNS melalui DoT/TLS di port 853:

```conf
forward-zone:
    name: "."
    forward-tls-upstream: yes
    forward-addr: 1.1.1.1@853#cloudflare-dns.com
    forward-addr: 1.0.0.1@853#cloudflare-dns.com
    forward-addr: 8.8.8.8@853#dns.google
    forward-addr: 8.8.4.4@853#dns.google
    forward-addr: 208.67.222.222@853#dns.opendns.com
    forward-addr: 208.67.220.220@853#dns.opendns.com
```

Untuk berhenti meneruskan kueri ke upstream tersebut dan memakai resolusi rekursif biasa, hapus atau komentari seluruh `forward-zone` itu. Sesudah setiap perubahan, validasi config dan pastikan `tls-cert-bundle` menunjuk bundle CA sistem yang tersedia.

Upstream DoT tidak sama dengan listener DoT. Forwarder memakai koneksi keluar TCP port 853. Listener DoT menerima koneksi masuk dari klien pada interface dan port yang dikonfigurasi di halaman DoT. Aturan firewall dan router untuk keduanya juga berbeda.

## Batas upstream DoH

Unbound tidak dapat memakai endpoint HTTPS seperti `https://resolver.example/dns-query` sebagai `forward-addr`. Jangan memasukkan URL DoH ke config Unbound. Untuk kebutuhan tersebut, pasang proxy khusus yang menerima kueri DNS lokal lalu mengirimnya melalui DoH; proxy harus dikelola sebagai layanan terpisah. Panel saat ini tidak memasang proxy tersebut.

Panel tidak menyediakan upstream atau listener DoH. Saat pembaruan, installer menghapus directive listener DoH lama yang dikenali dari konfigurasi Unbound, membuat cadangan, memvalidasi config, lalu me-restart layanan bila sebelumnya aktif. Jika validasi atau restart gagal, file konfigurasi sebelumnya dipulihkan.

## Pulihkan konfigurasi otomatis

Sebelum menjalankan update, installer mencadangkan file aplikasi, konfigurasi sistem, dan database di `/var/backups/unbound-web/updates/`. Perubahan konfigurasi Unbound dari panel divalidasi dengan `unbound-checkconf` dan dipulihkan bila penerapan gagal. Untuk memeriksa atau memulihkan secara manual, lihat backup terbaru dan jalankan pemeriksaan konfigurasi sebelum restart.

## Periksa dan pulihkan layanan

```bash
sudo unbound-checkconf /etc/unbound/unbound.conf
sudo systemctl restart unbound
sudo systemctl --no-pager --full status unbound
sudo journalctl -u unbound -n 100 --no-pager
```

Uji resolver dari host atau klien yang diizinkan:

```bash
dig @127.0.0.1 example.com A
dig +tcp @127.0.0.1 example.com A
```

Jika config tidak valid, pulihkan backup terlebih dahulu, lalu validasi sebelum menyalakan ulang service. Pantau dashboard setelah perubahan dan bandingkan status service, QPS, latensi, cache hit, dan log.
