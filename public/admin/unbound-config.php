<?php
declare(strict_types=1);
require_once __DIR__ . '/../../app/layout.php';
require_admin();
page_start('Generate Unbound Config', true);
?>
<section class="grid gap-5 xl:grid-cols-[.8fr_1.2fr]" data-unbound-config-generator>
  <div class="panel p-5 sm:p-6">
    <h2 class="font-semibold">Spesifikasi server</h2>
    <p class="mt-2 text-sm leading-6 text-slate-400">Generator ini berjalan di browser. Input tidak dikirim ke server, dan konfigurasi tidak diterapkan atau disimpan ke database maupun file server.</p>
    <form class="mt-5 grid gap-4" data-config-form>
      <label class="block text-sm">IP Server
        <input class="form-input mt-1" name="server_ip" placeholder="192.0.2.53" required autocomplete="off" spellcheck="false">
      </label>
      <label class="block text-sm">IP ACL (satu CIDR per baris atau pisahkan dengan koma)
        <textarea class="form-textarea mt-1 min-h-[7rem] font-mono" name="acl" placeholder="192.0.2.0/24&#10;2001:db8:1::/64" required spellcheck="false"></textarea>
      </label>
      <div class="grid gap-4 sm:grid-cols-2">
        <label class="block text-sm">Jumlah CPU / core
          <input class="form-input mt-1" name="cpu" type="number" min="1" max="512" step="1" value="4" required>
        </label>
        <label class="block text-sm">RAM (GiB)
          <input class="form-input mt-1" name="ram" type="number" min="0.5" max="1048576" step="0.5" value="8" required>
        </label>
        <label class="block text-sm">Ukuran disk (GB)
          <input class="form-input mt-1" name="disk" type="number" min="1" max="1048576" step="1" value="100" required>
        </label>
        <label class="block text-sm">Target user (minimal 10.000)
          <input class="form-input mt-1" name="users" type="number" min="10000" max="1000000000" step="1" value="10000" required>
        </label>
      </div>
      <label class="block text-sm">Remote Control
        <select class="form-select mt-1" name="remote_control"><option value="yes" selected>Yes</option><option value="no">No</option></select>
      </label>
      <button class="btn-primary sm:w-fit" type="submit"><i class="fa-solid fa-wand-magic-sparkles" aria-hidden="true"></i>Generate konfigurasi</button>
      <p data-config-error class="text-sm text-rose-300" role="alert"></p>
    </form>
  </div>
  <div class="panel min-w-0 p-5 sm:p-6">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div><h2 class="font-semibold">Pratinjau hasilgenerate.txt</h2><p class="mt-1 text-sm text-slate-400">Hanya ada sementara di halaman ini. Generate berikutnya mengganti hasil sebelumnya.</p></div>
      <button class="btn-secondary" type="button" data-config-download disabled><i class="fa-solid fa-download" aria-hidden="true"></i>Unduh .txt</button>
    </div>
    <textarea class="form-textarea mt-5 min-h-[28rem] w-full font-mono text-xs leading-6" data-config-output aria-label="Hasil konfigurasi Unbound" readonly placeholder="Isi spesifikasi lalu tekan Generate konfigurasi."></textarea>
    <div class="mt-4 space-y-2 text-xs leading-5 text-slate-400">
      <p id="config-resource-summary" role="status">Ringkasan kalkulasi akan tampil setelah generate.</p>
      <p>Cache memakai RAM; file ukuran disk tidak dialokasikan ke opsi Unbound karena tidak ada cache disk bawaan pada konfigurasi ini. Estimasi cache menggunakan kira-kira 2,5× overhead memori yang dikonfigurasi dan menyisakan ruang untuk OS serta proses lain.</p>
      <p>Target user adalah estimasi skala pengguna, bukan kapasitas terjamin. Throughput nyata bergantung pada pola kueri, jaringan, sistem operasi, dan fitur build Unbound.</p>
    </div>
  </div>
</section>
<?php page_end(); ?>
