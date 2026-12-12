<?php
declare(strict_types=1);
require_once __DIR__ . '/../app/monitoring.php';

$stats = "total.num.queries=42\n"
    . "num.query.type.A=20\nnum.query.type.AAAA=17\r\nnum.query.type.other=5\n"
    . "num.answer.rcode.NOERROR=38\nnum.answer.rcode.NXDOMAIN=4\n"
    . "unrelated.num.query.type.A=999\nnum.query.type.INVALID=not-a-number\n";
$types = unbound_stat_distribution($stats, 'query_type');
$codes = unbound_stat_distribution($stats, 'response_code');
if ($types !== ['A' => 20, 'AAAA' => 17, 'OTHER' => 5]
    || $codes !== ['NOERROR' => 38, 'NXDOMAIN' => 4]
    || unbound_stat_distribution('', 'query_type') !== []) {
    fwrite(STDERR, "FAIL: Unbound extended statistics parsing\n");
    exit(1);
}
echo "PASS: query type and response code counters, CRLF, invalid lines and empty samples\n";

if (monitoring_history_slot(59) !== 0 || monitoring_history_slot(60) !== 60
    || monitoring_history_slot(119) !== 60 || monitoring_history_slot(120) !== 120) {
    fwrite(STDERR, "FAIL: one-minute history sample slots\n");
    exit(1);
}
if (monitoring_history_qps(true, true, 600, 1200, 60, 10.0) !== 10.0
    || monitoring_history_qps(true, true, 600, 1200, 180, 10.0) !== null
    || monitoring_history_qps(true, true, 1200, 100, 60, null) !== null
    || monitoring_history_qps(false, true, 600, 1200, 60, 10.0) !== null
    || monitoring_history_qps(true, false, null, 100, 0, 3.5) !== 3.5) {
    fwrite(STDERR, "FAIL: historical average QPS across normal, offline, and unavailable intervals\n");
    exit(1);
}
echo "PASS: one-minute history slots and QPS gaps after downtime or counter reset\n";
