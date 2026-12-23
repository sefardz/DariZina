<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/app/Core/Bootstrap.php';

use DariZina\Core\Bootstrap;
use DariZina\Core\Database;
use DariZina\Core\Security;

Bootstrap::init();
header('Content-Type: application/xml; charset=utf-8');

$scheme = Security::isHttps() ? 'https' : 'http';
$host = $_SERVER['HTTP_HOST'] ?? 'localhost';
$base = $scheme . '://' . $host;

echo '<?xml version="1.0" encoding="UTF-8"?>' . "\n";
echo '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' . "\n";
echo '  <url><loc>' . Security::e($base . '/') . '</loc><priority>1.0</priority></url>' . "\n";

if (Bootstrap::isInstalled()) {
    $pdo = Database::get();
    $rows = $pdo->query('SELECT slug, updated_at FROM products WHERE status = "published"')->fetchAll();
    foreach ($rows as $row) {
        $loc = $base . '/product/' . rawurlencode((string) $row['slug']);
        echo '  <url><loc>' . Security::e($loc) . '</loc><lastmod>' . substr((string) $row['updated_at'], 0, 10) . '</lastmod></url>' . "\n";
    }
}
echo '</urlset>' . "\n";
