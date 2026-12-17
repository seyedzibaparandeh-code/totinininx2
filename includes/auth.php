<?php
declare(strict_types=1);

require_once __DIR__ . '/security.php';

function start_secure_session(): void
{
    if (session_status() === PHP_SESSION_ACTIVE) {
        return;
    }

    ini_set('session.use_strict_mode', '1');
    ini_set('session.use_only_cookies', '1');
    ini_set('session.cookie_httponly', '1');

    $secure = is_https_request();
    session_name('TOOTISESSID');
    session_set_cookie_params([
        'lifetime' => 0,
        'path'     => '/',
        'domain'   => '',
        'secure'   => $secure,
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
    session_start();

    // Idle timeout (4 hours) & User-Agent binding check
    $now = time();
    if (!empty($_SESSION['user_id'])) {
        $uaHash = hash('sha256', (string) ($_SERVER['HTTP_USER_AGENT'] ?? ''));
        $lastSeen = (int) ($_SESSION['_last_seen'] ?? $now);
        if (($now - $lastSeen) > 14400 || (!empty($_SESSION['_ua_hash']) && !hash_equals((string) $_SESSION['_ua_hash'], $uaHash))) {
            logout_user_session();
            return;
        }
        $_SESSION['_last_seen'] = $now;
    }

    csrf_token();
}

function login_user_session(array $user): void
{
    start_secure_session();
    session_regenerate_id(true);
    $_SESSION['user_id'] = (int) $user['id'];
    $_SESSION['_ua_hash'] = hash('sha256', (string) ($_SERVER['HTTP_USER_AGENT'] ?? ''));
    $_SESSION['_last_seen'] = time();
    $_SESSION['_csrf_token'] = bin2hex(random_bytes(32));
}

function logout_user_session(): void
{
    if (session_status() !== PHP_SESSION_ACTIVE) {
        return;
    }
    $_SESSION = [];
    if (ini_get('session.use_cookies')) {
        $params = session_get_cookie_params();
        setcookie(
            session_name(),
            '',
            time() - 42000,
            $params['path'],
            $params['domain'],
            (bool) $params['secure'],
            (bool) $params['httponly']
        );
    }
    session_destroy();
    session_start();
    $_SESSION['_csrf_token'] = bin2hex(random_bytes(32));
}

function current_user(): ?array
{
    start_secure_session();
    $uid = (int) ($_SESSION['user_id'] ?? 0);
    if ($uid <= 0) {
        return null;
    }

    $pdo = DB::pdo();
    $stmt = $pdo->prepare(
        'SELECT id, name, email, phone, role, is_active, cash_balance, gift_balance, gift_rule_json, created_at
         FROM users WHERE id = :id LIMIT 1'
    );
    $stmt->execute([':id' => $uid]);
    $user = $stmt->fetch();

    if (!$user || (int) $user['is_active'] !== 1) {
        logout_user_session();
        return null;
    }
    return $user;
}

function public_user_payload(array $user): array
{
    $giftRule = null;
    if (!empty($user['gift_rule_json'])) {
        $decoded = json_decode((string) $user['gift_rule_json'], true);
        if (is_array($decoded)) {
            $giftRule = $decoded;
        }
    }
    return [
        'id'           => (int) $user['id'],
        'name'         => (string) $user['name'],
        'email'        => $user['email'] ?: null,
        'phone'        => $user['phone'] ?: null,
        'role'         => (string) $user['role'],
        'cash_balance' => (int) $user['cash_balance'],
        'gift_balance' => (int) $user['gift_balance'],
        'total_wallet' => (int) $user['cash_balance'] + (int) $user['gift_balance'],
        'gift_rule'    => $giftRule,
    ];
}

function require_auth(): array
{
    $user = current_user();
    if (!$user) {
        json_err('لطفاً ابتدا وارد حساب کاربری خود شوید.', 401);
    }
    return $user;
}

function require_admin(): array
{
    $user = require_auth();
    if (($user['role'] ?? 'user') !== 'admin') {
        json_err('دسترسی غیرمجاز: فقط مدیر سایت مجاز است.', 403);
    }
    return $user;
}
