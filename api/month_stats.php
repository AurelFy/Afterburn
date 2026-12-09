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

$first = new DateTimeImmutable(sprintf('%04d-%02d-01', $year, $month));
$start = $first->format('Y-m-d');
$end = $first->modify('+1 month')->format('Y-m-d');

try {
    $stmt = db()->prepare(
        'SELECT COALESCE(SUM(fire_count), 0) AS detections,
                COALESCE(SUM(CASE WHEN fire_count > 0 THEN 1 ELSE 0 END), 0) AS active_days,
                COUNT(*) AS days_with_data
         FROM daily_stats
         WHERE fire_date >= :start AND fire_date < :end'
    );
    $stmt->execute(['start' => $start, 'end' => $end]);
    $row = $stmt->fetch();

    $peakStmt = db()->prepare(
        'SELECT fire_date, fire_count
         FROM daily_stats
         WHERE fire_date >= :start AND fire_date < :end
         ORDER BY fire_count DESC, fire_date ASC
         LIMIT 1'
    );
    $peakStmt->execute(['start' => $start, 'end' => $end]);
    $peak = $peakStmt->fetch();

    $dailyStmt = db()->prepare(
        'SELECT fire_date, fire_count
         FROM daily_stats
         WHERE fire_date >= :start AND fire_date < :end
         ORDER BY fire_date'
    );
    $dailyStmt->execute(['start' => $start, 'end' => $end]);
    $daily = array_map(
        fn($r) => ['date' => $r['fire_date'], 'n' => (int) $r['fire_count']],
        $dailyStmt->fetchAll()
    );


    $yearsStmt = db()->prepare(
        'SELECT YEAR(fire_date) AS year, SUM(fire_count) AS detections
         FROM daily_stats
         WHERE MONTH(fire_date) = :month
         GROUP BY YEAR(fire_date)
         ORDER BY YEAR(fire_date)'
    );
    $yearsStmt->execute(['month' => $month]);
    $sameMonth = array_map(
        fn($r) => ['year' => (int) $r['year'], 'n' => (int) $r['detections']],
        $yearsStmt->fetchAll()
    );


    $countryStmt = db()->prepare(
        "SELECT country_code, fire_count
         FROM fire_monthly_stats
         WHERE year = :year AND month = :month AND country_code <> 'XX'
         ORDER BY fire_count DESC
         LIMIT 5"
    );
    $countryStmt->execute(['year' => $year, 'month' => $month]);
    $topCountries = array_map(
        fn($r) => ['code' => $r['country_code'], 'n' => (int) $r['fire_count']],
        $countryStmt->fetchAll()
    );
        
    
    echo json_encode([
        'year' => $year,
        'month' => $month,
        'detections' => (int) $row['detections'],
        'active_days' => (int) $row['active_days'],
        'days_with_data' => (int) $row['days_with_data'],
        'days_in_month' => (int) $first->format('t'),
        'peak_date' => $peak ? $peak['fire_date'] : null,
        'peak_count' => $peak ? (int) $peak['fire_count'] : 0,
        'daily' => $daily,
        'same_month_years' => $sameMonth,
        'top_countries'  => $topCountries,
    ]);
} catch (Throwable $e) {
    error_log($e->getMessage());
    http_response_code(500);
    echo json_encode(['error' => 'Erreur serveur']);
}