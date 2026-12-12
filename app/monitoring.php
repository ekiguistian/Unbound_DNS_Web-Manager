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
