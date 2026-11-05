-- MIKRO-NET migrasi 017: isi dan terbitkan Modul 7 (Routing statis dan dinamis pada MikroTik).
-- Jalankan sekali di phpMyAdmin (tab SQL) pada database hosting, setelah 016.
UPDATE modul SET
  judul = 'Routing statis dan dinamis pada MikroTik',
  ringkasan = 'Menghubungkan tiga router MikroTik dengan static route dan rute cadangan (floating static), menggantinya dengan OSPF, lalu menguji perubahan jalur saat kabel diputus dan memperbaiki gangguan routing sesuai SOP.',
  tujuan = 'Menjelaskan proses router meneruskan paket berdasarkan tabel routing, longest prefix match, dan distance.
Membedakan routing statis, floating static route, dan routing dinamis (OSPF dan RIP) beserta kelebihan dan kekurangannya.
Mengonfigurasi routing statis beserta rute cadangan (floating static) antar-tiga router MikroTik dan mengujinya.
Mengonfigurasi routing dinamis OSPF pada tiga router MikroTik dan memverifikasi neighbor serta rute yang dipelajari.
Menguji perubahan jalur ketika link diputus dan membandingkan perilaku routing statis dengan OSPF.
Menganalisis dan memperbaiki permasalahan routing statis dan dinamis sesuai SOP.',
  tanggal = '2026-11-16', status = 'terbit', ikon = 'arrow', game_folder = 'simulasi-p7', diperbarui_pada = NOW()
WHERE nomor = 7;
