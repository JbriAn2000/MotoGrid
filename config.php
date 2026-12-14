<?php
declare(strict_types=1);

ini_set('display_errors', '0');
ini_set('log_errors', '1');
error_reporting(E_ALL);

if (session_status() !== PHP_SESSION_ACTIVE) {
    $forwardedHttps = !empty($_SERVER['HTTP_X_FORWARDED_PROTO'])
        && str_contains((string) $_SERVER['HTTP_X_FORWARDED_PROTO'], 'https');
    $secureCookie = $forwardedHttps || (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off');
    session_set_cookie_params([
        'lifetime' => 0,
        'path' => '/',
        'domain' => '',
        'secure' => $secureCookie,
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
    session_start();
}
header('Content-Type: application/json; charset=utf-8');

function envValue(string $name, string $default = ''): string
{
    $value = getenv($name);
    return $value === false || $value === '' ? $default : $value;
}

function db(): PDO
{
    static $pdo = null;
    if ($pdo instanceof PDO) {
        return $pdo;
    }

    $host = envValue('DB_HOST', '127.0.0.1');
    $port = envValue('DB_PORT', '5432');
    $database = envValue('DB_DATABASE', 'postgres');
    $username = envValue('DB_USERNAME', 'postgres');
    $password = envValue('DB_PASSWORD', '');
    $sslmode = envValue('DB_SSLMODE', 'require');
    $dsn = "pgsql:host={$host};port={$port};dbname={$database};sslmode={$sslmode}";

    $pdo = new PDO($dsn, $username, $password, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ]);
    return $pdo;
}

