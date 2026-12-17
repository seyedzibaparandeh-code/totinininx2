<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/includes/auth.php';

$method = require_method('GET', 'POST');
$admin = require_admin();
$pdo = DB::pdo();

if ($method === 'GET') {
    $section = (string) ($_GET['section'] ?? 'dashboard');

    if ($section === 'dashboard') {
        $unreadOrders = (int) $pdo->query('SELECT COUNT(*) FROM orders WHERE is_read = 0')->fetchColumn();
        $unreadMsgs = (int) $pdo->query('SELECT COUNT(*) FROM contact_messages WHERE is_read = 0')->fetchColumn();
        $totalUsers = (int) $pdo->query('SELECT COUNT(*) FROM users')->fetchColumn();
        $totalOrders = (int) $pdo->query('SELECT COUNT(*) FROM orders')->fetchColumn();
        json_ok([
            'unread_orders'   => $unreadOrders,
            'unread_messages' => $unreadMsgs,
            'total_users'     => $totalUsers,
            'total_orders'    => $totalOrders,
        ]);
    }

    if ($section === 'orders') {
        $type = (string) ($_GET['type'] ?? 'all');
        $q = trim((string) ($_GET['q'] ?? ''));
        $sort = (string) ($_GET['sort'] ?? 'newest');

        $where = [];
        $params = [];
        if (in_array($type, ['shop', 'course', 'mixed'], true)) {
            $where[] = 'o.order_type = :otype';
            $params[':otype'] = $type;
        }
        if ($q !== '') {
            $where[] = '(o.id LIKE :q OR o.receiver LIKE :q OR o.phone LIKE :q OR u.name LIKE :q)';
            $params[':q'] = '%' . $q . '%';
        }
        $whereSql = $where ? ('WHERE ' . implode(' AND ', $where)) : '';

        $orderBy = match ($sort) {
            'oldest'    => 'o.created_at ASC',
            'expensive' => 'o.total DESC',
            default     => 'o.created_at DESC',
        };

        $sql = "SELECT o.*, u.name AS user_name, u.email AS user_email
                FROM orders o
                LEFT JOIN users u ON u.id = o.user_id
                {$whereSql}
                ORDER BY {$orderBy} LIMIT 200";
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        $orders = $stmt->fetchAll();

        $itemStmt = $pdo->prepare('SELECT * FROM order_items WHERE order_id = :oid');
        foreach ($orders as &$o) {
            $itemStmt->execute([':oid' => $o['id']]);
            $o['items'] = $itemStmt->fetchAll();
        }
        unset($o);

        json_ok(['orders' => $orders]);
    }

    if ($section === 'users') {
        $users = $pdo->query(
            'SELECT id, name, email, phone, role, is_active, cash_balance, gift_balance, gift_rule_json, created_at
             FROM users ORDER BY id DESC LIMIT 300'
        )->fetchAll();
        json_ok(['users' => $users]);
    }

    if ($section === 'discounts') {
        $rows = $pdo->query('SELECT * FROM discounts ORDER BY created_at DESC')->fetchAll();
        json_ok(['discounts' => $rows]);
    }

    if ($section === 'messages') {
        $rows = $pdo->query('SELECT * FROM contact_messages ORDER BY id DESC LIMIT 200')->fetchAll();
        json_ok(['messages' => $rows]);
    }

    if ($section === 'settings') {
        $rows = $pdo->query('SELECT setting_key, setting_value_json, is_public, updated_at FROM site_settings')->fetchAll();
        $out = [];
        foreach ($rows as $r) {
            $out[$r['setting_key']] = [
                'value'     => json_decode((string) $r['setting_value_json'], true),
                'is_public' => ((int) $r['is_public'] === 1),
            ];
        }
        json_ok(['settings' => $out]);
    }

    if ($section === 'audit_logs') {
        $rows = $pdo->query('SELECT * FROM audit_logs ORDER BY id DESC LIMIT 150')->fetchAll();
        json_ok(['logs' => $rows]);
    }

    json_err('بخش درخواستی نامعتبر است.', 400);
}

$body = read_json_body();
verify_csrf($body);
$action = (string) ($body['action'] ?? $_GET['action'] ?? '');

