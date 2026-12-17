<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/includes/auth.php';

require_method('POST');
$admin = require_admin();
verify_csrf();

if (empty($_FILES['file']) || !is_array($_FILES['file'])) {
    json_err('فایلی ارسال نشده است.', 422);
}

$file = $_FILES['file'];
if (($file['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) {
    json_err('خطا در آپلود فایل.', 400);
}
if ((int) ($file['size'] ?? 0) <= 0 || (int) $file['size'] > TOOTI_MAX_UPLOAD_BYTES) {
    json_err('حجم فایل باید کمتر از ۵ مگابایت باشد.', 422);
}

$tmpPath = (string) ($file['tmp_name'] ?? '');
if ($tmpPath === '' || !is_uploaded_file($tmpPath)) {
    json_err('فایل آپلودی نامعتبر است.', 400);
}

// Verify real MIME type using finfo (never trust filename or browser MIME!)
$finfo = new finfo(FILEINFO_MIME_TYPE);
$mime = (string) $finfo->file($tmpPath);

$allowedMimes = [
    'image/jpeg' => 'jpg',
    'image/png'  => 'png',
    'image/webp' => 'webp',
    'image/gif'  => 'gif',
    'audio/mpeg' => 'mp3',
    'video/mp4'  => 'mp4',
];

if (!isset($allowedMimes[$mime])) {
    json_err('فرمت فایل مجاز نیست. فقط تصویر (JPG/PNG/WEBP/GIF) یا صوت/ویدیو مجاز است.', 422);
}

$ext = $allowedMimes[$mime];
$subDir = date('Y-m');
$destDir = TOOTI_ROOT . '/uploads/' . $subDir;
if (!is_dir($destDir) && !mkdir($destDir, 0750, true) && !is_dir($destDir)) {
    json_err('خطا در ایجاد پوشه ذخیره فایل.', 500);
}

$safeName = bin2hex(random_bytes(16)) . '.' . $ext;
$destPath = $destDir . '/' . $safeName;
if (!move_uploaded_file($tmpPath, $destPath)) {
    json_err('ذخیره فایل ناموفق بود.', 500);
}

$relUrl = 'uploads/' . $subDir . '/' . $safeName;
audit_log((int) $admin['id'], 'upload_file', 'upload', $safeName, ['mime' => $mime, 'url' => $relUrl]);

json_ok(['url' => $relUrl, 'mime' => $mime], 201);
