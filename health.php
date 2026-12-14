<?php
declare(strict_types=1);
require_once __DIR__ . '/config.php';

try {
    $pdo = db();
    $pdo->query('SELECT 1');
    $pdo->query('SELECT COUNT(*) FROM motorcycles');
    http_response_code(200);
    echo json_encode(['status' => 'ok', 'database' => 'connected']);
} catch (Throwable $error) {
    http_response_code(503);
    echo json_encode(['status' => 'degraded', 'database' => 'unavailable']);
}
