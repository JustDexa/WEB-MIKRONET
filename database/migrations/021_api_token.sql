-- MIKRO-NET migrasi 021: token akses REST API (/api/v1) untuk aplikasi mobile.
-- Jalankan sekali di phpMyAdmin (tab SQL) pada database hosting, setelah 020.
-- Yang disimpan hanya hash SHA-256 token; token asli hanya dikirim sekali ke aplikasi saat login.
CREATE TABLE api_token (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  token_hash CHAR(64) NOT NULL,
  perangkat VARCHAR(100) NOT NULL DEFAULT 'Aplikasi',
  dibuat_pada DATETIME NOT NULL,
  dipakai_pada DATETIME NOT NULL,
  kedaluwarsa_pada DATETIME NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE UNIQUE INDEX ux_api_token_hash ON api_token (token_hash);
CREATE INDEX ix_api_token_user ON api_token (user_id);
