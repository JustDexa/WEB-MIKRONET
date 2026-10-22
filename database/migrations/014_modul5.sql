-- MIKRO-NET migrasi 014: isi dan terbitkan Modul 5 (VLAN pada MikroTik).
-- Jalankan sekali di phpMyAdmin (tab SQL) pada database hosting, setelah 013.
UPDATE modul SET
  judul = 'Konfigurasi dan pengujian VLAN pada MikroTik',
  ringkasan = 'Memisahkan jaringan guru dan siswa dengan VLAN pada satu router MikroTik (bridge VLAN filtering), menghubungkannya lagi lewat inter-VLAN routing dan DHCP per VLAN, lalu menguji dan memperbaiki gangguan sesuai SOP.',
  tujuan = 'Menjelaskan konsep VLAN, broadcast domain, tag IEEE 802.1Q, serta perbedaan port access dan trunk.
Merancang pembagian VLAN dan pengalamatan IP untuk kebutuhan jaringan sekolah.
Mengonfigurasi bridge VLAN filtering dengan port access dan trunk pada MikroTik.
Mengonfigurasi interface VLAN, IP gateway, dan DHCP server untuk setiap VLAN (inter-VLAN routing).
Menguji pemisahan dan konektivitas antar-VLAN serta menganalisis hasilnya.
Menganalisis dan memperbaiki gangguan konfigurasi VLAN sesuai SOP.',
  tanggal = '2026-11-02', status = 'terbit', ikon = 'layers', game_folder = 'simulasi-p5', diperbarui_pada = NOW()
WHERE nomor = 5;
