(() => {
  'use strict';
  const idToEn = {
    'Pemantauan Unbound':'Unbound Monitoring','Ringkasan server':'Server Overview','Kontrol & konfigurasi':'Control & Configuration',
    'Dasbor':'Dashboard','Penggunaan CPU':'CPU usage','Riwayat pemantauan':'Monitoring history','Riwayat monitoring':'Monitoring history','30 Hari Terakhir':'Last 30 Days',
    'Tren laju kueri · 30 detik terakhir':'Query rate · live trend, last 30 seconds',
    'Rasio cache hit · tren langsung, 30 detik terakhir':'Cache hit ratio · live trend, last 30 seconds',
    'Latensi rekursi · tren langsung, 30 detik terakhir':'Recursion latency · live trend, last 30 seconds',
    'Penggunaan CPU · tren langsung, 30 detik terakhir':'CPU usage · live trend, last 30 seconds',
    'Memori terpakai · tren langsung, 30 detik terakhir':'Memory used · live trend, last 30 seconds',
    'Ruang disk terpakai · tren langsung, 30 detik terakhir':'Disk space used · live trend, last 30 seconds',
    'Trafik jaringan · tren langsung, 30 detik terakhir':'Network traffic · live trend, last 30 seconds',
    'Persentase penggunaan CPU':'CPU usage percentage','Persentase memori terpakai':'Memory used percentage',
    'Komposisi · Rasio cache hit':'Composition · Cache hit ratio','Komposisi · Penggunaan CPU':'Composition · CPU usage',
    'Komposisi · Memori terpakai':'Composition · Memory used','Komposisi · Ruang disk terpakai':'Composition · Disk space used',
    'Memuat riwayat…':'Loading history…','Jendela live · 30 detik terakhir · diperbarui setiap detik':'Live window · last 30 seconds · refreshed every second',
    'Administrator username:':'Administrator username:','Nama pengguna administrator:':'Administrator username:',' (fixed)':' (fixed)',' (tetap)':' (fixed)',
    'Akun Administrator':'Administrator Account','Username :':'Username:','Username : ':'Username: ',
    'Dikumpulkan setiap 30 detik · disimpan selama 30 hari · Asia/Jakarta (UTC+7)':'Collected every 30 seconds · retained for 30 days · Asia/Jakarta (UTC+7)',
    'QPS rata-rata':'Average QPS',
    'Riwayat 30 hari dimuat':'30-day history loaded','Belum ada riwayat monitoring.':'No history has been recorded yet.',
    'Data monitoring tidak dapat dimuat.':'Could not load monitoring history.','Data penggunaan tidak tersedia':'Usage data is unavailable',
    'Statistik tidak tersedia':'Statistics unavailable','Data terlambat':'data is delayed','Belum ada sampel':'No samples yet',
    'hari':'days','jam':'hours','Penggunaan':'Usage',
    'Generator konfigurasi':'Configuration Generator','Listener DoT':'DoT Listener','Log langsung':'Live Logs','Blocklist':'Blocklist',
    'Jadwal':'Schedules','Uji DNS':'DNS Test','Domain uji':'Test Domains','Zabbix Agent':'Zabbix Agent','Firewall':'Firewall',
    'Pembaruan':'Updates','Akun':'Account','Monitoring history':'Monitoring history',
    'Monitoring':'Monitoring','DNS Resolver':'DNS Resolver','Administrasi':'Administration','Keluar':'Log out','NTP aktif':'NTP active',
    'Lewati navigasi':'Skip navigation','Buka navigasi':'Open navigation','Tutup menu':'Close menu','Tema tampilan':'Appearance',
    'Waktu sistem':'System time','INFRASTRUKTUR DNS':'DNS INFRASTRUCTURE',
    'Dibuat dengan sepenuh hati oleh Eki Guistian · Asia/Jakarta (UTC+7)':'Created With Love By Eki Guistian · Asia/Jakarta (UTC+7)',
    'Lupa password?':'Forgot password?','Antarmuka & DNS Balik':'Interface & Reverse DNS','Hostname tujuan PTR':'PTR target hostname',
    'Berlaku sampai':'Valid until','Simpan':'Save','Sumber':'Source','Status':'Status','Tipe zona':'Zone type',
    'Kontrol jarak jauh':'Remote Control','Ya':'Yes','Tidak':'No','Total kueri dan jawaban':'Total queries and replies',
    'Memproses':'Processing','Berhasil.':'Succeeded.','Permintaan gagal.':'Request failed.','Berjalan…':'Running…',
    'Menghubungkan…':'Connecting…','Menampilkan log langsung.':'Showing live logs.','Log langsung selesai.':'Live logs finished.',
    'Log langsung gagal. Lihat pesan di bawah.':'Live logs failed. See the message below.','Log langsung dihentikan.':'Live logs stopped.',
    'Koneksi log langsung terputus.':'Live log connection was interrupted.','Belum tercatat':'Not recorded yet.',
    'Belum ada pengecekan.':'No update check has run yet.','Menunggu panel kembali setelah pemasangan…':'Waiting for the panel to return after installation…',
    'Data jaringan belum tersimpan ke database. Muat ulang halaman untuk mencoba lagi.':'Network interface data has not been saved to the database. Reload the page to try again.',
    'Binary Unbound di sistem tidak melaporkan dukungan TLS. DoT tidak dapat diaktifkan.':'The system Unbound binary does not report TLS support. DoT cannot be enabled.',
    'Pengecualian domain dan subdomain.':'Domain and subdomain exceptions.',
    'Sertifikat dibuat lokal dan tidak otomatis dipercaya browser atau klien DNS. Pasang sertifikat ini sebagai trust anchor di setiap klien sebelum digunakan.':'The certificate is generated locally and is not automatically trusted by browsers or DNS clients. Install it as a trust anchor on each client before use.',
    'Ciutkan navigasi':'Collapse navigation','Perluas navigasi':'Expand navigation','Tutup navigasi':'Close navigation',
    'Terang':'Light','Gelap':'Dark','Sistem':'System','Masuk':'Sign in','Masuk ke panel Unbound':'Sign in to Unbound',
    'Masuk untuk memantau server DNS dan mengelola konfigurasi Unbound.':'Sign in to monitor the DNS server and manage Unbound configuration.',
    'Nama pengguna':'Username','Password':'Password','Password baru':'New password','Ulangi password baru':'Confirm new password',
    'Pemulihan password':'Password recovery','Email pemulihan':'Recovery email','Kode OTP dari email':'Email OTP code',
    'Kirim kode OTP':'Send OTP code','Simpan password baru':'Save new password','Gunakan 4–12 karakter':'Use 4–12 characters',
    'Gunakan 4–12 karakter.':'Use 4–12 characters.',' Kosongkan jika password tetap sama.':' Leave blank to keep the current password.',
    'Kembali ke login':'Back to sign in','SECURE ADMINISTRATION':'SECURE ADMINISTRATION','UNBOUND WEB MANAGER':'UNBOUND WEB MANAGER',
    'Statistik DNS':'DNS statistics','Laju kueri':'Query rate','Rasio cache hit':'Cache hit ratio','Latensi rekursi':'Recursion latency',
    'Sumber daya server':'Server resources','CPU':'CPU','Memori terpakai':'Memory used','Ruang disk terpakai':'Disk space used',
    'Jaringan':'Network','Trafik jaringan':'Network traffic','Statistik server':'Server statistics','Total kueri':'Total queries',
    'Total jawaban':'Total replies','Total kueri dan jawaban · 30 detik':'Total queries and replies · 30 seconds',
    'Load average · 30 detik':'Load average · 30 seconds','Beban rata-rata (1 / 5 / 15 menit)':'Load average (1 / 5 / 15 minutes)',
    'Waktu aktif Linux':'Linux uptime','Tipe kueri':'Query types','Kode respons':'Response codes','Distribusi tipe kueri DNS':'DNS query type distribution',
    'Distribusi kode respons DNS':'DNS response code distribution','Belum tersedia':'Not available','Memuat informasi server…':'Loading server information…',
    'Sampel terakhir · interval 30 detik':'Latest sample · 30-second interval','Menunggu data':'Waiting for data',
    'Interface jaringan':'Network interface','Penggunaan':'Usage','Penggunaan —':'Usage —','Penggunaan belum tersedia':'Usage data is unavailable',
    'Terpakai':'Used','Tersedia':'Available','Cache hit':'Cache hit','Cache miss':'Cache miss','Kueri':'Queries','Jawaban':'Replies',
    '1 menit':'1 minute','5 menit':'5 minutes','15 menit':'15 minutes','Aktif':'Active','Nonaktif':'Inactive','Gagal':'Failed',
    'Memulai':'Starting','Berhenti':'Stopping','Status belum diketahui':'Status unknown','Belum terpasang':'Not installed',
    'Pengaturan filter DNS':'DNS filter settings','Aktifkan atau nonaktifkan masing-masing filter di bagian sinkronisasi.':'Enable or disable each filter in the synchronization section.',
    'URL sumber whitelist':'Whitelist source URL','Kosongkan jika hanya memakai whitelist manual.':'Leave blank to use only the manual whitelist.',
    'IP redirect':'Redirect IP','Simpan pengaturan':'Save settings','Terakhir disinkronkan':'Last synchronized','Domain diproses':'Domains processed',
    'Domain unik':'Unique domains','Whitelist gabungan':'Combined whitelist','Dikecualikan':'Excluded','Domain diblokir':'Blocked domains',
    'Sumber blocklist':'Blocklist sources','Tambahkan URL HTTPS publik. Format yang didukung meliputi daftar domain, hosts, URL, Adblock, CSV, dan JSON.':'Add a public HTTPS URL. Supported formats include domain lists, hosts, URLs, Adblock, CSV, and JSON.',
    'Tambah sumber':'Add source','Simpan sumber':'Save source','Hapus':'Delete','Belum pernah':'Never','Belum ada sumber blocklist.':'No blocklist sources yet.',
    'Semua protokol':'All protocols','Port tujuan (opsional)':'Destination port (optional)','Status UFW':'UFW status','Tidak tersedia':'Unavailable',
    'Aktifkan UFW':'Enable UFW','Nonaktifkan UFW':'Disable UFW','Muat ulang UFW':'Reload UFW','Tambah aturan':'Add rule','Aturan tersimpan':'Saved rules',
    'Semua':'All','Trafik masuk':'Incoming','Trafik keluar':'Outgoing','Aturan lanjutan · hanya baca':'Advanced rule · read only',
    'Izinkan':'Allow','Tolak':'Deny','Semua alamat':'Any address','Ubah atau hapus':'Edit or delete','Simpan perubahan':'Save changes','Hapus aturan':'Delete rule',
    'Periksa pembaruan dari GitHub. Panel mungkin terputus sebentar saat pembaruan dipasang.':'Check for updates from GitHub. The panel may briefly disconnect while an update is installed.',
    'Cek pembaruan':'Check for updates','Pasang pembaruan':'Install update','Memuat status pembaruan…':'Loading update status…',
    'Jadwal otomatis':'Scheduled tasks','Uji performa DNS':'DNS performance test','Blocklist & Whitelist':'Blocklist & Whitelist',
    'Log langsung Unbound':'Unbound live logs','Firewall UFW':'UFW Firewall','Akun panel':'Panel account','Ringkasan server':'Server overview',
    'Generate Unbound Config':'Generate Unbound Config','Kontrol Unbound':'Unbound control','Keamanan DNS':'DNS security','Root hints':'Root hints',
    'Sertifikat kontrol':'Control certificates','Cek konfigurasi Unbound':'Check Unbound configuration','Baca statistik':'Read statistics',
    'Muat ulang konfigurasi':'Reload configuration','Mulai ulang Unbound':'Restart Unbound','Nonaktifkan Unbound':'Stop Unbound',
    'Aktifkan Unbound':'Start Unbound','Aktifkan DNSSEC':'Enable DNSSEC','Nonaktifkan DNSSEC':'Disable DNSSEC',
    'Perbarui root hints':'Update root hints','Siapkan root hints':'Set up root hints','Siapkan sertifikat':'Set up certificates',
    'Status Unbound belum tersedia.':'Unbound status is unavailable.','Berdasarkan konfigurasi tersimpan':'Based on saved configuration',
    'Aktifkan log':'Enable logs','Nonaktifkan log':'Disable logs','Pencatatan log':'Logging','Mulai log':'Start logs','Hentikan log':'Stop logs',
    'Log belum berjalan.':'Logs are not running.','Lihat 40 entri terakhir dan ikuti log baru dari Unbound.':'View the latest 40 entries and follow new Unbound logs.',
    'Monitoring history':'Monitoring history','Collected every 30 seconds · retained for 30 days · Asia/Jakarta (UTC+7)':'Collected every 30 seconds · retained for 30 days · Asia/Jakarta (UTC+7)',
    'Loading history…':'Loading history…','CPU usage':'CPU usage','Memory used':'Memory used','Total queries and replies':'Total queries and replies','Average QPS':'Average QPS',
    '30-day history loaded':'30-day history loaded','No history has been recorded yet.':'No history has been recorded yet.',
    'Could not load monitoring history.':'Could not load monitoring history.','WIB':'WIB','Waktu aktif':'Uptime',
    'Perubahan tersimpan.':'Changes saved.','Pengaturan akun tersimpan.':'Account settings saved.','Sesi formulir berakhir. Muat ulang halaman.':'The form session expired. Reload the page.',
    'Sesi formulir sudah tidak berlaku. Muat ulang halaman.':'The form session expired. Reload the page.',
    'Sebelum menggunakan panel, buat password baru untuk akun admin. Password saat ini tidak diperlukan.':'Set a new administrator password before using the panel. Your current password is not required.',
    'Nama pengguna administrator: admin (tetap)':'Administrator username: admin (fixed)','Nama pengguna administrator dikunci ke admin.':'The administrator username is fixed to admin.',
    'Email tes dikirim ke alamat pemulihan memakai pengaturan yang tersimpan.':'A test email is sent to the recovery address using the saved settings.',
    'Tes SMTP berhasil. Email dikirim ke alamat pemulihan.':'SMTP test succeeded. An email was sent to the recovery address.',
    'Tes SMTP gagal. Periksa pengaturan dan koneksi ke server SMTP.':'SMTP test failed. Check the settings and connection to the SMTP server.',
    'Klik Tes SMTP untuk mengirim pesan tes ke email pemulihan.':'Select Test SMTP to send a test message to the recovery email.',
    'Kelola layanan, periksa statistik, dan ubah konfigurasi Unbound.':'Manage the service, review statistics, and edit Unbound configuration.',
    'Atur konfigurasi agen dan ekspor statistik ke Zabbix.':'Configure the agent and export metrics to Zabbix.',
    'Kelola UFW serta aturan trafik masuk dan keluar.':'Manage UFW and inbound/outbound traffic rules.','Buka':'Open',
    'Pengaturan tes':'Test settings','Tes ini memakai daftar dari menu Domain uji.':'This test uses the list from Test Domains.',
    'Gunakan IPv4 privat atau loopback. Jalankan satu tes dalam satu waktu.':'Use a private IPv4 address or loopback. Run one test at a time.',
    'Target IPv4':'IPv4 target','Durasi (maksimal 300 detik)':'Duration (up to 300 seconds)','Klien serentak (maks. 16)':'Concurrent clients (max 16)',
    'Thread (maks. 4)':'Threads (max 4)','Batas QPS (maksimal 1.000)':'QPS limit (up to 1,000)','Mulai tes':'Start test',
    'Hasil pengujian':'Test results','Hasil akan muncul setelah tes dimulai.':'Results will appear after the test starts.',
    'File konfigurasi':'Configuration file','Simpan konfigurasi dan muat ulang layanan?':'Save the configuration and reload the service?',
    'Simpan & muat ulang':'Save & reload','Pemantauan dan filter DNS':'Monitoring and DNS filters',
    'Panel mengambil sampel setiap detik. Filter aktif disinkronkan setiap hari pukul 03.15 waktu server.':'The panel collects samples every second. Active filters synchronize daily at 03:15 server time.',
    'Pencatatan log':'Log settings','Status pencatatan log belum tersedia.':'Log status is unavailable.',
    'Aktifkan Unbound untuk mengubah pengaturan log.':'Start Unbound to change log settings.','log kueri':'query logging','log jawaban':'reply logging',
    'Lihat 40 entri terakhir dan ikuti log baru dari Unbound.':'View the latest 40 entries and follow new Unbound logs.',
    'Mulai log':'Start logging','Hentikan log':'Stop logging','Log belum berjalan.':'Logs are not running.',
    'Status DoT':'DoT status','Unbound aktif':'Unbound is active','Unbound tidak aktif':'Unbound is inactive',
    'Aktif di konfigurasi':'Enabled in configuration','Sertifikat siap':'Certificate ready','Sertifikat belum aktif':'Certificate not active',
    'Belum ada interface untuk layanan ini.':'No interface is configured for this service.',
    'Listener tersimpan di konfigurasi dan akan aktif saat Unbound dijalankan.':'The listener is saved and will become active when Unbound starts.',
    'Sertifikat diperiksa kepercayaan CA sistem, tanggal berlaku, dan kecocokan private key.':'The certificate is checked for system CA trust, validity dates, and a matching private key.',
    'Interface IP aktif:':'Active interface IPs:','tidak ada IP aktif selain loopback.':'no active IPs other than loopback.',
    'Panduan singkat sebelum mengaktifkan':'Quick guide before enabling','Gunakan nama DNS untuk resolver yang mengarah ke alamat IP server. Sertifikat harus dipercaya klien, masih berlaku, memiliki SAN untuk nama tersebut, dan cocok dengan private key.':'Use a DNS name for the resolver that points to the server IP. The certificate must be trusted by clients, valid, include that name in its SAN, and match the private key.',
    'Pilih interface IP yang dapat dijangkau klien. Pastikan port':'Choose an IP interface reachable by clients. Make sure port',
    'DoT memakai TCP, port bawaan 853. Pastikan klien menggunakan nama DNS sertifikat dan port yang sama.':'DoT uses TCP, with port 853 by default. Configure clients to use the certificate DNS name and the same port.',
    'Aktivasi me-restart Unbound jika layanan sedang berjalan. Setelah itu, uji koneksi dari klien dan periksa status/log Unbound.':'Enabling restarts Unbound if it is running. Then test the connection from a client and check Unbound status and logs.',
    'Referensi resmi opsi TLS Unbound':'Official Unbound TLS option reference','Toggle':'Toggle','Nama domain sertifikat':'Certificate domain name',
    'Buat sertifikat lokal berlaku 397 hari di':'Create a local certificate valid for 397 days in',
    'Klien harus mempercayai sertifikat ini secara manual.':'Clients must trust this certificate manually.','Buat sertifikat':'Create certificate',
    'Interface IP':'IP interface','Tidak ada interface IP aktif':'No active IP interface','Path sertifikat PEM / fullchain':'PEM certificate / fullchain path',
    'Path private key':'Private key path','Gunakan sertifikat fullchain DNS yang dipercaya klien. Path harus berada di /etc/unbound, /etc/letsencrypt, atau /etc/ssl dan file dikelola root.':'Use a DNS fullchain certificate trusted by clients. Paths must be under /etc/unbound, /etc/letsencrypt, or /etc/ssl and files must be root-managed.',
    'Pengaturan filter DNS':'DNS filter settings','Aktifkan atau nonaktifkan masing-masing filter di bagian sinkronisasi.':'Enable or disable each filter in the synchronization section.',
    'IP redirect':'Redirect IP','Simpan pengaturan':'Save settings','Terakhir disinkronkan':'Last synchronized','Domain diproses':'Domains processed',
    'Domain unik':'Unique domains','Whitelist gabungan':'Combined whitelist','Dikecualikan':'Excluded','Domain diblokir':'Blocked domains',
    'Sumber blocklist':'Blocklist sources','Tambahkan URL HTTPS publik. Format yang didukung meliputi daftar domain, hosts, URL, Adblock, CSV, dan JSON.':'Add a public HTTPS URL. Supported formats include domain lists, hosts, URLs, Adblock, CSV, and JSON.',
    'Nama sumber':'Source name','URL sumber blocklist':'Blocklist source URL','Tambah sumber':'Add source','Simpan sumber':'Save source',
    'Domain':'Domain','Catatan':'Note','Catatan (opsional)':'Note (optional)','Domain pengecualian':'Allowed domain','Belum ada sumber blocklist.':'No blocklist sources yet.',
    'Belum ada domain whitelist.':'No whitelist domains yet.','Sinkronisasi filter':'Filter synchronization','Filter aktif disinkronkan setiap hari pukul 03.15 waktu server.':'Active filters synchronize daily at 03:15 server time.',
    'Sinkronkan sekarang':'Synchronize now','Hasil sinkronisasi akan muncul di sini.':'Synchronization results will appear here.',
    'Nonaktifkan Blocklist':'Disable Blocklist','Aktifkan Blocklist':'Enable Blocklist','Nonaktifkan Whitelist':'Disable Whitelist','Aktifkan Whitelist':'Enable Whitelist',
    'Daftar kueri DNS':'DNS query list','Daftar ini dipakai saat uji performa DNS.':'This list is used for DNS performance tests.',
    'Domain dan tipe kueri':'Domain and query type','Ditambahkan':'Added','Tambah domain':'Add domain','Simpan perubahan domain':'Save domain changes',
    'Spesifikasi server':'Server specifications','Generator ini berjalan di browser. Input tidak dikirim ke server, dan konfigurasi tidak diterapkan atau disimpan ke database maupun file server.':'This generator runs in your browser. Inputs are not sent to the server, and the configuration is not applied or saved to the database or server files.',
    'IP Server':'Server IP','IP ACL (satu CIDR per baris atau pisahkan dengan koma)':'ACL IPs (one CIDR per line or comma-separated)',
    'Jumlah CPU / core':'CPU cores','RAM (GiB)':'RAM (GiB)','Ukuran disk (GB)':'Disk size (GB)','Target user (minimal 10.000)':'Target users (minimum 10,000)',
    'Generate konfigurasi':'Generate configuration','Pratinjau hasilgenerate.txt':'Generated configuration preview','Hanya ada sementara di halaman ini. Generate berikutnya mengganti hasil sebelumnya.':'This preview exists only on this page. Generating again replaces the previous result.',
    'Unduh .txt':'Download .txt','Hasil konfigurasi Unbound':'Unbound configuration output','Isi spesifikasi lalu tekan Generate konfigurasi.':'Enter the specifications, then select Generate configuration.',
    'Ringkasan kalkulasi akan tampil setelah generate.':'The calculation summary will appear after generation.',
    'Cache memakai RAM; file ukuran disk tidak dialokasikan ke opsi Unbound karena tidak ada cache disk bawaan pada konfigurasi ini. Estimasi cache menggunakan kira-kira 2,5× overhead memori yang dikonfigurasi dan menyisakan ruang untuk OS serta proses lain.':'The cache uses RAM; disk space is not assigned to an Unbound option because this configuration has no built-in disk cache. The estimate allows about 2.5× memory overhead and leaves room for the OS and other processes.',
    'Target user adalah estimasi skala pengguna, bukan kapasitas terjamin. Throughput nyata bergantung pada pola kueri, jaringan, sistem operasi, dan fitur build Unbound.':'The target user count estimates scale, not guaranteed capacity. Actual throughput depends on query patterns, networking, the operating system, and Unbound build features.',
    'Versi terpasang':'Installed version','Versi di GitHub':'Version on GitHub','Commit terpasang':'Installed commit','Commit di GitHub':'Commit on GitHub',
    'Statistik Unbound gagal dibaca.':'Could not read Unbound statistics.','Simpan konfigurasi dan muat ulang layanan?':'Save the configuration and reload the service?',
    'Panel tidak dapat memuat data monitoring.':'The panel could not load monitoring data.','Bahasa':'Language','Bahasa Indonesia':'Bahasa Indonesia',
    'Run one test at a time.':'Run one test at a time.',
    'Ganti password administrator':'Change administrator password','Profil administrator':'Administrator profile',
    'SMTP pemulihan':'Recovery SMTP','Aktifkan SMTP':'Enable SMTP','Server SMTP':'SMTP server','Keamanan koneksi':'Connection security',
    'Nama pengguna SMTP':'SMTP username','Kosongkan untuk relay tanpa autentikasi.':'Leave blank for an unauthenticated relay.',
    'Email pengirim':'Sender email','Password SMTP':'SMTP password','Password panel saat ini':'Current panel password',
    'Kosongkan untuk memakai password tersimpan':'Leave blank to use the saved password','Simpan SMTP':'Save SMTP','Tes SMTP':'Test SMTP',
    'Aksi':'Action','Arah':'Direction','Izinkan':'Allow','Tolak':'Deny','Trafik masuk':'Incoming','Trafik keluar':'Outgoing',
    'Protokol':'Protocol','Port tujuan (opsional)':'Destination port (optional)','IP/CIDR':'IP/CIDR',
    'Untuk aturan masuk, isi IP sumber. Untuk aturan keluar, isi IP tujuan. Kosongkan untuk semua alamat.':'For inbound rules, enter the source IP. For outbound rules, enter the destination IP. Leave blank for any address.',
    'Kontrol UFW':'UFW controls','Status dan aturan UFW tidak dapat dibaca.':'Could not read UFW status and rules.',
    'Aturan lanjutan · hanya baca':'Advanced rule · read only','Ubah atau hapus':'Edit or delete','Belum ada aturan untuk arah ini.':'No rules for this direction.',
    'Detail status UFW':'UFW status details','Hapus aturan UFW ini?':'Delete this UFW rule?',
    'Nonaktifkan UFW dan hentikan penerapan aturan firewall?':'Disable UFW and stop applying firewall rules?',
    'Layanan Unbound':'Unbound service','Cek konfigurasi Unbound':'Check Unbound configuration','Baca statistik':'Read statistics',
    'Muat ulang konfigurasi':'Reload configuration','Mulai ulang Unbound':'Restart Unbound','Nonaktifkan Unbound':'Stop Unbound',
    'Hentikan Unbound? Permintaan DNS ke resolver ini akan berhenti dilayani.':'Stop Unbound? DNS requests to this resolver will no longer be served.',
    'Keamanan DNS':'DNS security','Berdasarkan konfigurasi tersimpan':'Based on saved configuration','Bawaan Unbound':'Unbound default',
    'File root hints tersedia.':'Root hints file is available.','Unduh daftar server root dari InterNIC.':'Download the root server list from InterNIC.',
    'Nonaktifkan root hints':'Disable root hints','Aktifkan root hints':'Enable root hints','Perbarui root hints':'Update root hints','Siapkan root hints':'Set up root hints',
    'Permisif':'Permissive','Trust anchor tersedia.':'Trust anchor is available.','Siapkan trust anchor sebelum mengaktifkan DNSSEC.':'Set up the trust anchor before enabling DNSSEC.',
    'Pasang alat dengan':'Install the tool using','Nonaktifkan validasi DNSSEC?':'Disable DNSSEC validation?',
    'Perbarui trust anchor':'Update trust anchor','Siapkan trust anchor':'Set up trust anchor','Sertifikat kontrol':'Control certificates',
    'Tersedia':'Available','Socket Unix':'Unix socket','Belum siap':'Not ready','TLS aktif untuk remote-control.':'TLS is active for remote control.',
    'Sertifikat tersedia untuk remote-control lewat TCP.':'A certificate is available for remote control over TCP.',
    'Socket Unix lokal tidak memakai sertifikat TLS.':'The local Unix socket does not use a TLS certificate.',
    'Buat sertifikat untuk remote-control lewat TLS.':'Create a certificate for remote control over TLS.',
    'Periksa kelengkapan file pada pengaturan remote-control.':'Check that all remote-control files are present.',
    'Sebelum menggunakan panel, buat password baru untuk akun admin. Password saat ini tidak diperlukan.':'Set a new password for the admin account before using the panel. Your current password is not required.',
    'Administrator username:':'Administrator username:','Profil administrator':'Administrator profile','Pengaturan akun tersimpan.':'Account settings saved.',
    'Pengaturan SMTP tersimpan.':'SMTP settings saved.','Simpan password baru':'Save new password','Simpan perubahan':'Save changes',
    'Aktifkan atau nonaktifkan masing-masing filter di bagian sinkronisasi.':'Enable or disable each filter in the synchronization section.',
    'Pilih interface IP yang dapat dijangkau klien. Pastikan port':'Choose an IP interface reachable by clients. Make sure port',
    'tersedia, dibuka di firewall/router, dan aturan':'is available, open in the firewall/router, and the',
    'Unbound mengizinkan subnet klien yang dimaksud.':'Unbound access-control allows the intended client subnet.',
    'Pilih interface':'Select an interface','Nama DNS untuk resolver':'DNS name for the resolver',
    'Buat sertifikat lokal berlaku 397 hari di':'Create a local certificate valid for 397 days in',
    'Path harus berada di /etc/unbound, /etc/letsencrypt, atau /etc/ssl dan file dikelola root.':'Paths must be under /etc/unbound, /etc/letsencrypt, or /etc/ssl and files must be root-managed.',
    'Sesi admin tidak berlaku. Silakan login kembali.':'The admin session has expired. Please sign in again.',
    'Password baru wajib diisi.':'A new password is required.','Buat password baru sebelum menggunakan panel.':'Set a new password before using the panel.',
    'Simpan password baru':'Save new password','Profil administrator':'Administrator profile',
    'Pemantauan dan filter DNS':'Monitoring and DNS filters','Panel mengambil sampel setiap detik. Filter aktif disinkronkan setiap hari pukul 03.15 waktu server.':'The panel collects samples every second. Active filters synchronize daily at 03:15 server time.',
    'Statistik Unbound untuk Zabbix':'Unbound statistics for Zabbix','Status ekspor metrik belum tersedia.':'Metric export status is unavailable.',
    'Item':'The item','menyediakan total kueri, total jawaban, QPS, dan metrik Linux.':'provides total queries, total replies, QPS, and Linux metrics.',
    'Nonaktifkan statistik Unbound':'Disable Unbound statistics','Aktifkan statistik Unbound':'Enable Unbound statistics','Panduan item dan grafik Zabbix':'Zabbix item and chart guide',
    'Zabbix Agent belum terpasang':'Zabbix Agent is not installed','Di Ubuntu 22.04, jalankan perintah ini untuk memasang Zabbix Agent 2 7.0 LTS.':'On Ubuntu 22.04, run these commands to install Zabbix Agent 2 7.0 LTS.',
    'Setelah instalasi selesai, muat ulang halaman dan isi alamat server Zabbix di editor konfigurasi.':'After installation, reload the page and enter the Zabbix server address in the configuration editor.',
    'Pilih paket Zabbix Agent sesuai sistem operasi dan arsitektur server di panduan resmi.':'Choose the Zabbix Agent package for your operating system and server architecture in the official guide.',
    'Panduan resmi Zabbix':'Official Zabbix guide','Nama domain':'Domain name','Domain dan tipe kueri':'Domain and query type','Ditambahkan':'Added',
    'Simpan perubahan domain':'Save domain changes','8 digit':'8 digits','Kembali ke halaman masuk':'Back to sign in',
    'Jika alamat cocok dengan email pemulihan dan SMTP aktif, kami akan mengirim kode OTP.':'If the address matches the recovery email and SMTP is enabled, we will send an OTP code.',
    'Password sudah diubah. Masuk dengan password baru.':'Your password has been changed. Sign in with the new password.',
    'Terlalu banyak percobaan. Coba lagi dalam 15 menit.':'Too many attempts. Try again in 15 minutes.',
    'Nama pengguna atau password salah.':'The username or password is incorrect.','Database belum siap. Periksa konfigurasi .env.':'The database is not ready. Check the .env configuration.',
    'Gunakan 4–12 karakter untuk password baru.':'Use 4–12 characters for the new password.','Konfirmasi password belum cocok.':'The password confirmation does not match.',
    'Password saat ini salah.':'The current password is incorrect.','Buat password baru sebelum menggunakan panel.':'Set a new password before using the panel.',
    'Masukkan email pemulihan yang valid.':'Enter a valid recovery email.','Username administrator dikunci ke admin.':'The administrator username is fixed to admin.',
    'Tampilan':'Appearance','Support me':'Support me','Lainnya':'Other','Kategori':'Category',
    'Peristiwa':'events','peristiwa':'events','kategori':'categories','categories':'categories','Belum ada statistik rinci yang dikumpulkan':'No detailed statistics collected yet',
    'Statistik DNS rinci dinonaktifkan':'Detailed DNS statistics are disabled',
    'Aktifkan extended statistics untuk mengumpulkan tipe kueri dan kode respons.':'Enable extended statistics to collect query types and response codes.',
    'Aktifkan statistik rinci':'Enable detailed statistics','Mengaktifkan statistik rinci…':'Enabling detailed statistics…',
    'Tidak dapat mengaktifkan statistik rinci.':'Could not enable detailed statistics.','Statistik rinci aktif. Pengumpulan dimulai pada sampel berikutnya.':'Detailed statistics enabled. Collection begins with the next sample.',
    'kueri':'queries','jawaban':'replies',
    'Terapkan baseline UFW: izinkan TCP 22, 443, 853 dan TCP/UDP 53 masuk; izinkan semua trafik keluar; tolak trafik masuk dan routed lainnya. Aturan lain yang sudah ada tetap dipertahankan. Lanjutkan?':'Apply the UFW baseline: allow inbound TCP 22, 443, 853 and TCP/UDP 53; allow all outgoing traffic; deny other incoming and routed traffic. Existing rules will be preserved. Continue?',
    'Terapkan baseline UFW':'Apply UFW baseline','Status UFW':'UFW status','Aktifkan UFW':'Enable UFW','Nonaktifkan UFW':'Disable UFW',
    'Tambah aturan':'Add rule','Aturan tersimpan':'Saved rules','Aturan lanjutan · hanya baca':'Advanced rule · read only',
    'Arah':'Direction','Protokol':'Protocol','Port tujuan (opsional)':'Destination port (optional)','IP/CIDR':'IP/CIDR',
    'Untuk aturan masuk, isi IP sumber. Untuk aturan keluar, isi IP tujuan. Kosongkan untuk semua alamat.':'For incoming rules, enter a source IP. For outgoing rules, enter a destination IP. Leave blank for any address.',
  };
  const enToId = Object.fromEntries(Object.entries(idToEn).filter(([id,en])=>id!==en).map(([enSource,idTarget])=>[idTarget,enSource]));
  enToId['Last 30 Days']='30 Hari Terakhir';
  const compositeMaps={
    en:Object.entries(idToEn).filter(([source,target])=>source!==target&&source.includes(' ')).sort((a,b)=>b[0].length-a[0].length),
    id:Object.entries(enToId).filter(([source,target])=>source!==target&&source.includes(' ')).sort((a,b)=>b[0].length-a[0].length)
  };
  const textState=new WeakMap(),attrState=new WeakMap();
  let language='en';
  try { language=localStorage.getItem('unbound-web-language')==='id'?'id':'en'; } catch (_) { }
  const translate=value=>{
    const dictionary=language==='id'?enToId:idToEn;
    if (dictionary[value]) return dictionary[value];
    const suffix=' | Unbound Web Manager';
    if (language==='en'&&value.endsWith(suffix)) return (idToEn[value.slice(0,-suffix.length)]||value.slice(0,-suffix.length))+suffix;
    let translated=value;
    for(const [source,target] of compositeMaps[language]){
      const escaped=source.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
      const pattern=new RegExp(`(^|[^\\p{L}\\p{N}])${escaped}(?=$|[^\\p{L}\\p{N}])`,'gu');
      translated=translated.replace(pattern,(_,prefix)=>prefix+target);
    }
    return translated;
  };
  const processText=node=>{
    if (node.nodeType!==Node.TEXT_NODE || !node.parentElement || /^(SCRIPT|STYLE|TEXTAREA|CODE|PRE)$/.test(node.parentElement.tagName)) return;
    let state=textState.get(node);
    if (!state || node.nodeValue!==state.output) state={source:node.nodeValue,output:node.nodeValue};
    const raw=state.source||'',trimmed=raw.trim();
    if (!trimmed) return;
    const leading=raw.match(/^\s*/)?.[0]||'',trailing=raw.match(/\s*$/)?.[0]||'';
    const output=leading+translate(trimmed)+trailing;
    state.output=output;textState.set(node,state);
    if(node.nodeValue!==output)node.nodeValue=output;
  };
  const processElement=element=>{
    if(element.nodeType!==Node.ELEMENT_NODE)return;
    for(const name of ['aria-label','title','placeholder','alt','data-confirm']){
      if(!element.hasAttribute(name))continue;
      let states=attrState.get(element);if(!states){states={};attrState.set(element,states);}
      let state=states[name],current=element.getAttribute(name);
      if(!state||current!==state.output)state={source:current,output:current};
      const output=translate(state.source);state.output=output;states[name]=state;
      if(current!==output)element.setAttribute(name,output);
    }
  };
  const walk=root=>{
    if(root.nodeType===Node.TEXT_NODE){processText(root);return;}
    processElement(root);
    const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
    while(walker.nextNode())processText(walker.currentNode);
    if(root.querySelectorAll)root.querySelectorAll('[aria-label],[title],[placeholder],[alt],[data-confirm]').forEach(processElement);
  };
  const apply=()=>{
    document.documentElement.lang=language;
    const picker=document.querySelector('[data-language-picker]');if(picker)picker.value=language;
    if(document.head)walk(document.head);
    if(document.body)walk(document.body);
    window.dispatchEvent(new CustomEvent('languagechange',{detail:{language}}));
  };
  document.addEventListener('change',event=>{
    if(!event.target.matches('[data-language-picker]'))return;
    language=event.target.value==='id'?'id':'en';
    try{localStorage.setItem('unbound-web-language',language);}catch(_){ }
    apply();
  });
  window.t=translate;
  apply();
  if(document.body){
    new MutationObserver(records=>records.forEach(record=>{
      if(record.type==='characterData')processText(record.target);
      else if(record.type==='attributes')processElement(record.target);
      else record.addedNodes.forEach(walk);
    })).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['aria-label','title','placeholder','alt','data-confirm']});
  }
})();
