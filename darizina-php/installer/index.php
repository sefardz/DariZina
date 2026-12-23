<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/app/Core/Bootstrap.php';

use DariZina\Core\Bootstrap;
use DariZina\Core\Database;
use DariZina\Core\Security;

Bootstrap::init();

// Self-lock installer once installation has completed
if (Bootstrap::isInstalled()) {
    http_response_code(403);
    exit('<h1>DariZina Installer Locked</h1><p>Remove <code>storage/installed.lock</code> manually only if you intend to reinstall.</p>');
}

$step = max(1, min(7, (int) ($_GET['step'] ?? 1)));
$error = null;
$checks = [
    ['label' => 'PHP >= 8.2.0', 'ok' => version_compare(PHP_VERSION, '8.2.0', '>='), 'value' => PHP_VERSION],
    ['label' => 'PDO Extension', 'ok' => extension_loaded('pdo'), 'value' => extension_loaded('pdo') ? 'OK' : 'Missing'],
    ['label' => 'PDO MySQL', 'ok' => extension_loaded('pdo_mysql'), 'value' => extension_loaded('pdo_mysql') ? 'OK' : 'Missing'],
    ['label' => 'mbstring', 'ok' => extension_loaded('mbstring'), 'value' => extension_loaded('mbstring') ? 'OK' : 'Missing'],
    ['label' => 'openssl', 'ok' => extension_loaded('openssl'), 'value' => extension_loaded('openssl') ? 'OK' : 'Missing'],
    ['label' => 'fileinfo', 'ok' => extension_loaded('fileinfo'), 'value' => extension_loaded('fileinfo') ? 'OK' : 'Missing'],
    ['label' => 'config/ writable', 'ok' => is_writable(dirname(__DIR__) . '/config'), 'value' => is_writable(dirname(__DIR__) . '/config') ? 'Writable' : 'Read-only'],
    ['label' => 'storage/ writable', 'ok' => is_writable(dirname(__DIR__) . '/storage'), 'value' => is_writable(dirname(__DIR__) . '/storage') ? 'Writable' : 'Read-only'],
    ['label' => 'public/uploads/ writable', 'ok' => is_writable(dirname(__DIR__) . '/public/uploads'), 'value' => is_writable(dirname(__DIR__) . '/public/uploads') ? 'Writable' : 'Read-only'],
];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!Security::verifyCsrf($_POST['csrf_token'] ?? null)) {
        $error = 'Invalid security token. Please refresh and try again.';
    } elseif ($step === 3) {
        $host = trim((string) ($_POST['db_host'] ?? '127.0.0.1'));
        $port = (int) ($_POST['db_port'] ?? 3306);
        $name = trim((string) ($_POST['db_name'] ?? ''));
        $user = trim((string) ($_POST['db_user'] ?? ''));
        $pass = (string) ($_POST['db_pass'] ?? '');
        try {
            Database::testCredentials($host, $port, $name, $user, $pass);
            $_SESSION['dz_install_db'] = compact('host', 'port', 'name', 'user', 'pass');
            header('Location: ?step=4');
            exit;
        } catch (\Throwable $e) {
            $error = 'Database connection failed: verify host, database name, username and password.';
        }
    } elseif ($step === 4 && !empty($_SESSION['dz_install_db'])) {
        $db = $_SESSION['dz_install_db'];
        try {
            $pdo = Database::testCredentials($db['host'], (int) $db['port'], $db['name'], $db['user'], $db['pass']);
            $files = [
                dirname(__DIR__) . '/database/migrations/001_initial_schema.sql',
                dirname(__DIR__) . '/database/seeds/001_wilayas_58.sql',
                dirname(__DIR__) . '/database/seeds/002_initial_roles_and_settings.sql',
            ];
            foreach ($files as $sqlFile) {
                $sql = file_get_contents($sqlFile);
                if ($sql !== false) {
                    $pdo->exec($sql);
                }
            }
            header('Location: ?step=5');
            exit;
        } catch (\Throwable $e) {
            $error = 'Schema import failed: ' . $e->getMessage();
        }
    } elseif ($step === 5 && !empty($_SESSION['dz_install_db'])) {
        $adminName = trim((string) ($_POST['admin_name'] ?? ''));
        $adminEmail = trim((string) ($_POST['admin_email'] ?? ''));
        $adminPass = (string) ($_POST['admin_pass'] ?? '');
        $adminConfirm = (string) ($_POST['admin_confirm'] ?? '');
        if ($adminName === '' || !filter_var($adminEmail, FILTER_VALIDATE_EMAIL) || strlen($adminPass) < 10 || $adminPass !== $adminConfirm) {
            $error = 'Provide a valid name, email, and matching password (min 10 characters).';
        } else {
            $db = $_SESSION['dz_install_db'];
            $pdo = Database::testCredentials($db['host'], (int) $db['port'], $db['name'], $db['user'], $db['pass']);
            $hash = Security::hashPassword($adminPass);
            $stmt = $pdo->prepare('INSERT INTO users (name, email, password_hash, status) VALUES (?, ?, ?, "active")');
            $stmt->execute([$adminName, $adminEmail, $hash]);
            $uid = (int) $pdo->lastInsertId();
            $roleId = (int) $pdo->query('SELECT id FROM admin_roles WHERE slug = "super_admin" LIMIT 1')->fetchColumn();
            if ($roleId > 0) {
                $pdo->prepare('INSERT INTO user_roles (user_id, role_id) VALUES (?, ?)')->execute([$uid, $roleId]);
            }
            header('Location: ?step=6');
            exit;
        }
    } elseif ($step === 6 && !empty($_SESSION['dz_install_db'])) {
        $db = $_SESSION['dz_install_db'];
        $storeName = trim((string) ($_POST['store_name'] ?? 'DariZina'));
        $locale = in_array($_POST['default_locale'] ?? 'fr', ['fr', 'ar'], true) ? $_POST['default_locale'] : 'fr';
        $pdo = Database::testCredentials($db['host'], (int) $db['port'], $db['name'], $db['user'], $db['pass']);
        $pdo->prepare('UPDATE settings SET setting_value = ? WHERE setting_key = "store_name"')->execute([$storeName]);
        $pdo->prepare('UPDATE settings SET setting_value = ? WHERE setting_key = "default_locale"')->execute([$locale]);

        $configExport = "<?php\ndeclare(strict_types=1);\n\nreturn " . var_export([
            'driver' => 'mysql',
            'host' => $db['host'],
            'port' => (int) $db['port'],
            'database' => $db['name'],
            'username' => $db['user'],
            'password' => $db['pass'],
            'charset' => 'utf8mb4',
            'collation' => 'utf8mb4_unicode_ci',
        ], true) . ";\n";

        file_put_contents(dirname(__DIR__) . '/config/database.php', $configExport, LOCK_EX);
        @chmod(dirname(__DIR__) . '/config/database.php', 0640);
        file_put_contents(dirname(__DIR__) . '/storage/installed.lock', date('c') . "\n", LOCK_EX);
        unset($_SESSION['dz_install_db']);
        header('Location: ?step=7');
        exit;
    }
}
?>
<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>DariZina — Assistant d'installation (Étape <?= (int) $step ?>/7)</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; background: #FAF8F4; color: #17211D; margin: 0; padding: 32px 16px; }
    .card { max-width: 680px; margin: 0 auto; background: #fff; border: 1px solid rgba(13,47,38,.12); border-radius: 12px; padding: 32px; }
    h1 { color: #0D2F26; font-family: Georgia, serif; margin-top: 0; }
    .err { background: #FEE2E2; color: #991B1B; padding: 12px; border-radius: 6px; margin-bottom: 16px; }
    label { display: block; font-size: 14px; font-weight: 600; margin: 12px 0 4px; }
    input, select { width: 100%; padding: 10px 12px; border: 1px solid #cbd5e1; border-radius: 6px; box-sizing: border-box; }
    button, .btn { display: inline-block; background: #0D2F26; color: #FAF8F4; padding: 11px 22px; border: 0; border-radius: 6px; cursor: pointer; text-decoration: none; margin-top: 18px; }
    table { width: 100%; border-collapse: collapse; margin-top: 12px; }
    td { padding: 8px 0; border-bottom: 1px solid #e5e7eb; font-size: 14px; }
  </style>
</head>
<body>
<div class="card">
  <p style="font-size:12px;color:#A5824B;margin:0 0 6px;">Étape <?= (int) $step ?> sur 7 · Installation indépendante MySQL</p>
  <h1>DariZina</h1>
  <?php if ($error): ?><div class="err"><?= Security::e($error) ?></div><?php endif; ?>
  <?php if ($step === 1): ?>
    <p>Bienvenue dans l'assistant d'installation de <strong>DariZina</strong>. Aucun Node.js, npm ou Composer n'est requis.</p>
    <a class="btn" href="?step=2">Vérifier l'environnement</a>
  <?php elseif ($step === 2): ?>
    <table>
      <?php foreach ($checks as $c): ?>
        <tr><td><?= Security::e($c['label']) ?></td><td style="text-align:right;color:<?= $c['ok'] ? '#166534' : '#991B1B' ?>;"><?= Security::e($c['value']) ?></td></tr>
      <?php endforeach; ?>
    </table>
    <a class="btn" href="?step=3">Configurer la base de données</a>
  <?php elseif ($step === 3): ?>
    <form method="post">
      <input type="hidden" name="csrf_token" value="<?= Security::e(Security::csrfToken()) ?>">
      <label>Hôte MySQL</label><input name="db_host" value="127.0.0.1" required>
      <label>Port</label><input name="db_port" type="number" value="3306" required>
      <label>Nom de la base</label><input name="db_name" required>
      <label>Utilisateur</label><input name="db_user" required>
      <label>Mot de passe</label><input name="db_pass" type="password">
      <button type="submit">Tester et continuer</button>
    </form>
  <?php elseif ($step === 4): ?>
    <p>Connexion réussie. Cliquez ci-dessous pour créer les 33 tables InnoDB et importer les 58 wilayas algériennes.</p>
    <form method="post">
      <input type="hidden" name="csrf_token" value="<?= Security::e(Security::csrfToken()) ?>">
      <button type="submit">Créer la base de données</button>
    </form>
  <?php elseif ($step === 5): ?>
    <form method="post">
      <input type="hidden" name="csrf_token" value="<?= Security::e(Security::csrfToken()) ?>">
      <label>Nom complet</label><input name="admin_name" required>
      <label>Email administrateur</label><input name="admin_email" type="email" required>
      <label>Mot de passe (10+ caractères)</label><input name="admin_pass" type="password" required>
      <label>Confirmation</label><input name="admin_confirm" type="password" required>
      <button type="submit">Créer le Super Administrateur</button>
    </form>
  <?php elseif ($step === 6): ?>
    <form method="post">
      <input type="hidden" name="csrf_token" value="<?= Security::e(Security::csrfToken()) ?>">
      <label>Nom de la boutique</label><input name="store_name" value="DariZina" required>
      <label>Langue par défaut</label>
      <select name="default_locale"><option value="fr">Français (LTR)</option><option value="ar">العربية (RTL)</option></select>
      <button type="submit">Finaliser et verrouiller l'installeur</button>
    </form>
  <?php else: ?>
    <p><strong>Installation terminée !</strong> L'installeur est désormais verrouillé via <code>storage/installed.lock</code>.</p>
    <a class="btn" href="/admin">Accéder au tableau de bord</a>
  <?php endif; ?>
</div>
</body>
</html>
