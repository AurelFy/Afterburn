<?php
require __DIR__ . '/../includes/db.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: public, max-age=3600');  

$names = ['Europe', 'Northern America', 'South America', 'Africa', 'Asia', 'Australia'];

try {
    $stmt = db()->query(
        'SELECT continent, month, AVG(fire_count) AS avg_count
         FROM continent_monthly
         GROUP BY continent, month'
    );

    $byContinent = array_fill_keys($names, array_fill(0, 12, 0));
    foreach ($stmt->fetchAll() as $r) {
        if (isset($byContinent[$r['continent']])) {
            $byContinent[$r['continent']][(int) $r['month'] - 1] = (int) round((float) $r['avg_count']);
        }
    }

    echo json_encode([
        'continents' => array_map(
            fn($name) => ['name' => $name, 'months' => $byContinent[$name]],
            $names
        ),
    ]);
} catch (Throwable $e) {
    error_log($e->getMessage());
    http_response_code(500);
    echo json_encode(['error' => 'Erreur serveur']);
}