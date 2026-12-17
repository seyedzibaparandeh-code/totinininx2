<?php
declare(strict_types=1);

/**
 * Idempotent Database Seeder / Migrator from data/*.json
 * Can only be executed from PHP CLI or included by an authenticated admin setup call.
 */
require_once dirname(__DIR__) . '/includes/db.php';
require_once dirname(__DIR__) . '/includes/security.php';

if (PHP_SAPI !== 'cli' && !defined('TOOTI_ALLOW_MIGRATE')) {
    http_response_code(403);
    exit('Forbidden');
}

function run_initial_migration(): array
{
    $pdo = DB::pdo();
    $stats = ['products' => 0, 'courses' => 0, 'articles' => 0, 'users' => 0];

    // 1. Seed products from data/shop.json if table is empty
    $cntProd = (int) $pdo->query('SELECT COUNT(*) FROM products')->fetchColumn();
    if ($cntProd === 0) {
        $shopFile = TOOTI_ROOT . '/data/shop.json';
        if (is_file($shopFile)) {
            $shopData = json_decode((string) file_get_contents($shopFile), true);
            $items = is_array($shopData['products'] ?? null) ? $shopData['products'] : [];
            $stmt = $pdo->prepare(
                'INSERT INTO products (id, name, cat, bird, price, old_price, img, badge, stock, installment_enabled, is_active, short_desc, full_json, sort_order)
                 VALUES (:id, :name, :cat, :bird, :price, :old_price, :img, :badge, :stock, :inst, 1, :sdesc, :fjson, :sort)'
            );
            $i = 0;
            foreach ($items as $p) {
                if (empty($p['id']) || empty($p['name'])) {
                    continue;
                }
                $stmt->execute([
                    ':id'        => clean_text($p['id'], 80),
                    ':name'      => clean_text($p['name'], 220),
                    ':cat'       => clean_text($p['cat'] ?? 'food', 60),
                    ':bird'      => clean_text($p['bird'] ?? 'general', 60),
                    ':price'     => max(0, (int) ($p['price'] ?? 0)),
                    ':old_price' => max(0, (int) ($p['old'] ?? 0)),
                    ':img'       => clean_text($p['img'] ?? '', 500),
                    ':badge'     => clean_text($p['badge'] ?? '', 80),
                    ':stock'     => isset($p['stock']) ? (int) $p['stock'] : 20,
                    ':inst'      => !empty($p['installmentEnabled']) ? 1 : 0,
                    ':sdesc'     => clean_text($p['desc'] ?? '', 2000),
                    ':fjson'     => json_encode($p, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
                    ':sort'      => $i++,
                ]);
                $stats['products']++;
            }
        }
    }

    // 2. Seed courses & mini-courses if table is empty
    $cntCourses = (int) $pdo->query('SELECT COUNT(*) FROM courses')->fetchColumn();
    if ($cntCourses === 0) {
        $stmt = $pdo->prepare(
            'INSERT INTO courses (id, course_type, name, cat, level, price, old_price, img, sessions, hours, rating, students, teacher, badge, installment_enabled, is_active, short_desc, full_json, sort_order)
             VALUES (:id, :ctype, :name, :cat, :lvl, :price, :old_price, :img, :sess, :hrs, :rat, :stu, :tea, :badge, :inst, 1, :sdesc, :fjson, :sort)'
        );
        $files = ['course' => TOOTI_ROOT . '/data/courses.json', 'mini' => TOOTI_ROOT . '/data/mini-courses.json'];
        $i = 0;
        foreach ($files as $ctype => $path) {
            if (!is_file($path)) {
                continue;
            }
            $data = json_decode((string) file_get_contents($path), true);
            $items = is_array($data['courses'] ?? null) ? $data['courses'] : [];
            foreach ($items as $c) {
                if (empty($c['id']) || empty($c['name'])) {
                    continue;
                }
                $stmt->execute([
                    ':id'        => clean_text($c['id'], 80),
                    ':ctype'     => $ctype,
                    ':name'      => clean_text($c['name'], 220),
                    ':cat'       => clean_text($c['cat'] ?? 'parrot', 60),
                    ':lvl'       => clean_text($c['level'] ?? 'begin', 40),
                    ':price'     => max(0, (int) ($c['price'] ?? 0)),
                    ':old_price' => max(0, (int) ($c['old'] ?? 0)),
                    ':img'       => clean_text($c['img'] ?? '', 500),
                    ':sess'      => max(0, (int) ($c['sessions'] ?? 0)),
                    ':hrs'       => max(0.0, (float) ($c['hours'] ?? 0)),
                    ':rat'       => max(0.0, min(5.0, (float) ($c['rating'] ?? 5.0))),
                    ':stu'       => max(0, (int) ($c['students'] ?? 0)),
                    ':tea'       => clean_text($c['teacher'] ?? '', 120),
                    ':badge'     => clean_text($c['badge'] ?? '', 80),
                    ':inst'      => !empty($c['installmentEnabled']) ? 1 : 0,
                    ':sdesc'     => clean_text($c['desc'] ?? '', 2000),
                    ':fjson'     => json_encode($c, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
                    ':sort'      => $i++,
                ]);
                $stats['courses']++;
            }
        }
    }

    // 3. Seed articles from data/articles.json if table is empty
    $cntArt = (int) $pdo->query('SELECT COUNT(*) FROM articles')->fetchColumn();
    if ($cntArt === 0) {
        $artFile = TOOTI_ROOT . '/data/articles.json';
        if (is_file($artFile)) {
            $artData = json_decode((string) file_get_contents($artFile), true);
            $items = is_array($artData['articles'] ?? null) ? $artData['articles'] : [];
            $stmt = $pdo->prepare(
                'INSERT INTO articles (slug, title, cat, topic, bird_type, breed, date_fa, date_long, read_time, published_ts, views, featured, img, alt_text, html_content, is_active)
                 VALUES (:slug, :title, :cat, :topic, :bt, :breed, :dfa, :dl, :rt, :pts, :views, :feat, :img, :alt, :html, 1)'
            );
            foreach ($items as $a) {
                if (empty($a['slug']) || empty($a['title'])) {
                    continue;
                }
                $stmt->execute([
                    ':slug'  => clean_text($a['slug'], 140),
                    ':title' => clean_text($a['title'], 255),
                    ':cat'   => clean_text($a['cat'] ?? '', 100),
                    ':topic' => clean_text($a['topic'] ?? '', 100),
                    ':bt'    => clean_text($a['birdType'] ?? 'all', 60),
                    ':breed' => clean_text($a['breed'] ?? '', 100),
                    ':dfa'   => clean_text($a['date'] ?? '', 60),
                    ':dl'    => clean_text($a['dateLong'] ?? '', 80),
                    ':rt'    => clean_text($a['read'] ?? '', 60),
                    ':pts'   => max(0, (int) ($a['timestamp'] ?? time())),
                    ':views' => max(0, (int) ($a['views'] ?? 0)),
                    ':feat'  => !empty($a['featured']) ? 1 : 0,
                    ':img'   => clean_text($a['img'] ?? '', 500),
                    ':alt'   => clean_text($a['alt'] ?? '', 255),
                    ':html'  => sanitize_html_safe((string) ($a['html'] ?? '')),
                ]);
                $stats['articles']++;
            }
        }
    }

    // 4. Seed default user & admin if users table is empty
    $cntUsers = (int) $pdo->query('SELECT COUNT(*) FROM users')->fetchColumn();
    if ($cntUsers === 0) {
        $insUser = $pdo->prepare(
            'INSERT INTO users (name, email, phone, password_hash, role, is_active, cash_balance, gift_balance)
             VALUES (:name, :email, :phone, :hash, :role, 1, :cash, 0)'
        );
        // Default demo user
        $insUser->execute([
            ':name'  => 'سید (کاربر)',
            ':email' => 'seyed@zibaparandeh.com',
            ':phone' => '09120000001',
            ':hash'  => password_hash('admin123', PASSWORD_DEFAULT),
            ':role'  => 'user',
            ':cash'  => 0,
        ]);
        // Default admin account (change password after first login!)
        $insUser->execute([
            ':name'  => 'مدیر سایت طوطی نی نی',
            ':email' => 'admin@zibaparandeh.com',
            ':phone' => '09120000000',
            ':hash'  => password_hash('TootiAdmin#1405', PASSWORD_DEFAULT),
            ':role'  => 'admin',
            ':cash'  => 0,
        ]);
        $stats['users'] = 2;
    }

    return $stats;
}

if (PHP_SAPI === 'cli' && realpath($_SERVER['SCRIPT_FILENAME'] ?? '') === __FILE__) {
    $res = run_initial_migration();
    echo json_encode(['ok' => true, 'driver' => DB::driver(), 'migrated' => $res], JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT) . PHP_EOL;
}
