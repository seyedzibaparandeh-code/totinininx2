<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/includes/auth.php';

$method = require_method('GET', 'POST');
$pdo = DB::pdo();

if ($method === 'GET') {
    $now = time();
    $rows = $pdo->query('SELECT * FROM discounts WHERE is_active = 1')->fetchAll();
    $publicList = [];
    foreach ($rows as $r) {
        if (!empty($r['expires_at']) && (int) $r['expires_at'] < $now) {
            continue;
        }
        // Never leak specific user phone/email lists in 'users' scope to public visitors
        if ($r['scope'] === 'users') {
            continue;
        }
        $publicList[] = [
            'id'               => $r['id'],
            'code'             => $r['code'],
            'title'            => $r['title'],
            'kind'             => $r['kind'],
            'value'            => (int) $r['value'],
            'minCartEnabled'   => ((int) $r['min_cart_enabled'] === 1),
            'minCartAmount'    => (int) $r['min_cart_amount'],
            'scope'            => $r['scope'],
            'targets'          => json_decode((string) ($r['scope_targets_json'] ?? '[]'), true) ?: [],
            'displayModes'     => json_decode((string) ($r['display_modes_json'] ?? '[]'), true) ?: [],
            'pageTargets'      => json_decode((string) ($r['page_targets_json'] ?? '[]'), true) ?: [],
            'style'            => json_decode((string) ($r['style_json'] ?? '{}'), true) ?: new stdClass(),
            'oncePerPhone'     => ((int) $r['once_per_phone'] === 1),
            'showEveryRefresh' => ((int) $r['show_every_refresh'] === 1),
        ];
    }
    json_ok(['discounts' => $publicList]);
}

$body = read_json_body();
verify_csrf($body);
rate_limit_check('discount_check:' . client_ip(), 30, 300, 120);

$code = strtoupper(clean_text($body['code'] ?? '', 64));
$items = is_array($body['items'] ?? null) ? $body['items'] : [];
if ($code === '') {
    json_err('کد تخفیف را وارد کنید.', 422);
}

$stmt = $pdo->prepare('SELECT * FROM discounts WHERE UPPER(code) = :c AND is_active = 1 LIMIT 1');
$stmt->execute([':c' => $code]);
$disc = $stmt->fetch();

if (!$disc || (!empty($disc['expires_at']) && (int) $disc['expires_at'] < time())) {
    json_err('کد تخفیف معتبر نیست یا منقضی شده است.', 404);
}
if ($disc['kind'] === 'wallet_gift') {
    json_err('این کد مخصوص شارژ هدیه کیف پول است.', 422);
}

$user = current_user();
$phone = $user && !empty($user['phone']) ? (string) $user['phone'] : normalize_phone((string) ($body['phone'] ?? ''));
if ((int) $disc['once_per_phone'] === 1 && $phone !== '') {
    $uChk = $pdo->prepare('SELECT id FROM discount_usages WHERE discount_id = :did AND phone = :p LIMIT 1');
    $uChk->execute([':did' => $disc['id'], ':p' => $phone]);
    if ($uChk->fetch()) {
        json_err('این کد تخفیف قبلاً با این شماره استفاده شده است.', 409);
    }
}

// Recalculate eligible subtotal from DB prices (never trust client prices!)
$eligibleSubtotal = 0;
$totalSubtotal = 0;
$targets = json_decode((string) ($disc['scope_targets_json'] ?? '[]'), true) ?: [];

foreach ($items as $it) {
    $itemId = clean_text($it['id'] ?? '', 80);
    $itemType = (($it['type'] ?? 'shop') === 'course') ? 'course' : 'shop';
    $qty = max(1, min(99, (int) ($it['qty'] ?? 1)));
    if ($itemId === '') {
        continue;
    }

    if ($itemType === 'course') {
        $q = $pdo->prepare('SELECT id, cat, price FROM courses WHERE id = :id AND is_active = 1 LIMIT 1');
    } else {
        $q = $pdo->prepare('SELECT id, cat, price FROM products WHERE id = :id AND is_active = 1 LIMIT 1');
    }
    $q->execute([':id' => $itemId]);
    $row = $q->fetch();
    if (!$row) {
        continue;
    }

    $lineTotal = (int) $row['price'] * $qty;
    $totalSubtotal += $lineTotal;

    $matchesScope = ($disc['scope'] === 'all')
        || ($disc['scope'] === 'cats' && in_array($row['cat'], $targets, true))
        || ($disc['scope'] === 'items' && in_array($row['id'], $targets, true));
    if ($matchesScope) {
        $eligibleSubtotal += $lineTotal;
    }
}

if ((int) $disc['min_cart_enabled'] === 1 && $totalSubtotal < (int) $disc['min_cart_amount']) {
    json_err('حداقل مبلغ سبد خرید برای این کد ' . number_format((int) $disc['min_cart_amount']) . ' تومان است.', 422);
}
if ($eligibleSubtotal <= 0) {
    json_err('این کد تخفیف شامل اقلام سبد خرید شما نمی‌شود.', 422);
}

$discountAmount = ($disc['kind'] === 'percent')
    ? (int) floor($eligibleSubtotal * min(100, (int) $disc['value']) / 100)
    : min($eligibleSubtotal, (int) $disc['value']);

json_ok([
    'discount' => [
        'id'     => $disc['id'],
        'code'   => $disc['code'],
        'title'  => $disc['title'],
        'kind'   => $disc['kind'],
        'value'  => (int) $disc['value'],
        'amount' => $discountAmount,
    ],
]);
