<?php
declare(strict_types=1);

require_once __DIR__ . '/../bin/firewall.php';

$expectedRules = [
    firewall_rule('allow', 'in', 'tcp', '22', ''),
    firewall_rule('allow', 'in', 'tcp', '443', ''),
    firewall_rule('allow', 'in', 'tcp', '853', ''),
    firewall_rule('allow', 'in', 'tcp', '53', ''),
    firewall_rule('allow', 'in', 'udp', '53', ''),
];
$expectedDefaults = [['deny', 'incoming'], ['allow', 'outgoing'], ['deny', 'routed']];

if (firewall_baseline_rules() !== $expectedRules) {
    throw new RuntimeException('UFW baseline rules do not match the required inbound ports.');
}
if (firewall_baseline_defaults() !== $expectedDefaults) {
    throw new RuntimeException('UFW baseline policies do not match the expected directions.');
}

echo "PASS: static UFW rules allow TCP 22/443/853 and TCP+UDP 53; outgoing is allowed by default\n";
