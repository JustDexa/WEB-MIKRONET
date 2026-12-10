-- MIKRO-NET migrasi 022: notifikasi untuk aplikasi mobile (balasan diskusi, modul terbit, LKPD dibuka, nilai keluar).
-- Jalankan sekali di phpMyAdmin (tab SQL) pada database hosting, setelah 021.
-- Aplikasi mengambil notifikasi baru lewat GET /api/v1/notifikasi?sejak=<id terakhir>.
CREATE TABLE notifikasi (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  pengguna_id INT UNSIGNED NOT NULL,
  jenis VARCHAR(20) NOT NULL,
  judul VARCHAR(160) NOT NULL,
  isi VARCHAR(300) NOT NULL,
  tautan_jenis VARCHAR(20) NULL,
  tautan_id INT UNSIGNED NULL,
  dibaca_pada DATETIME NULL,
  dibuat_pada DATETIME NOT NULL,
  FOREIGN KEY (pengguna_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE INDEX ix_notifikasi_pengguna ON notifikasi (pengguna_id, id);
