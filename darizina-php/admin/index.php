<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/app/Core/Bootstrap.php';

use DariZina\Core\Bootstrap;
use DariZina\Core\Database;
use DariZina\Core\Security;
use DariZina\Core\Session;

Bootstrap::init();

if (!Bootstrap::isInstalled()) {
    header('Location: /install');
    exit;
}

$error = null;
$pdo = Database::get();

if (($_GET['action'] ?? '') === 'logout') {
    Session::destroy();
    header('Location: /admin');
    exit;
}

// Login handler with brute-force lockout protection
if ($_SERVER['REQUEST_METHOD'] === 'POST' && ($_POST['action'] ?? '') === 'login') {
    if (!Security::verifyCsrf($_POST['csrf_token'] ?? null)) {
        $error = 'Jeton CSRF invalide.';
    } elseif (Security::isRateLimited('admin_login', 5, 900)) {
        $error = 'Trop de tentatives. Réessayez dans 15 minutes.';
    } else {
        $email = trim((string) ($_POST['email'] ?? ''));
        $pass = (string) ($_POST['password'] ?? '');
        $stmt = $pdo->prepare('SELECT * FROM users WHERE email = ? AND status = "active" LIMIT 1');
        $stmt->execute([$email]);
        $user = $stmt->fetch();

        if ($user && Security::verifyPassword($pass, (string) $user['password_hash'])) {
            Security::clearAttempts('admin_login');
            Session::regenerate();
            $_SESSION['dz_admin_id'] = (int) $user['id'];
            $_SESSION['dz_admin_name'] = (string) $user['name'];
            $pdo->prepare('UPDATE users SET failed_attempts = 0, last_login_at = NOW(), last_login_ip = ? WHERE id = ?')
                ->execute([$_SERVER['REMOTE_ADDR'] ?? null, (int) $user['id']]);
            header('Location: /admin');
            exit;
        }
        Security::recordAttempt('admin_login');
        $error = 'Identifiants invalides.';
    }
}

$isAuthed = !empty($_SESSION['dz_admin_id']);
?>
<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>DariZina — Administration</title>
  <link rel="stylesheet" href="/assets/css/darizina.css">
</head>
<body class="dz-admin-body">
<?php if (!$isAuthed): ?>
  <main class="dz-container" style="max-width:440px;margin-top:80px;">
    <h1>DariZina Admin</h1>
    <?php if ($error): ?><div class="dz-error"><?= Security::e($error) ?></div><?php endif; ?>
    <form method="post" class="dz-form">
      <input type="hidden" name="csrf_token" value="<?= Security::e(Security::csrfToken()) ?>">
      <input type="hidden" name="action" value="login">
      <label>Email<input type="email" name="email" required></label>
      <label>Mot de passe<input type="password" name="password" required></label>
      <button class="dz-btn" type="submit">Connexion sécurisée</button>
    </form>
  </main>
<?php else:
    $orderCount = (int) $pdo->query('SELECT COUNT(*) FROM orders')->fetchColumn();
    $productCount = (int) $pdo->query('SELECT COUNT(*) FROM products')->fetchColumn();
    $wilayaCount = (int) $pdo->query('SELECT COUNT(*) FROM wilayas WHERE is_active = 1')->fetchColumn();
?>
  <header class="dz-header">
    <span class="dz-brand">DariZina Admin</span>
    <nav class="dz-nav">
      <span><?= Security::e((string) ($_SESSION['dz_admin_name'] ?? '')) ?></span>
      <a href="/admin?action=logout">Déconnexion</a>
    </nav>
  </header>
  <main class="dz-container">
    <h2>Tableau de bord</h2>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:16px;">
      <div class="dz-card">Commandes : <strong><?= $orderCount ?></strong></div>
      <div class="dz-card">Produits : <strong><?= $productCount ?></strong></div>
      <div class="dz-card">Wilayas actives : <strong><?= $wilayaCount ?></strong></div>
    </div>
  </main>
<?php endif; ?>
</body>
</html>
