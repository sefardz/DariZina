<?php
declare(strict_types=1);

namespace DariZina\Core;

use PDO;
use PDOException;
use RuntimeException;

final class Database
{
    private static ?PDO $instance = null;

    public static function connect(array $config): PDO
    {
        if (self::$instance !== null) {
            return self::$instance;
        }

        $dsn = sprintf(
            'mysql:host=%s;port=%d;dbname=%s;charset=%s',
            $config['host'],
            (int) ($config['port'] ?? 3306),
            $config['database'],
            $config['charset'] ?? 'utf8mb4'
        );

        try {
            $pdo = new PDO($dsn, $config['username'], $config['password'], [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES => false,
                PDO::MYSQL_ATTR_INIT_COMMAND => "SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci, sql_mode='STRICT_TRANS_TABLES,NO_ENGINE_SUBSTITUTION'",
            ]);
        } catch (PDOException $e) {
            error_log('[DariZina DB] Connection failed: ' . $e->getMessage());
            throw new RuntimeException('Unable to connect to the database. Please check configuration.');
        }

        self::$instance = $pdo;
        return $pdo;
    }

    public static function get(): PDO
    {
        if (self::$instance === null) {
            $cfgFile = dirname(__DIR__, 2) . '/config/database.php';
            if (!is_file($cfgFile)) {
                throw new RuntimeException('Application is not installed yet.');
            }
            /** @var array $cfg */
            $cfg = require $cfgFile;
            return self::connect($cfg);
        }
        return self::$instance;
    }

    public static function testCredentials(string $host, int $port, string $db, string $user, string $pass): PDO
    {
        $dsn = sprintf('mysql:host=%s;port=%d;dbname=%s;charset=utf8mb4', $host, $port, $db);
        return new PDO($dsn, $user, $pass, [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ]);
    }
}
