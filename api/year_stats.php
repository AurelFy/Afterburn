<?php
require __DIR__ . '/../includes/db.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: public, max-age=3600');

try {
    $stmt = db()->query(
        'SELECT b.year, b.burned_area_km2, a.carbon_mt
         FROM (
             SELECT year, SUM(area_km2) AS burned_area_km2
             FROM burned_area_monthly
             GROUP BY year
         ) b
         LEFT JOIN annual_stats a ON a.year = b.year
         ORDER BY b.year'
    );

    echo json_encode([
        'years' => array_map(
            fn($r) => [
                'year'            => (int) $r['year'],
                'burned_area_km2' => round((float) $r['burned_area_km2']),
                'carbon_mt'       => $r['carbon_mt'] === null ? null : round((float) $r['carbon_mt'], 1),
            ],
            $stmt->fetchAll()
        ),
    ]);
} catch (Throwable $e) {
    error_log($e->getMessage());
    http_response_code(500);
    echo json_encode(['error' => 'Erreur serveur']);
}