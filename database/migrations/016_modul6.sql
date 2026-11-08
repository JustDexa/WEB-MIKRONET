-- MIKRO-NET migrasi 016: isi dan terbitkan Modul 6 (Proxy, Manajemen Bandwidth, dan Load Balancing pada MikroTik).
-- Jalankan sekali di phpMyAdmin (tab SQL) pada database hosting, setelah 015.
UPDATE modul SET
  judul = 'Proxy server, manajemen bandwidth, dan load balancing pada MikroTik',
  ringkasan = 'Menyaring situs dengan web proxy transparan dan firewall tls-host, membagi bandwidth secara adil dengan simple queue dan PCQ, lalu memakai dua jalur ISP sekaligus dengan load balancing ECMP dan failover pada router MikroTik.',
  tujuan = 'Menjelaskan fungsi proxy server, manajemen bandwidth, dan load balancing pada jaringan sekolah atau kantor.
Mengonfigurasi web proxy transparan dan aturan pemblokiran situs pada router MikroTik.
Menganalisis dan memperbaiki gangguan web proxy sesuai SOP.
Mengonfigurasi manajemen bandwidth dengan simple queue dan PCQ, lalu mengukur hasilnya.
Mengonfigurasi load balancing ECMP beserta failover untuk dua jalur ISP dan mengujinya.
Menganalisis dan memperbaiki permasalahan manajemen bandwidth dan load balancing sesuai SOP.',
  tanggal = '2026-11-09', status = 'terbit', ikon = 'sliders', game_folder = 'simulasi-p6', diperbarui_pada = NOW()
WHERE nomor = 6;
