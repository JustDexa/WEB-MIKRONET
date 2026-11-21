-- MIKRO-NET migrasi 018: isi dan terbitkan Modul 8 (NAT dan Internet Gateway pada MikroTik).
-- Jalankan sekali di phpMyAdmin (tab SQL) pada database hosting, setelah 017.
UPDATE modul SET
  judul = 'NAT dan internet gateway pada MikroTik',
  ringkasan = 'Menjadikan router MikroTik sebagai internet gateway lab (WAN, default route, DNS, DHCP, dan NAT masquerade), memahami connection tracking, membuka web server ke jaringan luar dengan port forwarding, lalu menangani gangguan sesuai SOP.',
  tujuan = 'Menjelaskan perbedaan IP privat dan publik, fungsi NAT, serta peran router sebagai internet gateway.
Menjelaskan cara kerja connection tracking dalam mengembalikan paket balasan ke klien yang tepat.
Mengonfigurasi internet gateway lengkap pada MikroTik: WAN, default route, DNS, DHCP server LAN, dan NAT masquerade.
Membedakan dan mengonfigurasi srcnat jenis masquerade dan src-nat sesuai jenis alamat WAN.
Mengonfigurasi dstnat (port forwarding) agar web server di LAN dapat diakses dari jaringan luar, lalu mengujinya.
Menganalisis dan memperbaiki permasalahan internet gateway dan konfigurasi NAT sesuai SOP.',
  tanggal = '2026-11-23', status = 'terbit', ikon = 'globe', game_folder = 'simulasi-p8', diperbarui_pada = NOW()
WHERE nomor = 8;
