<?php
declare(strict_types=1);

namespace DariZina\Core;

final class Session
{
    public static function start(string $savePath): void
    {
        if (session_status() === PHP_SESSION_ACTIVE) {
            return;
        }

        if (is_dir($savePath) && is_writable($savePath)) {
            session_save_path($savePath);
        }

        session_name('DARIZINA_SESS');
        session_set_cookie_params([
            'lifetime' => 0,
            'path' => '/',
            'domain' => '',
            'secure' => Security::isHttps(),
            'httponly' => true,
            'samesite' => 'Lax',
        ]);

        ini_set('session.use_strict_mode', '1');
        ini_set('session.use_only_cookies', '1');

        session_start();
    }

    public static function regenerate(): void
    {
        if (session_status() === PHP_SESSION_ACTIVE) {
            session_regenerate_id(true);
        }
    }

    public static function destroy(): void
    {
        $_SESSION = [];
        if (ini_get('session.use_cookies')) {
            $params = session_get_cookie_params();
            setcookie(session_name(), '', time() - 42000, $params['path'], $params['domain'], $params['secure'], $params['httponly']);
        }
        session_destroy();
    }
}
