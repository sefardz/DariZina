<?php
declare(strict_types=1);

return [
    'app_name' => 'DariZina',
    'version' => '1.0.0',
    'min_php' => '8.2.0',
    'currency' => 'DZD',
    'default_locale' => 'fr',
    'supported_locales' => ['fr', 'ar'],
    'timezone' => 'Africa/Algiers',
    'debug' => false,
    'paths' => [
        'root' => dirname(__DIR__),
        'public' => dirname(__DIR__) . '/public',
        'uploads' => dirname(__DIR__) . '/public/uploads',
        'storage' => dirname(__DIR__) . '/storage',
        'backups' => dirname(__DIR__) . '/storage/backups',
        'logs' => dirname(__DIR__) . '/storage/logs',
        'sessions' => dirname(__DIR__) . '/storage/sessions',
        'templates' => dirname(__DIR__) . '/templates',
        'languages' => dirname(__DIR__) . '/languages',
        'migrations' => dirname(__DIR__) . '/database/migrations',
        'seeds' => dirname(__DIR__) . '/database/seeds',
        'lock_file' => dirname(__DIR__) . '/storage/installed.lock',
    ],
];
