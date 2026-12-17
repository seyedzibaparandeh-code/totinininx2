<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/includes/auth.php';

$method = require_method('GET', 'POST');
$action = (string) ($_GET['action'] ?? 'me');
$pdo = DB::pdo();

if ($method === 'GET') {
    if ($action === 'me' || $action === 'csrf') {
        $user = current_user();
        json_ok([
            'user'       => $user ? public_user_payload($user) : null,
            'csrf_token' => csrf_token(),
        ]);
    }
    json_err('عملیات نامعتبر است.', 400);
}

$body = read_json_body();
$action = (string) ($body['action'] ?? $action);

// CSRF required on all state-changing auth requests
verify_csrf($body);

if ($action === 'logout') {
    logout_user_session();
    json_ok(['csrf_token' => csrf_token()]);
}

if ($action === 'login') {
    $identifier = clean_text($body['identifier'] ?? $body['email'] ?? '', 190);
    $password = (string) ($body['password'] ?? '');
    if ($identifier === '' || $password === '') {
        json_err('ایمیل/شماره و رمز عبور الزامی است.', 422);
    }

    $ip = client_ip();
    $normPhone = normalize_phone($identifier);
    $isPhone = is_valid_iran_phone($normPhone);
    $normEmail = strtolower($identifier);

    rate_limit_check('login_ip:' . $ip, 20, 900, 300);
    rate_limit_check('login_id:' . ($isPhone ? $normPhone : $normEmail), 8, 900, 600);

    if ($isPhone) {
        $stmt = $pdo->prepare('SELECT * FROM users WHERE phone = :p LIMIT 1');
        $stmt->execute([':p' => $normPhone]);
    } else {
        $stmt = $pdo->prepare('SELECT * FROM users WHERE LOWER(email) = :e LIMIT 1');
        $stmt->execute([':e' => $normEmail]);
    }
    $user = $stmt->fetch();

    if (!$user || empty($user['password_hash']) || !password_verify($password, (string) $user['password_hash'])) {
        json_err('اطلاعات ورود اشتباه است.', 401);
    }
    if ((int) $user['is_active'] !== 1) {
        json_err('حساب کاربری غیرفعال است.', 403);
    }

    if (password_needs_rehash((string) $user['password_hash'], PASSWORD_DEFAULT)) {
        $rehash = password_hash($password, PASSWORD_DEFAULT);
        $pdo->prepare('UPDATE users SET password_hash = :h WHERE id = :id')->execute([':h' => $rehash, ':id' => $user['id']]);
    }

    login_user_session($user);
    json_ok([
        'user'       => public_user_payload($user),
        'csrf_token' => csrf_token(),
    ]);
}

