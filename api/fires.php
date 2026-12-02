<?php
require __DIR__ . '/../includes/db.php';

header('Content-Type: application/json; charset=utf-8');

$year  = filter_input(INPUT_GET, 'year',  FILTER_VALIDATE_INT);
$month = filter_input(INPUT_GET, 'month', FILTER_VALIDATE_INT);

if (!$year || $year < 2000 || $year > 2100 || !$month || $month < 1 || $month > 12) {
    http_response_code(400);
    echo json_encode(['error' => 'year (2000-2100) et month (1-12) sont requis']);
    exit;
}


$start = sprintf('%04d-%02d-01', $year, $month);
$end   = (new DateTimeImmutable($start))->modify('+1 month')->format('Y-m-d');

try {
    $stmt = db()->prepare(
        'SELECT lat_cell AS lat, lon_cell AS lon,
                SUM(fire_count) AS n, SUM(total_frp) AS frp
         FROM fire_daily
         WHERE fire_date >= :start AND fire_date < :end
         GROUP BY lat_cell, lon_cell'
    );
    $stmt->execute(['start' => $start, 'end' => $end]);

    echo json_encode(array_map(fn($r) => [
        'lat' => (float) $r['lat'],
        'lon' => (float) $r['lon'],
        'n'   => (int) $r['n'],
        'frp' => round((float) $r['frp'], 1),
    ], $stmt->fetchAll()));
} catch (Throwable $e) {
    error_log($e->getMessage());
    http_response_code(500);
    echo json_encode(['error' => 'Erreur serveur']);
}