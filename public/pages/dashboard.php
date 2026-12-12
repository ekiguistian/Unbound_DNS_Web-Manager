<?php
declare(strict_types=1);
require_once __DIR__ . '/../../app/layout.php';
require_admin();
page_start('Pemantauan Unbound', true, 'dashboard');
$groups = [
    'DNS statistics' => ['qps'=>'Query rate', 'cache_hit_ratio'=>'Cache hit ratio', 'recursion_avg_ms'=>'Recursion latency'],
    'Server resources' => ['cpu_percent'=>'CPU usage', 'memory_used_mb'=>'Memory used', 'disk_used_gb'=>'Disk space used'],
    'Network' => ['network'=>'Network traffic'],
];
?>
<div class="mb-4 flex justify-end">
  <a class="btn-secondary" href="https://app.midtrans.com/payment-links/b45ec2c9-80f7-4dd8-b2e9-e18d430d192e-7l5NTR4t"
    target="_blank" rel="noopener noreferrer">Support me</a>
</div>
<div data-dashboard>
  <section class="panel host-strip"><div><strong id="host">Memuat informasi server…</strong><p id="system-info"></p></div>
    <div><span>Unbound</span><strong id="service">—</strong></div>
    <div><span>Live window · last 30 seconds · refreshed every second</span><strong id="sample" role="status">Waiting for data</strong></div>
  </section>
  <?php foreach ($groups as $group => $charts): ?>
  <section class="monitor-section" aria-label="<?=e($group)?>">
  <h2 class="monitor-section-title"><?=e($group)?></h2>
  <div class="monitor-grid">
  <?php foreach ($charts as $key=>$label): ?>
    <section class="panel telemetry <?= $key === 'network' ? 'wide-chart' : '' ?>">
      <div class="chart-heading"><h3><?=e($label)?></h3><?php if ($key === 'network'): ?>
        <select class="form-select" id="interface" aria-label="Interface jaringan"></select><?php endif; ?></div>
      <strong id="value-<?=e($key)?>">—</strong>
      <?php if (in_array($key, ['cpu_percent', 'memory_used_mb'], true)): ?>
      <div class="progress-track" role="progressbar" id="progress-<?=e($key)?>" aria-label="<?=e($label)?> percentage" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
        <span class="progress-fill" id="progress-fill-<?=e($key)?>"></span>
      </div><p class="progress-caption" id="progress-label-<?=e($key)?>">Penggunaan —</p>
      <?php endif; ?>
      <div class="telemetry-visuals <?=in_array($key, ['cache_hit_ratio', 'cpu_percent', 'memory_used_mb', 'disk_used_gb'], true) ? 'with-pie' : ''?>">
        <div class="plot"><canvas id="chart-<?=e($key)?>" aria-label="<?=e($label)?> · live trend, last 30 seconds" role="img"></canvas></div>
        <?php if (in_array($key, ['cache_hit_ratio', 'cpu_percent', 'memory_used_mb', 'disk_used_gb'], true)): ?>
        <div class="pie-plot"><canvas id="pie-<?=e($key)?>" aria-label="Composition · <?=e($label)?>" role="img"></canvas></div>
        <?php endif; ?>
      </div>
    </section>
  <?php endforeach; ?></div>
  </section>
  <?php endforeach; ?>
  <section class="panel p-5 mt-5"><h2 class="font-semibold">Statistik server</h2><dl class="detail-grid">
  <?php foreach (['queries'=>'Total kueri','replies'=>'Total jawaban','load'=>'Beban rata-rata (1 / 5 / 15 menit)','uptime'=>'Waktu aktif Linux','types'=>'Tipe kueri','codes'=>'Kode respons'] as $id=>$label): ?>
    <div><dt><?=e($label)?></dt><dd id="detail-<?=e($id)?>">—</dd></div>
  <?php endforeach; ?></dl>
    <div id="extended-statistics-notice" class="panel monitoring-notice mt-5" hidden role="status">
      <div><strong>Detailed DNS statistics are disabled</strong><p>Enable extended statistics to collect query types and response codes.</p></div>
      <button id="enable-extended-statistics" class="btn-secondary" type="button">Enable detailed statistics</button>
      <p id="extended-statistics-result" class="monitoring-notice-result" aria-live="polite"></p>
    </div>
    <div class="distribution-grid mt-5">
      <article class="distribution-card"><h3>Tipe kueri</h3><p class="distribution-summary" id="summary-types">Menunggu data…</p><div class="distribution-plot"><canvas id="pie-types" aria-label="Distribusi tipe kueri DNS" role="img"></canvas></div></article>
      <article class="distribution-card"><h3>Kode respons</h3><p class="distribution-summary" id="summary-codes">Menunggu data…</p><div class="distribution-plot"><canvas id="pie-codes" aria-label="Distribusi kode respons DNS" role="img"></canvas></div></article>
    </div>
    <div class="distribution-grid mt-4">
      <article class="distribution-card"><h3>Total kueri dan jawaban · 30 detik</h3><div class="distribution-plot"><canvas id="chart-dns-totals" aria-label="Tren total kueri dan jawaban DNS" role="img"></canvas></div></article>
      <article class="distribution-card"><h3>Load average · 30 detik</h3><div class="distribution-plot"><canvas id="chart-load" aria-label="Tren load average satu, lima, dan lima belas menit" role="img"></canvas></div></article>
    </div>
  </section>
</div>
<?php page_end(); ?>

<?php // System ini di buat dan hasil ide oleh Eki Guistian, Anda boleh memakai dan memdifikasi dengan syarat tetap membuka code ke public dan mencatumkan sumber dari Eki guistian. sesuai aturan opensource
