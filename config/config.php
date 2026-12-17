<?php
declare(strict_types=1);

if (!defined('TOOTI_ROOT')) {
    define('TOOTI_ROOT', dirname(__DIR__));
}

// 'auto' | 'mysql' | 'sqlite'
// On production host: set TOOTI_DB_DRIVER='mysql' (or fill TOOTI_DB_NAME / TOOTI_DB_USER below).
define('TOOTI_DB_DRIVER', getenv('TOOTI_DB_DRIVER') ?: 'auto');

// MySQL / MariaDB credentials (for cPanel / DirectAdmin / Linux host)
define('TOOTI_DB_HOST', getenv('TOOTI_DB_HOST') ?: '127.0.0.1');
define('TOOTI_DB_PORT', getenv('TOOTI_DB_PORT') ?: '3306');
define('TOOTI_DB_NAME', getenv('TOOTI_DB_NAME') ?: ''); // e.g. 'tootinini_db'
define('TOOTI_DB_USER', getenv('TOOTI_DB_USER') ?: ''); // e.g. 'tootinini_user'
define('TOOTI_DB_PASS', getenv('TOOTI_DB_PASS') ?: '');
define('TOOTI_DB_CHARSET', 'utf8mb4');

// SQLite fallback path (used automatically if MySQL is not configured or pdo_mysql is unavailable)
define('TOOTI_SQLITE_PATH', TOOTI_ROOT . '/storage/totinini.sqlite');

// Security & Environment
define('TOOTI_APP_DEBUG', (getenv('TOOTI_APP_DEBUG') === '1'));
define('TOOTI_APP_SECRET', getenv('TOOTI_APP_SECRET') ?: 'change-this-to-a-long-random-64-char-secret-on-production-host');
define('TOOTI_OTP_TTL_SECONDS', 90);
define('TOOTI_OTP_MAX_ATTEMPTS', 5);
define('TOOTI_MAX_JSON_BODY_BYTES', 2 * 1024 * 1024); // 2 MB
define('TOOTI_MAX_UPLOAD_BYTES', 5 * 1024 * 1024);    // 5 MB
