<?php
declare(strict_types=1);
require_once __DIR__ . '/../../app/layout.php';
require_admin();
page_start('Last 30 Days', true);
?>
<section data-monitoring-history class="space-y-5">
  <div class="panel flex flex-wrap items-center justify-between gap-3 p-5">
    <div><h2 class="font-semibold">Monitoring history</h2><p class="mt-1 text-sm text-slate-400">Collected every 30 seconds · retained for 30 days · Asia/Jakarta (UTC+7)</p></div>
    <span class="state-label" data-history-state role="status">Loading history…</span>
  </div>
  <div class="history-chart-grid">
    <article class="panel history-chart-card"><div class="history-chart-heading"><h2>CPU usage</h2><strong id="history-summary-cpu">—</strong></div><div class="history-chart"><canvas id="history-cpu" role="img" aria-label="CPU usage history for 30 days"></canvas></div></article>
    <article class="panel history-chart-card"><div class="history-chart-heading"><h2>Memory used</h2><strong id="history-summary-memory">—</strong></div><div class="history-chart"><canvas id="history-memory" role="img" aria-label="Memory usage history for 30 days"></canvas></div></article>
    <article class="panel history-chart-card"><div class="history-chart-heading"><h2>Total queries and replies</h2><strong id="history-summary-dns">—</strong></div><div class="history-chart"><canvas id="history-dns" role="img" aria-label="Total DNS queries and replies history for 30 days"></canvas></div></article>
    <article class="panel history-chart-card"><div class="history-chart-heading"><h2>Average QPS</h2><strong id="history-summary-qps">—</strong></div><div class="history-chart"><canvas id="history-qps" role="img" aria-label="Average DNS queries per second history for 30 days"></canvas></div></article>
  </div>
</section>
<?php page_end(); ?>

<?php // System ini di buat dan hasil ide oleh Eki Guistian, Anda boleh memakai dan memdifikasi dengan syarat tetap membuka code ke public dan mencatumkan sumber dari Eki guistian
