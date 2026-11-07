-- MIKRO-NET migrasi 015: kuis diagnostik di awal pertemuan (5 soal PG per modul).
-- Jalankan sekali di phpMyAdmin (tab SQL) pada database hosting, setelah 014.
-- Soal bawaan ada di database/content/diagnostik-pN.json; guru bisa mengubahnya lewat Kelola modul → Isi langkah modul.
CREATE TABLE diagnostik_jawaban (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  modul_id INT UNSIGNED NOT NULL,
  siswa_id INT UNSIGNED NOT NULL,
  jawaban TEXT NOT NULL,
  benar INT NOT NULL DEFAULT 0,
  jumlah_soal INT NOT NULL DEFAULT 5,
  dibuat_pada DATETIME NOT NULL,
  FOREIGN KEY (modul_id) REFERENCES modul (id) ON DELETE CASCADE,
  FOREIGN KEY (siswa_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE UNIQUE INDEX ux_diagnostik_modul_siswa ON diagnostik_jawaban (modul_id, siswa_id);
