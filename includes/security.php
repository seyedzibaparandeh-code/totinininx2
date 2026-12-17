<?php
declare(strict_types=1);

require_once __DIR__ . '/db.php';
require_once __DIR__ . '/response.php';

function client_ip(): string
{
    return substr((string) ($_SERVER['REMOTE_ADDR'] ?? '0.0.0.0'), 0, 45);
}

function is_https_request(): bool
{
    if (!empty($_SERVER['HTTPS']) && strtolower((string) $_SERVER['HTTPS']) !== 'off') {
        return true;
    }
    if (isset($_SERVER['SERVER_PORT']) && (int) $_SERVER['SERVER_PORT'] === 443) {
        return true;
    }
    if (!empty($_SERVER['HTTP_X_FORWARDED_PROTO']) && strtolower((string) $_SERVER['HTTP_X_FORWARDED_PROTO']) === 'https') {
        return true;
    }
    return false;
}

function read_json_body(): array
{
    $contentLength = (int) ($_SERVER['CONTENT_LENGTH'] ?? 0);
    if ($contentLength > TOOTI_MAX_JSON_BODY_BYTES) {
        json_err('حجم درخواست بیش از حد مجاز است.', 413);
    }
    $raw = file_get_contents('php://input', false, null, 0, TOOTI_MAX_JSON_BODY_BYTES + 1);
    if ($raw === false || trim($raw) === '') {
        return [];
    }
    if (strlen($raw) > TOOTI_MAX_JSON_BODY_BYTES) {
        json_err('حجم درخواست بیش از حد مجاز است.', 413);
    }
    $decoded = json_decode($raw, true);
    if (!is_array($decoded)) {
        json_err('فرمت JSON درخواست نامعتبر است.', 400);
    }
    return $decoded;
}

function normalize_digits(string $str): string
{
    $fa = ['۰','۱','۲','۳','۴','۵','۶','۷','۸','۹'];
    $ar = ['٠','١','٢','٣','٤','٥','٦','٧','٨','٩'];
    $en = ['0','1','2','3','4','5','6','7','8','9'];
    return str_replace($ar, $en, str_replace($fa, $en, $str));
}

function normalize_phone(string $phone): string
{
    $p = preg_replace('/[\s\-\(\)]+/', '', normalize_digits(trim($phone))) ?? '';
    if (str_starts_with($p, '+98')) {
        $p = '0' . substr($p, 3);
    } elseif (str_starts_with($p, '0098')) {
        $p = '0' . substr($p, 4);
    } elseif (str_starts_with($p, '98') && strlen($p) === 12) {
        $p = '0' . substr($p, 2);
    }
    return $p;
}

function is_valid_iran_phone(string $phone): bool
{
    return (bool) preg_match('/^09\d{9}$/', $phone);
}

function is_valid_email(string $email): bool
{
    return strlen($email) <= 190 && filter_var($email, FILTER_VALIDATE_EMAIL) !== false;
}

function clean_text(mixed $val, int $maxLen = 255): string
{
    $s = trim((string) $val);
    $s = preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/u', '', $s) ?? '';
    if (mb_strlen($s, 'UTF-8') > $maxLen) {
        $s = mb_substr($s, 0, $maxLen, 'UTF-8');
    }
    return $s;
}

function sanitize_html_safe(string $html): string
{
    // Strip dangerous tags and event handlers while keeping safe formatting HTML
    $clean = preg_replace('#<\s*(script|iframe|object|embed|applet|meta|link|base|form)\b[^>]*>.*?<\s*/\s*\1\s*>#is', '', $html) ?? '';
    $clean = preg_replace('#<\s*(script|iframe|object|embed|applet|meta|link|base|form)\b[^>]*\/?>#is', '', $clean) ?? '';
    $clean = preg_replace('/\s+on[a-z]+\s*=\s*(?:"[^"]*"|\'[^\']*\'|[^\s>]+)/i', '', $clean) ?? '';
    $clean = preg_replace('/(href|src)\s*=\s*(["\'])\s*(?:javascript|vbscript|data\s*:\s*text\/html)[^"\']*\2/i', '$1=$2#$2', $clean) ?? '';
    return $clean;
}

function csrf_token(): string
{
    if (empty($_SESSION['_csrf_token']) || !is_string($_SESSION['_csrf_token'])) {
        $_SESSION['_csrf_token'] = bin2hex(random_bytes(32));
    }
    return $_SESSION['_csrf_token'];
}

