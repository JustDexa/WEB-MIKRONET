/* Mikronet — Simulasi Pertemuan 8 (multi-halaman): NAT dan Internet Gateway pada MikroTik.
   Misi 1: Antar Paket Pulang (srcnat & connection tracking) · Misi 2: Buka Pintu Server (dstnat/port forwarding)
   · Misi 3: Gateway Sekolah di Winbox (WAN, route, DNS, DHCP, NAT, uji bertahap, troubleshooting).
   Teknik DMI: (1) navigasi tombol & halaman: beranda → 3 misi → hasil, kartu misi terkunci berurutan;
   (2) objek interaktif beranimasi: panggung perjalanan paket dengan/tanpa NAT (Misi 1A), uji port forwarding dan
       skenario akses (Misi 2A, 2B), terminal PC tiruan yang bereaksi pada konfigurasi Winbox (Misi 3C);
   (3) drag & drop (sortir): IP privat/publik (Misi 1B), port yang aman dibuka (Misi 2D);
   (4) kuis pilihan ganda (pasangKuis): 5 soal acak di setiap misi;
   (5) kuis isian singkat (isian): Misi 2C.
   Skor akhir dilaporkan ke MIKRO-NET: parent.postMessage({type:'mikronet:hasil', skor, skorMaks:100}, '*'). */
