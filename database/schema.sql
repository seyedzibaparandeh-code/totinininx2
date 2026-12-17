-- ==========================================================
-- Tooti Nini (طوطی نی نی) - MySQL / MariaDB Database Schema
-- Charset: utf8mb4 (Full Persian & Emoji support)
-- ==========================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

CREATE TABLE IF NOT EXISTS `users` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(120) NOT NULL DEFAULT '',
  `email` VARCHAR(190) NULL DEFAULT NULL,
  `phone` VARCHAR(20) NULL DEFAULT NULL,
  `password_hash` VARCHAR(255) NULL DEFAULT NULL,
  `role` ENUM('user', 'admin') NOT NULL DEFAULT 'user',
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `cash_balance` BIGINT UNSIGNED NOT NULL DEFAULT 0,
  `gift_balance` BIGINT UNSIGNED NOT NULL DEFAULT 0,
  `gift_rule_json` LONGTEXT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_users_email` (`email`),
  UNIQUE KEY `uniq_users_phone` (`phone`),
  KEY `idx_users_role` (`role`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `otp_codes` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `phone` VARCHAR(20) NOT NULL,
  `code_hash` VARCHAR(255) NOT NULL,
  `expires_at` INT UNSIGNED NOT NULL,
  `attempts` TINYINT UNSIGNED NOT NULL DEFAULT 0,
  `used_at` INT UNSIGNED NULL DEFAULT NULL,
  `ip_address` VARCHAR(45) NOT NULL DEFAULT '',
  `created_at` INT UNSIGNED NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_otp_phone_exp` (`phone`, `expires_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `rate_limits` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `bucket_key` VARCHAR(190) NOT NULL,
  `hits` INT UNSIGNED NOT NULL DEFAULT 1,
  `window_start` INT UNSIGNED NOT NULL,
  `blocked_until` INT UNSIGNED NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_rate_bucket` (`bucket_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `products` (
  `id` VARCHAR(80) NOT NULL,
  `name` VARCHAR(220) NOT NULL,
  `cat` VARCHAR(60) NOT NULL DEFAULT 'food',
  `bird` VARCHAR(60) NOT NULL DEFAULT 'general',
  `price` BIGINT UNSIGNED NOT NULL DEFAULT 0,
  `old_price` BIGINT UNSIGNED NOT NULL DEFAULT 0,
  `img` VARCHAR(500) NOT NULL DEFAULT '',
  `badge` VARCHAR(80) NOT NULL DEFAULT '',
  `stock` INT NOT NULL DEFAULT 10,
  `installment_enabled` TINYINT(1) NOT NULL DEFAULT 0,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `short_desc` TEXT NULL,
  `full_json` LONGTEXT NULL,
  `sort_order` INT NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_products_cat` (`cat`),
  KEY `idx_products_bird` (`bird`),
  KEY `idx_products_active` (`is_active`, `sort_order`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `courses` (
  `id` VARCHAR(80) NOT NULL,
  `course_type` ENUM('course', 'mini') NOT NULL DEFAULT 'course',
  `name` VARCHAR(220) NOT NULL,
  `cat` VARCHAR(60) NOT NULL DEFAULT 'parrot',
  `level` VARCHAR(40) NOT NULL DEFAULT 'begin',
  `price` BIGINT UNSIGNED NOT NULL DEFAULT 0,
  `old_price` BIGINT UNSIGNED NOT NULL DEFAULT 0,
  `img` VARCHAR(500) NOT NULL DEFAULT '',
  `sessions` INT UNSIGNED NOT NULL DEFAULT 0,
  `hours` DECIMAL(6,1) NOT NULL DEFAULT 0.0,
  `rating` DECIMAL(3,1) NOT NULL DEFAULT 5.0,
  `students` INT UNSIGNED NOT NULL DEFAULT 0,
  `teacher` VARCHAR(120) NOT NULL DEFAULT '',
  `badge` VARCHAR(80) NOT NULL DEFAULT '',
  `installment_enabled` TINYINT(1) NOT NULL DEFAULT 0,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `short_desc` TEXT NULL,
  `full_json` LONGTEXT NULL,
  `sort_order` INT NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_courses_type_cat` (`course_type`, `cat`),
  KEY `idx_courses_active` (`is_active`, `sort_order`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `articles` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `slug` VARCHAR(140) NOT NULL,
  `title` VARCHAR(255) NOT NULL,
  `cat` VARCHAR(100) NOT NULL DEFAULT '',
  `topic` VARCHAR(100) NOT NULL DEFAULT '',
  `bird_type` VARCHAR(60) NOT NULL DEFAULT 'all',
  `breed` VARCHAR(100) NOT NULL DEFAULT '',
  `date_fa` VARCHAR(60) NOT NULL DEFAULT '',
  `date_long` VARCHAR(80) NOT NULL DEFAULT '',
  `read_time` VARCHAR(60) NOT NULL DEFAULT '',
  `published_ts` BIGINT UNSIGNED NOT NULL DEFAULT 0,
  `views` INT UNSIGNED NOT NULL DEFAULT 0,
  `featured` TINYINT(1) NOT NULL DEFAULT 0,
  `img` VARCHAR(500) NOT NULL DEFAULT '',
  `alt_text` VARCHAR(255) NOT NULL DEFAULT '',
  `html_content` LONGTEXT NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_articles_slug` (`slug`),
  KEY `idx_articles_topic` (`topic`),
  KEY `idx_articles_featured` (`featured`, `is_active`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `saved_articles` (
  `user_id` INT UNSIGNED NOT NULL,
  `article_id` INT UNSIGNED NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`user_id`, `article_id`),
  CONSTRAINT `fk_saved_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_saved_article` FOREIGN KEY (`article_id`) REFERENCES `articles` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `user_courses` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` INT UNSIGNED NOT NULL,
  `course_id` VARCHAR(80) NOT NULL,
  `license_code` VARCHAR(80) NOT NULL DEFAULT '',
  `order_id` VARCHAR(32) NULL DEFAULT NULL,
  `granted_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_user_course` (`user_id`, `course_id`),
  CONSTRAINT `fk_uc_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `orders` (
  `id` VARCHAR(32) NOT NULL,
  `user_id` INT UNSIGNED NOT NULL,
  `order_type` ENUM('shop', 'course', 'mixed') NOT NULL DEFAULT 'shop',
  `status` ENUM('pending', 'confirmed', 'preparing', 'shipped', 'done', 'cancel') NOT NULL DEFAULT 'pending',
  `status_text` VARCHAR(80) NOT NULL DEFAULT 'در صف بررسی',
  `date_fa` VARCHAR(60) NOT NULL DEFAULT '',
  `subtotal` BIGINT UNSIGNED NOT NULL DEFAULT 0,
  `discount_amount` BIGINT UNSIGNED NOT NULL DEFAULT 0,
  `discount_code` VARCHAR(80) NOT NULL DEFAULT '',
  `wallet_cash_used` BIGINT UNSIGNED NOT NULL DEFAULT 0,
  `wallet_gift_used` BIGINT UNSIGNED NOT NULL DEFAULT 0,
  `total` BIGINT UNSIGNED NOT NULL DEFAULT 0,
  `pay_method` VARCHAR(60) NOT NULL DEFAULT 'آنلاین',
  `gateway_name` VARCHAR(60) NOT NULL DEFAULT 'bank',
  `installment_months` TINYINT UNSIGNED NOT NULL DEFAULT 0,
  `installment_rate` DECIMAL(5,2) NOT NULL DEFAULT 0.00,
  `ship_cost` BIGINT UNSIGNED NOT NULL DEFAULT 0,
  `ship_company` VARCHAR(80) NOT NULL DEFAULT '',
  `ship_label` VARCHAR(180) NOT NULL DEFAULT '',
  `track_code` VARCHAR(100) NOT NULL DEFAULT '',
  `ship_date` VARCHAR(60) NOT NULL DEFAULT '',
  `receiver` VARCHAR(120) NOT NULL DEFAULT '',
  `phone` VARCHAR(20) NOT NULL DEFAULT '',
  `address` TEXT NULL,
  `is_read` TINYINT(1) NOT NULL DEFAULT 0,
  `refunded_at` TIMESTAMP NULL DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_orders_user` (`user_id`, `created_at`),
  KEY `idx_orders_type_status` (`order_type`, `status`),
  CONSTRAINT `fk_orders_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `order_items` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `order_id` VARCHAR(32) NOT NULL,
  `item_type` ENUM('shop', 'course') NOT NULL DEFAULT 'shop',
  `item_id` VARCHAR(80) NOT NULL,
  `name` VARCHAR(220) NOT NULL,
  `img` VARCHAR(500) NOT NULL DEFAULT '',
  `price` BIGINT UNSIGNED NOT NULL DEFAULT 0,
  `old_price` BIGINT UNSIGNED NOT NULL DEFAULT 0,
  `qty` INT UNSIGNED NOT NULL DEFAULT 1,
  `href` VARCHAR(255) NOT NULL DEFAULT '',
  `license_code` VARCHAR(80) NOT NULL DEFAULT '',
  PRIMARY KEY (`id`),
  KEY `idx_oi_order` (`order_id`),
  CONSTRAINT `fk_oi_order` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `wallet_logs` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` INT UNSIGNED NOT NULL,
  `amount` BIGINT NOT NULL,
  `balance_type` ENUM('cash', 'gift') NOT NULL DEFAULT 'cash',
  `action_type` ENUM('topup', 'gift', 'spend', 'refund', 'admin_adjust') NOT NULL,
  `description` VARCHAR(255) NOT NULL DEFAULT '',
  `ref_id` VARCHAR(80) NOT NULL DEFAULT '',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_wl_user` (`user_id`, `created_at`),
  CONSTRAINT `fk_wl_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `discounts` (
  `id` VARCHAR(64) NOT NULL,
  `code` VARCHAR(64) NULL DEFAULT NULL,
  `title` VARCHAR(180) NOT NULL DEFAULT '',
  `kind` ENUM('percent', 'amount', 'wallet_gift') NOT NULL DEFAULT 'percent',
  `value` BIGINT UNSIGNED NOT NULL DEFAULT 0,
  `min_cart_enabled` TINYINT(1) NOT NULL DEFAULT 0,
  `min_cart_amount` BIGINT UNSIGNED NOT NULL DEFAULT 0,
  `scope` ENUM('all', 'cats', 'items', 'users') NOT NULL DEFAULT 'all',
  `scope_targets_json` LONGTEXT NULL,
  `display_modes_json` TEXT NULL,
  `page_targets_json` TEXT NULL,
  `style_json` TEXT NULL,
  `once_per_phone` TINYINT(1) NOT NULL DEFAULT 1,
  `show_every_refresh` TINYINT(1) NOT NULL DEFAULT 0,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `expires_at` INT UNSIGNED NULL DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_discount_code` (`code`),
  KEY `idx_discounts_active` (`is_active`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `discount_usages` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `discount_id` VARCHAR(64) NOT NULL,
  `user_id` INT UNSIGNED NULL DEFAULT NULL,
  `phone` VARCHAR(20) NOT NULL,
  `order_id` VARCHAR(32) NULL DEFAULT NULL,
  `used_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_discount_phone` (`discount_id`, `phone`),
  CONSTRAINT `fk_du_discount` FOREIGN KEY (`discount_id`) REFERENCES `discounts` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `contact_messages` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` INT UNSIGNED NULL DEFAULT NULL,
  `topic` VARCHAR(100) NOT NULL DEFAULT '',
  `name` VARCHAR(120) NOT NULL,
  `phone` VARCHAR(20) NOT NULL DEFAULT '',
  `email` VARCHAR(190) NOT NULL DEFAULT '',
  `message` TEXT NOT NULL,
  `is_read` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_cm_read` (`is_read`, `created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `site_settings` (
  `setting_key` VARCHAR(80) NOT NULL,
  `setting_value_json` LONGTEXT NOT NULL,
  `is_public` TINYINT(1) NOT NULL DEFAULT 0,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`setting_key`),
  KEY `idx_ss_public` (`is_public`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `audit_logs` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `admin_id` INT UNSIGNED NULL DEFAULT NULL,
  `action` VARCHAR(100) NOT NULL,
  `target_type` VARCHAR(60) NOT NULL DEFAULT '',
  `target_id` VARCHAR(80) NOT NULL DEFAULT '',
  `details_json` LONGTEXT NULL,
  `ip_address` VARCHAR(45) NOT NULL DEFAULT '',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_audit_admin` (`admin_id`, `created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS = 1;
