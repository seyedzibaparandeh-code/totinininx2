<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/config/config.php';

if (!TOOTI_APP_DEBUG) {
    ini_set('display_errors', '0');
    error_reporting(E_ALL);
}

function app_log_error(string $context, Throwable $e): void
{
    $logDir = TOOTI_ROOT . '/storage/logs';
    if (!is_dir($logDir)) {
        @mkdir($logDir, 0750, true);
    }
    $line = sprintf(
        "[%s] %s: %s in %s:%d\n",
        date('Y-m-d H:i:s'),
        $context,
        $e->getMessage(),
        $e->getFile(),
        $e->getLine()
    );
    @file_put_contents($logDir . '/app.log', $line, FILE_APPEND | LOCK_EX);
}

function send_security_headers(): void
{
    if (headers_sent()) {
        return;
    }
    header('Content-Type: application/json; charset=utf-8');
    header('X-Content-Type-Options: nosniff');
    header('X-Frame-Options: SAMEORIGIN');
    header('Referrer-Policy: strict-origin-when-cross-origin');
    header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
    header('Pragma: no-cache');
}

function json_ok(array $data = [], int $status = 200): never
{
    send_security_headers();
    http_response_code($status);
    echo json_encode(['ok' => true] + $data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function json_err(string $message, int $status = 400, array $extra = []): never
{
    send_security_headers();
    http_response_code($status);
    echo json_encode(['ok' => false, 'error' => $message] + $extra, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function require_method(string ...$allowed): string
{
    $method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
    if (!in_array($method, $allowed, true)) {
        json_err('متد درخواست مجاز نیست.', 405);
    }
    return $method;
}

set_exception_handler(static function (Throwable $e): void {
    app_log_error('UncaughtException', $e);
    $msg = TOOTI_APP_DEBUG ? ($e->getMessage() . ' @ ' . basename($e->getFile()) . ':' . $e->getLine()) : 'خطای داخلی سرور رخ داد.';
    json_err($msg, 500);
});
