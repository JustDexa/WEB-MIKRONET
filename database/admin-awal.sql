-- Admin pertama untuk HOSTING. Sandi sementara: GantiSaya-2026 (wajib diganti saat masuk pertama).
-- Ubah email di bawah ini ke email admin sebenarnya sebelum diimpor.
INSERT INTO users (nama,email,password_hash,peran,nis,aktif,harus_ganti_password,dibuat_pada,diperbarui_pada) VALUES ('Administrator','admin@GANTI-DENGAN-EMAILMU.com','$2y$12$4.YUo2hPWjt1RMjanX/jQemLld4xS7iOhA0MgjJCw9Ahyy7LaNwv.','admin',NULL,1,1,NOW(),NOW());
