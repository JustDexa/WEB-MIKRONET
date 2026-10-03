-- Migrasi 005: tabel LKPD (lembar kerja: pilihan ganda + uraian). Jalankan SEKALI pada database yang sudah berjalan.
-- Database baru tidak perlu (sudah ada di schema.sql). Bila muncul "already exists", artinya sudah pernah dijalankan.
CREATE TABLE lembar_kerja (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  modul_id INT UNSIGNED NOT NULL,
  siswa_id INT UNSIGNED NOT NULL,
  jawaban LONGTEXT NOT NULL,                        -- JSON: {"pg1": "2", "u1": "teks", ...}
  status VARCHAR(15) NOT NULL DEFAULT 'draf',       -- draf | dikumpulkan
  skor_pg INT NULL,                                 -- dihitung otomatis saat dikumpulkan
  skor_uraian VARCHAR(255) NULL,                    -- JSON daftar skor uraian dari guru, mis. [8,10,7,9,10]
  nilai INT NULL,                                   -- skor_pg + jumlah skor uraian (maks 100)
  catatan TEXT NULL,
  dikumpulkan_pada DATETIME NULL,
  dinilai_pada DATETIME NULL,
  dibuat_pada DATETIME NOT NULL,
  diperbarui_pada DATETIME NOT NULL,
  FOREIGN KEY (modul_id) REFERENCES modul (id) ON DELETE CASCADE,
  FOREIGN KEY (siswa_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE UNIQUE INDEX ux_lembar_modul_siswa ON lembar_kerja (modul_id, siswa_id);
