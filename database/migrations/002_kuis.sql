-- Migrasi 002: pretest dan post-test. Jalankan SEKALI pada database yang sudah berisi schema lama.
-- (Instalasi baru tidak perlu: schema.sql sudah memuat ini.)

-- ---- Pretest dan post-test (satu pasang untuk Modul 1-4) ----
CREATE TABLE kuis (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  jenis VARCHAR(10) NOT NULL,                       -- pretest | posttest
  judul VARCHAR(120) NOT NULL,
  status VARCHAR(10) NOT NULL DEFAULT 'draf',       -- draf | dibuka | ditutup
  durasi_menit INT NOT NULL DEFAULT 30,
  acak TINYINT NOT NULL DEFAULT 1,                  -- 1 = urutan soal dan pilihan diacak per siswa
  diperbarui_pada DATETIME NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE UNIQUE INDEX ux_kuis_jenis ON kuis (jenis);

CREATE TABLE kuis_soal (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  urutan INT NOT NULL DEFAULT 0,
  modul_nomor INT NOT NULL,                         -- soal ini menguji modul nomor berapa
  teks TEXT NOT NULL,
  opsi TEXT NOT NULL,                               -- JSON: ["pilihan A","pilihan B",...]
  kunci INT NOT NULL,                               -- indeks jawaban benar (0 = A)
  untuk VARCHAR(6) NOT NULL DEFAULT 'semua',        -- semua | pre | post
  contoh TINYINT NOT NULL DEFAULT 0,                -- 1 = soal contoh bawaan
  dibuat_pada DATETIME NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE INDEX ix_soal_modul ON kuis_soal (modul_nomor);

CREATE TABLE kuis_percobaan (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  kuis_id INT UNSIGNED NOT NULL,
  siswa_id INT UNSIGNED NOT NULL,
  mulai_pada DATETIME NOT NULL,
  batas_pada DATETIME NOT NULL,                     -- waktu habis (dihitung server)
  selesai_pada DATETIME NULL,
  susunan TEXT NOT NULL,                            -- JSON: urutan soal dan urutan pilihan milik siswa ini
  jawaban TEXT NOT NULL,                            -- JSON: {"id_soal": indeks_pilihan_asli}
  skor INT NULL,                                    -- 0-100
  benar INT NULL,
  total INT NULL,
  per_modul TEXT NULL,                              -- JSON: {"1":[benar,total],...}
  FOREIGN KEY (kuis_id) REFERENCES kuis (id) ON DELETE CASCADE,
  FOREIGN KEY (siswa_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE UNIQUE INDEX ux_percobaan ON kuis_percobaan (kuis_id, siswa_id);
