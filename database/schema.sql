-- Struktur database MIKRO-NET (MySQL / MariaDB, utf8mb4).
-- Ditulis dengan SQL sederhana supaya sama di MySQL (hosting) dan SQLite (pengujian otomatis).
-- Impor lewat phpMyAdmin: pilih database "mikronet" > Import > berkas ini.

CREATE TABLE users (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  nama VARCHAR(100) NOT NULL,
  email VARCHAR(190) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  peran VARCHAR(10) NOT NULL,                       -- admin | guru | siswa
  nis VARCHAR(30) NULL,                             -- hanya siswa
  aktif TINYINT NOT NULL DEFAULT 1,
  harus_ganti_password TINYINT NOT NULL DEFAULT 0,  -- 1 = sandi sementara, wajib diganti saat masuk
  dibuat_pada DATETIME NOT NULL,
  diperbarui_pada DATETIME NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE UNIQUE INDEX ux_users_email ON users (email);

CREATE TABLE kelas (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  nama VARCHAR(60) NOT NULL,
  kode VARCHAR(20) NOT NULL,                        -- kode yang dibagikan guru ke siswa
  guru_id INT UNSIGNED NOT NULL,
  aktif TINYINT NOT NULL DEFAULT 1,
  dibuat_pada DATETIME NOT NULL,
  FOREIGN KEY (guru_id) REFERENCES users (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE UNIQUE INDEX ux_kelas_kode ON kelas (kode);

CREATE TABLE kelas_anggota (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  kelas_id INT UNSIGNED NOT NULL,
  siswa_id INT UNSIGNED NOT NULL,
  bergabung_pada DATETIME NOT NULL,
  FOREIGN KEY (kelas_id) REFERENCES kelas (id) ON DELETE CASCADE,
  FOREIGN KEY (siswa_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE UNIQUE INDEX ux_anggota_siswa ON kelas_anggota (siswa_id);  -- satu siswa = satu kelas
CREATE INDEX ix_anggota_kelas ON kelas_anggota (kelas_id);

CREATE TABLE modul (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  nomor INT NOT NULL,
  judul VARCHAR(200) NOT NULL,
  ringkasan VARCHAR(300) NULL,
  tujuan TEXT NULL,                                 -- satu tujuan per baris
  tanggal DATE NULL,                                -- tanggal pertemuan
  status VARCHAR(10) NOT NULL DEFAULT 'terkunci',   -- terbit | segera | terkunci
  ikon VARCHAR(20) NULL,
  materi_berkas VARCHAR(255) NULL,                  -- nama berkas PDF di storage/uploads/materi
  pretest_url VARCHAR(500) NULL,                    -- tidak dipakai lagi (pretest kini ada di menu Kuis); dibiarkan agar database lama tetap cocok
  game_folder VARCHAR(100) NULL,                    -- nama folder di public/games
  diperbarui_pada DATETIME NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE UNIQUE INDEX ux_modul_nomor ON modul (nomor);

CREATE TABLE modul_siswa (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  modul_id INT UNSIGNED NOT NULL,
  siswa_id INT UNSIGNED NOT NULL,
  halaman_terakhir INT NOT NULL DEFAULT 0,
  total_halaman INT NOT NULL DEFAULT 0,
  pretest_selesai TINYINT NOT NULL DEFAULT 0,      -- tidak dipakai lagi
  simulasi_selesai TINYINT NOT NULL DEFAULT 0,
  game_skor INT NULL,
  game_skor_maks INT NULL,
  diperbarui_pada DATETIME NOT NULL,
  FOREIGN KEY (modul_id) REFERENCES modul (id) ON DELETE CASCADE,
  FOREIGN KEY (siswa_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE UNIQUE INDEX ux_modul_siswa ON modul_siswa (modul_id, siswa_id);

CREATE TABLE lkpd_pengumpulan (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  modul_id INT UNSIGNED NOT NULL,
  siswa_id INT UNSIGNED NOT NULL,
  jawaban LONGTEXT NOT NULL,                        -- JSON: {"id_butir": "jawaban", ...}
  status VARCHAR(15) NOT NULL DEFAULT 'draf',       -- draf | dikumpulkan
  dikumpulkan_pada DATETIME NULL,
  rubrik_skor VARCHAR(255) NULL,                    -- JSON daftar skor rubrik, mis. [3,4,3]
  skor INT NULL,
  skor_maks INT NULL,
  nilai INT NULL,                                   -- skor / skor_maks x 100
  catatan TEXT NULL,
  dinilai_pada DATETIME NULL,
  dibuat_pada DATETIME NOT NULL,
  diperbarui_pada DATETIME NOT NULL,
  FOREIGN KEY (modul_id) REFERENCES modul (id) ON DELETE CASCADE,
  FOREIGN KEY (siswa_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE UNIQUE INDEX ux_lkpd_modul_siswa ON lkpd_pengumpulan (modul_id, siswa_id);

CREATE TABLE lkpd_berkas (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  pengumpulan_id INT UNSIGNED NOT NULL,
  butir_id VARCHAR(60) NOT NULL,
  nama_asli VARCHAR(255) NOT NULL,
  jalan VARCHAR(255) NOT NULL,                      -- nama acak di storage/uploads/lkpd
  mime VARCHAR(100) NOT NULL,
  ukuran INT UNSIGNED NOT NULL,
  dibuat_pada DATETIME NOT NULL,
  FOREIGN KEY (pengumpulan_id) REFERENCES lkpd_pengumpulan (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE INDEX ix_berkas_pengumpulan ON lkpd_berkas (pengumpulan_id);

CREATE TABLE login_percobaan (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(190) NOT NULL,
  ip VARCHAR(45) NOT NULL,
  dibuat_pada DATETIME NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE INDEX ix_percobaan ON login_percobaan (email, ip, dibuat_pada);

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
