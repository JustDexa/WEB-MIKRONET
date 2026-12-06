-- MIKRO-NET migrasi 020: isi dan terbitkan Modul 10 (Evaluasi Rancangan Topologi, Pemanfaatan AI, dan Dokumentasi Digital).
-- Jalankan sekali di phpMyAdmin (tab SQL) pada database hosting, setelah 019.
UPDATE modul SET
  judul = 'Evaluasi rancangan topologi, pemanfaatan AI, dan dokumentasi digital',
  ringkasan = 'Mengaudit rancangan jaringan dari aspek efisiensi, keamanan, dan skalabilitas, memanfaatkan AI generatif secara etis lalu memverifikasi setiap rekomendasinya, kemudian mendokumentasikan rancangan final di Google Drive dan mempresentasikannya.',
  tujuan = 'Menjelaskan kriteria evaluasi rancangan topologi dari aspek efisiensi, keamanan, dan skalabilitas beserta indikatornya.
Mengevaluasi rancangan topologi dan tabel VLSM menggunakan rubrik, serta menentukan kelemahan utamanya disertai alasan.
Memanfaatkan AI generatif secara etis untuk menganalisis rancangan atau konfigurasi jaringan dan memperoleh rekomendasi perbaikan.
Memverifikasi rekomendasi AI dengan perhitungan, dokumentasi resmi, dan uji di Packet Tracer, lalu memutuskan rekomendasi yang diterapkan.
Menyusun dokumentasi digital rancangan final di Google Drive dengan struktur folder, penamaan berkas, dan hak akses yang tepat.
Mempresentasikan solusi perbaikan rancangan secara kolaboratif menggunakan Google Slides.',
  tanggal = '2026-12-07', status = 'terbit', ikon = 'check', game_folder = 'simulasi-p10', diperbarui_pada = NOW()
WHERE nomor = 10;
