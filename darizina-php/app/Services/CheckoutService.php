<?php
declare(strict_types=1);

namespace DariZina\Services;

use DariZina\Core\Database;
use InvalidArgumentException;
use PDO;
use RuntimeException;

final class CheckoutService
{
    /**
     * Places a guest COD order atomically inside a MySQL InnoDB transaction.
     * Prevents duplicate submission via idempotency token and prevents overselling
     * with SELECT ... FOR UPDATE row locking.
     */
    public function placeCodOrder(array $payload, array $cartItems): array
    {
        $pdo = Database::get();

        $idempotencyToken = trim((string) ($payload['idempotency_token'] ?? ''));
        if (strlen($idempotencyToken) < 32) {
            throw new InvalidArgumentException('Invalid submission token.');
        }

        $name = trim((string) ($payload['customer_name'] ?? ''));
        $phone = preg_replace('/[^0-9+\s]/', '', trim((string) ($payload['customer_phone'] ?? '')));
        $wilayaId = (int) ($payload['wilaya_id'] ?? 0);
        $commune = trim((string) ($payload['commune_name'] ?? ''));
        $address = trim((string) ($payload['shipping_address'] ?? ''));
        $method = in_array($payload['delivery_method'] ?? 'home', ['home', 'office'], true)
            ? (string) $payload['delivery_method']
            : 'home';
        $couponCode = strtoupper(trim((string) ($payload['coupon_code'] ?? '')));
        $notes = trim((string) ($payload['customer_notes'] ?? ''));

        if ($name === '' || mb_strlen($phone) < 9 || $wilayaId < 1 || $wilayaId > 58 || $commune === '' || $address === '') {
            throw new InvalidArgumentException('Please complete all required delivery fields.');
        }
        if ($cartItems === []) {
            throw new InvalidArgumentException('Your cart is empty.');
        }

        // Duplicate order protection
        $dup = $pdo->prepare('SELECT order_ref FROM orders WHERE idempotency_token = ? LIMIT 1');
        $dup->execute([$idempotencyToken]);
        if ($existing = $dup->fetch()) {
            return ['order_ref' => $existing['order_ref'], 'duplicate' => true];
        }

        $pdo->beginTransaction();
        try {
            $subtotal = 0.0;
            $costTotal = 0.0;
            $hasAllCosts = true;
            $lineSnapshots = [];

            foreach ($cartItems as $item) {
                $pid = (int) $item['product_id'];
                $vid = !empty($item['variant_id']) ? (int) $item['variant_id'] : null;
                $qty = max(1, (int) $item['quantity']);

                $pStmt = $pdo->prepare(
                    'SELECT p.*, pt_fr.name AS name_fr, pt_ar.name AS name_ar
                     FROM products p
                     LEFT JOIN product_translations pt_fr ON pt_fr.product_id = p.id AND pt_fr.locale = "fr"
                     LEFT JOIN product_translations pt_ar ON pt_ar.product_id = p.id AND pt_ar.locale = "ar"
                     WHERE p.id = ? AND p.status = "published" FOR UPDATE'
                );
                $pStmt->execute([$pid]);
                $product = $pStmt->fetch();
                if (!$product) {
                    throw new RuntimeException('A product in your cart is no longer available.');
                }

                $unitPrice = $product['sale_price'] !== null ? (float) $product['sale_price'] : (float) $product['price'];
                $unitCost = $product['cost_price'] !== null ? (float) $product['cost_price'] : null;
                $sku = (string) $product['sku'];
                $variantLabel = null;

                if ($vid !== null) {
                    $vStmt = $pdo->prepare('SELECT * FROM product_variants WHERE id = ? AND product_id = ? AND is_active = 1 FOR UPDATE');
                    $vStmt->execute([$vid, $pid]);
                    $variant = $vStmt->fetch();
                    if (!$variant) {
                        throw new RuntimeException('Selected product variant is unavailable.');
                    }
                    if (!(int) $product['unlimited_stock'] && !(int) $product['allow_backorder'] && (int) $variant['stock_qty'] < $qty) {
                        throw new RuntimeException('Insufficient stock for variant: ' . $variant['label_fr']);
                    }
                    if ($variant['price_override'] !== null) {
                        $unitPrice = (float) $variant['price_override'];
                    }
                    if ($variant['cost_override'] !== null) {
                        $unitCost = (float) $variant['cost_override'];
                    }
                    $sku = (string) $variant['sku'];
                    $variantLabel = (string) $variant['label_fr'];

                    if (!(int) $product['unlimited_stock']) {
                        $updV = $pdo->prepare('UPDATE product_variants SET stock_qty = stock_qty - ? WHERE id = ?');
                        $updV->execute([$qty, $vid]);
                    }
                } else {
                    if (!(int) $product['unlimited_stock'] && !(int) $product['allow_backorder'] && (int) $product['stock_qty'] < $qty) {
                        throw new RuntimeException('Insufficient stock for: ' . ($product['name_fr'] ?? $sku));
                    }
                    if (!(int) $product['unlimited_stock']) {
                        $updP = $pdo->prepare('UPDATE products SET stock_qty = stock_qty - ? WHERE id = ?');
                        $updP->execute([$qty, $pid]);
                    }
                }

                $lineTotal = round($unitPrice * $qty, 2);
                $subtotal += $lineTotal;
                if ($unitCost === null) {
                    $hasAllCosts = false;
                } else {
                    $costTotal += round($unitCost * $qty, 2);
                }

                $lineSnapshots[] = [
                    'product_id' => $pid,
                    'variant_id' => $vid,
                    'sku' => $sku,
                    'name_fr' => (string) ($product['name_fr'] ?? $sku),
                    'name_ar' => (string) ($product['name_ar'] ?? $sku),
                    'variant' => $variantLabel,
                    'unit_price' => $unitPrice,
                    'unit_cost' => $unitCost,
                    'quantity' => $qty,
                    'line_total' => $lineTotal,
                    'unlimited' => (int) $product['unlimited_stock'],
                    'stock_after' => max(0, (int) $product['stock_qty'] - $qty),
                ];
            }

            // Server-side shipping fee calculation from wilaya table
            $sStmt = $pdo->prepare('SELECT * FROM shipping_rates WHERE wilaya_id = ? LIMIT 1');
            $sStmt->execute([$wilayaId]);
            $rate = $sStmt->fetch();
            if (!$rate) {
                throw new RuntimeException('Shipping is not configured for this wilaya.');
            }
            if ($method === 'home' && !(int) $rate['home_enabled']) {
                throw new RuntimeException('Home delivery is unavailable for this wilaya.');
            }
            if ($method === 'office' && !(int) $rate['office_enabled']) {
                throw new RuntimeException('Office pickup is unavailable for this wilaya.');
            }

            $shippingFee = $method === 'home' ? (float) $rate['home_fee'] : (float) $rate['office_fee'];
            if ($rate['free_shipping_threshold'] !== null && $subtotal >= (float) $rate['free_shipping_threshold']) {
                $shippingFee = 0.0;
            }

            // Server-side coupon validation
            $discount = 0.0;
            $couponId = null;
            if ($couponCode !== '') {
                $cStmt = $pdo->prepare('SELECT * FROM coupons WHERE code = ? AND is_active = 1 FOR UPDATE');
                $cStmt->execute([$couponCode]);
                $coupon = $cStmt->fetch();
                if ($coupon) {
                    $now = date('Y-m-d H:i:s');
                    $validWindow = ($coupon['starts_at'] === null || $coupon['starts_at'] <= $now)
                        && ($coupon['expires_at'] === null || $coupon['expires_at'] >= $now);
                    $validUsage = $coupon['usage_limit'] === null || (int) $coupon['used_count'] < (int) $coupon['usage_limit'];
                    if ($validWindow && $validUsage && $subtotal >= (float) $coupon['min_order_amount']) {
                        $discount = $coupon['discount_type'] === 'percent'
                            ? round($subtotal * ((float) $coupon['discount_value'] / 100.0), 2)
                            : min($subtotal, (float) $coupon['discount_value']);
                        if ($coupon['max_discount_amount'] !== null) {
                            $discount = min($discount, (float) $coupon['max_discount_amount']);
                        }
                        $couponId = (int) $coupon['id'];
                    }
                }
            }

            $grandTotal = max(0.0, round($subtotal - $discount + $shippingFee, 2));
            $orderRef = 'DZ-' . date('Y') . '-' . strtoupper(bin2hex(random_bytes(3)));

            // Upsert customer record by phone
            $custStmt = $pdo->prepare(
                'INSERT INTO customers (full_name, phone, total_orders, total_spent)
                 VALUES (?, ?, 1, ?)
                 ON DUPLICATE KEY UPDATE
                   full_name = VALUES(full_name),
                   total_orders = total_orders + 1,
                   total_spent = total_spent + VALUES(total_spent)'
            );
            $custStmt->execute([$name, $phone, $grandTotal]);
            $custIdStmt = $pdo->prepare('SELECT id FROM customers WHERE phone = ? LIMIT 1');
            $custIdStmt->execute([$phone]);
            $customerId = (int) ($custIdStmt->fetchColumn() ?: 0);

            $oStmt = $pdo->prepare(
                'INSERT INTO orders (
                    order_ref, idempotency_token, customer_id, customer_name, customer_phone,
                    wilaya_id, commune_name, shipping_address, delivery_method, payment_method,
                    status, coupon_id, coupon_code, subtotal, discount_total, shipping_total,
                    grand_total, cost_total, customer_notes, stock_reduced
                 ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, "cod", "new", ?, ?, ?, ?, ?, ?, ?, ?, 1)'
            );
            $oStmt->execute([
                $orderRef, $idempotencyToken, $customerId ?: null, $name, $phone,
                $wilayaId, $commune, $address, $method,
                $couponId, $couponId ? $couponCode : null,
                $subtotal, $discount, $shippingFee, $grandTotal,
                $hasAllCosts ? $costTotal : null, $notes !== '' ? $notes : null,
            ]);
            $orderId = (int) $pdo->lastInsertId();

            $itemStmt = $pdo->prepare(
                'INSERT INTO order_items (
                    order_id, product_id, variant_id, sku_snapshot,
                    name_fr_snapshot, name_ar_snapshot, variant_snapshot,
                    unit_price, unit_cost, quantity, line_total
                 ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
            );
            $mvStmt = $pdo->prepare(
                'INSERT INTO inventory_movements (
                    product_id, variant_id, movement_type, quantity_delta, stock_after,
                    reference_type, reference_id, reason
                 ) VALUES (?, ?, "order_sale", ?, ?, "order", ?, ?)'
            );

