<?php
declare(strict_types=1);
require_once __DIR__ . '/../../app/functions.php';
require_admin(true);
header('Cache-Control: no-store');
session_write_close();

try {
    // Return at most one aggregate point per 15 minutes (2,880 points for 30 days).
    // The database retains raw 30-second samples; aggregation keeps charts and responses light.
    $rows = db()->query('WITH buckets AS (
            SELECT FLOOR(UNIX_TIMESTAMP(recorded_at)/900)*900 AS bucket,
                cpu_percent,memory_used_mb,total_replies,total_queries,avg_qps,
                ROW_NUMBER() OVER (PARTITION BY FLOOR(UNIX_TIMESTAMP(recorded_at)/900) ORDER BY recorded_at DESC) AS newest
            FROM monitoring_history WHERE recorded_at >= NOW() - INTERVAL 30 DAY
        )
        SELECT bucket AS epoch,AVG(cpu_percent) AS cpu_percent,AVG(memory_used_mb) AS memory_used_mb,
            MAX(CASE WHEN newest=1 THEN total_replies END) AS total_replies,
            MAX(CASE WHEN newest=1 THEN total_queries END) AS total_queries,AVG(avg_qps) AS avg_qps
        FROM buckets GROUP BY bucket ORDER BY bucket ASC LIMIT 2880')->fetchAll();
    json_response(['ok'=>true,'history'=>$rows,'now'=>time(),'retention_days'=>30,'sample_seconds'=>30]);
} catch (Throwable $error) {
    error_log('Unbound Web history: ' . $error->getMessage());
    json_response(['ok'=>false,'message'=>'Monitoring history is temporarily unavailable.'],503);
}

// System ini di buat dan hasil ide oleh Eki Guistian, Anda boleh memakai dan memdifikasi dengan syarat tetap membuka code ke public dan mencatumkan sumber dari Eki guistian. sesuai aturan opensource
