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
