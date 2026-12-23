<?php
declare(strict_types=1);

namespace DariZina\Core;

final class Security
{
    public static function e(?string $value): string
    {
        return htmlspecialchars((string) $value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
    }

    public static function csrfToken(): string
    {
        if (empty($_SESSION['_dz_csrf']) || !is_string($_SESSION['_dz_csrf'])) {
            $_SESSION['_dz_csrf'] = bin2hex(random_bytes(32));
        }
        return $_SESSION['_dz_csrf'];
    }

    public static function verifyCsrf(?string $token): bool
    {
        $expected = $_SESSION['_dz_csrf'] ?? '';
        if ($expected === '' || !$token) {
            return false;
        }
        return hash_equals($expected, $token);
    }

    public static function hashPassword(string $password): string
    {
        if (defined('PASSWORD_ARGON2ID')) {
            return password_hash($password, PASSWORD_ARGON2ID, [
                'memory_cost' => 65536,
                'time_cost' => 4,
                'threads' => 2,
            ]);
        }
        return password_hash($password, PASSWORD_BCRYPT, ['cost' => 12]);
    }

    public static function verifyPassword(string $password, string $hash): bool
    {
        return password_verify($password, $hash);
    }

    public static function idempotencyToken(): string
    {
        return hash('sha256', bin2hex(random_bytes(32)) . microtime(true));
    }

    public static function isHttps(): bool
    {
        return (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
            || (($_SERVER['SERVER_PORT'] ?? '') === '443')
            || (strtolower($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https');
    }

    public static function clientIpHash(): string
    {
        $ip = $_SERVER['REMOTE_ADDR'] ?? '0.0.0.0';
        $salt = $_ENV['APP_SECRET'] ?? 'darizina-default-salt';
        return hash('sha256', $ip . '|' . $salt);
    }

    public static function isRateLimited(string $bucket, int $maxAttempts = 5, int $windowSeconds = 900): bool
    {
        $key = '_dz_rl_' . $bucket;
        $now = time();
        $entries = $_SESSION[$key] ?? [];
        $entries = array_values(array_filter($entries, static fn(int $t): bool => ($now - $t) < $windowSeconds));
        $_SESSION[$key] = $entries;
        return count($entries) >= $maxAttempts;
    }

    public static function recordAttempt(string $bucket): void
    {
        $key = '_dz_rl_' . $bucket;
        $_SESSION[$key] = $_SESSION[$key] ?? [];
        $_SESSION[$key][] = time();
    }

    public static function clearAttempts(string $bucket): void
    {
        unset($_SESSION['_dz_rl_' . $bucket]);
    }
}
