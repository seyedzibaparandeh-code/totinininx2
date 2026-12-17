<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/config/config.php';

final class DB
{
    private static ?PDO $pdo = null;
    private static string $activeDriver = 'sqlite';

    public static function driver(): string
    {
        self::pdo();
        return self::$activeDriver;
    }

    public static function pdo(): PDO
    {
        if (self::$pdo !== null) {
            return self::$pdo;
        }

        $wantMysql = (TOOTI_DB_DRIVER === 'mysql')
            || (TOOTI_DB_DRIVER === 'auto' && TOOTI_DB_NAME !== '' && TOOTI_DB_USER !== '' && extension_loaded('pdo_mysql'));

        $options = [
            PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES   => false,
        ];

        if ($wantMysql) {
            $dsn = sprintf(
                'mysql:host=%s;port=%s;dbname=%s;charset=%s',
                TOOTI_DB_HOST,
                TOOTI_DB_PORT,
                TOOTI_DB_NAME,
                TOOTI_DB_CHARSET
            );
            self::$pdo = new PDO($dsn, TOOTI_DB_USER, TOOTI_DB_PASS, $options);
            self::$activeDriver = 'mysql';
            return self::$pdo;
        }

        $storageDir = dirname(TOOTI_SQLITE_PATH);
        if (!is_dir($storageDir)) {
            mkdir($storageDir, 0750, true);
        }

        $needInit = !file_exists(TOOTI_SQLITE_PATH) || filesize(TOOTI_SQLITE_PATH) === 0;
        self::$pdo = new PDO('sqlite:' . TOOTI_SQLITE_PATH, null, null, $options);
        self::$pdo->exec('PRAGMA foreign_keys = ON;');
        self::$pdo->exec('PRAGMA journal_mode = WAL;');
        self::$pdo->exec('PRAGMA busy_timeout = 5000;');
        self::$activeDriver = 'sqlite';

        if ($needInit) {
            $schemaFile = TOOTI_ROOT . '/database/schema.sqlite.sql';
            if (is_file($schemaFile)) {
                $sql = file_get_contents($schemaFile);
                if ($sql !== false) {
                    self::$pdo->exec($sql);
                }
            }
        }

        return self::$pdo;
    }

    public static function beginTransaction(): void
    {
        $pdo = self::pdo();
        if (self::$activeDriver === 'sqlite') {
            $pdo->exec('BEGIN IMMEDIATE');
        } else {
            $pdo->beginTransaction();
        }
    }

    public static function commit(): void
    {
        $pdo = self::pdo();
        if (self::$activeDriver === 'sqlite') {
            $pdo->exec('COMMIT');
        } elseif ($pdo->inTransaction()) {
            $pdo->commit();
        }
    }

    public static function rollBack(): void
    {
        $pdo = self::pdo();
        if (self::$activeDriver === 'sqlite') {
            $pdo->exec('ROLLBACK');
        } elseif ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
    }
}
