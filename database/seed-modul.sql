-- Data 10 modul (dipakai di semua lingkungan, termasuk hosting).
INSERT INTO modul (nomor, judul, ringkasan, tujuan, tanggal, status, ikon, game_folder, diperbarui_pada) VALUES (1, 'Penguatan IP address dan Cisco dasar', 'IP address, subnetting, dan LAN pertama di Packet Tracer.', 'Menjelaskan konsep IP address, kelas IP, dan CIDR.
Menghitung subnetting dasar.
Mengoperasikan dasar Cisco Packet Tracer.
Membangun dan menguji LAN sederhana dalam simulasi.', '2026-10-05', 'terbit', 'globe', 'simulasi-p1', '2026-09-30 00:00:00');
INSERT INTO modul (nomor, judul, ringkasan, tujuan, tanggal, status, ikon, game_folder, diperbarui_pada) VALUES (2, 'VLAN, DHCP, VLSM, dan static route', 'Membangun jaringan dua router dengan VLAN, router-on-a-stick, DHCP, VLSM, dan static route di Cisco Packet Tracer.', 'Menjelaskan fungsi switch, router, dan access point dalam jaringan.
Menjelaskan konsep topologi dan segmentasi jaringan.
Mengidentifikasi permasalahan umum pada jaringan LAN.
Mengonfigurasi VLAN dan inter-VLAN routing (router-on-a-stick).
Mengonfigurasi DHCP server di router.
Menentukan pembagian subnet dengan VLSM sesuai kebutuhan host.
Mengonfigurasi static route dan menguji koneksi antar-jaringan.', '2026-10-12', 'terbit', 'network', 'simulasi-p2', '2026-10-08 00:00:00');
INSERT INTO modul (nomor, judul, ringkasan, tujuan, tanggal, status, ikon, game_folder, diperbarui_pada) VALUES (3, 'MikroTik dan Winbox', 'Mengonfigurasi router MikroTik dengan Winbox: IP address, gateway, uji koneksi antar-PC, akses internet (DHCP Client, DNS, NAT), dan firewall filter.', 'Memahami konfigurasi jaringan menggunakan router MikroTik dan aplikasi Winbox.
Mengatur IP address pada interface router.
Mengatur IP address dan gateway pada PC1 dan PC2.
Menghubungkan jaringan lokal dengan internet melalui DHCP Client.
Mengonfigurasi DNS dan NAT masquerade.
Mengonfigurasi firewall filter sederhana.
Melakukan pengujian konektivitas jaringan.', '2026-10-12', 'terbit', 'router', 'simulasi-p3', '2026-10-11 00:00:00');
INSERT INTO modul (nomor, judul, ringkasan, tujuan, tanggal, status, ikon, game_folder, diperbarui_pada) VALUES (4, 'Wajanbolic dan link wireless Point-to-Point', 'Merakit antena wajanbolic, membangun link nirkabel Point-to-Point antara dua laptop, lalu membuktikan dengan data bahwa wajan memperkuat sinyal.', 'Menjelaskan konsep komunikasi wireless Point-to-Point dan perbedaannya dengan access point biasa.
Menjelaskan prinsip kerja antena wajanbolic, frekuensi 2,4 GHz, polarisasi, dan line of sight.
Mengukur diameter dan kedalaman wajan, lalu menghitung panjang feeder F = D² / (16 × d).
Merakit antena wajanbolic sesuai perhitungan dan prosedur keselamatan kerja.
Mengonfigurasi laptop pemancar sebagai hotspot dan laptop penerima sebagai klien.
Menguji link dengan ipconfig, ping, dan netsh wlan show interfaces pada jarak berbeda.
Membandingkan data tanpa dan dengan wajan, lalu menganalisis penyebab link yang lemah.', '2026-10-21', 'terbit', 'dish', 'simulasi-p4', '2026-10-20 00:00:00');
INSERT INTO modul (nomor, judul, ringkasan, tujuan, tanggal, status, ikon, game_folder, diperbarui_pada) VALUES (5, 'Konfigurasi dan pengujian VLAN pada MikroTik', 'Memisahkan jaringan guru dan siswa dengan VLAN pada satu router MikroTik (bridge VLAN filtering), menghubungkannya lagi lewat inter-VLAN routing dan DHCP per VLAN, lalu menguji dan memperbaiki gangguan sesuai SOP.', 'Menjelaskan konsep VLAN, broadcast domain, tag IEEE 802.1Q, serta perbedaan port access dan trunk.
Merancang pembagian VLAN dan pengalamatan IP untuk kebutuhan jaringan sekolah.
Mengonfigurasi bridge VLAN filtering dengan port access dan trunk pada MikroTik.
Mengonfigurasi interface VLAN, IP gateway, dan DHCP server untuk setiap VLAN (inter-VLAN routing).
Menguji pemisahan dan konektivitas antar-VLAN serta menganalisis hasilnya.
Menganalisis dan memperbaiki gangguan konfigurasi VLAN sesuai SOP.', '2026-11-02', 'terbit', 'layers', 'simulasi-p5', '2026-10-31 00:00:00');
INSERT INTO modul (nomor, judul, ringkasan, tujuan, tanggal, status, ikon, game_folder, diperbarui_pada) VALUES (6, 'Proxy server, manajemen bandwidth, dan load balancing pada MikroTik', 'Menyaring situs dengan web proxy transparan dan firewall tls-host, membagi bandwidth secara adil dengan simple queue dan PCQ, lalu memakai dua jalur ISP sekaligus dengan load balancing ECMP dan failover pada router MikroTik.', 'Menjelaskan fungsi proxy server, manajemen bandwidth, dan load balancing pada jaringan sekolah atau kantor.
Mengonfigurasi web proxy transparan dan aturan pemblokiran situs pada router MikroTik.
Menganalisis dan memperbaiki gangguan web proxy sesuai SOP.
Mengonfigurasi manajemen bandwidth dengan simple queue dan PCQ, lalu mengukur hasilnya.
Mengonfigurasi load balancing ECMP beserta failover untuk dua jalur ISP dan mengujinya.
Menganalisis dan memperbaiki permasalahan manajemen bandwidth dan load balancing sesuai SOP.', '2026-11-09', 'terbit', 'sliders', 'simulasi-p6', '2026-11-07 00:00:00');
INSERT INTO modul (nomor, judul, ringkasan, tujuan, tanggal, status, ikon, game_folder, diperbarui_pada) VALUES (7, 'Routing statis dan dinamis pada MikroTik', 'Menghubungkan tiga router MikroTik dengan static route dan rute cadangan (floating static), menggantinya dengan OSPF, lalu menguji perubahan jalur saat kabel diputus dan memperbaiki gangguan routing sesuai SOP.', 'Menjelaskan proses router meneruskan paket berdasarkan tabel routing, longest prefix match, dan distance.
Membedakan routing statis, floating static route, dan routing dinamis (OSPF dan RIP) beserta kelebihan dan kekurangannya.
Mengonfigurasi routing statis beserta rute cadangan (floating static) antar-tiga router MikroTik dan mengujinya.
Mengonfigurasi routing dinamis OSPF pada tiga router MikroTik dan memverifikasi neighbor serta rute yang dipelajari.
Menguji perubahan jalur ketika link diputus dan membandingkan perilaku routing statis dengan OSPF.
Menganalisis dan memperbaiki permasalahan routing statis dan dinamis sesuai SOP.', '2026-11-16', 'terbit', 'arrow', 'simulasi-p7', '2026-11-14 00:00:00');
INSERT INTO modul (nomor, judul, ringkasan, tujuan, tanggal, status, ikon, game_folder, diperbarui_pada) VALUES (8, 'NAT dan internet gateway pada MikroTik', 'Menjadikan router MikroTik sebagai internet gateway lab (WAN, default route, DNS, DHCP, dan NAT masquerade), memahami connection tracking, membuka web server ke jaringan luar dengan port forwarding, lalu menangani gangguan sesuai SOP.', 'Menjelaskan perbedaan IP privat dan publik, fungsi NAT, serta peran router sebagai internet gateway.
Menjelaskan cara kerja connection tracking dalam mengembalikan paket balasan ke klien yang tepat.
Mengonfigurasi internet gateway lengkap pada MikroTik: WAN, default route, DNS, DHCP server LAN, dan NAT masquerade.
Membedakan dan mengonfigurasi srcnat jenis masquerade dan src-nat sesuai jenis alamat WAN.
Mengonfigurasi dstnat (port forwarding) agar web server di LAN dapat diakses dari jaringan luar, lalu mengujinya.
Menganalisis dan memperbaiki permasalahan internet gateway dan konfigurasi NAT sesuai SOP.', '2026-11-23', 'terbit', 'globe', 'simulasi-p8', '2026-11-21 00:00:00');
INSERT INTO modul (nomor, judul, ringkasan, tujuan, tanggal, status, ikon, game_folder, diperbarui_pada) VALUES (9, 'Perencanaan jaringan dan topologi', 'Merancang jaringan Gedung C dari analisis kebutuhan dan estimasi bandwidth, memilih topologi hierarkis serta perangkat beserta RAB, menyusun pengalamatan VLSM, lalu memvalidasinya di Cisco Packet Tracer dan menuangkannya dalam dokumen rancangan.', 'Menjelaskan langkah-langkah perencanaan jaringan dari analisis kebutuhan sampai dokumentasi.
Menganalisis kebutuhan jaringan dari data wawancara dan observasi kasus nyata, termasuk jumlah host dan estimasi bandwidth.
Mengidentifikasi kebutuhan perangkat jaringan beserta spesifikasi dan perkiraan biayanya.
Membandingkan beberapa topologi dan memilih arsitektur yang sesuai kebutuhan.
Merancang topologi hierarkis dan pembagian VLAN untuk kasus yang diberikan.
Menyusun tabel pengalamatan VLSM yang benar dari blok alamat yang diberikan dan memvalidasinya di Packet Tracer.', '2026-11-30', 'terbit', 'grid', 'simulasi-p9', '2026-11-28 00:00:00');
INSERT INTO modul (nomor, judul, ringkasan, tujuan, tanggal, status, ikon, game_folder, diperbarui_pada) VALUES (10, 'Evaluasi rancangan topologi, pemanfaatan AI, dan dokumentasi digital', 'Mengaudit rancangan jaringan dari aspek efisiensi, keamanan, dan skalabilitas, memanfaatkan AI generatif secara etis lalu memverifikasi setiap rekomendasinya, kemudian mendokumentasikan rancangan final di Google Drive dan mempresentasikannya.', 'Menjelaskan kriteria evaluasi rancangan topologi dari aspek efisiensi, keamanan, dan skalabilitas beserta indikatornya.
Mengevaluasi rancangan topologi dan tabel VLSM menggunakan rubrik, serta menentukan kelemahan utamanya disertai alasan.
Memanfaatkan AI generatif secara etis untuk menganalisis rancangan atau konfigurasi jaringan dan memperoleh rekomendasi perbaikan.
Memverifikasi rekomendasi AI dengan perhitungan, dokumentasi resmi, dan uji di Packet Tracer, lalu memutuskan rekomendasi yang diterapkan.
Menyusun dokumentasi digital rancangan final di Google Drive dengan struktur folder, penamaan berkas, dan hak akses yang tepat.
Mempresentasikan solusi perbaikan rancangan secara kolaboratif menggunakan Google Slides.', '2026-12-07', 'terbit', 'check', 'simulasi-p10', '2026-12-05 00:00:00');