function verify_same_origin(): void
{
    $host = strtolower((string) ($_SERVER['HTTP_HOST'] ?? ''));
    if ($host === '') {
        return;
    }
    $origin = (string) ($_SERVER['HTTP_ORIGIN'] ?? '');
    if ($origin !== '') {
        $originHost = strtolower((string) parse_url($origin, PHP_URL_HOST));
        $originPort = parse_url($origin, PHP_URL_PORT);
        $originFull = $originPort ? ($originHost . ':' . $originPort) : $originHost;
        if ($originFull !== $host && $originHost !== $host) {
            json_err('درخواست از مبدا غیرمجاز رد شد.', 403);
        }
    }
}

function verify_csrf(?array $body = null): void
{
    if (function_exists('start_secure_session') && session_status() !== PHP_SESSION_ACTIVE) {
        start_secure_session();
    }
    verify_same_origin();
    $sessionToken = (string) ($_SESSION['_csrf_token'] ?? '');
    $headerToken = (string) ($_SERVER['HTTP_X_CSRF_TOKEN'] ?? '');
    $bodyToken = is_array($body) ? (string) ($body['_csrf'] ?? '') : '';
    $provided = $headerToken !== '' ? $headerToken : $bodyToken;

    if ($sessionToken === '' || $provided === '' || !hash_equals($sessionToken, $provided)) {
        json_err('توکن امنیتی (CSRF) نامعتبر یا منقضی است. صفحه را رفرش کنید.', 403);
    }
}

function rate_limit_check(string $bucketKey, int $maxHits, int $windowSeconds, int $blockSeconds = 0): void
{
    $pdo = DB::pdo();
    $now = time();
    $stmt = $pdo->prepare('SELECT hits, window_start, blocked_until FROM rate_limits WHERE bucket_key = :k LIMIT 1');
    $stmt->execute([':k' => $bucketKey]);
    $row = $stmt->fetch();

    if ($row) {
        $blockedUntil = (int) $row['blocked_until'];
        if ($blockedUntil > $now) {
            json_err('تعداد درخواست‌های شما بیش از حد مجاز است. لطفاً کمی صبر کنید.', 429, ['retry_after' => $blockedUntil - $now]);
        }
        $windowStart = (int) $row['window_start'];
        $hits = (int) $row['hits'];

        if (($now - $windowStart) >= $windowSeconds) {
            $upd = $pdo->prepare('UPDATE rate_limits SET hits = 1, window_start = :ws, blocked_until = 0 WHERE bucket_key = :k');
            $upd->execute([':ws' => $now, ':k' => $bucketKey]);
            return;
        }

        $hits++;
        if ($hits > $maxHits) {
            $until = $blockSeconds > 0 ? ($now + $blockSeconds) : ($windowStart + $windowSeconds);
            $upd = $pdo->prepare('UPDATE rate_limits SET hits = :h, blocked_until = :bu WHERE bucket_key = :k');
            $upd->execute([':h' => $hits, ':bu' => $until, ':k' => $bucketKey]);
            json_err('تعداد درخواست‌های شما بیش از حد مجاز است. لطفاً کمی صبر کنید.', 429, ['retry_after' => max(1, $until - $now)]);
        }

        $upd = $pdo->prepare('UPDATE rate_limits SET hits = :h WHERE bucket_key = :k');
        $upd->execute([':h' => $hits, ':k' => $bucketKey]);
        return;
    }

    $ins = $pdo->prepare('INSERT INTO rate_limits (bucket_key, hits, window_start, blocked_until) VALUES (:k, 1, :ws, 0)');
    $ins->execute([':k' => $bucketKey, ':ws' => $now]);
}

function audit_log(?int $adminId, string $action, string $targetType = '', string $targetId = '', array $details = []): void
{
    try {
        $pdo = DB::pdo();
        $stmt = $pdo->prepare(
            'INSERT INTO audit_logs (admin_id, action, target_type, target_id, details_json, ip_address)
             VALUES (:aid, :act, :tt, :tid, :det, :ip)'
        );
        $stmt->execute([
            ':aid' => $adminId,
            ':act' => clean_text($action, 100),
            ':tt'  => clean_text($targetType, 60),
            ':tid' => clean_text($targetId, 80),
            ':det' => json_encode($details, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
            ':ip'  => client_ip(),
        ]);
    } catch (Throwable $e) {
        app_log_error('audit_log', $e);
    }
}
