<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/app/Core/Bootstrap.php';

use DariZina\Core\Bootstrap;
use DariZina\Core\Database;
use DariZina\Core\Security;
use DariZina\Services\CheckoutService;

Bootstrap::init();

if (!Bootstrap::isInstalled()) {
    header('Location: /install');
    exit;
}

$t = Bootstrap::$translator;
$uri = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
$pdo = Database::get();

// Fetch public theme & store settings
$settingsRows = $pdo->query('SELECT setting_key, setting_value FROM settings WHERE is_public = 1')->fetchAll();
$settings = [];
foreach ($settingsRows as $r) {
    $settings[$r['setting_key']] = $r['setting_value'];
}

// Guest COD Checkout POST handler
$orderConfirmation = null;
$checkoutError = null;
if ($uri === '/checkout' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!Security::verifyCsrf($_POST['csrf_token'] ?? null)) {
        $checkoutError = 'Session expirée. Veuillez réessayer.';
    } else {
        try {
            $service = new CheckoutService();
            $cart = $_SESSION['dz_cart'] ?? [];
            $orderConfirmation = $service->placeCodOrder($_POST, $cart);
            $_SESSION['dz_cart'] = [];
        } catch (\Throwable $e) {
            $checkoutError = $e->getMessage();
        }
    }
}

$locale = $t->locale();
$dir = $t->direction();
$wilayas = $pdo->query(
    'SELECT w.id, w.code, w.name_fr, w.name_ar, s.home_fee, s.office_fee
     FROM wilayas w JOIN shipping_rates s ON s.wilaya_id = w.id
     WHERE w.is_active = 1 ORDER BY w.id ASC'
)->fetchAll();
?>
<!doctype html>
<html lang="<?= Security::e($locale) ?>" dir="<?= Security::e($dir) ?>" data-theme="light">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title><?= Security::e($settings['store_name'] ?? 'DariZina') ?> — <?= Security::e($t->get('tagline')) ?></title>
  <link rel="stylesheet" href="/assets/css/darizina.css">
</head>
<body>
  <header class="dz-header">
    <a class="dz-brand" href="/"><?= Security::e($t->get('brand')) ?></a>
    <nav class="dz-nav">
      <a href="/shop"><?= Security::e($t->get('nav.shop')) ?></a>
      <a href="/heritage"><?= Security::e($t->get('nav.heritage')) ?></a>
      <a href="/track"><?= Security::e($t->get('nav.track')) ?></a>
      <a href="?lang=<?= $locale === 'fr' ? 'ar' : 'fr' ?>"><?= $locale === 'fr' ? 'العربية' : 'FR' ?></a>
    </nav>
    <button type="button" class="dz-btn" data-theme-toggle><?= $locale === 'fr' ? 'Thème' : 'المظهر' ?></button>
  </header>

  <main class="dz-container">
    <section class="dz-hero">
      <p class="dz-kicker"><?= Security::e($t->get('checkout.cod_notice')) ?></p>
      <h1><?= Security::e($t->get('hero.title')) ?></h1>
      <p><?= Security::e($t->get('hero.subtitle')) ?></p>
      <a class="dz-btn" href="#checkout"><?= Security::e($t->get('hero.cta')) ?></a>
    </section>

    <section id="checkout" class="dz-section">
      <?php if ($orderConfirmation): ?>
        <div class="dz-notice">
          <strong>Commande confirmée :</strong> <?= Security::e((string) $orderConfirmation['order_ref']) ?>
        </div>
      <?php endif; ?>
      <?php if ($checkoutError): ?>
        <div class="dz-error"><?= Security::e($checkoutError) ?></div>
      <?php endif; ?>
      <form method="post" action="/checkout" class="dz-form">
        <input type="hidden" name="csrf_token" value="<?= Security::e(Security::csrfToken()) ?>">
        <input type="hidden" name="idempotency_token" value="<?= Security::e(Security::idempotencyToken()) ?>">
        <label><?= Security::e($t->get('checkout.full_name')) ?><input name="customer_name" required></label>
        <label><?= Security::e($t->get('checkout.phone')) ?><input name="customer_phone" required></label>
        <label><?= Security::e($t->get('checkout.wilaya')) ?>
          <select name="wilaya_id" id="wilaya-select" required>
            <?php foreach ($wilayas as $w): ?>
              <option value="<?= (int) $w['id'] ?>" data-home="<?= Security::e((string) $w['home_fee']) ?>" data-office="<?= Security::e((string) $w['office_fee']) ?>">
                <?= Security::e($w['code'] . ' — ' . ($locale === 'ar' ? $w['name_ar'] : $w['name_fr'])) ?>
              </option>
            <?php endforeach; ?>
          </select>
        </label>
        <label><?= Security::e($t->get('checkout.commune')) ?><input name="commune_name" required></label>
        <label><?= Security::e($t->get('checkout.address')) ?><input name="shipping_address" required></label>
        <button type="submit" class="dz-btn"><?= Security::e($t->get('checkout.confirm')) ?></button>
      </form>
    </section>
  </main>
  <script src="/assets/js/storefront.js" defer></script>
</body>
</html>
