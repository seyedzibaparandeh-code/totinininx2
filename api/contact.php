<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/includes/auth.php';

require_method('POST');
$body = read_json_body();
verify_csrf($body);

rate_limit_check('contact_ip:' . client_ip(), 5, 900, 600);

$topic = clean_text($body['topic'] ?? '', 100);
$name = clean_text($body['name'] ?? '', 120);
$phone = normalize_phone((string) ($body['phone'] ?? ''));
$email = strtolower(clean_text($body['email'] ?? '', 190));
$message = clean_text($body['message'] ?? '', 3000);

if ($name === '' || mb_strlen($name, 'UTF-8') < 2) {
    json_err('نام و نام خانوادگی معتبر وارد کنید.', 422);
}
if ($phone !== '' && !is_valid_iran_phone($phone)) {
    json_err('شماره تماس معتبر نیست.', 422);
}
if ($email !== '' && !is_valid_email($email)) {
    json_err('ایمیل معتبر نیست.', 422);
}
if ($message === '' || mb_strlen($message, 'UTF-8') < 5) {
    json_err('متن پیام نباید کمتر از ۵ کاراکتر باشد.', 422);
}

$user = current_user();
$pdo = DB::pdo();
$stmt = $pdo->prepare(
    'INSERT INTO contact_messages (user_id, topic, name, phone, email, message, is_read)
     VALUES (:uid, :topic, :name, :phone, :email, :msg, 0)'
);
$stmt->execute([
    ':uid'   => $user ? (int) $user['id'] : null,
    ':topic' => $topic,
    ':name'  => $name,
    ':phone' => $phone,
    ':email' => $email,
    ':msg'   => $message,
]);

json_ok(['message' => 'پیام شما با موفقیت ثبت شد.'], 201);