if ($action === 'register') {
    $ip = client_ip();
    rate_limit_check('register_ip:' . $ip, 10, 3600, 900);

    $name = clean_text($body['name'] ?? '', 120);
    $email = strtolower(clean_text($body['email'] ?? '', 190));
    $phone = normalize_phone((string) ($body['phone'] ?? ''));
    $password = (string) ($body['password'] ?? '');

    if ($name === '' || mb_strlen($name, 'UTF-8') < 2) {
        json_err('نام معتبر وارد کنید.', 422);
    }
    if ($email === '' && $phone === '') {
        json_err('ایمیل یا شماره موبایل الزامی است.', 422);
    }
    if ($email !== '' && !is_valid_email($email)) {
        json_err('فرمت ایمیل معتبر نیست.', 422);
    }
    if ($phone !== '' && !is_valid_iran_phone($phone)) {
        json_err('شماره موبایل معتبر نیست (مثال: 09123456789).', 422);
    }
    if (strlen($password) < 6 || strlen($password) > 128) {
        json_err('رمز عبور باید حداقل ۶ کاراکتر باشد.', 422);
    }

    if ($email !== '') {
        $chk = $pdo->prepare('SELECT id FROM users WHERE LOWER(email) = :e LIMIT 1');
        $chk->execute([':e' => $email]);
        if ($chk->fetch()) {
            json_err('این ایمیل قبلاً ثبت شده است.', 409);
        }
    }
    if ($phone !== '') {
        $chk = $pdo->prepare('SELECT id FROM users WHERE phone = :p LIMIT 1');
        $chk->execute([':p' => $phone]);
        if ($chk->fetch()) {
            json_err('این شماره موبایل قبلاً ثبت شده است.', 409);
        }
    }

    $stmt = $pdo->prepare(
        'INSERT INTO users (name, email, phone, password_hash, role, is_active, cash_balance, gift_balance)
         VALUES (:name, :email, :phone, :hash, \'user\', 1, 0, 0)'
    );
    $stmt->execute([
        ':name'  => $name,
        ':email' => $email !== '' ? $email : null,
        ':phone' => $phone !== '' ? $phone : null,
        ':hash'  => password_hash($password, PASSWORD_DEFAULT),
    ]);
    $newId = (int) $pdo->lastInsertId();
    $userStmt = $pdo->prepare('SELECT * FROM users WHERE id = :id LIMIT 1');
    $userStmt->execute([':id' => $newId]);
    $user = $userStmt->fetch();

    login_user_session($user);
    json_ok([
        'user'       => public_user_payload($user),
        'csrf_token' => csrf_token(),
    ], 201);
}

if ($action === 'otp_send') {
    $phone = normalize_phone((string) ($body['phone'] ?? ''));
    if (!is_valid_iran_phone($phone)) {
        json_err('شماره موبایل معتبر نیست.', 422);
    }

    $ip = client_ip();
    $now = time();

    rate_limit_check('otp_ip:' . $ip, 15, 3600, 600);
    rate_limit_check('otp_phone:' . $phone, 6, 3600, 900);

    // Check active 90s OTP cooldown
    $activeStmt = $pdo->prepare(
        'SELECT expires_at FROM otp_codes WHERE phone = :p AND used_at IS NULL AND expires_at > :now ORDER BY id DESC LIMIT 1'
    );
    $activeStmt->execute([':p' => $phone, ':now' => $now]);
    $active = $activeStmt->fetch();
    if ($active) {
        $remaining = (int) $active['expires_at'] - $now;
        json_ok([
            'sent'          => false,
            'already_active'=> true,
            'remaining_sec' => max(1, $remaining),
            'message'       => 'کد قبلی هنوز معتبر است.',
        ]);
    }

    $code = (string) random_int(100000, 999999);
    $codeHash = hash_hmac('sha256', $phone . '|' . $code, TOOTI_APP_SECRET);
    $expiresAt = $now + TOOTI_OTP_TTL_SECONDS;

    $ins = $pdo->prepare(
        'INSERT INTO otp_codes (phone, code_hash, expires_at, attempts, ip_address, created_at)
         VALUES (:p, :h, :exp, 0, :ip, :now)'
    );
    $ins->execute([
        ':p'   => $phone,
        ':h'   => $codeHash,
        ':exp' => $expiresAt,
        ':ip'  => $ip,
        ':now' => $now,
    ]);

    // Optional sms.ir integration from site_settings (server-side only)
    $smsSentViaApi = false;
    $smsStmt = $pdo->prepare('SELECT setting_value_json FROM site_settings WHERE setting_key = \'sms_config\' LIMIT 1');
    $smsStmt->execute();
    $smsRow = $smsStmt->fetch();
    if ($smsRow) {
        $smsCfg = json_decode((string) $smsRow['setting_value_json'], true);
        if (is_array($smsCfg) && !empty($smsCfg['enabled']) && !empty($smsCfg['apiKey']) && !empty($smsCfg['templateId'])) {
            $payload = json_encode([
                'mobile'     => $phone,
                'templateId' => (int) $smsCfg['templateId'],
                'parameters' => [['name' => (string) ($smsCfg['paramName'] ?? 'CODE'), 'value' => $code]],
            ], JSON_UNESCAPED_UNICODE);
            $ctx = stream_context_create([
                'http' => [
                    'method'  => 'POST',
                    'header'  => "Content-Type: application/json\r\nAccept: application/json\r\nx-api-key: " . $smsCfg['apiKey'] . "\r\n",
                    'content' => $payload,
                    'timeout' => 8,
                ],
            ]);
            $resp = @file_get_contents('https://api.sms.ir/v1/send/verify', false, $ctx);
            $smsSentViaApi = ($resp !== false);
        }
    }

    $out = [
        'sent'          => true,
        'remaining_sec' => TOOTI_OTP_TTL_SECONDS,
        'via_sms'       => $smsSentViaApi,
    ];
    if (TOOTI_APP_DEBUG && !$smsSentViaApi) {
        $out['debug_code'] = $code;
    }
    json_ok($out);
}

if ($action === 'otp_verify') {
    $phone = normalize_phone((string) ($body['phone'] ?? ''));
    $code = normalize_digits(trim((string) ($body['code'] ?? '')));
    if (!is_valid_iran_phone($phone) || !preg_match('/^\d{6}$/', $code)) {
        json_err('شماره موبایل یا کد تایید نامعتبر است.', 422);
    }

    $now = time();
    rate_limit_check('otp_verify_ip:' . client_ip(), 30, 900, 300);

    $stmt = $pdo->prepare(
        'SELECT * FROM otp_codes WHERE phone = :p AND used_at IS NULL ORDER BY id DESC LIMIT 1'
    );
    $stmt->execute([':p' => $phone]);
    $otp = $stmt->fetch();

    if (!$otp || (int) $otp['expires_at'] < $now) {
        json_err('کد اشتباه است یا منقضی شده.', 401);
    }
    if ((int) $otp['attempts'] >= TOOTI_OTP_MAX_ATTEMPTS) {
        json_err('تعداد تلاش مجاز برای این کد به پایان رسیده است.', 429);
    }

    $expectedHash = hash_hmac('sha256', $phone . '|' . $code, TOOTI_APP_SECRET);
    if (!hash_equals((string) $otp['code_hash'], $expectedHash)) {
        $pdo->prepare('UPDATE otp_codes SET attempts = attempts + 1 WHERE id = :id')->execute([':id' => $otp['id']]);
        json_err('کد اشتباه است یا منقضی شده.', 401);
    }

    $pdo->prepare('UPDATE otp_codes SET used_at = :now WHERE id = :id')->execute([':now' => $now, ':id' => $otp['id']]);

    $uStmt = $pdo->prepare('SELECT * FROM users WHERE phone = :p LIMIT 1');
    $uStmt->execute([':p' => $phone]);
    $user = $uStmt->fetch();

    if (!$user) {
        $pdo->prepare(
            'INSERT INTO users (name, phone, role, is_active, cash_balance, gift_balance)
             VALUES (:name, :phone, \'user\', 1, 0, 0)'
        )->execute([
            ':name'  => 'کاربر ' . substr($phone, -4),
            ':phone' => $phone,
        ]);
        $newId = (int) $pdo->lastInsertId();
        $uStmt2 = $pdo->prepare('SELECT * FROM users WHERE id = :id LIMIT 1');
        $uStmt2->execute([':id' => $newId]);
        $user = $uStmt2->fetch();
    }

    if ((int) $user['is_active'] !== 1) {
        json_err('حساب کاربری غیرفعال است.', 403);
    }

    login_user_session($user);
    json_ok([
        'user'       => public_user_payload($user),
        'csrf_token' => csrf_token(),
    ]);
}

if ($action === 'profile') {
    $user = require_auth();
    $name = clean_text($body['name'] ?? $user['name'], 120);
    $email = strtolower(clean_text($body['email'] ?? ($user['email'] ?? ''), 190));

    if ($name === '' || mb_strlen($name, 'UTF-8') < 2) {
        json_err('نام معتبر وارد کنید.', 422);
    }
    if ($email !== '' && !is_valid_email($email)) {
        json_err('فرمت ایمیل معتبر نیست.', 422);
    }
    if ($email !== '') {
        $chk = $pdo->prepare('SELECT id FROM users WHERE LOWER(email) = :e AND id != :id LIMIT 1');
        $chk->execute([':e' => $email, ':id' => $user['id']]);
        if ($chk->fetch()) {
            json_err('این ایمیل قبلاً برای کاربر دیگری ثبت شده است.', 409);
        }
    }

    $pdo->prepare('UPDATE users SET name = :name, email = :email WHERE id = :id')->execute([
        ':name'  => $name,
        ':email' => $email !== '' ? $email : null,
        ':id'    => $user['id'],
    ]);

    $fresh = current_user();
    json_ok(['user' => public_user_payload($fresh)]);
}

json_err('عملیات نامعتبر است.', 400);
