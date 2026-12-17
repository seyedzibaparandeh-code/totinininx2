<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/includes/auth.php';

$method = require_method('GET', 'POST');
$user = require_auth();
$pdo = DB::pdo();

if ($method === 'GET') {
    $logsStmt = $pdo->prepare(
        'SELECT id, amount, balance_type, action_type, description, ref_id, created_at
         FROM wallet_logs WHERE user_id = :uid ORDER BY id DESC LIMIT 50'
    );
    $logsStmt->execute([':uid' => $user['id']]);
    json_ok([
        'wallet' => public_user_payload($user),
        'logs'   => $logsStmt->fetchAll(),
    ]);
}

$body = read_json_body();
verify_csrf($body);
$action = (string) ($body['action'] ?? $_GET['action'] ?? '');

if ($action === 'topup') {
    rate_limit_check('wallet_topup:' . $user['id'], 15, 900, 300);
    $amount = (int) ($body['amount'] ?? 0);
    if ($amount < 10000 || $amount > 500000000) {
        json_err('مبلغ افزایش موجودی باید بین ۱۰,۰۰۰ تا ۵۰۰,۰۰۰,۰۰۰ تومان باشد.', 422);
    }

    $refId = clean_text($body['ref_id'] ?? ('TOPUP-' . bin2hex(random_bytes(4))), 80);

    DB::beginTransaction();
    try {
        // Atomic increment on cash_balance only; gift_balance & gift_rule_json stay intact
        $upd = $pdo->prepare('UPDATE users SET cash_balance = cash_balance + :amt WHERE id = :id');
        $upd->execute([':amt' => $amount, ':id' => $user['id']]);

        $log = $pdo->prepare(
            'INSERT INTO wallet_logs (user_id, amount, balance_type, action_type, description, ref_id)
             VALUES (:uid, :amt, \'cash\', \'topup\', :desc, :ref)'
        );
        $log->execute([
            ':uid'  => $user['id'],
            ':amt'  => $amount,
            ':desc' => 'افزایش موجودی نقدی کیف پول',
            ':ref'  => $refId,
        ]);

        DB::commit();
    } catch (Throwable $e) {
        DB::rollBack();
        throw $e;
    }

    $fresh = current_user();
    json_ok(['wallet' => public_user_payload($fresh)]);
}

if ($action === 'claim_gift') {
    $discountId = clean_text($body['discount_id'] ?? '', 64);
    if ($discountId === '') {
        json_err('شناسه هدیه مشخص نشده است.', 422);
    }

    $phone = (string) ($user['phone'] ?? ('uid:' . $user['id']));
    $now = time();

    DB::beginTransaction();
    try {
        $dStmt = $pdo->prepare('SELECT * FROM discounts WHERE id = :id AND is_active = 1 AND kind = \'wallet_gift\' LIMIT 1');
        $dStmt->execute([':id' => $discountId]);
        $disc = $dStmt->fetch();

        if (!$disc || (!empty($disc['expires_at']) && (int) $disc['expires_at'] < $now)) {
            DB::rollBack();
            json_err('این هدیه فعال نیست یا منقضی شده است.', 404);
        }

        // Enforce one-time claim per phone/user
        $chk = $pdo->prepare('SELECT id FROM discount_usages WHERE discount_id = :did AND (phone = :p OR user_id = :uid) LIMIT 1');
        $chk->execute([':did' => $discountId, ':p' => $phone, ':uid' => $user['id']]);
        if ($chk->fetch()) {
            DB::rollBack();
            json_err('شما قبلاً این هدیه را دریافت کرده‌اید.', 409);
        }

        $giftValue = max(0, (int) $disc['value']);
        if ($giftValue <= 0) {
            DB::rollBack();
            json_err('مبلغ هدیه نامعتبر است.', 422);
        }

        $rule = [
            'discountId'     => $discountId,
            'minCartEnabled' => ((int) $disc['min_cart_enabled'] === 1),
            'minCartAmount'  => (int) $disc['min_cart_amount'],
            'scope'          => $disc['scope'],
            'targets'        => json_decode((string) ($disc['scope_targets_json'] ?? '[]'), true) ?: [],
            'giftAmount'     => $giftValue,
        ];

        $pdo->prepare('UPDATE users SET gift_balance = gift_balance + :amt, gift_rule_json = :rule WHERE id = :id')
            ->execute([
                ':amt'  => $giftValue,
                ':rule' => json_encode($rule, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
                ':id'   => $user['id'],
            ]);

        $pdo->prepare('INSERT INTO discount_usages (discount_id, user_id, phone) VALUES (:did, :uid, :p)')
            ->execute([':did' => $discountId, ':uid' => $user['id'], ':p' => $phone]);

        $pdo->prepare(
            'INSERT INTO wallet_logs (user_id, amount, balance_type, action_type, description, ref_id)
             VALUES (:uid, :amt, \'gift\', \'gift\', :desc, :ref)'
        )->execute([
            ':uid'  => $user['id'],
            ':amt'  => $giftValue,
            ':desc' => clean_text($disc['title'] ?: 'دریافت هدیه کیف پول', 255),
            ':ref'  => $discountId,
        ]);

        DB::commit();
    } catch (Throwable $e) {
        DB::rollBack();
        throw $e;
    }

    $fresh = current_user();
    json_ok(['wallet' => public_user_payload($fresh)]);
}

json_err('عملیات نامعتبر است.', 400);
