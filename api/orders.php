<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/includes/auth.php';

$method = require_method('GET', 'POST');
$user = require_auth();
$pdo = DB::pdo();

if ($method === 'GET') {
    // Strictly scoped to current_user()->id (zero IDOR)
    $oStmt = $pdo->prepare('SELECT * FROM orders WHERE user_id = :uid ORDER BY created_at DESC');
    $oStmt->execute([':uid' => $user['id']]);
    $orders = $oStmt->fetchAll();

    $itemStmt = $pdo->prepare('SELECT * FROM order_items WHERE order_id = :oid');
    foreach ($orders as &$o) {
        $itemStmt->execute([':oid' => $o['id']]);
        $o['items'] = $itemStmt->fetchAll();
    }
    unset($o);

    $cStmt = $pdo->prepare(
        'SELECT uc.course_id, uc.license_code, uc.order_id, uc.granted_at, c.name, c.img, c.price, c.old_price, c.course_type
         FROM user_courses uc
         LEFT JOIN courses c ON c.id = uc.course_id
         WHERE uc.user_id = :uid ORDER BY uc.id DESC'
    );
    $cStmt->execute([':uid' => $user['id']]);

    $sStmt = $pdo->prepare(
        'SELECT a.id, a.slug, a.title, a.cat, a.img, a.date_fa, a.read_time
         FROM saved_articles sa
         INNER JOIN articles a ON a.id = sa.article_id
         WHERE sa.user_id = :uid ORDER BY sa.created_at DESC'
    );
    $sStmt->execute([':uid' => $user['id']]);

    json_ok([
        'orders'         => $orders,
        'courses'        => $cStmt->fetchAll(),
        'saved_articles' => $sStmt->fetchAll(),
    ]);
}

$body = read_json_body();
verify_csrf($body);
$action = (string) ($body['action'] ?? $_GET['action'] ?? 'create');

if ($action === 'toggle_save_article') {
    $articleId = (int) ($body['article_id'] ?? 0);
    if ($articleId <= 0) {
        json_err('شناسه مقاله نامعتبر است.', 422);
    }
    $chk = $pdo->prepare('SELECT 1 FROM saved_articles WHERE user_id = :uid AND article_id = :aid');
    $chk->execute([':uid' => $user['id'], ':aid' => $articleId]);
    if ($chk->fetch()) {
        $pdo->prepare('DELETE FROM saved_articles WHERE user_id = :uid AND article_id = :aid')
            ->execute([':uid' => $user['id'], ':aid' => $articleId]);
        json_ok(['saved' => false]);
    }
    $pdo->prepare('INSERT INTO saved_articles (user_id, article_id) VALUES (:uid, :aid)')
        ->execute([':uid' => $user['id'], ':aid' => $articleId]);
    json_ok(['saved' => true]);
}