            foreach ($lineSnapshots as $ls) {
                $itemStmt->execute([
                    $orderId, $ls['product_id'], $ls['variant_id'], $ls['sku'],
                    $ls['name_fr'], $ls['name_ar'], $ls['variant'],
                    $ls['unit_price'], $ls['unit_cost'], $ls['quantity'], $ls['line_total'],
                ]);
                if (!$ls['unlimited']) {
                    $mvStmt->execute([
                        $ls['product_id'], $ls['variant_id'], -$ls['quantity'], $ls['stock_after'],
                        $orderId, 'COD order ' . $orderRef,
                    ]);
                }
            }

            if ($couponId !== null) {
                $pdo->prepare('UPDATE coupons SET used_count = used_count + 1 WHERE id = ?')->execute([$couponId]);
                $pdo->prepare('INSERT INTO coupon_usage (coupon_id, order_id, discount_applied) VALUES (?, ?, ?)')
                    ->execute([$couponId, $orderId, $discount]);
            }

            $pdo->prepare('INSERT INTO order_status_history (order_id, old_status, new_status, note) VALUES (?, NULL, "new", ?)')
                ->execute([$orderId, 'Guest COD order created']);

            $pdo->commit();

            return [
                'order_id' => $orderId,
                'order_ref' => $orderRef,
                'grand_total' => $grandTotal,
                'duplicate' => false,
            ];
        } catch (\Throwable $e) {
            $pdo->rollBack();
            throw $e;
        }
    }
}
