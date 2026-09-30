-- DATA UJI UNTUK LAPTOP SAJA. Jangan diimpor ke hosting produksi.
-- Sandi: admin = Admin12345, guru = Guru12345, siswa = Siswa12345
INSERT INTO users (nama,email,password_hash,peran,nis,aktif,harus_ganti_password,dibuat_pada,diperbarui_pada) VALUES ('Admin Uji','admin@mikronet.test','$2y$12$s6m5kkZuHVPVHK.nE7a3Q.bCNsnZv0LPvXmC3Cl4sv3JLRKYGsuhS','admin',NULL,1,0,'2026-09-30 00:00:00','2026-09-30 00:00:00');
INSERT INTO users (nama,email,password_hash,peran,nis,aktif,harus_ganti_password,dibuat_pada,diperbarui_pada) VALUES ('Guru Pengajar 1','guru1@mikronet.test','$2y$12$hG53EjTl2PSNZ6B3.4fp4u00JXnWEYpZtq8FZPg/2svd9Zy8Ir8QC','guru',NULL,1,0,'2026-09-30 00:00:00','2026-09-30 00:00:00');
INSERT INTO kelas (nama,kode,guru_id,aktif,dibuat_pada) VALUES ('XI TKJ 1','TKJ1-7K2Q',2,1,'2026-09-30 00:00:00');
INSERT INTO users (nama,email,password_hash,peran,nis,aktif,harus_ganti_password,dibuat_pada,diperbarui_pada) VALUES ('Ahmad Fauzi','siswa1@mikronet.test','$2y$12$x22X6m/BwQ5QB.DRh8l2Luc2GiO2Ji6fnBaYG2U5RIqjdTrY2cgQi','siswa','2025001',1,0,'2026-09-30 00:00:00','2026-09-30 00:00:00');
INSERT INTO kelas_anggota (kelas_id,siswa_id,bergabung_pada) VALUES (1,3,'2026-09-30 00:00:00');