document.addEventListener('DOMContentLoaded', function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };
  var halaman = document.body.getAttribute('data-halaman') || '';

  /* ---------- Penyimpanan ----------
     Di dalam iframe bersandbox, localStorage tidak dipakai. Progres disimpan di window.name (bertahan antarhalaman
     dalam satu iframe), dengan localStorage sebagai cadangan bila game dibuka langsung di browser. */
  var KUNCI = 'mikronet_p8_v1';
  // Di dalam MIKRO-NET (iframe) localStorage tidak dipakai, supaya progres siswa lain di PC lab yang sama tidak terbawa.
  var DI_IFRAME = (function () { try { return window.self !== window.top; } catch (e) { return true; } })();
  function muat() {
    var d = null;
    try { var o = JSON.parse(window.name); if (o && o[KUNCI]) d = o[KUNCI]; } catch (e) {}
    if (!d && !DI_IFRAME) { try { d = JSON.parse(localStorage.getItem(KUNCI)); } catch (e) {} }
    return d && typeof d === 'object' ? d : {};
  }
  function simpan(d) {
    try { var o = {}; o[KUNCI] = d; window.name = JSON.stringify(o); } catch (e) {}
    if (!DI_IFRAME) { try { localStorage.setItem(KUNCI, JSON.stringify(d)); } catch (e) {} }
    // Di MIKRO-NET: kirim progres ke halaman induk supaya tersimpan di server (tidak mengulang dari awal saat dibuka lagi).
    else { try { window.parent.postMessage({ type: 'mikronet:simpan', data: window.name }, '*'); } catch (e) {} }
  }
  function ambil(k) { return muat()[k]; }
  function taruh(k, v) { var d = muat(); d[k] = v; simpan(d); }
  function prog() { var d = muat(); return d.prog || {}; }
  function setProg(patch) {
    var d = muat(); d.prog = d.prog || {};
    for (var k in patch) if (Object.prototype.hasOwnProperty.call(patch, k)) d.prog[k] = patch[k];
    simpan(d); segarkanHeader();
  }
  function reset() { simpan({}); }

  /* ---------- Skor ----------
     Misi 1: tugas 15 (3 × 5) + kuis 5 × 3 = 15 · Misi 2: tugas 20 (4 × 5) + kuis 5 × 2 = 10
     Misi 3: tugas 20 (4 × 5) + kuis 5 × 4 = 20 · Total 100. */
  var TUGAS = {
    m1: ['m1_jalan', 'm1_ip', 'm1_ct'],
    m2: ['m2_aturan', 'm2_uji', 'm2_isian', 'm2_aman'],
    m3: ['m3_wan', 'm3_lan', 'm3_uji', 'm3_kasus']
  };
  var NAMA_TUGAS = {
    m1_jalan: 'perjalanan ping dengan/tanpa NAT', m1_ip: 'IP privat atau publik', m1_ct: 'membaca connection tracking',
    m2_aturan: 'aturan dstnat', m2_uji: 'skenario uji akses', m2_isian: 'isian singkat', m2_aman: 'port yang aman dibuka',
    m3_wan: 'alamat, route, dan DNS', m3_lan: 'DHCP server dan NAT', m3_uji: 'uji bertahap dari PC', m3_kasus: 'kasus internet mati'
  };
  var POIN_TUGAS = 5, POIN_SOAL = { m1: 3, m2: 2, m3: 4 };
  var CHECKPOINT = TUGAS.m1.concat(['m1_kuis'], TUGAS.m2, ['m2_kuis'], TUGAS.m3, ['m3_kuis']);

  function skor(p) {
    var r = { total: 0 };
    ['m1', 'm2', 'm3'].forEach(function (m) {
      var t = 0, n = 0;
      TUGAS[m].forEach(function (k) { if (p[k]) { t += POIN_TUGAS; n++; } });
      var benar = p[m + '_kuis'] ? p[m + '_kuis'].benar : 0;
      r[m] = { tugas: t, nTugas: n, maksTugas: TUGAS[m].length * POIN_TUGAS, kuis: benar * POIN_SOAL[m], benar: benar, maksKuis: 5 * POIN_SOAL[m] };
      r.total += t + benar * POIN_SOAL[m];
    });
    r.total = Math.max(0, Math.min(100, Math.round(r.total)));
    return r;
  }
  function segarkanHeader() {
    var p = prog();
    var pct = Math.round(CHECKPOINT.filter(function (k) { return !!p[k]; }).length / CHECKPOINT.length * 100);
    if ($('header-progress-bar')) $('header-progress-bar').style.width = pct + '%';
    if ($('header-progress-text')) $('header-progress-text').textContent = pct + '%';
  }
  segarkanHeader();

  /* Konfirmasi dua klik. window.confirm() diblokir di dalam iframe bersandbox MIKRO-NET (tanpa allow-modals),
     jadi tombol berbahaya minta diklik dua kali: klik pertama mengubah teksnya, klik kedua menjalankan aksi. */
  function duaKlik(tombol, teksYakin, aksi) {
    var asli = tombol.textContent, siap = false, t = null;
    tombol.addEventListener('click', function () {
      if (!siap) {
        siap = true; tombol.textContent = teksYakin; tombol.classList.add('yakin');
        t = setTimeout(function () { siap = false; tombol.textContent = asli; tombol.classList.remove('yakin'); }, 4000);
        return;
      }
      clearTimeout(t); siap = false; tombol.textContent = asli; tombol.classList.remove('yakin');
      aksi();
    });
  }

  document.querySelectorAll('#btn-reset-progress').forEach(function (b) {
    duaKlik(b, 'Klik kembali untuk mengulang simulasi', function () { reset(); window.location.href = 'index.html'; });
  });

  /* ---------- Utilitas ---------- */
  function parseIP(str) {
    if (typeof str !== 'string') return null;
    var bagian = str.trim().split('.');
    if (bagian.length !== 4) return null;
    var o = [];
    for (var i = 0; i < 4; i++) {
      var s = bagian[i].trim();
      if (!/^\d{1,3}$/.test(s)) return null;
      var n = parseInt(s, 10);
      if (n > 255) return null;
      o.push(n);
    }
    return o;
  }
  function alasanTidakValid(str) {
    var s = String(str || '').trim();
    if (s === '') return 'Masih kosong.';
    var bagian = s.split('.');
    if (bagian.length !== 4) return 'Harus 4 angka yang dipisah titik (sekarang ' + bagian.length + ' bagian).';
    for (var i = 0; i < 4; i++) {
      if (!/^\d{1,3}$/.test(bagian[i].trim())) return 'Bagian ke-' + (i + 1) + ' bukan angka 0–255.';
      if (parseInt(bagian[i], 10) > 255) return 'Bagian ke-' + (i + 1) + ' lebih dari 255.';
    }
    return '';
  }
  function ipKeInt(s) { var o = typeof s === 'string' ? parseIP(s) : s; if (!o) return null; return ((o[0] * 256 + o[1]) * 256 + o[2]) * 256 + o[3]; }
  function intKeIP(n) { return [Math.floor(n / 16777216) % 256, Math.floor(n / 65536) % 256, Math.floor(n / 256) % 256, n % 256].join('.'); }
  function prefixKeMask(p) { var m = []; for (var i = 0; i < 4; i++) { var b = Math.max(0, Math.min(8, p - i * 8)); m.push(256 - Math.pow(2, 8 - b)); } return m.join('.'); }
  function maskKePrefix(mask) { for (var p = 0; p <= 32; p++) if (prefixKeMask(p) === mask) return p; return -1; }
  function dalamJaringan(ip, net, p) { var blok = Math.pow(2, 32 - p); return Math.floor(ipKeInt(ip) / blok) === Math.floor(ipKeInt(net) / blok); }
  function samaIP(a, b) { var x = ipKeInt(String(a || '')), y = ipKeInt(String(b || '')); return x !== null && x === y; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function acak(arr) { var a = arr.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function jeda(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  /* ---------- Ikon perangkat ---------- */
  var IKON = {
    pc: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="8" y="14" width="48" height="32" rx="6" fill="#0B3B7B"/><rect x="14" y="20" width="36" height="22" rx="3" fill="#009BFF"/><circle cx="52" cy="16" r="2.5" fill="#F7B217"/><rect x="24" y="48" width="16" height="3" rx="1.5" fill="#003B7A"/><rect x="18" y="51" width="28" height="3" rx="1.5" fill="#0B3B7B"/></svg>',
    sw: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="6" y="22" width="52" height="20" rx="4" fill="#0B3B7B"/><rect x="11" y="28" width="6" height="5" rx="1" fill="#009BFF"/><rect x="20" y="28" width="6" height="5" rx="1" fill="#009BFF"/><rect x="29" y="28" width="6" height="5" rx="1" fill="#009BFF"/><rect x="38" y="28" width="6" height="5" rx="1" fill="#009BFF"/><rect x="47" y="28" width="6" height="5" rx="1" fill="#F7B217"/></svg>',
    router: '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="24" fill="#0B3B7B"/><path d="M32 14v14M27 19l5-5 5 5M32 50V36M27 45l5 5 5-5M14 32h14M19 27l-5 5 5 5M50 32H36M45 27l5 5-5 5" stroke="#F7B217" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };

  /* ---------- Panggung animasi (diagram kecil + paket yang bergerak) ----------
     Posisi node dalam persen, jadi diagram ikut mengecil di HP. Area panggung tidak menahan sentuhan (halaman tetap bisa digulir). */
  function panggung(el, cfg) {
    var h = '<svg class="pg-garis" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">';
    cfg.links.forEach(function (l) {
      var a = cfg.nodes[l[0]], b = cfg.nodes[l[1]];
      h += '<line x1="' + a.x + '" y1="' + a.y + '" x2="' + b.x + '" y2="' + b.y + '" class="' + (l[2] || '') + '" vector-effect="non-scaling-stroke"/>';
    });
    h += '</svg>';
    (cfg.labels || []).forEach(function (t) { h += '<span class="pg-label ' + (t.k || '') + '" style="left:' + t.x + '%;top:' + t.y + '%">' + t.t + '</span>'; });
    Object.keys(cfg.nodes).forEach(function (id) {
      var n = cfg.nodes[id];
      h += '<div class="pg-node' + (n.sisi ? ' sisi-' + n.sisi : '') + '" data-node="' + id + '" style="left:' + n.x + '%;top:' + n.y + '%">' + IKON[n.ikon] + '<span class="pg-nama"><b>' + id + '</b>' + (n.ket ? '<small>' + n.ket + '</small>' : '') + '</span></div>';
    });
    h += '<div class="pg-paket" hidden><span class="pg-tag"></span></div>';
    el.innerHTML = h;
    var pk = el.querySelector('.pg-paket');
    return {
      paket: pk,
      titik: function (id, dx, dy) { var n = cfg.nodes[id]; return { x: n.x + (dx || 0), y: n.y + (dy || 0) }; },
      node: function (id) { return el.querySelector('[data-node="' + id + '"]'); },
      bersih: function () {
        el.querySelectorAll('.pg-node').forEach(function (n) { n.classList.remove('gagal', 'sampai', 'aktif'); });
        pk.hidden = true;
      }
    };
  }
  function letakkan(pk, t) { pk.hidden = false; pk.style.transition = 'none'; pk.style.left = t.x + '%'; pk.style.top = t.y + '%'; void pk.offsetWidth; }
  function geser(pk, t, ms) {
    ms = ms || 650;
    pk.style.transition = 'left ' + ms + 'ms ease-in-out, top ' + ms + 'ms ease-in-out';
    pk.style.left = t.x + '%'; pk.style.top = t.y + '%';
    return jeda(ms + 40);
  }
  function labelPaket(pk, teks, kelas) { pk.className = 'pg-paket ' + (kelas || ''); pk.querySelector('.pg-tag').textContent = teks || ''; pk.querySelector('.pg-tag').hidden = !teks; }

  /* ---------- Bank soal (5 soal diambil acak per misi) ---------- */
  /*BANK-MULAI*/
  var BANK = {
    m1: [
      { q: 'Alamat berikut yang termasuk IP privat (RFC 1918) adalah…', opsi: ['172.32.10.1', '192.168.50.10', '11.0.0.5', '8.8.4.4'], benar: 1,
        jelas: 'Rentang privat: 10.0.0.0/8, 172.16.0.0–172.31.255.255, dan <b>192.168.0.0/16</b>. 172.32.x.x sudah di luar rentang.' },
      { q: 'Mengapa balasan dari internet tidak bisa kembali ke PC 192.168.10.11 bila tidak ada NAT?', opsi: ['PC mematikan ping', 'Kabel WAN terlalu panjang', 'DNS belum diisi', 'Router di internet tidak memiliki rute ke alamat privat'], benar: 3,
        jelas: 'Alamat privat tidak dirutekan di internet, jadi router ISP <b>membuang</b> balasan ke 192.168.10.11.' },
      { q: 'Dengan NAT masquerade, alamat asal paket PC saat keluar ether1 menjadi…', opsi: ['Alamat WAN router (10.10.10.11)', 'Alamat gateway LAN (192.168.10.1)', 'Alamat server tujuan', 'Tetap 192.168.10.11'], benar: 0,
        jelas: 'Masquerade mengganti alamat asal dengan <b>IP interface keluar</b>, yaitu alamat WAN router.' },
      { q: 'Catatan router yang dipakai untuk mengantar balasan ke PC yang tepat disebut…', opsi: ['Routing table', 'ARP table', 'Connection tracking', 'DHCP lease'], benar: 2,
        jelas: '<b>Connection tracking</b> mencatat asal, tujuan, port, dan hasil terjemahan setiap koneksi.' },
      { q: 'Router kelompok punya WAN dari DHCP ISP yang alamatnya bisa berubah. Action NAT yang tepat adalah…', opsi: ['dst-nat', 'masquerade', 'src-nat dengan to-addresses tetap', 'redirect'], benar: 1,
        jelas: '<b>Masquerade</b> selalu membaca IP interface keluar, jadi tetap benar walaupun alamat WAN berganti.' },
      { q: 'Perbedaan src-nat dengan masquerade adalah…', opsi: ['src-nat dipakai di chain dstnat', 'src-nat hanya untuk IPv6', 'src-nat tidak mengubah alamat apa pun', 'src-nat memakai alamat tetap yang ditulis di to-addresses'], benar: 3,
        jelas: '<b>src-nat</b> cocok untuk WAN statis: alamat asal diganti dengan IP tetap di to-addresses.' },
      { q: 'Dua PC memakai port asal yang sama ke server yang sama. Agar balasannya tidak tertukar, router…', opsi: ['Memakai port lain untuk salah satu koneksi saat menerjemahkan', 'Menolak koneksi kedua', 'Memberi PC kedua alamat publik baru', 'Mematikan NAT sementara'], benar: 0,
        jelas: 'Router mengganti <b>port</b> salah satu koneksi dan mencatatnya, sehingga setiap balasan tetap punya pasangan unik.' },
      { q: 'Perintah terminal untuk melihat isi connection tracking adalah…', opsi: ['/ip route print', '/ip firewall connection print', '/ip address print', '/ip dns print'], benar: 1,
        jelas: '<b>/ip firewall connection print</b> sama dengan menu IP › Firewall › Connections di Winbox.' }
    ],
    m2: [
      { q: 'Chain NAT yang dipakai untuk port forwarding adalah…', opsi: ['srcnat', 'forward', 'dstnat', 'input'], benar: 2,
        jelas: 'Port forwarding mengubah alamat <b>tujuan</b> paket yang masuk, jadi memakai chain <b>dstnat</b>.' },
      { q: 'Aturan dst-port=8080 to-addresses=192.168.10.100 to-ports=80 berarti…', opsi: ['Server ke internet lewat port 8080', 'Port 80 diblokir router', 'Semua PC wajib memakai port 8080', 'Permintaan ke WAN port 8080 diteruskan ke server .100 port 80'], benar: 3,
        jelas: 'Router mengganti tujuan <b>10.10.10.11:8080</b> menjadi <b>192.168.10.100:80</b>.' },
      { q: 'In. Interface aturan port forwarding pada praktik ini adalah…', opsi: ['ether1 (WAN)', 'ether2 (LAN)', 'bridge1', 'Dibiarkan ether2 dan ether1'], benar: 0,
        jelas: 'Tamu dari jaringan ISP masuk lewat <b>ether1</b>, jadi aturan hanya untuk paket dari WAN.' },
      { q: 'Port yang TIDAK boleh diteruskan ke internet adalah…', opsi: ['80 untuk web sekolah', '443 untuk HTTPS', '8291 untuk Winbox', '8080 untuk web praktik'], benar: 2,
        jelas: 'Port manajemen router (<b>Winbox 8291</b>, SSH 22, Telnet 23) jangan pernah dibuka ke internet.' },
      { q: 'Dari luar berhasil, tetapi PC di LAN gagal membuka http://10.10.10.11:8080. Penyebabnya…', opsi: ['DNS mati', 'Belum ada hairpin NAT', 'Server mati', 'Default route hilang'], benar: 1,
        jelas: 'Aturan dstnat hanya untuk paket dari ether1. Akses dari LAN dengan alamat WAN butuh <b>hairpin NAT</b>.' },
      { q: 'Port forwarding timeout dari luar, tetapi server bisa dibuka dari LAN. Yang pertama dilihat di router adalah…', opsi: ['Counter Packets aturan dstnat', 'Versi Winbox', 'Nama router', 'Lampu ether2'], benar: 0,
        jelas: 'Counter <b>Packets</b> menunjukkan apakah permintaan dari luar benar-benar cocok dengan aturan.' },
      { q: 'Agar web server hanya bisa dibuka dari laptop penguji 10.10.10.200, aturan dstnat ditambah…', opsi: ['to-ports=8291', 'out-interface=ether2', 'action=masquerade', 'src-address=10.10.10.200'], benar: 3,
        jelas: '<b>src-address</b> membatasi aturan hanya untuk paket dari alamat tersebut.' },
      { q: 'Laptop server sebaiknya memakai alamat…', opsi: ['Dari DHCP supaya otomatis', 'Statis 192.168.10.100 dengan gateway router', 'Alamat WAN router', '169.254.x.x'], benar: 1,
        jelas: 'Aturan dstnat menunjuk alamat server. Alamatnya harus <b>tetap</b> dan gateway-nya ke router.' }
    ],
    m3: [
      { q: 'Default route pada router kelompok ditulis…', opsi: ['192.168.10.0/24 gateway 192.168.10.1', '10.10.10.0/24 gateway 8.8.8.8', '0.0.0.0/0 gateway 10.10.10.1', '0.0.0.0/0 gateway 192.168.10.1'], benar: 2,
        jelas: '<b>0.0.0.0/0</b> berarti semua tujuan, diserahkan ke gateway ISP <b>10.10.10.1</b>.' },
      { q: 'Agar router menjawab DNS dari PC di LAN, di IP › DNS harus dicentang…', opsi: ['Allow Remote Requests', 'Use DoH Server', 'Verify DoH Certificate', 'Cache Used'], benar: 0,
        jelas: 'Tanpa <b>Allow Remote Requests</b>, router hanya memakai DNS untuk dirinya sendiri.' },
      { q: 'Out. Interface aturan masquerade untuk internet sekolah adalah…', opsi: ['ether2 (LAN)', 'bridge1', 'Tidak perlu diisi apa pun', 'ether1 (WAN)'], benar: 3,
        jelas: 'NAT diterapkan pada paket yang <b>keluar ke internet</b> lewat ether1.' },
      { q: 'Urutan uji dari PC sesuai SOP adalah…', opsi: ['ping 8.8.8.8 → ping gateway LAN → nslookup', 'ping gateway LAN → ping gateway ISP → ping 8.8.8.8 → nslookup', 'nslookup → reset router → ping', 'ping gateway ISP → ping 8.8.8.8 → ping gateway LAN'], benar: 1,
        jelas: 'Uji <b>dari dekat ke jauh</b>. Langkah pertama yang gagal menunjukkan letak masalahnya.' },
      { q: 'Ping 8.8.8.8 dari PC berhasil, tetapi situs tidak terbuka. Yang diperiksa adalah…', opsi: ['Default route', 'NAT masquerade', 'IP › DNS dan nslookup dari PC', 'Kabel WAN'], benar: 2,
        jelas: 'Ping ke alamat IP berhasil berarti route dan NAT benar. Yang gagal penerjemahan nama: <b>DNS</b>.' },
      { q: 'Router bisa ping 10.10.10.1, tetapi router dan PC tidak bisa ping 8.8.8.8. Default route sudah benar. Langkah berikutnya…', opsi: ['Mengumpulkan data uji lalu melapor ke ISP', 'Mereset router', 'Menghapus NAT', 'Mengganti kabel LAN'], benar: 0,
        jelas: 'Konfigurasi sendiri sudah benar sampai gateway ISP, jadi gangguan ada di <b>sisi ISP</b>. Laporkan dengan data.' },
      { q: 'Rentang DHCP yang tepat untuk lab 30 PC (gateway .1, server .100) adalah…', opsi: ['192.168.10.1–192.168.10.30', '192.168.10.90–192.168.10.120', '192.168.10.11–192.168.10.20', '192.168.10.11–192.168.10.50'], benar: 3,
        jelas: '<b>.11–.50</b> berisi 40 alamat, tidak memuat gateway .1 maupun server .100.' },
      { q: 'Satu PC tidak bisa internet, PC lain normal. Langkah pertama yang tepat adalah…', opsi: ['Mengganti aturan NAT', 'Memeriksa ipconfig /all PC itu dan kabelnya', 'Melapor ke ISP', 'Menghapus default route'], benar: 1,
        jelas: 'Hanya satu PC yang terdampak, jadi masalahnya kemungkinan di <b>PC itu</b>: IP/gateway manual yang salah atau kabel.' }
    ]
  };
  /*BANK-SELESAI*/

  /* ---------- Komponen kuis pilihan ganda ----------
     Klik pilihan = memilih (belum dinilai). Tombol "Kunci jawaban" muncul untuk konfirmasi; setelah dikunci baru tampil benar/salah.
     Jawaban yang sudah dikunci disimpan di progres (kunciSimpan), jadi tidak hilang saat halaman dimuat ulang. */
  function kuisData(kunciSimpan) { var d = muat(); return (d.kuis && d.kuis[kunciSimpan]) || null; }
  function kuisTulis(kunciSimpan, isi) {
    var d = muat(); d.kuis = d.kuis || {};
    if (isi === null) delete d.kuis[kunciSimpan]; else d.kuis[kunciSimpan] = isi;
    simpan(d);
  }
  function kuis(wadah, soal, skorEl, selesai, kunciSimpan, urut) {
    var benar = 0, dijawab = 0;
    var data = (kunciSimpan && kuisData(kunciSimpan)) || { urut: urut || null, jawab: {} };
    data.jawab = data.jawab || {};
    wadah.innerHTML = '';
    function nilai(blok, opsi, fb, s, i, j, diam) {
      blok.dataset.selesai = '1'; dijawab++;
      var ok = j === s.benar; if (ok) benar++;
      opsi.querySelectorAll('.opsi-btn').forEach(function (x, k) {
        x.disabled = true; x.classList.remove('dipilih'); x.setAttribute('aria-pressed', 'false');
        if (k === s.benar) x.classList.add('benar');
        if (k === j && !ok) x.classList.add('salah');
      });
      fb.className = 'feedback show ' + (ok ? 'feedback-correct' : 'feedback-wrong');
      fb.innerHTML = '<span aria-hidden="true">' + (ok ? '✅' : '💡') + '</span><div><strong>' + (ok ? 'Jawaban benar.' : 'Jawaban belum tepat. Jawaban yang benar adalah ' + 'ABCD'[s.benar] + '.') + '</strong>' + s.jelas + '</div>';
      if (skorEl) skorEl.textContent = benar + '/' + soal.length;
      if (!diam && kunciSimpan) { data.jawab[i] = j; kuisTulis(kunciSimpan, data); }
      if (dijawab === soal.length) selesai(benar);
    }
    soal.forEach(function (s, i) {
      var blok = document.createElement('div'); blok.className = 'soal';
      blok.innerHTML = '<p class="soal-teks"><span class="soal-no">' + (i + 1) + '</span><span>' + s.q + '</span></p>';
      var opsi = document.createElement('div'); opsi.className = 'opsi';
      var fb = document.createElement('div'); fb.className = 'feedback'; fb.setAttribute('role', 'status');
      var konfirmasi = document.createElement('div'); konfirmasi.className = 'konfirmasi'; konfirmasi.hidden = true;
      konfirmasi.innerHTML = '<span class="konfirmasi-teks"></span><button type="button" class="btn btn-primary btn-kecil">Kunci jawaban</button>';
      var pilihan = -1;
      s.opsi.forEach(function (teks, j) {
        var b = document.createElement('button'); b.type = 'button'; b.className = 'opsi-btn'; b.setAttribute('aria-pressed', 'false');
        b.innerHTML = '<b>' + 'ABCD'[j] + '</b> ' + teks;
        b.addEventListener('click', function () {
          if (blok.dataset.selesai) return;
          pilihan = j;
          opsi.querySelectorAll('.opsi-btn').forEach(function (x, k) { x.classList.toggle('dipilih', k === j); x.setAttribute('aria-pressed', k === j ? 'true' : 'false'); });
          konfirmasi.hidden = false;
          konfirmasi.querySelector('.konfirmasi-teks').innerHTML = 'Yakin dengan jawaban <b>' + 'ABCD'[j] + '</b>? Masih bisa diganti sebelum dikunci.';
        });
        opsi.appendChild(b);
      });
      konfirmasi.querySelector('button').addEventListener('click', function () {
        if (pilihan < 0 || blok.dataset.selesai) return;
        konfirmasi.hidden = true;
        nilai(blok, opsi, fb, s, i, pilihan, false);
      });
      blok.appendChild(opsi); blok.appendChild(konfirmasi); blok.appendChild(fb); wadah.appendChild(blok);
      if (Object.prototype.hasOwnProperty.call(data.jawab, i)) nilai(blok, opsi, fb, s, i, data.jawab[i], true);
    });
    if (skorEl) skorEl.textContent = benar + '/' + soal.length;
    if (kunciSimpan && !kuisData(kunciSimpan)) kuisTulis(kunciSimpan, data);
  }
  function kuisSudah(wadah, info, ulang) {
    wadah.innerHTML = '<div class="feedback show feedback-correct"><span aria-hidden="true">✅</span><div><strong>Kuis ini sudah selesai: ' + info.benar + ' dari 5 benar.</strong>Kuis dapat diulang untuk memperbaiki skor.</div></div>';
    var b = document.createElement('button'); b.type = 'button'; b.className = 'btn btn-ghost'; b.style.marginTop = '12px'; b.textContent = 'Ulangi kuis';
    b.addEventListener('click', ulang); wadah.appendChild(b);
  }
  // Pasang kuis misi m: 5 soal acak dari BANK[m]; urutan acak disimpan supaya soalnya tetap sama setelah dimuat ulang.
  function pasangKuis(m, setelah) {
    var bank = BANK[m], wadah = $(m + '-soal'), skorEl = $(m + '-skor');
    function mulai() {
      var lama = kuisData(m), urut = lama && lama.urut;
      if (!urut || urut.length !== 5 || urut.some(function (x) { return !bank[x]; })) urut = acak(bank.map(function (_, i) { return i; })).slice(0, 5);
      if (!lama || lama.urut !== urut) kuisTulis(m, { urut: urut, jawab: lama && lama.urut === urut ? lama.jawab : {} });
      kuis(wadah, urut.map(function (x) { return bank[x]; }), skorEl, function (benar) {
        var lamaP = prog()[m + '_kuis'], patch = {};
        patch[m + '_kuis'] = { benar: Math.max(benar, lamaP ? lamaP.benar : 0) };
        setProg(patch); setelah();
      }, m, urut);
    }
    var p = prog();
    if (p[m + '_kuis']) { skorEl.textContent = p[m + '_kuis'].benar + '/5'; kuisSudah(wadah, p[m + '_kuis'], function () { kuisTulis(m, null); mulai(); }); }
    else mulai();
  }

  /* ---------- Bagian umum halaman misi ---------- */
  function centangTugas() {
    var p = prog();
    document.querySelectorAll('[data-tugas]').forEach(function (li) { li.classList.toggle('beres', !!p[li.getAttribute('data-tugas')]); });
  }
  // Tombol "Selesai" aktif bila semua tugas + kuis misi m beres. Status misi (p[m]) diset otomatis.
  function segarkanSelesai(m) {
    var p = prog(), kurang = [];
    TUGAS[m].forEach(function (k) { if (!p[k]) kurang.push(NAMA_TUGAS[k]); });
    if (!p[m + '_kuis']) kurang.push('kuis 5 soal');
    var ok = kurang.length === 0;
    if (ok && !p[m]) { var patch = {}; patch[m] = true; setProg(patch); }
    var tombol = $('btn-' + m + '-selesai'), syarat = $('syarat-' + m);
    if (tombol) tombol.disabled = !ok;
    if (syarat) syarat.textContent = ok ? 'Misi selesai. Gunakan tombol di atas untuk melanjutkan.' : 'Untuk menyelesaikan misi ini: ' + kurang.join(', ') + '.';
    centangTugas();
    return ok;
  }
  // Misi bisa dibuka langsung (tanpa lewat beranda). Jika misi sebelumnya belum selesai, cukup beri pengingat.
  function bannerUrut(prasyarat, nama, href) {
    var b = $('banner-urut');
    if (!b || prog()[prasyarat]) return;
    b.hidden = false;
    b.innerHTML = '<b>' + nama + ' belum selesai.</b> Misi ini tetap bisa dicoba, tetapi sebaiknya dikerjakan berurutan. <a href="' + href + '">Buka ' + nama + '</a>';
  }
  function isiCek(ul, daftar) {
    ul.innerHTML = '';
    daftar.forEach(function (x) { var li = document.createElement('li'); li.className = x[0]; li.innerHTML = x[1]; ul.appendChild(li); });
  }

  /* ============================================================ KOMPONEN BERSAMA (dari P5) */
  // Pilihan ganda per kasus (dropdown). cfg: kunci, wadah, tombol, cekEl, tugas, misi, kosong, petunjuk, data[{s,o,b,j}].
  function pasangPilihan(cfg) {
    var jw = ambil(cfg.kunci) || [];
    $(cfg.wadah).innerHTML = cfg.data.map(function (k, i) {
      return '<div class="field"><label class="field-label" for="' + cfg.kunci + '-' + i + '">' + (i + 1) + '. ' + k.s + '</label><select class="input" id="' + cfg.kunci + '-' + i + '"><option value="">' + cfg.kosong + '</option>' +
        k.o.map(function (o, j) { return '<option value="' + j + '"' + (String(jw[i]) === String(j) ? ' selected' : '') + '>' + esc(o) + '</option>'; }).join('') + '</select></div>';
    }).join('');
    function cek(diam) {
      var c = [], ok = true;
      cfg.data.forEach(function (k, i) {
        var v = $(cfg.kunci + '-' + i).value;
        if (v === '') { ok = false; c.push(['err', (i + 1) + ': belum dijawab.']); }
        else if (+v === k.b) c.push(['ok', (i + 1) + ': ' + k.j]);
        else { ok = false; c.push(['err', (i + 1) + ': belum tepat. ' + cfg.petunjuk]); }
      });
      if (ok && !prog()[cfg.tugas]) { var pt = {}; pt[cfg.tugas] = true; setProg(pt); }
      if (ok || !diam) isiCek($(cfg.cekEl), c);
      segarkanSelesai(cfg.misi);
    }
    $(cfg.tombol).addEventListener('click', function () { taruh(cfg.kunci, cfg.data.map(function (k, i) { return $(cfg.kunci + '-' + i).value; })); cek(false); });
    if (prog()[cfg.tugas]) cek(true);
  }

  // Kuis isian singkat. cfg: kunci, wadah, tombol, cekEl, tugas, misi, data[{s, terima:[...], j, ph}].
  // Jawaban dibandingkan tanpa beda huruf besar/kecil, spasi, dan titik di akhir.
  function normal(t) { return String(t || '').toLowerCase().replace(/[\s.]+$/, '').replace(/\s+/g, ' ').trim(); }
  function isian(cfg) {
    var jw = ambil(cfg.kunci) || [];
    $(cfg.wadah).innerHTML = cfg.data.map(function (k, i) {
      return '<div class="field isian-baris"><label class="field-label" for="' + cfg.kunci + '-' + i + '">' + (i + 1) + '. ' + k.s + '</label><input class="input mono" id="' + cfg.kunci + '-' + i + '" autocomplete="off" spellcheck="false" maxlength="60" placeholder="' + esc(k.ph || 'jawaban singkat') + '" value="' + esc(jw[i] || '') + '"></div>';
    }).join('');
    function cek(diam) {
      var c = [], ok = true;
      cfg.data.forEach(function (k, i) {
        var v = normal($(cfg.kunci + '-' + i).value), benar = k.terima.some(function (t) { return normal(t) === v || normal(t).replace(/ /g, '') === v.replace(/ /g, ''); });
        if (!v) { ok = false; c.push(['err', (i + 1) + ': belum diisi.']); }
        else if (benar) c.push(['ok', (i + 1) + ': ' + k.j]);
        else { ok = false; c.push(['err', (i + 1) + ': “' + esc($(cfg.kunci + '-' + i).value.trim()) + '” belum tepat. Periksa ejaannya atau baca lagi bagian sebelumnya.']); }
      });
      if (ok && !prog()[cfg.tugas]) { var pt = {}; pt[cfg.tugas] = true; setProg(pt); }
      if (ok || !diam) isiCek($(cfg.cekEl), c);
      segarkanSelesai(cfg.misi);
    }
    $(cfg.tombol).addEventListener('click', function () { taruh(cfg.kunci, cfg.data.map(function (k, i) { return $(cfg.kunci + '-' + i).value.trim(); })); cek(false); });
    if (prog()[cfg.tugas]) cek(true);
  }

  // Sortir kartu ke kotak: seret & lepas di komputer, atau klik kartu lalu klik kotak (HP/keyboard).
  // cfg: kunci, wadah, tombol, cekEl, tugas, misi, petunjuk, item[{id,t,k}], bin[{id,t,k,kelas}], benar(item)->bin, jelas(item)->teks.
  function sortir(cfg) {
    var el = $(cfg.wadah), letak = ambil(cfg.kunci) || {}, dipilih = null;
    function kartu(it) {
      return '<button type="button" class="kartu-dnd" draggable="true" data-id="' + it.id + '" aria-pressed="' + (dipilih === it.id) + '"><b>' + it.t + '</b>' + (it.k ? '<small>' + it.k + '</small>' : '') + '</button>';
    }
    function gambar() {
      var h = '<div class="sortir-kolam" data-bin=""><span class="sortir-kolam-judul">Kartu</span>';
      cfg.item.forEach(function (it) { if (!letak[it.id]) h += kartu(it); });
      h += '</div><div class="sortir-bins">';
      cfg.bin.forEach(function (b) {
        h += '<div class="sortir-bin ' + (b.kelas || '') + '" data-bin="' + b.id + '"><button type="button" class="sortir-kepala">' + b.t + (b.k ? '<small>' + b.k + '</small>' : '') + '</button><div class="sortir-isi">';
        cfg.item.forEach(function (it) { if (letak[it.id] === b.id) h += kartu(it); });
        h += '</div></div>';
      });
      el.innerHTML = h + '</div>';
      el.classList.toggle('memilih', !!dipilih);
    }
    function pindah(id, bin) {
      if (bin) letak[id] = bin; else delete letak[id];
      dipilih = null; taruh(cfg.kunci, letak); gambar();
      if ($(cfg.cekEl).children.length) $(cfg.cekEl).classList.add('usang');
    }
    el.addEventListener('click', function (e) {
      var k = e.target.closest('.kartu-dnd'), t = e.target.closest('[data-bin]');
      if (k && (!dipilih || dipilih === k.getAttribute('data-id') || !t || t.getAttribute('data-bin') === '')) { var id = k.getAttribute('data-id'); dipilih = dipilih === id ? null : id; gambar(); var f = el.querySelector('[data-id="' + id + '"]'); if (f) f.focus(); return; }
      if (dipilih && t) pindah(dipilih, t.getAttribute('data-bin'));
    });
    el.addEventListener('dragstart', function (e) { var k = e.target.closest('.kartu-dnd'); if (!k) return; e.dataTransfer.setData('text/plain', k.getAttribute('data-id')); e.dataTransfer.effectAllowed = 'move'; });
    el.addEventListener('dragover', function (e) { var t = e.target.closest('[data-bin]'); if (t) { e.preventDefault(); t.classList.add('over'); } });
    el.addEventListener('dragleave', function (e) { var t = e.target.closest('[data-bin]'); if (t && !t.contains(e.relatedTarget)) t.classList.remove('over'); });
    el.addEventListener('drop', function (e) { var t = e.target.closest('[data-bin]'); if (!t) return; e.preventDefault(); var id = e.dataTransfer.getData('text/plain'); if (id) pindah(id, t.getAttribute('data-bin')); });
    function cek(diam) {
      var c = [], ok = true, kurang = 0;
      cfg.item.forEach(function (it) {
        var b = letak[it.id];
        if (!b) { kurang++; ok = false; return; }
        if (b === cfg.benar(it)) c.push(['ok', '<b>' + it.t + '</b>: ' + cfg.jelas(it)]);
        else { ok = false; c.push(['err', '<b>' + it.t + '</b>: belum tepat. ' + cfg.petunjuk]); }
      });
      if (kurang) c.unshift(['err', kurang + ' kartu belum ditempatkan.']);
      $(cfg.cekEl).classList.remove('usang');
      if (ok && !prog()[cfg.tugas]) { var pt = {}; pt[cfg.tugas] = true; setProg(pt); }
      if (ok || !diam) isiCek($(cfg.cekEl), c);
      segarkanSelesai(cfg.misi);
    }
    $(cfg.tombol).addEventListener('click', function () { cek(false); });
    gambar();
    if (prog()[cfg.tugas]) cek(true);
  }

  // Jalankan paket melewati beberapa titik berturut-turut. langkah: [{ke, ms}], awal: id node.
  function jalur(pg, awal, langkah) {
    var pk = pg.paket; letakkan(pk, pg.titik(awal));
    return langkah.reduce(function (p, l) { return p.then(function () { if (l.label !== undefined) labelPaket(pk, l.label, l.kelas); return geser(pk, pg.titik(l.ke), l.ms || 550); }); }, Promise.resolve());
  }

  /* ============================================================ KOMPONEN KHUSUS P8 */
  IKON.server = '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="16" y="8" width="32" height="48" rx="5" fill="#0B3B7B"/><rect x="21" y="15" width="22" height="6" rx="2" fill="#009BFF"/><rect x="21" y="26" width="22" height="6" rx="2" fill="#009BFF"/><rect x="21" y="37" width="22" height="6" rx="2" fill="#009BFF"/><circle cx="40" cy="49" r="2.5" fill="#F7B217"/></svg>';
  IKON.awan = '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M18 46h28a10 10 0 0 0 1-20 14 14 0 0 0-27-3 11 11 0 0 0-2 23z" fill="#0B3B7B"/><path d="M26 36h12M32 30v12" stroke="#F7B217" stroke-width="3" stroke-linecap="round"/></svg>';

  // Simpan isian form (id elemen) di bawah kunci k, lalu kembalikan saat halaman dimuat ulang.
  function bacaForm(ids) { var o = {}; ids.forEach(function (id) { var e = $(id); o[id] = e.type === 'checkbox' ? e.checked : e.value.trim(); }); return o; }
  function isiForm(ids, o) { if (!o) return; ids.forEach(function (id) { var e = $(id); if (!(id in o)) return; if (e.type === 'checkbox') e.checked = !!o[id]; else e.value = o[id]; }); }
  // "a.b.c.d/p" -> {ip, p} atau pesan galat.
  function bacaCidr(s) {
    s = String(s || '').trim();
    if (!s) return { galat: 'masih kosong.' };
    var b = s.split('/');
    if (b.length !== 2 || !/^\d{1,2}$/.test(b[1])) return { galat: 'tulis lengkap dengan prefix, misalnya /24.' };
    var a = alasanTidakValid(b[0]); if (a) return { galat: a };
    var p = +b[1]; if (p > 32) return { galat: 'prefix maksimal /32.' };
    return { ip: b[0].trim(), p: p };
  }

  // Panggung jaringan port forwarding (dipakai dua kali di Misi 2).
  function panggungFw(el) {
    return panggung(el, {
      nodes: { Penguji: { x: 11, y: 24, ikon: 'pc', ket: '10.10.10.200' }, 'R-Kelompok': { x: 45, y: 24, ikon: 'router', ket: 'WAN 10.10.10.11' },
        'SW LAN': { x: 45, y: 70, ikon: 'sw', ket: '' }, Server: { x: 86, y: 70, ikon: 'server', ket: '192.168.10.100' }, 'PC Klien': { x: 11, y: 70, ikon: 'pc', ket: '192.168.10.11' } },
      links: [['Penguji', 'R-Kelompok', 'link'], ['R-Kelompok', 'SW LAN', ''], ['SW LAN', 'Server', ''], ['SW LAN', 'PC Klien', '']],
      labels: [{ t: 'jaringan ISP', x: 28, y: 12 }, { t: 'LAN', x: 52, y: 56 }]
    });
  }

  /* ============================================================ BERANDA */
  if (halaman === 'beranda') {
    var p = prog(), d0 = muat();
    var kartuMisi = [
      { id: 'm1', buka: true, mulai: d0.natMode !== undefined || d0.jalan || d0.srtIp || (d0.kuis && d0.kuis.m1) },
      { id: 'm2', buka: !!p.m1, mulai: d0.fw || d0.skn || d0.srtPort || (d0.kuis && d0.kuis.m2) },
      { id: 'm3', buka: !!p.m2, mulai: d0.wan || d0.lan || (d0.kuis && d0.kuis.m3) }
    ];
    kartuMisi.forEach(function (k) {
      var btn = $('btn-' + k.id), st = $('status-' + k.id), card = $('card-' + k.id);
      var nT = TUGAS[k.id].filter(function (t) { return p[t]; }).length;
      var info = 'Tugas ' + nT + '/' + TUGAS[k.id].length + (p[k.id + '_kuis'] ? ' · Kuis ' + p[k.id + '_kuis'].benar + '/5' : '');
      if (k.buka) {
        card.classList.remove('locked'); btn.classList.remove('btn-lock'); btn.classList.add('btn-primary'); btn.removeAttribute('aria-disabled');
        btn.textContent = p[k.id] ? 'Buka lagi' : (k.mulai || nT ? 'Lanjutkan' : 'Mulai');
        st.innerHTML = p[k.id] ? '<span class="done-badge">Selesai ✓</span> ' + esc(info) : (k.mulai || nT ? esc(info) : 'Siap dikerjakan');
      } else btn.addEventListener('click', function (e) { e.preventDefault(); });
    });
    if (p.m1 && p.m2 && p.m3) $('btn-hasil').hidden = false;
  }

  /* ============================================================ MISI 1: ANTAR PAKET PULANG */
  if (halaman === 'pulang') {
    // A. Perjalanan ping dengan dan tanpa NAT
    var pakaiNat = !!ambil('natMode'), natJalan = false;
    var pgNat = panggung($('pg-nat'), {
      nodes: { PC: { x: 12, y: 72, ikon: 'pc', ket: '192.168.10.11' }, 'R-Kelompok': { x: 37, y: 28, ikon: 'router', ket: 'WAN 10.10.10.11' },
        'R-ISP': { x: 63, y: 72, ikon: 'router', ket: '10.10.10.1' }, Server: { x: 88, y: 28, ikon: 'awan', ket: '8.8.8.8' } },
      links: [['PC', 'R-Kelompok', ''], ['R-Kelompok', 'R-ISP', 'link'], ['R-ISP', 'Server', 'link']],
      labels: [{ t: 'LAN', x: 14, y: 44 }, { t: 'ether1', x: 58, y: 50 }]
    });
    function ctTulis(baris, sorot) {
      var tb = $('ct-mini').querySelector('tbody');
      tb.innerHTML = baris ? '<tr' + (sorot ? ' class="dipilih"' : '') + '><td>' + baris + '</td></tr>' : '<tr class="kosong"><td>' + (pakaiNat ? 'belum ada koneksi tercatat' : 'NAT mati: router tidak menerjemahkan alamat') + '</td></tr>';
    }
    function setNat(v) {
      if (natJalan) return; pakaiNat = v; taruh('natMode', v); pgNat.bersih(); ctTulis('');
      $('btn-nat-tanpa').setAttribute('aria-pressed', String(!v)); $('btn-nat-dengan').setAttribute('aria-pressed', String(v));
      $('nat-info').textContent = v ? 'Mode: router kelompok memakai NAT masquerade di ether1.' : 'Mode: router kelompok hanya meneruskan paket, tanpa NAT.';
    }
    $('btn-nat-tanpa').addEventListener('click', function () { setNat(false); });
    $('btn-nat-dengan').addEventListener('click', function () { setNat(true); });
    $('btn-nat-kirim').addEventListener('click', function () {
      if (natJalan) return; natJalan = true; pgNat.bersih(); ctTulis('');
      var pk = pgNat.paket, pr;
      pgNat.node('PC').classList.add('aktif');
      pr = jalur(pgNat, 'PC', [{ ke: 'R-Kelompok', label: 'dari 192.168.10.11' }]);
      if (pakaiNat) {
        pr = pr.then(function () {
          labelPaket(pk, 'dari 10.10.10.11', 'nat');
          ctTulis('192.168.10.11 → 8.8.8.8 · diterjemahkan jadi 10.10.10.11');
          return jeda(700);
        }).then(function () { return geser(pk, pgNat.titik('R-ISP'), 550); })
          .then(function () { return geser(pk, pgNat.titik('Server'), 550); })
          .then(function () { pgNat.node('Server').classList.add('sampai'); labelPaket(pk, 'balas ke 10.10.10.11', 'balas'); return jeda(500); })
          .then(function () { return geser(pk, pgNat.titik('R-ISP'), 550); })
          .then(function () { return geser(pk, pgNat.titik('R-Kelompok'), 550); })
          .then(function () { ctTulis('192.168.10.11 → 8.8.8.8 · diterjemahkan jadi 10.10.10.11 · balasan cocok ✓', true); labelPaket(pk, 'ke 192.168.10.11', 'balas'); return jeda(700); })
          .then(function () { return geser(pk, pgNat.titik('PC'), 550); })
          .then(function () { pgNat.node('PC').classList.add('sampai'); return 'Reply from 8.8.8.8. Router mengganti alamat asal menjadi 10.10.10.11, mencatatnya di buku tamu, lalu mengembalikan balasan ke 192.168.10.11.'; });
      } else {
        pr = pr.then(function () { return geser(pk, pgNat.titik('R-ISP'), 550); })
          .then(function () { return geser(pk, pgNat.titik('Server'), 550); })
          .then(function () { pgNat.node('Server').classList.add('sampai'); labelPaket(pk, 'balas ke 192.168.10.11', 'balas'); return jeda(500); })
          .then(function () { return geser(pk, pgNat.titik('R-ISP'), 550); })
          .then(function () { labelPaket(pk, 'tidak ada rute!', 'gagal'); pgNat.node('R-ISP').classList.add('gagal'); return jeda(900); })
          .then(function () { return 'Request timed out. Permintaan sampai ke 8.8.8.8, tetapi balasan ke alamat privat 192.168.10.11 dibuang R-ISP karena tidak ada rute ke 192.168.10.0/24.'; });
      }
      pr.then(function (teks) { pk.hidden = true; natJalan = false; $('nat-info').textContent = teks; });
    });
    setNat(pakaiNat);

    pasangPilihan({ kunci: 'jalan', wadah: 'jalan-soal', tombol: 'btn-cek-jalan', cekEl: 'cek-jalan', tugas: 'm1_jalan', misi: 'm1', kosong: '— pilih —', petunjuk: 'Jalankan animasinya dalam kedua mode dan baca label alamat pada paket.', data: [
      { s: 'Tanpa NAT, balasan dari 8.8.8.8 hilang di…', o: ['PC', 'R-Kelompok', 'R-ISP, karena tidak ada rute ke 192.168.10.0/24', 'Server 8.8.8.8'], b: 2, j: 'Alamat privat tidak dirutekan di luar LAN, jadi R-ISP membuang balasannya.' },
      { s: 'Dengan masquerade, alamat asal paket saat keluar ether1 menjadi…', o: ['192.168.10.11', '10.10.10.11', '10.10.10.1', '8.8.8.8'], b: 1, j: 'Masquerade memakai IP interface keluar, yaitu alamat WAN 10.10.10.11.' },
      { s: 'Server 8.8.8.8 mengirim balasan ke alamat…', o: ['10.10.10.11', '192.168.10.11', '192.168.10.1', '10.10.10.200'], b: 0, j: 'Server hanya melihat alamat WAN router, jadi membalas ke 10.10.10.11.' },
      { s: 'Yang mengubah tujuan balasan kembali menjadi 192.168.10.11 adalah…', o: ['R-ISP', 'Server 8.8.8.8', 'PC sendiri', 'R-Kelompok, berdasarkan catatan connection tracking'], b: 3, j: 'Router mencocokkan balasan dengan buku tamunya lalu mengantarnya ke PC yang meminta.' }
    ] });

    // B. IP privat atau publik
    var ALAMAT = ['192.168.50.10', '172.32.10.1', '10.20.30.40', '8.8.4.4', '172.16.5.1', '192.169.1.1', '11.0.0.5', '172.31.200.9', '36.86.63.182'];
    function privat(ip) { return dalamJaringan(ip, '10.0.0.0', 8) || dalamJaringan(ip, '172.16.0.0', 12) || dalamJaringan(ip, '192.168.0.0', 16); }
    var JELAS_ALAMAT = {
      '172.32.10.1': 'rentang privat kelas B hanya sampai 172.31.255.255.', '192.169.1.1': 'oktet kedua 169, bukan 168.',
      '11.0.0.5': 'rentang privat kelas A hanya 10.x.x.x.', '172.31.200.9': 'masih di dalam 172.16.0.0/12 (172.16–172.31).',
      '8.8.4.4': 'DNS publik milik Google.', '36.86.63.182': 'alamat publik dari ISP.'
    };
    sortir({ kunci: 'srtIp', wadah: 'srt-ip', tombol: 'btn-cek-ip', cekEl: 'cek-ip', tugas: 'm1_ip', misi: 'm1',
      petunjuk: 'Cocokkan dengan tiga rentang RFC 1918, termasuk batas akhirnya.',
      item: ALAMAT.map(function (ip, i) { return { id: 'a' + i, t: ip }; }),
      bin: [{ id: 'privat', t: 'IP privat', k: 'RFC 1918 · hanya di LAN', kelas: 'v10' }, { id: 'publik', t: 'IP publik', k: 'unik di internet', kelas: 'v20' }],
      benar: function (it) { return privat(it.t) ? 'privat' : 'publik'; },
      jelas: function (it) { return (privat(it.t) ? 'privat' : 'publik') + ', ' + (JELAS_ALAMAT[it.t] || 'termasuk rentang ' + (dalamJaringan(it.t, '10.0.0.0', 8) ? '10.0.0.0/8.' : dalamJaringan(it.t, '172.16.0.0', 12) ? '172.16.0.0/12.' : '192.168.0.0/16.')); } });

    // C. Membaca connection tracking
    var TUJUAN = ['PC 192.168.10.11', 'PC 192.168.10.12', 'PC 192.168.10.13', 'Dibuang (tidak ada di tabel)'];
    pasangPilihan({ kunci: 'ct', wadah: 'ct-soal', tombol: 'btn-cek-ct', cekEl: 'cek-ct', tugas: 'm1_ct', misi: 'm1', kosong: '— diantar ke —', petunjuk: 'Cocokkan alamat dan port tujuan balasan dengan kolom Reply Dst. Address.', data: [
      { s: 'Balasan dari 103.10.20.1:443 ke 10.10.10.11:51544', o: TUJUAN, b: 1, j: 'Cocok dengan baris 2, jadi diantar ke 192.168.10.12.' },
      { s: 'Balasan dari 8.8.8.8:53 ke 10.10.10.11:62001', o: TUJUAN, b: 2, j: 'Baris 3. PC .13 memakai port asal 51000 yang sudah dipakai PC .11, jadi router menggantinya dengan port 62001.' },
      { s: 'Balasan dari 45.60.1.9:443 ke 10.10.10.11:40000', o: TUJUAN, b: 3, j: 'Tidak ada koneksi yang cocok di buku tamu, jadi paket dibuang. Inilah sebabnya pihak luar tidak bisa sembarangan masuk.' },
      { s: 'Balasan dari 8.8.8.8:53 ke 10.10.10.11:51000', o: TUJUAN, b: 0, j: 'Cocok dengan baris 1, jadi diantar ke 192.168.10.11.' }
    ] });

    pasangKuis('m1', function () { segarkanSelesai('m1'); });
    segarkanSelesai('m1');
    $('btn-m1-selesai').addEventListener('click', function () { window.location.href = 'pintu.html'; });
  }

  /* ============================================================ MISI 2: BUKA PINTU SERVER */
  if (halaman === 'pintu') {
    bannerUrut('m1', 'Misi 1', 'pulang.html');
    // A. Aturan dstnat
    var FW = ['fw-chain', 'fw-in', 'fw-proto', 'fw-port', 'fw-aksi', 'fw-ke', 'fw-keport'];
    isiForm(FW, ambil('fw'));
    var pgFw = panggungFw($('pg-fw')), fwJalan = false;
    function cekFw(diam) {
      var v = bacaForm(FW), c = [];
      if (v['fw-chain'] !== 'dstnat') c.push('Chain: paket dari luar diubah <b>tujuannya</b>, jadi pakai chain dstnat.');
      if (v['fw-in'] !== 'ether1') c.push('In. Interface: tamu dari jaringan ISP masuk lewat ether1 (WAN).');
      if (v['fw-proto'] !== 'tcp') c.push('Protocol: web (HTTP) memakai tcp. Dst. Port hanya bisa diisi bila protocol tcp/udp.');
      if (v['fw-port'] !== '8080') c.push('Dst. Port: tamu membuka alamat WAN port 8080.');
      if (v['fw-aksi'] !== 'dst-nat') c.push('Action: untuk meneruskan ke server di LAN, pilih dst-nat.');
      var a = alasanTidakValid(v['fw-ke']);
      if (a) c.push('To Addresses: ' + a); else if (!samaIP(v['fw-ke'], '192.168.10.100')) c.push('To Addresses: ' + esc(v['fw-ke']) + ' bukan alamat web server.');
      if (v['fw-keport'] !== '80') c.push('To Ports: web server mendengarkan di port 80.');
      var ok = c.length === 0;
      if (ok && !prog().m2_aturan) setProg({ m2_aturan: true });
      if (ok) isiCek($('cek-fw'), [['ok', 'Aturan tersimpan: <span class="mono">chain=dstnat in-interface=ether1 protocol=tcp dst-port=8080 action=dst-nat to-addresses=192.168.10.100 to-ports=80</span>']]);
      else if (!diam) isiCek($('cek-fw'), c.map(function (t) { return ['err', t]; }));
      segarkanSelesai('m2');
      return ok;
    }
    function ujiFw() {
      if (fwJalan) return; fwJalan = true; pgFw.bersih(); $('fw-browser').hidden = true;
      var v = ambil('fw') || {}, pk = pgFw.paket, pr;
      var cocok = v['fw-chain'] === 'dstnat' && v['fw-in'] === 'ether1' && v['fw-proto'] === 'tcp' && v['fw-port'] === '8080' && v['fw-aksi'] === 'dst-nat';
      var keServer = samaIP(v['fw-ke'], '192.168.10.100'), portOk = v['fw-keport'] === '80';
      pgFw.node('Penguji').classList.add('aktif');
      pr = jalur(pgFw, 'Penguji', [{ ke: 'R-Kelompok', label: 'ke 10.10.10.11:8080' }]);
      if (!cocok) pr = pr.then(function () { labelPaket(pk, 'tak ada aturan cocok', 'gagal'); pgFw.node('R-Kelompok').classList.add('gagal'); return jeda(900); })
        .then(function () { return 'Gagal. Tidak ada aturan dstnat yang cocok, jadi router tidak tahu harus meneruskan ke mana.'; });
      else if (!keServer) pr = pr.then(function () { labelPaket(pk, 'ke ' + (v['fw-ke'] || '?'), 'nat'); return jeda(600); })
        .then(function () { return geser(pk, pgFw.titik('SW LAN'), 550); })
        .then(function () { labelPaket(pk, 'host tidak ada', 'gagal'); pgFw.node('SW LAN').classList.add('gagal'); return jeda(900); })
        .then(function () { return 'Gagal (timeout). Permintaan diteruskan ke alamat yang salah.'; });
      else pr = pr.then(function () { labelPaket(pk, 'ke 192.168.10.100:' + (v['fw-keport'] || '?'), 'nat'); return jeda(700); })
        .then(function () { return geser(pk, pgFw.titik('SW LAN'), 500); })
        .then(function () { return geser(pk, pgFw.titik('Server'), 500); })
        .then(function () {
          if (!portOk) { labelPaket(pk, 'port tertutup', 'gagal'); pgFw.node('Server').classList.add('gagal'); return jeda(900).then(function () { return 'Gagal. Server tidak melayani port ' + esc(v['fw-keport'] || '?') + '; web server ada di port 80.'; }); }
          pgFw.node('Server').classList.add('sampai'); labelPaket(pk, 'halaman web', 'balas');
          return jeda(500).then(function () { return geser(pk, pgFw.titik('SW LAN'), 500); }).then(function () { return geser(pk, pgFw.titik('R-Kelompok'), 500); })
            .then(function () { labelPaket(pk, 'dari 10.10.10.11:8080', 'balas'); return jeda(500); })
            .then(function () { return geser(pk, pgFw.titik('Penguji'), 500); })
            .then(function () {
              pgFw.node('Penguji').classList.add('sampai');
              $('fw-browser').hidden = false;
              $('fw-browser').innerHTML = '<div class="browser-bar"><span class="browser-titik"></span><span class="mono">http://10.10.10.11:8080</span></div><div class="browser-isi"><b>Web Server Kelompok 1</b><span>Server 192.168.10.100. Halaman ini dibuka dari jaringan ISP.</span></div>';
              return 'Berhasil. Router menerjemahkan tujuan menjadi 192.168.10.100:80, lalu membalas atas nama 10.10.10.11:8080.';
            });
        });
      pr.then(function (teks) { pk.hidden = true; fwJalan = false; $('fw-info').textContent = teks; });
    }
    $('btn-fw-apply').addEventListener('click', function () { taruh('fw', bacaForm(FW)); var ok = cekFw(false); if (ok) ujiFw(); });
    $('btn-fw-uji').addEventListener('click', ujiFw);
    if (prog().m2_aturan) cekFw(true);

    // B. Skenario uji akses
    var pgSkn = panggungFw($('pg-skn')), sknJalan = false;
    $('btn-skn-jalan').addEventListener('click', function () {
      if (sknJalan) return; sknJalan = true; pgSkn.bersih();
      var sk = $('skn-pilih').value, pk = pgSkn.paket, pr;
      function gagal(node, label, teks) { labelPaket(pk, label, 'gagal'); pgSkn.node(node).classList.add('gagal'); return jeda(900).then(function () { return teks; }); }
      if (sk === '1') {
        pgSkn.node('PC Klien').classList.add('aktif');
        pr = jalur(pgSkn, 'PC Klien', [{ ke: 'SW LAN', label: 'ke 10.10.10.11:8080' }, { ke: 'R-Kelompok' }])
          .then(function () { return gagal('R-Kelompok', 'masuk ether2: tak cocok', 'Paket dari PC masuk lewat ether2, sedangkan aturan dstnat hanya untuk ether1. Perlu hairpin NAT.'); });
      } else if (sk === '2') {
        pgSkn.node('Penguji').classList.add('aktif');
        pr = jalur(pgSkn, 'Penguji', [{ ke: 'R-Kelompok', label: 'ke 10.10.10.11:8080' }, { ke: 'SW LAN', label: 'ke 192.168.10.100:80', kelas: 'nat' }, { ke: 'Server' },
          { ke: 'SW LAN', label: 'halaman web', kelas: 'balas' }, { ke: 'R-Kelompok' }, { ke: 'Penguji', label: 'dari 10.10.10.11:8080', kelas: 'balas' }])
          .then(function () { pgSkn.node('Penguji').classList.add('sampai'); return 'Halaman web tampil di laptop penguji.'; });
      } else if (sk === '3') {
        pgSkn.node('Penguji').classList.add('aktif');
        pr = jalur(pgSkn, 'Penguji', [{ ke: 'R-Kelompok', label: 'ke 10.10.10.11:8080' }, { ke: 'SW LAN', label: 'ke 192.168.10.100:80', kelas: 'nat' }, { ke: 'Server' }])
          .then(function () { return gagal('Server', 'diblokir Windows', 'Permintaan sampai ke server, tetapi firewall Windows memblokir port 80. Counter dstnat tetap bertambah.'); });
      } else {
        pgSkn.node('Penguji').classList.add('aktif');
        pr = jalur(pgSkn, 'Penguji', [{ ke: 'R-Kelompok', label: 'ke 10.10.10.11:8080' }, { ke: 'SW LAN', label: 'ke 192.168.10.10:80', kelas: 'nat' }])
          .then(function () { return gagal('SW LAN', 'host .10 tidak ada', 'Router meneruskan ke 192.168.10.10, padahal server ada di .100. Timeout.'); });
      }
      pr.then(function (teks) { pk.hidden = true; sknJalan = false; $('skn-info').textContent = teks; });
    });
    var HSL = ['Berhasil', 'Gagal: belum ada hairpin NAT', 'Gagal: to-addresses salah', 'Gagal: diblokir firewall Windows server'];
    pasangPilihan({ kunci: 'skn', wadah: 'skn-soal', tombol: 'btn-cek-skn', cekEl: 'cek-skn', tugas: 'm2_uji', misi: 'm2', kosong: '— pilih hasil —', petunjuk: 'Jalankan skenario yang sama pada animasi di atas.', data: [
      { s: '<b>Skenario 1.</b> Aturan dstnat benar (in-interface=ether1). PC Klien di LAN membuka <code>http://10.10.10.11:8080</code>.', o: HSL, b: 1, j: 'Dari LAN, paket masuk lewat ether2 sehingga aturan tidak cocok. Solusinya hairpin NAT (pengayaan).' },
      { s: '<b>Skenario 2.</b> Aturan dstnat benar dan web server menyala. Laptop penguji membuka <code>http://10.10.10.11:8080</code>.', o: HSL, b: 0, j: 'Router meneruskan ke 192.168.10.100:80 dan balasannya kembali lewat router.' },
      { s: '<b>Skenario 3.</b> Seperti skenario 2, tetapi firewall Windows di laptop server belum mengizinkan port 80.', o: HSL, b: 3, j: 'Router sudah benar; yang menolak adalah server. Uji dari LAN untuk membuktikannya.' },
      { s: '<b>Skenario 4.</b> Seperti skenario 2, tetapi aturan diisi <code>to-addresses=192.168.10.10</code>.', o: HSL, b: 2, j: 'Permintaan diteruskan ke alamat yang tidak ada. Periksa to-addresses dan to-ports.' }
    ] });

    // C. Isian singkat
    isian({ kunci: 'isian', wadah: 'isian-soal', tombol: 'btn-cek-isian', cekEl: 'cek-isian', tugas: 'm2_isian', misi: 'm2', data: [
      { s: 'Chain NAT untuk port forwarding adalah …', terima: ['dstnat', 'dst-nat', 'chain dstnat', 'chain=dstnat'], j: 'dstnat: mengubah alamat tujuan paket yang masuk.' },
      { s: 'Port bawaan layanan web HTTP adalah …', terima: ['80', 'port 80', 'tcp 80'], ph: 'angka', j: 'Port 80 (HTTPS memakai 443).' },
      { s: 'Action srcnat yang otomatis memakai IP interface keluar adalah …', terima: ['masquerade', 'action=masquerade'], j: 'Masquerade, cocok untuk WAN dinamis.' },
      { s: 'Port Winbox yang tidak boleh diteruskan ke internet adalah …', terima: ['8291', 'port 8291', 'tcp 8291'], ph: 'angka', j: '8291. Membukanya ke internet sama dengan mengundang orang asing mengatur router.' }
    ] });

    // D. Port yang aman dibuka
    var PORTS = [
      { id: 'p80', t: '80', k: 'HTTP web profil sekolah', b: 'boleh', j: 'layanan publik memang untuk dikunjungi.' },
      { id: 'p8291', t: '8291', k: 'Winbox router', b: 'jangan', j: 'port manajemen router; orang luar bisa mencoba masuk dan mengubah konfigurasi.' },
      { id: 'p443', t: '443', k: 'HTTPS e-learning sekolah', b: 'boleh', j: 'layanan publik terenkripsi.' },
      { id: 'p22', t: '22', k: 'SSH router', b: 'jangan', j: 'akses terminal router, sasaran tebak password.' },
      { id: 'p8080', t: '8080', k: 'web praktik kelompok', b: 'boleh', j: 'layanan web yang memang dibuka untuk diuji.' },
      { id: 'p23', t: '23', k: 'Telnet router', b: 'jangan', j: 'akses manajemen tanpa enkripsi.' },
      { id: 'p3389', t: '3389', k: 'Remote Desktop PC guru', b: 'jangan', j: 'akses penuh ke PC; gunakan VPN bila perlu dari luar.' },
      { id: 'p8728', t: '8728', k: 'API RouterOS', b: 'jangan', j: 'antarmuka manajemen router juga.' }
    ];
    sortir({ kunci: 'srtPort', wadah: 'srt-port', tombol: 'btn-cek-port', cekEl: 'cek-port', tugas: 'm2_aman', misi: 'm2',
      petunjuk: 'Ini layanan untuk pengunjung, atau pintu untuk mengatur perangkat?', item: PORTS,
      bin: [{ id: 'boleh', t: 'Boleh dibuka', k: 'layanan untuk pengunjung', kelas: 'v30' }, { id: 'jangan', t: 'Jangan dibuka ke internet', k: 'manajemen / akses penuh', kelas: 'merah' }],
      benar: function (it) { return it.b; }, jelas: function (it) { return (it.b === 'boleh' ? 'boleh dibuka' : 'jangan dibuka') + ': ' + it.j; } });

    pasangKuis('m2', function () { segarkanSelesai('m2'); });
    segarkanSelesai('m2');
    $('btn-m2-selesai').addEventListener('click', function () { window.location.href = 'gateway.html'; });
  }

  /* ============================================================ MISI 3: GATEWAY SEKOLAH DI WINBOX */
  if (halaman === 'gateway') {
    bannerUrut('m2', 'Misi 2', 'pintu.html');
    // A. Addresses, Routes, DNS
    var WAN = ['ad-wan', 'ad-lan', 'rt-dst', 'rt-gw', 'dns-srv', 'dns-remote'];
    isiForm(WAN, ambil('wan'));
    function cekAlamat(v, nama, ip, net) {
      var c = bacaCidr(v);
      if (c.galat) return nama + ': ' + c.galat;
      if (c.p !== 24) return nama + ': prefix jaringan ini /24, bukan /' + c.p + '.';
      if (!dalamJaringan(c.ip, net, 24)) return nama + ': ' + esc(c.ip) + ' bukan bagian dari ' + net + '/24.';
      if (!samaIP(c.ip, ip)) return nama + ': untuk kelompok 1, alamatnya ' + ip + '/24.';
      return '';
    }
    function cekWan(diam) {
      var v = bacaForm(WAN), c = [], g;
      if ((g = cekAlamat(v['ad-wan'], 'ether1 (WAN)', '10.10.10.11', '10.10.10.0'))) c.push(g);
      if ((g = cekAlamat(v['ad-lan'], 'ether2 (LAN)', '192.168.10.1', '192.168.10.0'))) c.push(g);
      var d = bacaCidr(v['rt-dst']);
      if (d.galat || d.p !== 0 || !samaIP(d.ip, '0.0.0.0')) c.push('Dst. Address: default route berarti <b>semua tujuan</b>, ditulis 0.0.0.0/0.');
      if (alasanTidakValid(v['rt-gw'])) c.push('Gateway route: ' + alasanTidakValid(v['rt-gw']));
      else if (samaIP(v['rt-gw'], '192.168.10.1') || samaIP(v['rt-gw'], '10.10.10.11')) c.push('Gateway route: ' + esc(v['rt-gw']) + ' adalah alamat router sendiri. Arahkan ke router ISP.');
      else if (!samaIP(v['rt-gw'], '10.10.10.1')) c.push('Gateway route: arahkan ke router ISP 10.10.10.1.');
      var srv = v['dns-srv'].split(',').map(function (s) { return s.trim(); }).filter(function (s) { return s; });
      if (!srv.length) c.push('DNS Servers: masih kosong. Isi misalnya 8.8.8.8.');
      else srv.forEach(function (s) { var a = alasanTidakValid(s); if (a) c.push('DNS Servers: "' + esc(s) + '" tidak valid. ' + a); else if (dalamJaringan(s, '192.168.10.0', 24)) c.push('DNS Servers: ' + esc(s) + ' ada di LAN sendiri. Router butuh DNS di luar, misalnya 10.10.10.1 atau 8.8.8.8.'); });
      if (!v['dns-remote']) c.push('Allow Remote Requests belum dicentang, jadi router tidak menjawab DNS dari PC.');
      var ok = c.length === 0;
      if (ok && !prog().m3_wan) setProg({ m3_wan: true });
      if (ok) isiCek($('cek-wan'), [['ok', 'ether1 10.10.10.11/24, ether2 192.168.10.1/24, route 0.0.0.0/0 → 10.10.10.1, DNS ' + esc(srv.join(', ')) + ' dengan Allow Remote Requests.']]);
      else if (!diam) isiCek($('cek-wan'), c.map(function (t) { return ['err', t]; }));
      segarkanSelesai('m3');
      return ok;
    }
    $('btn-wan-apply').addEventListener('click', function () { taruh('wan', bacaForm(WAN)); cekWan(false); });
    if (prog().m3_wan) cekWan(true);

    // B. DHCP dan NAT
    var LAN = ['dh-awal', 'dh-akhir', 'dh-gw', 'dh-dns', 'nt-chain', 'nt-out', 'nt-aksi'];
    isiForm(LAN, ambil('lan'));
    function cekLan(diam) {
      var v = bacaForm(LAN), c = [], salah = '';
      [['dh-awal', 'Pool awal'], ['dh-akhir', 'Pool akhir']].some(function (x) {
        var a = alasanTidakValid(v[x[0]]); if (a) { salah = x[1] + ': ' + a; return true; }
        if (!dalamJaringan(v[x[0]], '192.168.10.0', 24)) { salah = x[1] + ': ' + esc(v[x[0]]) + ' bukan bagian dari 192.168.10.0/24.'; return true; }
        var o = parseIP(v[x[0]])[3]; if (o === 0 || o === 255) { salah = x[1] + ': alamat network/broadcast tidak bisa dibagikan.'; return true; }
        return false;
      });
      if (!salah) {
        var aw = ipKeInt(v['dh-awal']), ak = ipKeInt(v['dh-akhir']);
        if (aw > ak) salah = 'Pool: alamat awal harus lebih kecil dari alamat akhir.';
        else if (ipKeInt('192.168.10.1') >= aw && ipKeInt('192.168.10.1') <= ak) salah = 'Pool memuat gateway 192.168.10.1. Alamat itu bisa dibagikan ke PC dan bentrok.';
        else if (ipKeInt('192.168.10.100') >= aw && ipKeInt('192.168.10.100') <= ak) salah = 'Pool memuat 192.168.10.100 milik web server. Nanti bisa bentrok dengan server.';
        else if (ak - aw + 1 < 30) salah = 'Pool hanya ' + (ak - aw + 1) + ' alamat, padahal lab berisi 30 PC.';
      }
      if (salah) c.push(salah);
      if (alasanTidakValid(v['dh-gw'])) c.push('Gateway DHCP: ' + alasanTidakValid(v['dh-gw']));
      else if (!samaIP(v['dh-gw'], '192.168.10.1')) c.push('Gateway DHCP: PC harus diarahkan ke alamat LAN router, 192.168.10.1.');
      if (alasanTidakValid(v['dh-dns'])) c.push('DNS Server: ' + alasanTidakValid(v['dh-dns']));
      if (v['nt-chain'] !== 'srcnat') c.push('NAT Chain: alamat <b>asal</b> paket keluar yang diganti, jadi chain srcnat.');
      if (v['nt-out'] !== 'ether1') c.push('NAT Out. Interface: paket ke internet keluar lewat ether1 (WAN).');
      if (v['nt-aksi'] !== 'masquerade') c.push('NAT Action: pilih masquerade (mengganti alamat asal dengan IP ether1).');
      var ok = c.length === 0;
      if (ok && !prog().m3_lan) setProg({ m3_lan: true });
      if (ok) isiCek($('cek-lan'), [['ok', 'DHCP ' + esc(v['dh-awal']) + '–' + esc(v['dh-akhir']) + ' (' + (ipKeInt(v['dh-akhir']) - ipKeInt(v['dh-awal']) + 1) + ' alamat), gateway 192.168.10.1, DNS ' + esc(v['dh-dns']) + '. NAT: chain=srcnat out-interface=ether1 action=masquerade.']]);
      else if (!diam) isiCek($('cek-lan'), c.map(function (t) { return ['err', t]; }));
      segarkanSelesai('m3');
      return ok;
    }
    $('btn-lan-apply').addEventListener('click', function () { taruh('lan', bacaForm(LAN)); cekLan(false); });
    if (prog().m3_lan) cekLan(true);

    // C. Uji bertahap dari PC
    var natAktif = true, urutKe = 0, tanpaNat = !!ambil('ujiTanpaNat');
    var UJI = ['ping 192.168.10.1', 'ping 10.10.10.1', 'ping 8.8.8.8', 'nslookup mikrotik.com'];
    function lampuNat() {
      $('btn-uji-nat').setAttribute('aria-pressed', String(!natAktif)); $('btn-uji-nat').textContent = natAktif ? 'Matikan NAT (eksperimen)' : 'Aktifkan NAT lagi';
      $('uji-lampu').className = 'lampu ' + (natAktif ? 'hidup' : 'mati'); $('uji-lampu').textContent = 'aturan NAT: ' + (natAktif ? 'enabled' : 'disabled');
    }
    $('btn-uji-nat').addEventListener('click', function () { natAktif = !natAktif; urutKe = 0; lampuNat(); });
    function hasilUji(i) {
      var p = prog(), dhcp = p.m3_lan, wan = p.m3_wan, nat = natAktif && p.m3_lan;
      var ping = function (ip, ok, ms) { return ok ? 'Reply from ' + ip + ': bytes=32 time=' + ms + 'ms TTL=' + (ip === '192.168.10.1' ? 64 : ip === '10.10.10.1' ? 63 : 116) + '\n   Packets: Sent = 4, Received = 4, Lost = 0 (0% loss)' : 'Request timed out.\n   Packets: Sent = 4, Received = 0, Lost = 4 (100% loss)'; };
      if (!dhcp) return { ok: false, teks: 'IPv4 Address : 169.254.31.7 (APIPA)\n   PC belum mendapat IP dari DHCP server.', info: 'PC belum mendapat IP. Selesaikan Bagian B (DHCP) dulu.' };
      if (i === 0) return { ok: true, teks: ping('192.168.10.1', true, 1) };
      if (i === 1) return { ok: wan && nat, teks: ping('10.10.10.1', wan && nat, 2) };
      if (i === 2) return { ok: wan && nat, teks: ping('8.8.8.8', wan && nat, 21) };
      return { ok: wan, teks: wan ? 'Server:  router.lan\nAddress:  192.168.10.1\n\nNon-authoritative answer:\nName:    mikrotik.com\nAddress:  159.148.147.251' : '*** router.lan can\'t find mikrotik.com: Server failed' };
    }
    function tulisCekUji(pesan) {
      var c = [];
      c.push([tanpaNat ? 'ok' : 'err', 'Eksperimen tanpa NAT: ' + (tanpaNat ? 'sudah. Ping 8.8.8.8 gagal walaupun router sendiri terhubung ke internet.' : 'matikan NAT lalu jalankan ping 8.8.8.8.')]);
      UJI.forEach(function (u, i) { c.push([prog().m3_uji || i < urutKe ? 'ok' : 'info', (i + 1) + '. ' + u + (prog().m3_uji || i < urutKe ? ': berhasil' : '')]); });
      if (pesan) c.push(pesan);
      isiCek($('cek-uji'), c);
    }
    document.querySelectorAll('[data-uji]').forEach(function (b) {
      b.addEventListener('click', function () {
        var i = +b.getAttribute('data-uji'), h = hasilUji(i), pesan = null, p = prog();
        $('uji-cmd').textContent = 'C:\\PC-Klien> ' + UJI[i] + '\n   ' + h.teks;
        if (h.info) pesan = ['err', h.info];
        else if (!natAktif) {
          urutKe = 0;
          if (i === 2 && p.m3_wan && !tanpaNat) { tanpaNat = true; taruh('ujiTanpaNat', true); }
          pesan = ['info', i === 3 && h.ok ? 'nslookup tetap berhasil tanpa NAT: yang bertanya ke DNS di internet adalah router, bukan PC.' : 'NAT sedang dimatikan. Aktifkan lagi untuk uji bertahap.'];
        } else if (!h.ok) { urutKe = 0; pesan = ['err', 'Langkah ini gagal. Periksa ' + (i === 3 ? 'IP › DNS (Bagian A).' : 'alamat WAN, route, dan NAT (Bagian A dan B).')]; }
        else if (i === urutKe) urutKe++;
        else if (i === 0) urutKe = 1;
        else { urutKe = 0; pesan = ['err', 'SOP: uji dari dekat ke jauh. Mulai lagi dari ping gateway LAN 192.168.10.1.']; }
        if (urutKe === 4 && tanpaNat && !p.m3_uji) setProg({ m3_uji: true });
        if (urutKe === 4 && !tanpaNat) pesan = ['err', 'Uji bertahap sudah benar. Sekarang lakukan juga eksperimen tanpa NAT.'];
        if (prog().m3_uji && urutKe === 4) pesan = ['ok', 'Semua langkah uji berhasil berurutan. Gateway sekolah siap dipakai.'];
        tulisCekUji(pesan); segarkanSelesai('m3');
      });
    });
    lampuNat();
    if (prog().m3_uji || tanpaNat) tulisCekUji(null);

    // D. Kasus internet mati
    var SEBAB = ['NAT masquerade belum ada atau out-interface salah', 'DNS belum diatur atau Allow Remote Requests mati', 'Default route hilang', 'IP/gateway PC diisi manual dengan salah'];
    pasangPilihan({ kunci: 'kasus', wadah: 'kasus', tombol: 'btn-cek-kasus', cekEl: 'cek-kasus', tugas: 'm3_kasus', misi: 'm3', kosong: '— pilih penyebab —', petunjuk: 'Ikuti SOP: lihat siapa yang terdampak dan langkah uji pertama yang gagal.', data: [
      { s: 'Semua PC bisa ping 8.8.8.8, tetapi situs web tidak terbuka. nslookup dari PC menjawab "Server failed".', o: SEBAB, b: 1, j: 'Ping ke IP berhasil berarti route dan NAT benar; yang gagal penerjemahan nama.' },
      { s: 'Hanya PC nomor 7 yang tidak bisa internet. ipconfig menunjukkan IP 192.168.1.50 dengan gateway 192.168.1.1.', o: SEBAB, b: 3, j: 'Satu PC saja yang terdampak dan alamatnya di luar 192.168.10.0/24: IP diisi manual. Ubah ke DHCP.' },
      { s: 'Router bisa ping 8.8.8.8. Semua PC bisa ping 192.168.10.1, tetapi gagal ping 10.10.10.1 dan 8.8.8.8.', o: SEBAB, b: 0, j: 'Router sudah terhubung, PC sudah sampai router, tetapi paket PC keluar tanpa diterjemahkan.' },
      { s: 'Router dan semua PC gagal ping 8.8.8.8. Router masih bisa ping 10.10.10.1, dan IP › Routes kosong.', o: SEBAB, b: 2, j: 'Tanpa 0.0.0.0/0, router tidak tahu harus menyerahkan paket ke mana.' }
    ] });

    pasangKuis('m3', function () { segarkanSelesai('m3'); });
    segarkanSelesai('m3');
    $('btn-m3-selesai').addEventListener('click', function () { window.location.href = 'hasil.html'; });
  }

  /* ============================================================ HASIL */
  if (halaman === 'hasil') {
    var ph = prog(), s = skor(ph), semua = !!(ph.m1 && ph.m2 && ph.m3);
    $('result-final').textContent = String(s.total);
    if (semua) {
      $('hasil-judul').textContent = s.total >= 85 ? 'Simulasi selesai. Lanjutkan ke tahap praktikum.' : s.total >= 65 ? 'Simulasi selesai. Tinjau hasil sebelum praktikum.' : 'Pelajari kembali pembahasan jawaban yang belum tepat sebelum praktikum.';
      try { if (window.parent && window.parent !== window) window.parent.postMessage({ type: 'mikronet:hasil', skor: s.total, skorMaks: 100 }, '*'); } catch (e) {}
    } else {
      $('hasil-judul').textContent = 'Simulasi belum selesai';
      $('result-caption').textContent = 'Skor sementara (dari 100). Skor baru dikirim ke MIKRO-NET setelah ketiga misi selesai.';
    }
    var baris = [
      ['Misi 1 · Tugas antar paket pulang (' + s.m1.nTugas + '/3)', s.m1.tugas + ' / ' + s.m1.maksTugas],
      ['Misi 1 · Kuis (' + s.m1.benar + '/5 benar × 3)', s.m1.kuis + ' / ' + s.m1.maksKuis],
      ['Misi 2 · Tugas buka pintu server (' + s.m2.nTugas + '/4)', s.m2.tugas + ' / ' + s.m2.maksTugas],
      ['Misi 2 · Kuis (' + s.m2.benar + '/5 benar × 2)', s.m2.kuis + ' / ' + s.m2.maksKuis],
      ['Misi 3 · Tugas gateway sekolah di Winbox (' + s.m3.nTugas + '/4)', s.m3.tugas + ' / ' + s.m3.maksTugas],
      ['Misi 3 · Kuis (' + s.m3.benar + '/5 benar × 4)', s.m3.kuis + ' / ' + s.m3.maksKuis]
    ];
    var ul = $('result-breakdown');
    baris.forEach(function (b) { var li = document.createElement('li'); li.innerHTML = '<span>' + esc(b[0]) + '</span><span class="result-value">' + b[1] + '</span>'; ul.appendChild(li); });
    var HAL = { m1: ['Misi 1', 'pulang.html'], m2: ['Misi 2', 'pintu.html'], m3: ['Misi 3', 'gateway.html'] };
    ['m1', 'm2', 'm3'].forEach(function (m) {
      if (ph[m] && s[m].tugas === s[m].maksTugas && s[m].benar === 5) return;
      var li = document.createElement('li'); li.className = 'saran';
      li.innerHTML = '<span>' + (ph[m] ? 'Mau skor penuh? Ulangi kuis ' + HAL[m][0] + '.' : HAL[m][0] + ' belum selesai.') + '</span><a class="btn btn-ghost" href="' + HAL[m][1] + '">Ke ' + HAL[m][0] + '</a>';
      ul.appendChild(li);
    });
  }
});
