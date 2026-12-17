<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/includes/auth.php';

require_method('GET');
$pdo = DB::pdo();
$type = (string) ($_GET['type'] ?? 'all');

function load_products_list(PDO $pdo): array
{
    $rows = $pdo->query('SELECT * FROM products WHERE is_active = 1 ORDER BY sort_order ASC, id ASC')->fetchAll();
    $out = [];
    foreach ($rows as $r) {
        $full = json_decode((string) ($r['full_json'] ?? '{}'), true);
        if (!is_array($full)) {
            $full = [];
        }
        $full['id'] = $r['id'];
        $full['name'] = $r['name'];
        $full['cat'] = $r['cat'];
        $full['bird'] = $r['bird'];
        $full['price'] = (int) $r['price'];
        $full['old'] = (int) $r['old_price'];
        $full['img'] = $r['img'];
        $full['badge'] = $r['badge'];
        $full['stock'] = (int) $r['stock'];
        $full['installmentEnabled'] = ((int) $r['installment_enabled'] === 1);
        $full['desc'] = $r['short_desc'] ?? ($full['desc'] ?? '');
        $out[] = $full;
    }
    return $out;
}

function load_courses_list(PDO $pdo, string $courseType): array
{
    $stmt = $pdo->prepare('SELECT * FROM courses WHERE is_active = 1 AND course_type = :ct ORDER BY sort_order ASC, id ASC');
    $stmt->execute([':ct' => $courseType]);
    $out = [];
    foreach ($stmt->fetchAll() as $r) {
        $full = json_decode((string) ($r['full_json'] ?? '{}'), true);
        if (!is_array($full)) {
            $full = [];
        }
        $full['id'] = $r['id'];
        $full['name'] = $r['name'];
        $full['cat'] = $r['cat'];
        $full['level'] = $r['level'];
        $full['price'] = (int) $r['price'];
        $full['old'] = (int) $r['old_price'];
        $full['img'] = $r['img'];
        $full['sessions'] = (int) $r['sessions'];
        $full['hours'] = (float) $r['hours'];
        $full['rating'] = (float) $r['rating'];
        $full['students'] = (int) $r['students'];
        $full['teacher'] = $r['teacher'];
        $full['badge'] = $r['badge'];
        $full['installmentEnabled'] = ((int) $r['installment_enabled'] === 1);
        $full['desc'] = $r['short_desc'] ?? ($full['desc'] ?? '');
        $out[] = $full;
    }
    return $out;
}

function load_articles_list(PDO $pdo): array
{
    $rows = $pdo->query('SELECT * FROM articles WHERE is_active = 1 ORDER BY published_ts DESC, id DESC')->fetchAll();
    $out = [];
    foreach ($rows as $r) {
        $out[] = [
            'id'        => (int) $r['id'],
            'slug'      => $r['slug'],
            'title'     => $r['title'],
            'cat'       => $r['cat'],
            'topic'     => $r['topic'],
            'birdType'  => $r['bird_type'],
            'breed'     => $r['breed'],
            'date'      => $r['date_fa'],
            'dateLong'  => $r['date_long'],
            'read'      => $r['read_time'],
            'timestamp' => (int) $r['published_ts'],
            'views'     => (int) $r['views'],
            'featured'  => ((int) $r['featured'] === 1),
            'img'       => $r['img'],
            'alt'       => $r['alt_text'],
            'html'      => $r['html_content'],
        ];
    }
    return $out;
}

function load_public_settings(PDO $pdo): array
{
    // Strictly only is_public = 1 settings are ever exposed here!
    $rows = $pdo->query('SELECT setting_key, setting_value_json FROM site_settings WHERE is_public = 1')->fetchAll();
    $out = [];
    foreach ($rows as $r) {
        $val = json_decode((string) $r['setting_value_json'], true);
        $out[$r['setting_key']] = $val;
    }
    return $out;
}

if ($type === 'article') {
    $slug = clean_text($_GET['slug'] ?? '', 140);
    $id = (int) ($_GET['id'] ?? 0);
    if ($slug !== '') {
        $stmt = $pdo->prepare('SELECT * FROM articles WHERE slug = :s AND is_active = 1 LIMIT 1');
        $stmt->execute([':s' => $slug]);
    } else {
        $stmt = $pdo->prepare('SELECT * FROM articles WHERE id = :id AND is_active = 1 LIMIT 1');
        $stmt->execute([':id' => $id]);
    }
    $a = $stmt->fetch();
    if (!$a) {
        json_err('مقاله یافت نشد.', 404);
    }
    $pdo->prepare('UPDATE articles SET views = views + 1 WHERE id = :id')->execute([':id' => $a['id']]);
    json_ok([
        'article' => [
            'id'        => (int) $a['id'],
            'slug'      => $a['slug'],
            'title'     => $a['title'],
            'cat'       => $a['cat'],
            'topic'     => $a['topic'],
            'birdType'  => $a['bird_type'],
            'breed'     => $a['breed'],
            'date'      => $a['date_fa'],
            'dateLong'  => $a['date_long'],
            'read'      => $a['read_time'],
            'timestamp' => (int) $a['published_ts'],
            'views'     => (int) $a['views'] + 1,
            'featured'  => ((int) $a['featured'] === 1),
            'img'       => $a['img'],
            'alt'       => $a['alt_text'],
            'html'      => $a['html_content'],
        ],
    ]);
}

if ($type === 'shop') {
    json_ok(['products' => load_products_list($pdo)]);
}
if ($type === 'courses') {
    json_ok(['courses' => load_courses_list($pdo, 'course')]);
}
if ($type === 'mini') {
    json_ok(['courses' => load_courses_list($pdo, 'mini')]);
}
if ($type === 'articles') {
    json_ok(['articles' => load_articles_list($pdo)]);
}
if ($type === 'settings') {
    json_ok(['settings' => load_public_settings($pdo)]);
}

json_ok([
    'products'     => load_products_list($pdo),
    'courses'      => load_courses_list($pdo, 'course'),
    'mini_courses' => load_courses_list($pdo, 'mini'),
    'articles'     => load_articles_list($pdo),
    'settings'     => load_public_settings($pdo),
]);
