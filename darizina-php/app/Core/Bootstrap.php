<?php
declare(strict_types=1);

namespace DariZina\Core;

final class Bootstrap
{
    /** @var array<string,mixed> */
    public static array $config = [];
    public static Translator $translator;

    public static function init(): void
    {
        self::$config = require dirname(__DIR__, 2) . '/config/app.php';
        date_default_timezone_set((string) (self::$config['timezone'] ?? 'Africa/Algiers'));

        // Never leak raw errors or stack traces to visitors
        error_reporting(E_ALL);
        ini_set('display_errors', self::$config['debug'] ? '1' : '0');
        ini_set('log_errors', '1');
        $logFile = self::$config['paths']['logs'] . '/php-errors.log';
        if (is_dir(dirname($logFile)) && is_writable(dirname($logFile))) {
            ini_set('error_log', $logFile);
        }

        // PSR-4-style lightweight autoloader (zero Composer required)
        spl_autoload_register(static function (string $class): void {
            $prefix = 'DariZina\\';
            if (!str_starts_with($class, $prefix)) {
                return;
            }
            $relative = str_replace('\\', '/', substr($class, strlen($prefix)));
            $path = dirname(__DIR__) . '/' . $relative . '.php';
            if (is_file($path)) {
                require $path;
            }
        });

        Session::start((string) self::$config['paths']['sessions']);

        // Persist language choice
        $requestedLang = $_GET['lang'] ?? null;
        if (is_string($requestedLang) && in_array($requestedLang, ['fr', 'ar'], true)) {
            $_SESSION['dz_locale'] = $requestedLang;
            setcookie('dz_locale', $requestedLang, [
                'expires' => time() + 86400 * 180,
                'path' => '/',
                'secure' => Security::isHttps(),
                'httponly' => false,
                'samesite' => 'Lax',
            ]);
        }

        $locale = (string) ($_SESSION['dz_locale'] ?? $_COOKIE['dz_locale'] ?? self::$config['default_locale']);
        self::$translator = new Translator((string) self::$config['paths']['languages'], $locale);
    }

    public static function isInstalled(): bool
    {
        return is_file((string) self::$config['paths']['lock_file'])
            && is_file(dirname(__DIR__, 2) . '/config/database.php');
    }
}
