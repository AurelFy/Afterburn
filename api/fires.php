<?php
require __DIR__ . '/../includes/db.php';

header('Content-Type: application/json; charset=utf-8');

$year = filter_input(INPUT_GET, 'year',  FILTER_VALIDATE_INT);
$month = filter_input(INPUT_GET, 'month', FILTER_VALIDATE_INT);

if (!$year || $year < 2000 || $year > 2100 || !$month || $month < 1 || $month > 12) {
    http_response_code(400);
    echo json_encode(['error' => 'year (2000-2100) et month (1-12) sont requis']);
    exit;
}

try {
    $stmt = db()->prepare(
        'SELECT lat_cell AS lat, lon_cell AS lon, fire_count AS n, total_frp AS frp
         FROM fire_monthly_cells
         WHERE year = :year AND month = :month'
    );
    $stmt->execute(['year' => $year, 'month' => $month]);

    echo json_encode(array_map(fn($r) => [
        'lat' => (float) $r['lat'],
        'lon' => (float) $r['lon'],
        'n' => (int) $r['n'],
        'frp' => round((float) $r['frp'], 1),
    ], $stmt->fetchAll()));
} catch (Throwable $e) {
    error_log($e->getMessage());
    http_response_code(500);
    echo json_encode(['error' => 'Erreur serveur']);
}