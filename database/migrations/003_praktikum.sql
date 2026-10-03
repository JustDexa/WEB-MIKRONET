-- Migrasi 003: kemajuan langkah praktikum. Jalankan SEKALI pada database yang sudah berjalan (database baru tidak perlu,
-- karena sudah ada di schema.sql). Bila muncul "Duplicate column", artinya sudah pernah dijalankan.
ALTER TABLE modul_siswa ADD COLUMN praktikum_langkah INT NOT NULL DEFAULT 0;
ALTER TABLE modul_siswa ADD COLUMN praktikum_selesai TINYINT NOT NULL DEFAULT 0;
-- Pasang game simulasi Modul 1 yang asli (menggantikan game contoh).
UPDATE modul SET game_folder = 'simulasi-p1' WHERE nomor = 1 AND (game_folder = 'contoh' OR game_folder IS NULL OR game_folder = '');
