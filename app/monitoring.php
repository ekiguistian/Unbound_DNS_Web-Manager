<?php
declare(strict_types=1);

/** Parse Unbound extended counters into a bounded, numeric distribution map. */
function unbound_stat_distribution(string $stats, string $kind): array
{
    $prefix = match ($kind) {
        'query_type' => 'num.query.type',
        'response_code' => 'num.answer.rcode',
        default => throw new InvalidArgumentException('Unknown Unbound statistics distribution.'),
    };
    $pattern = '/^' . preg_quote($prefix, '/') . '\.([A-Za-z0-9_-]{1,32})=([0-9]{1,20})\r?$/m';
    if (!preg_match_all($pattern, $stats, $matches, PREG_SET_ORDER)) {
        return [];
    }

    $distribution = [];
    foreach ($matches as $match) {
        $label = strtoupper($match[1]);
        $count = (int)$match[2];
        if ($count > 0) {
            $distribution[$label] = ($distribution[$label] ?? 0) + $count;
        }
    }
    return $distribution;
}

function monitoring_history_slot(int $timestamp, int $intervalSeconds = 60): int
{
    if ($timestamp < 0 || $intervalSeconds < 1) {
        throw new InvalidArgumentException('Timestamp harus non-negatif dan interval riwayat harus positif.');
    }
    return intdiv($timestamp, $intervalSeconds) * $intervalSeconds;
}

function monitoring_history_qps(bool $dnsAvailable, bool $hasPreviousSample, ?int $previousQueries, int $currentQueries, float $elapsedSeconds, ?float $sampleQps): ?float
{
    if (!$dnsAvailable) return null;
    if (!$hasPreviousSample) return $sampleQps;
    if ($elapsedSeconds <= 0 || $elapsedSeconds > 90 || $currentQueries < $previousQueries) return null;
    if ($previousQueries === null) return $sampleQps;
    return ($currentQueries - $previousQueries) / $elapsedSeconds;
}