if ($action === 'update_order') {
    $orderId = clean_text($body['order_id'] ?? '', 32);
    if ($orderId === '') {
        json_err('شناسه سفارش الزامی است.', 422);
    }

    $allowedStatuses = [
        'pending'   => 'در صف بررسی',
        'confirmed' => 'تایید سفارش',
        'preparing' => 'در حال آماده سازی',
        'shipped'   => 'ارسال شده',
        'done'      => 'تحویل شده',
        'cancel'    => 'لغو شده',
    ];

    DB::beginTransaction();
    try {
        $stmt = $pdo->prepare('SELECT * FROM orders WHERE id = :id LIMIT 1');
        $stmt->execute([':id' => $orderId]);
        $order = $stmt->fetch();
        if (!$order) {
            throw new RuntimeException('سفارش یافت نشد.');
        }

        $newStatus = (string) ($body['status'] ?? $order['status']);
        if (!array_key_exists($newStatus, $allowedStatuses)) {
            throw new RuntimeException('وضعیت سفارش نامعتبر است.');
        }

        $statusText = clean_text($body['status_text'] ?? $allowedStatuses[$newStatus], 80);
        $shipCompany = clean_text($body['ship_company'] ?? $order['ship_company'], 80);
        $trackCode = clean_text($body['track_code'] ?? $order['track_code'], 100);
        $shipDate = clean_text($body['ship_date'] ?? $order['ship_date'], 60);
        $address = clean_text($body['address'] ?? $order['address'], 1000);
        $isRead = isset($body['is_read']) ? ((int) (bool) $body['is_read']) : 1;

        // Atomic refund to cash_balance on cancel (prevents double refund!)
        $refundAmount = 0;
        if ($newStatus === 'cancel' && !empty($body['refund_to_wallet']) && empty($order['refunded_at'])) {
            $refundAmount = (int) $order['total'] + (int) $order['wallet_cash_used'];
            if ($refundAmount > 0) {
                $pdo->prepare('UPDATE users SET cash_balance = cash_balance + :amt WHERE id = :uid')
                    ->execute([':amt' => $refundAmount, ':uid' => $order['user_id']]);
                $pdo->prepare(
                    'INSERT INTO wallet_logs (user_id, amount, balance_type, action_type, description, ref_id)
                     VALUES (:uid, :amt, \'cash\', \'refund\', :desc, :ref)'
                )->execute([
                    ':uid'  => $order['user_id'],
                    ':amt'  => $refundAmount,
                    ':desc' => 'بازگشت وجه سفارش لغو شده ' . $orderId,
                    ':ref'  => $orderId,
                ]);
            }
            $pdo->prepare('UPDATE orders SET refunded_at = CURRENT_TIMESTAMP WHERE id = :id')->execute([':id' => $orderId]);
        }

        $pdo->prepare(
            'UPDATE orders
             SET status = :st, status_text = :stt, ship_company = :sc, track_code = :tc, ship_date = :sd, address = :addr, is_read = :ir
             WHERE id = :id'
        )->execute([
            ':st'   => $newStatus,
            ':stt'  => $statusText,
            ':sc'   => $shipCompany,
            ':tc'   => $trackCode,
            ':sd'   => $shipDate,
            ':addr' => $address,
            ':ir'   => $isRead,
            ':id'   => $orderId,
        ]);

        DB::commit();
        audit_log((int) $admin['id'], 'update_order', 'order', $orderId, ['status' => $newStatus, 'refund' => $refundAmount]);
        json_ok(['refunded' => $refundAmount]);
    } catch (Throwable $e) {
        DB::rollBack();
        json_err($e->getMessage(), 422);
    }
}

if ($action === 'update_order_item') {
    $orderItemId = (int) ($body['order_item_id'] ?? 0);
    if ($orderItemId <= 0) {
        json_err('شناسه قلم سفارش نامعتبر است.', 422);
    }
    $itemStmt = $pdo->prepare('SELECT * FROM order_items WHERE id = :id LIMIT 1');
    $itemStmt->execute([':id' => $orderItemId]);
    $item = $itemStmt->fetch();
    if (!$item) {
        json_err('قلم سفارش یافت نشد.', 404);
    }

    $qty = max(1, min(99, (int) ($body['qty'] ?? $item['qty'])));
    $lic = clean_text($body['license_code'] ?? $item['license_code'], 80);

    $pdo->prepare('UPDATE order_items SET qty = :q, license_code = :l WHERE id = :id')
        ->execute([':q' => $qty, ':l' => $lic, ':id' => $orderItemId]);

    if ($item['item_type'] === 'course' && $lic !== '') {
        $ordStmt = $pdo->prepare('SELECT user_id FROM orders WHERE id = :oid LIMIT 1');
        $ordStmt->execute([':oid' => $item['order_id']]);
        $ord = $ordStmt->fetch();
        if ($ord) {
            $pdo->prepare('UPDATE user_courses SET license_code = :l WHERE user_id = :uid AND course_id = :cid')
                ->execute([':l' => $lic, ':uid' => $ord['user_id'], ':cid' => $item['item_id']]);
        }
    }

    audit_log((int) $admin['id'], 'update_order_item', 'order_item', (string) $orderItemId, ['qty' => $qty]);
    json_ok();
}

if ($action === 'update_user_wallet') {
    $targetUserId = (int) ($body['user_id'] ?? 0);
    $mode = (string) ($body['mode'] ?? 'add'); // 'add' | 'sub' | 'reset'
    $balanceType = (($body['balance_type'] ?? 'cash') === 'gift') ? 'gift' : 'cash';
    $amount = max(0, (int) ($body['amount'] ?? 0));

    if ($targetUserId <= 0) {
        json_err('شناسه کاربر نامعتبر است.', 422);
    }

    $col = $balanceType === 'gift' ? 'gift_balance' : 'cash_balance';
    DB::beginTransaction();
    try {
        $uStmt = $pdo->prepare("SELECT id, {$col} FROM users WHERE id = :id LIMIT 1");
        $uStmt->execute([':id' => $targetUserId]);
        $u = $uStmt->fetch();
        if (!$u) {
            throw new RuntimeException('کاربر یافت نشد.');
        }

        $cur = (int) $u[$col];
        $newVal = match ($mode) {
            'reset' => 0,
            'sub'   => max(0, $cur - $amount),
            default => $cur + $amount,
        };
        $delta = $newVal - $cur;

        $pdo->prepare("UPDATE users SET {$col} = :v WHERE id = :id")->execute([':v' => $newVal, ':id' => $targetUserId]);
        $pdo->prepare(
            'INSERT INTO wallet_logs (user_id, amount, balance_type, action_type, description, ref_id)
             VALUES (:uid, :amt, :bt, \'admin_adjust\', :desc, :ref)'
        )->execute([
            ':uid'  => $targetUserId,
            ':amt'  => $delta,
            ':bt'   => $balanceType,
            ':desc' => 'تغییر موجودی توسط مدیر',
            ':ref'  => 'admin:' . $admin['id'],
        ]);

        DB::commit();
        audit_log((int) $admin['id'], 'update_user_wallet', 'user', (string) $targetUserId, ['type' => $balanceType, 'delta' => $delta, 'new' => $newVal]);
        json_ok(['new_balance' => $newVal]);
    } catch (Throwable $e) {
        DB::rollBack();
        json_err($e->getMessage(), 422);
    }
}

if ($action === 'save_setting') {
    $key = clean_text($body['key'] ?? '', 80);
    if ($key === '' || !preg_match('/^[a-z0-9_]+$/i', $key)) {
        json_err('کلید تنظیمات نامعتبر است.', 422);
    }

    $privateKeys = ['sms_config', 'payment_config'];
    $isPublic = in_array($key, $privateKeys, true) ? 0 : 1;
    $value = $body['value'] ?? [];

    if ($key === 'about_custom_html' && is_string($value)) {
        $value = sanitize_html_safe($value);
    }
    if ($key === 'enamad_html' && is_string($value)) {
        $value = sanitize_html_safe($value);
    }

    $jsonVal = json_encode($value, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    if (DB::driver() === 'mysql') {
        $stmt = $pdo->prepare(
            'INSERT INTO site_settings (setting_key, setting_value_json, is_public)
             VALUES (:k, :v, :pub)
             ON DUPLICATE KEY UPDATE setting_value_json = VALUES(setting_value_json), is_public = VALUES(is_public)'
        );
    } else {
        $stmt = $pdo->prepare(
            'INSERT INTO site_settings (setting_key, setting_value_json, is_public)
             VALUES (:k, :v, :pub)
             ON CONFLICT(setting_key) DO UPDATE SET setting_value_json = excluded.setting_value_json, is_public = excluded.is_public, updated_at = CURRENT_TIMESTAMP'
        );
    }
    $stmt->execute([':k' => $key, ':v' => $jsonVal, ':pub' => $isPublic]);

    audit_log((int) $admin['id'], 'save_setting', 'site_settings', $key, ['is_public' => $isPublic]);
    json_ok();
}

if ($action === 'save_discount') {
    $id = clean_text($body['id'] ?? ('disc_' . bin2hex(random_bytes(4))), 64);
    $code = strtoupper(clean_text($body['code'] ?? '', 64));
    $kind = in_array($body['kind'] ?? '', ['percent', 'amount', 'wallet_gift'], true) ? (string) $body['kind'] : 'percent';
    $scope = in_array($body['scope'] ?? '', ['all', 'cats', 'items', 'users'], true) ? (string) $body['scope'] : 'all';

    $params = [
        ':id'   => $id,
        ':code' => $code !== '' ? $code : null,
        ':tit'  => clean_text($body['title'] ?? '', 180),
        ':kind' => $kind,
        ':val'  => max(0, (int) ($body['value'] ?? 0)),
        ':mce'  => !empty($body['minCartEnabled']) ? 1 : 0,
        ':mca'  => max(0, (int) ($body['minCartAmount'] ?? 0)),
        ':scp'  => $scope,
        ':trg'  => json_encode($body['targets'] ?? [], JSON_UNESCAPED_UNICODE),
        ':dm'   => json_encode($body['displayModes'] ?? [], JSON_UNESCAPED_UNICODE),
        ':pt'   => json_encode($body['pageTargets'] ?? [], JSON_UNESCAPED_UNICODE),
        ':sty'  => json_encode($body['style'] ?? new stdClass(), JSON_UNESCAPED_UNICODE),
        ':opp'  => isset($body['oncePerPhone']) ? (!empty($body['oncePerPhone']) ? 1 : 0) : 1,
        ':ser'  => !empty($body['showEveryRefresh']) ? 1 : 0,
        ':act'  => isset($body['isActive']) ? (!empty($body['isActive']) ? 1 : 0) : 1,
    ];

    if (DB::driver() === 'mysql') {
        $sql = 'INSERT INTO discounts (id, code, title, kind, value, min_cart_enabled, min_cart_amount, scope, scope_targets_json, display_modes_json, page_targets_json, style_json, once_per_phone, show_every_refresh, is_active)
                VALUES (:id,:code,:tit,:kind,:val,:mce,:mca,:scp,:trg,:dm,:pt,:sty,:opp,:ser,:act)
                ON DUPLICATE KEY UPDATE code=VALUES(code), title=VALUES(title), kind=VALUES(kind), value=VALUES(value), min_cart_enabled=VALUES(min_cart_enabled), min_cart_amount=VALUES(min_cart_amount), scope=VALUES(scope), scope_targets_json=VALUES(scope_targets_json), display_modes_json=VALUES(display_modes_json), page_targets_json=VALUES(page_targets_json), style_json=VALUES(style_json), once_per_phone=VALUES(once_per_phone), show_every_refresh=VALUES(show_every_refresh), is_active=VALUES(is_active)';
    } else {
        $sql = 'INSERT INTO discounts (id, code, title, kind, value, min_cart_enabled, min_cart_amount, scope, scope_targets_json, display_modes_json, page_targets_json, style_json, once_per_phone, show_every_refresh, is_active)
                VALUES (:id,:code,:tit,:kind,:val,:mce,:mca,:scp,:trg,:dm,:pt,:sty,:opp,:ser,:act)
                ON CONFLICT(id) DO UPDATE SET code=excluded.code, title=excluded.title, kind=excluded.kind, value=excluded.value, min_cart_enabled=excluded.min_cart_enabled, min_cart_amount=excluded.min_cart_amount, scope=excluded.scope, scope_targets_json=excluded.scope_targets_json, display_modes_json=excluded.display_modes_json, page_targets_json=excluded.page_targets_json, style_json=excluded.style_json, once_per_phone=excluded.once_per_phone, show_every_refresh=excluded.show_every_refresh, is_active=excluded.is_active';
    }
    $pdo->prepare($sql)->execute($params);
    audit_log((int) $admin['id'], 'save_discount', 'discount', $id, ['kind' => $kind]);
    json_ok(['id' => $id]);
}

if ($action === 'delete_discount') {
    $id = clean_text($body['id'] ?? '', 64);
    $pdo->prepare('DELETE FROM discounts WHERE id = :id')->execute([':id' => $id]);
    audit_log((int) $admin['id'], 'delete_discount', 'discount', $id);
    json_ok();
}

if ($action === 'mark_message_read') {
    $id = (int) ($body['id'] ?? 0);
    $pdo->prepare('UPDATE contact_messages SET is_read = 1 WHERE id = :id')->execute([':id' => $id]);
    json_ok();
}

json_err('عملیات ادمین نامعتبر است.', 400);