if ($action === 'create') {
    rate_limit_check('order_create:' . $user['id'], 10, 600, 300);

    $rawItems = is_array($body['items'] ?? null) ? $body['items'] : [];
    if (count($rawItems) === 0 || count($rawItems) > 50) {
        json_err('سبد خرید خالی است یا تعداد اقلام بیش از حد مجاز است.', 422);
    }

    $receiver = clean_text($body['receiver'] ?? $user['name'], 120);
    $phone = normalize_phone((string) ($body['phone'] ?? ($user['phone'] ?? '')));
    $address = clean_text($body['address'] ?? '', 1000);
    $payMethod = clean_text($body['pay_method'] ?? 'آنلاین', 60);
    $gateway = clean_text($body['gateway_name'] ?? 'bank', 60);
    $useWallet = !empty($body['use_wallet']);
    $discountCode = strtoupper(clean_text($body['discount_code'] ?? '', 64));

    if ($receiver === '') {
        json_err('نام تحویل‌گیرنده الزامی است.', 422);
    }
    if (!is_valid_iran_phone($phone)) {
        json_err('شماره تماس معتبر وارد کنید.', 422);
    }

    // Load payment/installment config from site_settings (server-side truth)
    $payCfgStmt = $pdo->prepare('SELECT setting_value_json FROM site_settings WHERE setting_key = \'payment_config\' LIMIT 1');
    $payCfgStmt->execute();
    $payCfgRow = $payCfgStmt->fetch();
    $payCfg = $payCfgRow ? (json_decode((string) $payCfgRow['setting_value_json'], true) ?: []) : [];

    DB::beginTransaction();
    try {
        // Lock user row for atomic wallet & order processing
        $uSql = (DB::driver() === 'mysql')
            ? 'SELECT * FROM users WHERE id = :id FOR UPDATE'
            : 'SELECT * FROM users WHERE id = :id LIMIT 1';
        $uStmt = $pdo->prepare($uSql);
        $uStmt->execute([':id' => $user['id']]);
        $lockedUser = $uStmt->fetch();

        $resolvedItems = [];
        $subtotal = 0;
        $hasShop = false;
        $hasCourse = false;
        $allInstallmentEligible = true;

        foreach ($rawItems as $it) {
            $itemId = clean_text($it['id'] ?? '', 80);
            $itemType = (($it['type'] ?? 'shop') === 'course') ? 'course' : 'shop';
            $qty = max(1, min(99, (int) ($it['qty'] ?? 1)));
            if ($itemId === '') {
                continue;
            }

            if ($itemType === 'course') {
                $q = $pdo->prepare('SELECT * FROM courses WHERE id = :id AND is_active = 1 LIMIT 1');
                $q->execute([':id' => $itemId]);
                $row = $q->fetch();
                if (!$row) {
                    throw new RuntimeException('دوره انتخاب‌شده یافت نشد.');
                }
                $qty = 1;
                $hasCourse = true;
                $href = ((string) $row['course_type'] === 'mini' ? 'mini-course-detail.html?id=' : 'course-detail.html?id=') . $row['id'];
            } else {
                $q = $pdo->prepare('SELECT * FROM products WHERE id = :id AND is_active = 1 LIMIT 1');
                $q->execute([':id' => $itemId]);
                $row = $q->fetch();
                if (!$row) {
                    throw new RuntimeException('محصول انتخاب‌شده یافت نشد.');
                }
                if ((int) $row['stock'] < $qty) {
                    throw new RuntimeException('موجودی انبار برای «' . $row['name'] . '» کافی نیست.');
                }
                $pdo->prepare('UPDATE products SET stock = stock - :q WHERE id = :id')
                    ->execute([':q' => $qty, ':id' => $row['id']]);
                $hasShop = true;
                $href = 'shop.html?id=' . $row['id'];
            }

            if ((int) $row['installment_enabled'] !== 1) {
                $allInstallmentEligible = false;
            }

            $unitPrice = (int) $row['price'];
            $subtotal += $unitPrice * $qty;
            $resolvedItems[] = [
                'item_type' => $itemType,
                'item_id'   => $row['id'],
                'cat'       => $row['cat'],
                'name'      => $row['name'],
                'img'       => $row['img'],
                'price'     => $unitPrice,
                'old_price' => (int) $row['old_price'],
                'qty'       => $qty,
                'href'      => $href,
            ];
        }

        if ($hasShop && $address === '') {
            throw new RuntimeException('آدرس تحویل برای سفارش فروشگاهی الزامی است.');
        }

        // Validate & apply discount code server-side
        $discountAmount = 0;
        $appliedDiscountId = null;
        if ($discountCode !== '') {
            $dStmt = $pdo->prepare('SELECT * FROM discounts WHERE UPPER(code) = :c AND is_active = 1 LIMIT 1');
            $dStmt->execute([':c' => $discountCode]);
            $disc = $dStmt->fetch();
            if ($disc && (empty($disc['expires_at']) || (int) $disc['expires_at'] >= time()) && $disc['kind'] !== 'wallet_gift') {
                $usedAlready = false;
                if ((int) $disc['once_per_phone'] === 1) {
                    $uChk = $pdo->prepare('SELECT id FROM discount_usages WHERE discount_id = :did AND phone = :p LIMIT 1');
                    $uChk->execute([':did' => $disc['id'], ':p' => $phone]);
                    $usedAlready = (bool) $uChk->fetch();
                }
                $targets = json_decode((string) ($disc['scope_targets_json'] ?? '[]'), true) ?: [];
                $eligible = 0;
                foreach ($resolvedItems as $ri) {
                    $okScope = ($disc['scope'] === 'all')
                        || ($disc['scope'] === 'cats' && in_array($ri['cat'], $targets, true))
                        || ($disc['scope'] === 'items' && in_array($ri['item_id'], $targets, true));
                    if ($okScope) {
                        $eligible += $ri['price'] * $ri['qty'];
                    }
                }
                if (!$usedAlready && $eligible > 0 && ((int) $disc['min_cart_enabled'] !== 1 || $subtotal >= (int) $disc['min_cart_amount'])) {
                    $discountAmount = ($disc['kind'] === 'percent')
                        ? (int) floor($eligible * min(100, (int) $disc['value']) / 100)
                        : min($eligible, (int) $disc['value']);
                    $appliedDiscountId = $disc['id'];
                }
            }
        }

        $afterDiscount = max(0, $subtotal - $discountAmount);

        // Enforce server-side cash vs conditional gift wallet split
        $cashUsed = 0;
        $giftUsed = 0;
        if ($useWallet) {
            $freeCash = max(0, (int) $lockedUser['cash_balance']);
            $giftBal = max(0, (int) $lockedUser['gift_balance']);
            $giftRule = json_decode((string) ($lockedUser['gift_rule_json'] ?? 'null'), true);

            $giftEligible = ($giftBal > 0);
            if ($giftEligible && is_array($giftRule)) {
                if (!empty($giftRule['minCartEnabled']) && $subtotal < (int) ($giftRule['minCartAmount'] ?? 0)) {
                    $giftEligible = false;
                }
                $rScope = $giftRule['scope'] ?? 'all';
                $rTargets = is_array($giftRule['targets'] ?? null) ? $giftRule['targets'] : [];
                if ($giftEligible && ($rScope === 'cats' || $rScope === 'items')) {
                    $matched = false;
                    foreach ($resolvedItems as $ri) {
                        if (($rScope === 'cats' && in_array($ri['cat'], $rTargets, true)) || ($rScope === 'items' && in_array($ri['item_id'], $rTargets, true))) {
                            $matched = true;
                            break;
                        }
                    }
                    $giftEligible = $matched;
                }
            }

            $usableMax = $freeCash + ($giftEligible ? $giftBal : 0);
            $toUse = min($afterDiscount, $usableMax);

            // Deduct from restricted gift first (when unlocked), then free cash
            if ($giftEligible && $giftBal > 0) {
                $giftUsed = min($toUse, $giftBal);
            }
            $cashUsed = $toUse - $giftUsed;

            if ($cashUsed > 0 || $giftUsed > 0) {
                $pdo->prepare('UPDATE users SET cash_balance = cash_balance - :cu, gift_balance = gift_balance - :gu WHERE id = :id')
                    ->execute([':cu' => $cashUsed, ':gu' => $giftUsed, ':id' => $user['id']]);
            }
        }

        $finalPayable = max(0, $afterDiscount - $cashUsed - $giftUsed);

        // Installment surcharge (SnappPay / DigiPay) verified server-side
        $instMonths = 0;
        $instRate = 0.0;
        if (in_array($gateway, ['snappay', 'digipay'], true) && $finalPayable > 0 && !empty($payCfg['installmentEnabled']) && $allInstallmentEligible) {
            $instMonths = 4;
            $instRate = max(0.0, min(100.0, (float) ($payCfg['installmentPercent'] ?? 30)));
            $finalPayable = (int) round($finalPayable * (1 + $instRate / 100));
            $payMethod = ($gateway === 'snappay') ? 'اقساط اسنپ‌پی' : 'اقساط دیجی‌پی';
        }

        $orderId = (string) random_int(10000000, 99999999);
        $orderType = ($hasShop && $hasCourse) ? 'mixed' : ($hasCourse ? 'course' : 'shop');

        $insOrder = $pdo->prepare(
            'INSERT INTO orders (id, user_id, order_type, status, status_text, date_fa, subtotal, discount_amount, discount_code, wallet_cash_used, wallet_gift_used, total, pay_method, gateway_name, installment_months, installment_rate, receiver, phone, address, is_read)
             VALUES (:id, :uid, :otype, \'pending\', \'در صف بررسی\', :dfa, :sub, :da, :dc, :wcu, :wgu, :tot, :pm, :gw, :im, :ir, :rec, :ph, :addr, 0)'
        );
        $insOrder->execute([
            ':id'    => $orderId,
            ':uid'   => $user['id'],
            ':otype' => $orderType,
            ':dfa'   => date('Y/m/d'),
            ':sub'   => $subtotal,
            ':da'    => $discountAmount,
            ':dc'    => $appliedDiscountId ? $discountCode : '',
            ':wcu'   => $cashUsed,
            ':wgu'   => $giftUsed,
            ':tot'   => $finalPayable,
            ':pm'    => $payMethod,
            ':gw'    => $gateway,
            ':im'    => $instMonths,
            ':ir'    => $instRate,
            ':rec'   => $receiver,
            ':ph'    => $phone,
            ':addr'  => $address,
        ]);

        $insItem = $pdo->prepare(
            'INSERT INTO order_items (order_id, item_type, item_id, name, img, price, old_price, qty, href, license_code)
             VALUES (:oid, :it, :iid, :name, :img, :pr, :op, :qty, :href, :lic)'
        );
        $grantCourse = $pdo->prepare(
            'INSERT INTO user_courses (user_id, course_id, license_code, order_id)
             VALUES (:uid, :cid, :lic, :oid)'
        );

        foreach ($resolvedItems as $ri) {
            $lic = '';
            if ($ri['item_type'] === 'course') {
                $lic = 'SP-' . strtoupper(bin2hex(random_bytes(2))) . '-' . strtoupper(bin2hex(random_bytes(2)));
                // Ignore duplicate if already owned
                $ownChk = $pdo->prepare('SELECT id FROM user_courses WHERE user_id = :uid AND course_id = :cid LIMIT 1');
                $ownChk->execute([':uid' => $user['id'], ':cid' => $ri['item_id']]);
                if (!$ownChk->fetch()) {
                    $grantCourse->execute([
                        ':uid' => $user['id'],
                        ':cid' => $ri['item_id'],
                        ':lic' => $lic,
                        ':oid' => $orderId,
                    ]);
                }
            }
            $insItem->execute([
                ':oid'  => $orderId,
                ':it'   => $ri['item_type'],
                ':iid'  => $ri['item_id'],
                ':name' => $ri['name'],
                ':img'  => $ri['img'],
                ':pr'   => $ri['price'],
                ':op'   => $ri['old_price'],
                ':qty'  => $ri['qty'],
                ':href' => $ri['href'],
                ':lic'  => $lic,
            ]);
        }

        if ($appliedDiscountId !== null) {
            $pdo->prepare('INSERT INTO discount_usages (discount_id, user_id, phone, order_id) VALUES (:did, :uid, :p, :oid)')
                ->execute([':did' => $appliedDiscountId, ':uid' => $user['id'], ':p' => $phone, ':oid' => $orderId]);
        }

        if ($cashUsed > 0) {
            $pdo->prepare('INSERT INTO wallet_logs (user_id, amount, balance_type, action_type, description, ref_id) VALUES (:uid, :amt, \'cash\', \'spend\', :desc, :ref)')
                ->execute([':uid' => $user['id'], ':amt' => -$cashUsed, ':desc' => 'پرداخت از موجودی نقدی برای سفارش ' . $orderId, ':ref' => $orderId]);
        }
        if ($giftUsed > 0) {
            $pdo->prepare('INSERT INTO wallet_logs (user_id, amount, balance_type, action_type, description, ref_id) VALUES (:uid, :amt, \'gift\', \'spend\', :desc, :ref)')
                ->execute([':uid' => $user['id'], ':amt' => -$giftUsed, ':desc' => 'پرداخت از هدیه کیف پول برای سفارش ' . $orderId, ':ref' => $orderId]);
        }

        DB::commit();
        json_ok(['order_id' => $orderId, 'total' => $finalPayable], 201);
    } catch (Throwable $e) {
        DB::rollBack();
        json_err($e->getMessage(), 422);
    }
}

json_err('عملیات نامعتبر است.', 400);
