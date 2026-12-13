<?php
require __DIR__ . '/../includes/db.php';

header('Content-Type: application/json; charset=utf-8');

try {
    $stmt = db()->query(
        'SELECT year, SUM(area_km2) AS burned_area_km2
         FROM burned_area_monthly
         GROUP BY year
         ORDER BY year'
    );

    echo json_encode([
        'years' => array_map(
            fn($r) => [
                'year'            => (int) $r['year'],
                'burned_area_km2' => round((float) $r['burned_area_km2']),
            ],
            $stmt->fetchAll()
        ),
    ]);
} catch (Throwable $e) {
    error_log($e->getMessage());
    http_response_code(500);
    echo json_encode(['error' => 'Erreur serveur']);
}