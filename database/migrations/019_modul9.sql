-- MIKRO-NET migrasi 019: isi dan terbitkan Modul 9 (Perencanaan jaringan dan topologi).
-- Jalankan sekali di phpMyAdmin (tab SQL) pada database hosting, setelah 018.
UPDATE modul SET
  judul = 'Perencanaan jaringan dan topologi',
  ringkasan = 'Merancang jaringan Gedung C dari analisis kebutuhan dan estimasi bandwidth, memilih topologi hierarkis serta perangkat beserta RAB, menyusun pengalamatan VLSM, lalu memvalidasinya di Cisco Packet Tracer dan menuangkannya dalam dokumen rancangan.',
  tujuan = 'Menjelaskan langkah-langkah perencanaan jaringan dari analisis kebutuhan sampai dokumentasi.
Menganalisis kebutuhan jaringan dari data wawancara dan observasi kasus nyata, termasuk jumlah host dan estimasi bandwidth.
Mengidentifikasi kebutuhan perangkat jaringan beserta spesifikasi dan perkiraan biayanya.
Membandingkan beberapa topologi dan memilih arsitektur yang sesuai kebutuhan.
Merancang topologi hierarkis dan pembagian VLAN untuk kasus yang diberikan.
Menyusun tabel pengalamatan VLSM yang benar dari blok alamat yang diberikan dan memvalidasinya di Packet Tracer.',
  tanggal = '2026-11-30', status = 'terbit', ikon = 'grid', game_folder = 'simulasi-p9', diperbarui_pada = NOW()
WHERE nomor = 9;
