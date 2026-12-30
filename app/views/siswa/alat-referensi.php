<?php if ($id==='cek'):
$alur=[
 'mulai'=>['Apa kendalanya?', 'Tidak ada akses internet'=>'fisik','Tidak bisa membuka situs tertentu'=>'situs','Koneksi lambat'=>'lambat'],
 'fisik'=>['Kabel tersambung atau WiFi sudah terhubung?', 'Ya'=>'ip','Tidak'=>'kabel'],
 'ip'=>['Alamat IP dan subnet sesuai rancangan?', 'Ya'=>'gw','Tidak'=>'dhcp'],
 'gw'=>['Gateway bisa dijangkau?', 'Ya'=>'publik','Tidak'=>'lokal'],
 'publik'=>['Bisa menjangkau IP publik?', 'Ya'=>'dns','Tidak'=>'wan'],
 'dns'=>['Apakah nama domain berhasil diterjemahkan menjadi IP?', 'Ya'=>'situs','Tidak'=>'resolver'],
 'situs'=>['Situs lain bisa dibuka?', 'Ya'=>'tujuan','Tidak'=>'aplikasi'],
 'lambat'=>['Semua perangkat mengalami hal yang sama?', 'Ya'=>'kapasitas','Tidak'=>'perangkat'],
 'kabel'=>['Periksa lampu port, kabel, SSID dan kekuatan sinyal. Sambungkan kembali lalu periksa status koneksi.'],
 'dhcp'=>['Bandingkan alamat dengan rancangan. Jika memakai DHCP, periksa apakah perangkat mendapat sewa alamat dan gateway.'],
 'lokal'=>['Cocokkan prefix, gateway dan VLAN port dengan rancangan. Periksa tabel ARP dan status antarmuka.'],
 'wan'=>['Periksa status WAN, rute default, aturan NAT dan firewall bersama guru.'],
 'resolver'=>['Periksa alamat DNS dari DHCP. Bandingkan hasil nslookup untuk dua domain berbeda.'],
 'tujuan'=>['Periksa ejaan alamat dan status situs. Bandingkan dengan perangkat lain.'],
 'aplikasi'=>['Gunakan peramban lain. Periksa pengaturan proksi, waktu perangkat, dan persyaratan masuk ke jaringan.'],
 'kapasitas'=>['Bandingkan pengguna aktif dan kapasitas koneksi. Periksa pemakaian trafik serta antrean saat jam sibuk.'],
 'perangkat'=>['Bandingkan lewat kabel dan WiFi. Periksa sinyal serta aplikasi yang mengunduh di latar belakang.']
];
$tahap=$get('tahap','mulai');
$pilihan=$alur[$tahap]??$alur['mulai'];
$teks=array_shift($pilihan); ?>
<p>Lakukan pemeriksaan pada perangkat praktikum. Jika ping diblokir, uji koneksi melalui layanan lain.</p>
<h3><?= $pilihan?'Langkah pemeriksaan':'Saran pemeriksaan' ?></h3><p><?= e($teks) ?></p>
<?php foreach ($pilihan as $opsi=>$tujuan): ?>
<a class="tb tb--garis" href="<?= e($link('cek').'&tahap='.$tujuan) ?>"><?= e($opsi) ?></a>
<?php endforeach ?>
<p><a href="<?= e($link('cek')) ?>">Mulai lagi</a></p>
<?php else:
$daftar=$id==='cli'?[
 ['Cisco','Ringkasan IP dan status port','show ip interface brief'],
 ['Cisco','Periksa VLAN dan keanggotaan port','show vlan brief'],
 ['Cisco','Periksa rute dan tujuan jaringan','show ip route'],
 ['Cisco','Lihat alamat MAC yang dipelajari switch','show mac address-table'],
 ['Cisco','Lihat pemetaan IP ke MAC','show ip arp'],
 ['Cisco','Periksa port trunk','show interfaces trunk'],
 ['MikroTik','Lihat IP tiap antarmuka','/ip address print'],
 ['MikroTik','Periksa tabel routing','/ip route print'],
 ['MikroTik','Lihat status antarmuka','/interface print'],
 ['MikroTik','Lihat klien yang mendapat sewa DHCP','/ip dhcp-server lease print'],
 ['MikroTik','Periksa aturan NAT','/ip firewall nat print'],
 ['MikroTik','Lihat batas bandwidth Simple Queue','/queue simple print'],
 ['MikroTik','Periksa anggota VLAN bridge','/interface bridge vlan print']
]:[
 ['IP','CIDR','Panjang prefix jaringan. /24 berarti 24 bit pertama adalah bagian jaringan.'],
 ['IP','VLSM','Pembagian jaringan dengan ukuran subnet berbeda sesuai kebutuhan host.'],
 ['IP','Gateway','Router yang menjadi jalur keluar menuju jaringan lain.'],
 ['IP','NAT','Penerjemahan alamat IP ketika paket melewati router.'],
 ['IP','ARP','Mencari alamat MAC untuk alamat IPv4 pada jaringan lokal.'],
 ['LAN','VLAN','Memisahkan jaringan lokal secara logis pada infrastruktur yang sama.'],
 ['LAN','Trunk','Jalur yang membawa lalu lintas beberapa VLAN.'],
 ['LAN','SSID','Nama jaringan WiFi.'],
 ['LAN','Bandwidth','Kapasitas pengiriman data per satuan waktu.'],
 ['Port','DNS · UDP/TCP 53','Menerjemahkan nama domain dan mengambil catatan DNS lainnya.'],
 ['Port','DHCPv4 · UDP 67/68','Server memakai 67 dan klien 68 untuk konfigurasi IP otomatis.'],
 ['Port','HTTP · TCP 80','Permintaan dan respons web.'],
 ['Port','HTTPS · TCP 443','Web terenkripsi. HTTP/3 biasanya menggunakan UDP 443.'],
 ['Port','SSH · TCP 22','Akses terminal jarak jauh melalui koneksi terenkripsi.'],
 ['Port','NTP · UDP 123','Sinkronisasi waktu perangkat.']
]; ?>
<p><?= $id==='cli'?'Perintah pemeriksaan untuk Cisco IOS dan MikroTik RouterOS. Pilih sesuai perangkat praktikum.':'Cari istilah, fungsi, atau nomor port bawaan layanan.' ?></p>
<label>Cari referensi<input type="search" id="lab-cari" placeholder="<?= $id==='cli'?'Misalnya VLAN atau MikroTik':'Misalnya DHCP atau 53' ?>"></label>
<p id="lab-jumlah" role="status"></p>
<?php foreach ($daftar as [$grup,$judul,$isi]): ?>
<div class="lab-item"><small><?= e($grup) ?></small><strong><?= e($judul) ?></strong>
<?php if ($id==='cli'): ?><code><?= e($isi) ?></code> <button type="button" class="tb tb--garis" data-salin-lab>Salin</button>
<?php else: ?><span><?= e($isi) ?></span><?php endif ?></div>
<?php endforeach; endif ?>
