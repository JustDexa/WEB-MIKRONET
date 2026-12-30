/* Mikronet — Simulasi Pertemuan 7 (multi-halaman): Routing Statis dan Dinamis pada MikroTik.
   Misi 1: Pilih Rute Terbaik · Misi 2: Kabel Putus · Misi 3: IP Routes dan OSPF di Winbox.
   Teknik DMI yang dipakai:
   (1) Navigasi tombol & halaman: beranda → rute.html → putus.html → winbox.html → hasil.html (semua misi, misi terkunci berurutan).
   (2) Objek interaktif beranimasi (panggung): Misi 1 bagian A (paket membaca tabel routing) dan C (jalur cost OSPF),
       Misi 2 bagian A (kabel R1–R2 diputus, paket dan tabel routing R1 berubah).
   (3) Drag & drop (sortir): Misi 1 bagian B (rute aktif atau cadangan menurut distance).
   (4) Kuis pilihan ganda (pasangKuis): akhir Misi 1, 2, dan 3 (5 soal acak dari 8).
   (5) Kuis isian singkat (isian): Misi 2 bagian D dan Misi 3 bagian C.
   Skor akhir dilaporkan ke MIKRO-NET: parent.postMessage({type:'mikronet:hasil', skor, skorMaks:100}, '*'). */
document.addEventListener('DOMContentLoaded', function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };
  var halaman = document.body.getAttribute('data-halaman') || '';

  /* ---------- Penyimpanan ----------
     Di dalam iframe bersandbox, localStorage tidak dipakai. Progres disimpan di window.name (bertahan antarhalaman
     dalam satu iframe), dengan localStorage sebagai cadangan bila game dibuka langsung di browser. */
  var KUNCI = 'mikronet_p7_v1';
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
    m1: ['m1_prefix', 'm1_distance', 'm1_cost'],
    m2: ['m2_putus', 'm2_tabel', 'm2_balik', 'm2_isian'],
    m3: ['m3_static', 'm3_ospf', 'm3_verif', 'm3_kasus']
  };
  var NAMA_TUGAS = {
    m1_prefix: 'longest prefix match', m1_distance: 'rute aktif menurut distance', m1_cost: 'jalur cost OSPF',
    m2_putus: 'prediksi saat kabel putus', m2_tabel: 'tabel routing setelah putus', m2_balik: 'rute pergi dan balik', m2_isian: 'isian singkat',
    m3_static: 'IP › Routes', m3_ospf: 'Routing › OSPF', m3_verif: 'membaca hasil verifikasi', m3_kasus: 'kasus troubleshooting'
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
      { q: 'Saat paket tiba, router menentukan ke mana paket diteruskan berdasarkan…', opsi: ['Alamat MAC pengirim', 'Tabel routing', 'Tabel ARP', 'Nama komputer tujuan'], benar: 1,
        jelas: 'Router membaca <b>IP tujuan</b>, lalu mencari baris yang cocok di <b>tabel routing</b>.' },
      { q: 'Tabel R1 berisi 0.0.0.0/0, 192.168.0.0/16, dan 192.168.12.0/24. Paket ke 192.168.12.9 memakai rute…', opsi: ['0.0.0.0/0', '192.168.0.0/16', '192.168.12.0/24', 'Tidak ada, paket dibuang'], benar: 2,
        jelas: 'Ketiganya cocok, tetapi <b>/24 paling panjang</b> (paling spesifik), jadi itulah yang dipakai.' },
      { q: 'Rute 0.0.0.0/0 disebut…', opsi: ['Default route, cocok untuk semua tujuan', 'Connected route', 'Rute OSPF', 'Rute yang selalu dibuang'], benar: 0,
        jelas: '<b>0.0.0.0/0</b> cocok dengan semua alamat, tetapi prefix-nya paling pendek. Rute ini dipakai jika tidak ada rute yang lebih spesifik.' },
      { q: 'R1 punya dua rute ke 192.168.12.0/24: static (distance 1) dan OSPF (distance 110). Yang dipakai adalah…', opsi: ['OSPF, karena lebih canggih', 'Keduanya bergantian', 'Tidak ada yang dipakai', 'Static, karena distance-nya lebih kecil'], benar: 3,
        jelas: 'Prefix sama panjang, jadi router memakai <b>distance terkecil</b>: static 1 mengalahkan OSPF 110.' },
      { q: 'Distance bawaan rute connected di MikroTik adalah…', opsi: ['0', '1', '110', '120'], benar: 0,
        jelas: 'Connected <b>0</b>, static 1, OSPF 110, RIP 120. Rute connected paling dipercaya.' },
      { q: 'Nilai distance pada MikroTik menunjukkan…', opsi: ['Panjang kabel', 'Jumlah router yang dilewati', 'Tingkat kepercayaan sumber rute', 'Kecepatan link'], benar: 2,
        jelas: 'Distance adalah <b>tingkat kepercayaan sumber rute</b>, bukan jarak kabel. Biaya jalur pada OSPF disebut cost.' },
      { q: 'OSPF memilih jalur ke tujuan berdasarkan…', opsi: ['Jumlah hop paling sedikit', 'Total cost terkecil', 'Rute yang dibuat paling awal', 'Alamat MAC terkecil'], benar: 1,
        jelas: 'OSPF menjumlahkan <b>cost</b> setiap link di jalur, lalu memilih total terkecil. Jumlah hop dipakai oleh RIP.' },
      { q: 'Flag A pada baris tabel routing berarti…', opsi: ['Rute buatan admin', 'Rute cadangan', 'Rute sudah dihapus', 'Rute sedang aktif dipakai'], benar: 3,
        jelas: '<b>A (active)</b> = rute dipakai untuk meneruskan paket. Rute tanpa flag A tetap ada, tetapi tidak dipakai.' }
    ],
    m2: [
      { q: 'Routing statis tanpa cadangan, lalu kabel R1–R2 putus. Ping PC1 ke PC2…', opsi: ['Pindah lewat R3 secara otomatis', 'Gagal terus sampai admin mengubah rute', 'Tetap berhasil lewat kabel yang putus', 'Menjadi lebih cepat'], benar: 1,
        jelas: 'Rute statis tidak menyesuaikan diri. Tanpa rute cadangan, paket tidak punya jalan lain sampai admin turun tangan.' },
      { q: 'Floating static route adalah…', opsi: ['Rute statis cadangan dengan distance lebih besar', 'Rute yang gateway-nya berpindah-pindah', 'Rute hasil OSPF', 'Rute khusus ke internet'], benar: 0,
        jelas: 'Floating static memakai <b>distance lebih besar</b> dari rute utama, sehingga baru aktif saat rute utama hilang.' },
      { q: 'Rute cadangan R1 ke LAN R2 lewat R3 diberi distance 2 supaya…', opsi: ['Lebih diutamakan daripada rute utama', 'Langsung terhapus', 'Hanya dipakai saat rute utama (distance 1) tidak aktif', 'OSPF ikut mati'], benar: 2,
        jelas: 'Distance 2 kalah dari distance 1. Selama rute utama aktif, rute cadangan hanya menunggu.' },
      { q: 'Saat kabel R1–R2 putus, router yang memakai OSPF akan…', opsi: ['Menunggu dikonfigurasi ulang manual', 'Mematikan semua rute', 'Mengubah distance menjadi 0', 'Menghitung ulang jalur dan memakai jalan lain secara otomatis'], benar: 3,
        jelas: 'OSPF mendeteksi neighbor hilang, lalu <b>menghitung ulang</b> jalur terpendek: R1 → R3 → R2.' },
      { q: 'Keadaan ketika semua router sudah memiliki informasi routing yang sama setelah terjadi perubahan disebut…', opsi: ['Konvergensi', 'Broadcast', 'Looping', 'Flapping'], benar: 0,
        jelas: '<b>Konvergensi</b>. Selama router belum konvergen, beberapa ping bisa hilang.' },
      { q: 'Ping PC1 ke PC3 gagal, padahal R1 sudah punya rute aktif ke LAN R3. Penyebab paling mungkin adalah…', opsi: ['DNS salah', 'Kabel LAN terbalik', 'R3 tidak punya rute balik ke LAN R1', 'OSPF terlalu cepat'], benar: 2,
        jelas: 'Ping butuh dua arah. Balasan dari PC3 hanya sampai jika <b>R3 punya rute balik</b> ke LAN R1.' },
      { q: 'Perintah Windows untuk ping terus-menerus saat uji failover adalah…', opsi: ['ping -n 1', 'ping -t', 'tracert -d', 'ipconfig /all'], benar: 1,
        jelas: '<b>ping -t</b> berjalan terus sampai dihentikan (Ctrl+C), sehingga ping yang hilang saat kabel dicabut bisa dihitung.' },
      { q: 'Untuk melihat jalur (hop) yang dilalui paket setelah kabel dicabut, dipakai perintah…', opsi: ['ipconfig', 'arp -a', 'nslookup', 'tracert'], benar: 3,
        jelas: '<b>tracert</b> menampilkan setiap router yang dilewati, sehingga jalur baru lewat R3 terlihat.' }
    ],
    m3: [
      { q: 'Di Winbox, static route ditambahkan melalui menu…', opsi: ['IP › Addresses', 'IP › Routes', 'Bridge › Ports', 'System › Identity'], benar: 1,
        jelas: '<b>IP › Routes</b>, tombol tambah (+), lalu isi Dst. Address, Gateway, dan Distance.' },
      { q: 'Gateway rute R1 ke LAN R2 (192.168.12.0/24) lewat link langsung adalah…', opsi: ['192.168.12.1', '10.1.12.1', '10.1.12.2', '192.168.11.1'], benar: 2,
        jelas: 'Gateway adalah IP <b>router tetangga</b> di link yang sama: R2 memakai 10.1.12.2. 10.1.12.1 adalah IP R1 sendiri.' },
      { q: 'Router-id OSPF di setiap router harus…', opsi: ['Unik, berbeda di setiap router', 'Sama di semua router', 'Sama dengan IP LAN', 'Dikosongkan'], benar: 0,
        jelas: 'Router-id adalah identitas router. Router-id yang sama memunculkan <b>duplicate router-id</b> dan neighbor tidak stabil.' },
      { q: 'Area utama (backbone) pada OSPF memiliki area-id…', opsi: ['1.1.1.1', '0.0.0.1', '255.255.255.255', '0.0.0.0'], benar: 3,
        jelas: 'Area backbone adalah <b>area 0 (0.0.0.0)</b>, pusat yang menghubungkan area lain.' },
      { q: 'Jaringan LAN dimasukkan ke interface-template sebagai passive supaya…', opsi: ['LAN tidak diiklankan', 'Jaringannya tetap diiklankan, tetapi tidak mengirim hello ke PC', 'PC mendapat IP otomatis', 'Kecepatan LAN naik'], benar: 1,
        jelas: 'Passive: router lain tetap mengenal LAN tersebut, tetapi tidak ada hello OSPF yang dikirim ke arah PC.' },
      { q: 'Perintah untuk melihat neighbor OSPF di RouterOS v7 adalah…', opsi: ['/routing ospf neighbor print', '/ip neighbor print', '/interface print', '/ip address print'], benar: 0,
        jelas: '<b>/routing ospf neighbor print</b>. Status neighbor yang benar adalah Full.' },
      { q: 'Neighbor OSPF tertahan pada status ExStart/Exchange. Penyebab yang paling mungkin adalah…', opsi: ['Router-id sudah unik', 'Area kedua sisi sama', 'MTU interface kedua sisi berbeda', 'LAN dibuat passive'], benar: 2,
        jelas: 'Neighbor yang macet di ExStart/Exchange biasanya karena <b>MTU berbeda</b>. Samakan MTU kedua sisi.' },
      { q: 'Rute hasil OSPF yang sedang aktif ditandai flag…', opsi: ['AS', 'DAc', 'X', 'DAo'], benar: 3,
        jelas: '<b>DAo</b>: dynamic, active, OSPF. AS = static aktif, DAc = connected aktif, X = dinonaktifkan.' }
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

  /* ============================================================ KOMPONEN BERSAMA P5 */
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

  /* ============================================================ KOMPONEN P7 */
  // Tabel routing tiruan (Flag, Dst. Address, Gateway, Distance, Keterangan). baris: [{f, dst, gw, d, ket, mati, ubah}]
  function tabelRT(el, baris) {
    el.innerHTML = '<thead><tr><th>Flag</th><th>Dst. Address</th><th>Gateway</th><th>Distance</th><th>Keterangan</th></tr></thead><tbody>' + baris.map(function (r, i) {
      return '<tr data-i="' + i + '" class="' + (r.mati ? 'mati' : '') + (r.ubah ? ' ubah' : '') + '"><td class="rt-flag">' + r.f + '</td><td>' + r.dst + '</td><td>' + r.gw + '</td><td>' + r.d + '</td><td class="rt-ket">' + (r.ket || '') + '</td></tr>';
    }).join('') + '</tbody>';
  }
  // Segitiga satu zona (Zona 1): R1, R2, R3, PC1 di LAN R1, PC2 di LAN R2.
  var SEGITIGA = {
    PC1: { x: 8, y: 80, ikon: 'pc', ket: 'LAN R1' }, R1: { x: 24, y: 24, ikon: 'router', ket: '1.1.1.1' }, R2: { x: 76, y: 24, ikon: 'router', ket: '2.2.2.2' },
    R3: { x: 50, y: 70, ikon: 'router', ket: '3.3.3.3' }, PC2: { x: 92, y: 80, ikon: 'pc', ket: 'LAN R2' }
  };
  // Kirim paket bolak-balik: pergi dari R1 lewat daftar router (berakhir di R2) ke PC2, lalu balasan kembali ke PC1.
  function pingBalik(pg, lewat) {
    var pergi = lewat.map(function (x, i) { return i === 0 ? { ke: x, label: 'request', kelas: '' } : { ke: x }; }).concat([{ ke: 'PC2' }]);
    var balik = lewat.slice().reverse().map(function (x, i) { return i === 0 ? { ke: x, label: 'reply', kelas: 'balas' } : { ke: x }; }).concat([{ ke: 'R1' }, { ke: 'PC1' }]);
    return jalur(pg, 'R1', pergi).then(function () { pg.node('PC2').classList.add('sampai'); return jalur(pg, 'PC2', balik); });
  }

  /* ============================================================ BERANDA */
  if (halaman === 'beranda') {
    var p = prog(), d0 = muat();
    var kartuMisi = [
      { id: 'm1', buka: true, mulai: d0.lpm || d0.srtDist || d0.cost || (d0.kuis && d0.kuis.m1) },
      { id: 'm2', buka: !!p.m1, mulai: d0.prediksi || d0.flag || d0.balik || d0.isian || (d0.kuis && d0.kuis.m2) },
      { id: 'm3', buka: !!p.m2, mulai: (d0.wbRute && d0.wbRute.length) || d0.ospf || d0.verif || d0.kasus || (d0.kuis && d0.kuis.m3) }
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

  /* ============================================================ MISI 1: PILIH RUTE TERBAIK */
  if (halaman === 'rute') {
    // A. Longest prefix match
    var RT_A = [
      { f: 'AS', dst: '0.0.0.0/0', gw: '10.1.13.2', d: 1, ket: 'R3, jalan ke internet', ke: 'R3' },
      { f: 'AS', dst: '192.168.0.0/16', gw: '10.1.13.2', d: 1, ket: 'R3', ke: 'R3' },
      { f: 'AS', dst: '192.168.12.0/24', gw: '10.1.12.2', d: 1, ket: 'R2', ke: 'R2' },
      { f: 'DAc', dst: '192.168.11.0/24', gw: 'ether3', d: 0, ket: 'LAN R1 sendiri', ke: 'PC1' }
    ];
    var TUJUAN_A = ['192.168.12.5', '192.168.13.10', '8.8.8.8', '192.168.11.10'];
    function cocokRute(ip, dst) { var x = dst.split('/'); return dalamJaringan(ip, x[0], +x[1]); }
    function pilihRute(ip) {
      var terbaik = -1;
      RT_A.forEach(function (r, i) {
        if (!cocokRute(ip, r.dst)) return;
        if (terbaik < 0) { terbaik = i; return; }
        var pa = +r.dst.split('/')[1], pb = +RT_A[terbaik].dst.split('/')[1];
        if (pa > pb || (pa === pb && r.d < RT_A[terbaik].d)) terbaik = i;
      });
      return terbaik;
    }
    tabelRT($('rt-a'), RT_A);
    $('a-tujuan').innerHTML = TUJUAN_A.map(function (ip) { return '<option value="' + ip + '">Tujuan ' + ip + '</option>'; }).join('');
    var pgA = panggung($('pg-a'), {
      nodes: { PC1: { x: 9, y: 46, ikon: 'pc', ket: '192.168.11.10' }, R1: { x: 40, y: 46, ikon: 'router', ket: 'membaca tabel' },
        R2: { x: 82, y: 18, ikon: 'router', ket: '10.1.12.2' }, R3: { x: 82, y: 70, ikon: 'router', ket: '10.1.13.2' } },
      links: [['PC1', 'R1'], ['R1', 'R2'], ['R1', 'R3']]
    });
    var aJalan = false;
    $('btn-a-kirim').addEventListener('click', function () {
      if (aJalan) return; aJalan = true; pgA.bersih();
      var ip = $('a-tujuan').value, rows = $('rt-a').querySelectorAll('tbody tr'), pk = pgA.paket, cocok = [];
      rows.forEach(function (r) { r.className = ''; });
      pgA.node('R1').classList.add('aktif');
      labelPaket(pk, 'ke ' + ip, ''); letakkan(pk, pgA.titik('R1'));
      var pr = jeda(300);
      RT_A.forEach(function (r, i) {
        pr = pr.then(function () { rows[i].className = 'cek'; return jeda(420); }).then(function () {
          var c = cocokRute(ip, r.dst); if (c) cocok.push(i); rows[i].className = c ? 'cocok' : 'tidak';
        });
      });
      pr.then(function () {
        var i = pilihRute(ip), r = RT_A[i];
        rows[i].className = 'pilih'; labelPaket(pk, r.dst, 'tag10');
        return jeda(450).then(function () { return geser(pk, pgA.titik(r.ke), 750); }).then(function () {
          pgA.node(r.ke).classList.add('sampai'); pk.hidden = true; aJalan = false;
          $('a-info').innerHTML = 'Paket ke <b>' + ip + '</b> cocok dengan ' + cocok.length + ' baris (' + cocok.map(function (k) { return RT_A[k].dst; }).join(', ') + '). Prefix terpanjang adalah <b>' + r.dst +
            '</b>, jadi paket ' + (r.gw === 'ether3' ? 'keluar lewat ether3 langsung ke PC1.' : 'diteruskan ke ' + r.gw + ' (' + r.ke + ').');
        });
      });
    });
    pasangPilihan({ kunci: 'lpm', wadah: 'lpm-soal', tombol: 'btn-cek-lpm', cekEl: 'cek-lpm', tugas: 'm1_prefix', misi: 'm1', kosong: '— pilih baris —',
      petunjuk: 'Cari semua baris yang cocok, lalu pilih yang angka prefix-nya (setelah tanda /) paling besar.', data: [
        { s: 'Paket ke <b>192.168.12.5</b> memakai baris…', o: RT_A.map(function (r) { return r.dst + ' via ' + r.gw; }), b: 2, j: 'tiga baris cocok (/0, /16, /24); /24 paling panjang, jadi diteruskan ke R2.' },
        { s: 'Paket ke <b>192.168.13.10</b> memakai baris…', o: RT_A.map(function (r) { return r.dst + ' via ' + r.gw; }), b: 1, j: 'hanya /0 dan /16 yang cocok (oktet ketiga 13, bukan 12); /16 lebih panjang.' },
        { s: 'Paket ke <b>8.8.8.8</b> memakai baris…', o: RT_A.map(function (r) { return r.dst + ' via ' + r.gw; }), b: 0, j: 'hanya default route 0.0.0.0/0 yang cocok.' },
        { s: 'Paket ke <b>192.168.11.10</b> (PC1) memakai baris…', o: RT_A.map(function (r) { return r.dst + ' via ' + r.gw; }), b: 3, j: '/0, /16, dan rute connected /24 cocok; /24 paling spesifik, jadi paket keluar lewat ether3.' }
      ] });

    // B. Distance: rute mana yang aktif?
    var RUTE_D = [
      { id: 'd1', t: '192.168.12.0/24 · d=1', k: 'static via 10.1.12.2 (R2)', b: 'aktif', j: 'static distance 1 mengalahkan rute distance 2 ke tujuan yang sama.' },
      { id: 'd2', t: '192.168.12.0/24 · d=2', k: 'static via 10.1.13.2 (R3)', b: 'cad', j: 'distance 2 lebih besar, jadi hanya cadangan (floating static).' },
      { id: 'd3', t: '192.168.13.0/24 · d=110', k: 'OSPF via 10.1.13.2', b: 'aktif', j: 'OSPF 110 lebih kecil daripada RIP 120.' },
      { id: 'd4', t: '192.168.13.0/24 · d=120', k: 'RIP via 10.1.12.2', b: 'cad', j: 'RIP 120 kalah dari OSPF 110 untuk tujuan yang sama.' },
      { id: 'd5', t: '10.1.12.0/30 · d=0', k: 'connected di ether1', b: 'aktif', j: 'connected (0) selalu paling dipercaya.' },
      { id: 'd6', t: '10.1.12.0/30 · d=110', k: 'OSPF via 10.1.13.2', b: 'cad', j: 'jaringan ini sudah terhubung langsung (distance 0), jadi rute OSPF-nya tidak dipakai.' },
      { id: 'd7', t: '0.0.0.0/0 · d=1', k: 'static via 10.1.13.2, satu-satunya', b: 'aktif', j: 'tidak ada rute lain ke tujuan ini, jadi rute ini aktif.' }
    ];
    sortir({ kunci: 'srtDist', wadah: 'srt-dist', tombol: 'btn-cek-dist', cekEl: 'cek-dist', tugas: 'm1_distance', misi: 'm1',
      petunjuk: 'Bandingkan dengan rute lain ke tujuan yang sama: distance yang lebih kecil yang aktif.', item: RUTE_D,
      bin: [{ id: 'aktif', t: 'Aktif (flag A)', k: 'dipakai meneruskan paket', kelas: 'bin-aktif' }, { id: 'cad', t: 'Tidak aktif', k: 'cadangan, menunggu', kelas: 'bin-cadangan' }],
      benar: function (it) { return it.b; }, jelas: function (it) { return (it.b === 'aktif' ? 'aktif: ' : 'tidak aktif: ') + it.j; } });

    // C. Cost OSPF
    var SKEN = { 1: { a: 10, b: 10, c: 10 }, 2: { a: 50, b: 10, c: 10 }, 3: { a: 20, b: 10, c: 10 } }; // a = R1–R2, b = R1–R3, c = R3–R2
    var skC = ambil('skC') || 1, cJalan = false, jalurTampil = false, pgC = null;
    function gambarC() {
      var s = SKEN[skC], L = s.a, V = s.b + s.c;
      function kls(pakai) { return jalurTampil && pakai ? 'jalur' : ''; }
      pgC = panggung($('pg-c'), { nodes: SEGITIGA,
        links: [['PC1', 'R1'], ['R1', 'R2', kls(L <= V)], ['R1', 'R3', kls(V <= L)], ['R3', 'R2', kls(V <= L)], ['R2', 'PC2']],
        labels: [{ t: 'cost ' + s.a, x: 50, y: 15, k: 'cost' }, { t: 'cost ' + s.b, x: 33, y: 47, k: 'cost' }, { t: 'cost ' + s.c, x: 67, y: 47, k: 'cost' }] });
      [1, 2, 3].forEach(function (n) { $('btn-c-' + n).setAttribute('aria-pressed', String(n === skC)); });
    }
    [1, 2, 3].forEach(function (n) {
      $('btn-c-' + n).addEventListener('click', function () { if (cJalan) return; skC = n; taruh('skC', n); jalurTampil = false; gambarC(); $('c-info').textContent = ''; });
    });
    $('btn-c-kirim').addEventListener('click', function () {
      if (cJalan) return; cJalan = true; jalurTampil = false; gambarC();
      var s = SKEN[skC], L = s.a, V = s.b + s.c;
      var rute = L < V ? [['R2']] : V < L ? [['R3', 'R2']] : [['R2'], ['R3', 'R2']];
      pgC.node('PC1').classList.add('aktif');
      var pr = Promise.resolve();
      rute.forEach(function (r, n) {
        pr = pr.then(function () {
          var langkah = [{ ke: 'R1', label: rute.length > 1 ? 'paket ' + (n + 1) : 'paket', kelas: n ? 'tag20' : 'tag10' }].concat(r.map(function (x) { return { ke: x }; })).concat([{ ke: 'PC2' }]);
          return jalur(pgC, 'PC1', langkah);
        });
      });
      pr.then(function () {
        jalurTampil = true; gambarC(); pgC.node('PC2').classList.add('sampai'); cJalan = false;
        $('c-info').innerHTML = 'Langsung R1 → R2: cost <b>' + L + '</b> · Lewat R3: ' + s.b + ' + ' + s.c + ' = <b>' + V + '</b>. ' +
          (L < V ? 'Jalur langsung lebih murah.' : V < L ? 'Jalur lewat R3 lebih murah walaupun melewati lebih banyak router.' : 'Total cost sama, jadi OSPF memakai keduanya bergantian (ECMP, flag +).');
      });
    });
    gambarC();
    var JALUR = ['Langsung R1 → R2', 'Lewat R3 (R1 → R3 → R2)', 'Keduanya dipakai bergantian (ECMP)'];
    pasangPilihan({ kunci: 'cost', wadah: 'cost-soal', tombol: 'btn-cek-cost', cekEl: 'cek-cost', tugas: 'm1_cost', misi: 'm1', kosong: '— pilih jalur —',
      petunjuk: 'Jumlahkan cost setiap link di jalur, lalu bandingkan totalnya. Coba skenario yang sama di panggung.', data: [
        { s: '<b>Skenario 1.</b> Cost R1–R2 = 10, R1–R3 = 10, R3–R2 = 10. Jalur OSPF dari R1 ke LAN R2 adalah…', o: JALUR, b: 0, j: 'langsung 10, lewat R3 20. Jalur langsung lebih murah.' },
        { s: '<b>Skenario 2.</b> Cost R1–R2 = 50, R1–R3 = 10, R3–R2 = 10. Jalur OSPF dari R1 ke LAN R2 adalah…', o: JALUR, b: 1, j: 'langsung 50, lewat R3 hanya 20. OSPF memilih total cost, bukan jumlah router.' },
        { s: '<b>Skenario 3.</b> Cost R1–R2 = 20, R1–R3 = 10, R3–R2 = 10. Jalur OSPF dari R1 ke LAN R2 adalah…', o: JALUR, b: 2, j: 'keduanya bernilai 20, jadi dipakai bersama (ECMP).' }
      ] });

    pasangKuis('m1', function () { segarkanSelesai('m1'); });
    segarkanSelesai('m1');
    $('btn-m1-selesai').addEventListener('click', function () { window.location.href = 'putus.html'; });
  }

  /* ============================================================ MISI 2: KABEL PUTUS */
  if (halaman === 'putus') {
    bannerUrut('m1', 'Misi 1', 'rute.html');
    var st2 = ambil('putusSt') || { mode: 'static', putus: false };
    var hitung = false, hitungT = null, pJalan = false, pgP = null;
    var NAMA_MODE = { 'static': 'Static saja', 'float': 'Static + floating', ospf: 'OSPF' };
    function barisR1() {
      var m = st2.mode, pt = st2.putus, b = [];
      b.push({ f: pt ? 'Dc' : 'DAc', dst: '10.1.12.0/30', gw: 'ether1', d: 0, ket: pt ? 'ether1 putus' : 'link ke R2', mati: pt });
      b.push({ f: 'DAc', dst: '10.1.13.0/30', gw: 'ether2', d: 0, ket: 'link ke R3' });
      b.push({ f: 'DAc', dst: '192.168.11.0/24', gw: 'ether3', d: 0, ket: 'LAN R1' });
      if (m === 'ospf') {
        if (hitung) b.push({ f: 'Do', dst: '192.168.12.0/24', gw: '…', d: 110, ket: 'OSPF menghitung ulang…', mati: true });
        else b.push({ f: 'DAo', dst: '192.168.12.0/24', gw: pt ? '10.1.13.2' : '10.1.12.2', d: 110, ket: pt ? 'lewat R3, cost 20' : 'langsung ke R2, cost 10', ubah: pt });
        b.push({ f: 'DAo', dst: '192.168.13.0/24', gw: '10.1.13.2', d: 110, ket: 'langsung ke R3, cost 10' });
      } else {
        b.push({ f: pt ? 'S' : 'AS', dst: '192.168.12.0/24', gw: '10.1.12.2', d: 1, ket: pt ? 'gateway tidak terjangkau' : 'rute utama ke LAN R2', mati: pt });
        if (m === 'float') b.push({ f: pt ? 'AS' : 'S', dst: '192.168.12.0/24', gw: '10.1.13.2', d: 2, ket: pt ? 'cadangan, sekarang dipakai' : 'cadangan, menunggu', mati: !pt, ubah: pt });
        b.push({ f: 'AS', dst: '192.168.13.0/24', gw: '10.1.13.2', d: 1, ket: 'rute utama ke LAN R3' });
        if (m === 'float') b.push({ f: 'S', dst: '192.168.13.0/24', gw: '10.1.12.2', d: 2, ket: pt ? 'cadangan, gateway tidak terjangkau' : 'cadangan, menunggu', mati: true });
      }
      return b;
    }
    // Tabel, lampu, dan tombol saja (panggung tidak digambar ulang, supaya animasi paket tidak terputus).
    function tabelP() {
      tabelRT($('rt-putus'), barisR1());
      var l = $('putus-lampu');
      l.className = 'lampu ' + (hitung ? 'kuning' : st2.putus ? 'mati' : 'hidup');
      l.textContent = NAMA_MODE[st2.mode] + ' · ' + (hitung ? 'menghitung ulang' : st2.putus ? 'kabel R1–R2 putus' : 'semua link normal');
      $('btn-kabel').textContent = st2.putus ? 'Sambung lagi kabel R1–R2' : 'Putuskan kabel R1–R2';
      $('btn-kabel').className = 'btn ' + (st2.putus ? 'btn-secondary' : 'btn-danger');
      ['static', 'float', 'ospf'].forEach(function (m) { $('btn-mode-' + m).setAttribute('aria-pressed', String(st2.mode === m)); });
    }
    function gambarP() {
      pgP = panggung($('pg-putus'), { nodes: SEGITIGA,
        links: [['PC1', 'R1'], ['R1', 'R2', st2.putus ? 'putus' : ''], ['R1', 'R3'], ['R3', 'R2'], ['R2', 'PC2']],
        labels: [{ t: st2.putus ? 'kabel putus' : 'ether1 · 10.1.12.0/30', x: 50, y: 15, k: st2.putus ? 'label-putus' : '' }, { t: '10.1.13.0/30', x: 33, y: 47 }, { t: '10.1.23.0/30', x: 67, y: 47 }] });
      tabelP();
    }
    function mulaiHitung() {
      clearTimeout(hitungT); hitung = st2.mode === 'ospf';
      if (hitung) hitungT = setTimeout(function () { hitung = false; tabelP(); }, 1800);
    }
    ['static', 'float', 'ospf'].forEach(function (m) {
      $('btn-mode-' + m).addEventListener('click', function () {
        if (pJalan) return; st2.mode = m; taruh('putusSt', st2); clearTimeout(hitungT); hitung = false; gambarP();
        $('putus-info').textContent = 'Mode: ' + NAMA_MODE[m] + '. ' + (m === 'ospf' ? 'Rute ke LAN lain dipelajari otomatis dari neighbor.' : m === 'float' ? 'Ada rute cadangan distance 2 lewat router ketiga.' : 'Hanya rute utama distance 1, tanpa cadangan.');
      });
    });
    $('btn-kabel').addEventListener('click', function () {
      if (pJalan) return; st2.putus = !st2.putus; taruh('putusSt', st2); mulaiHitung(); gambarP();
      $('putus-info').textContent = st2.putus ? 'Kabel R1–R2 putus. Perhatikan baris tabel routing R1 yang berubah, lalu jalankan ping.' : 'Kabel R1–R2 tersambung lagi.' + (st2.mode === 'ospf' ? ' OSPF kembali memilih jalur langsung (cost 10).' : '');
    });
    $('btn-ping2').addEventListener('click', function () {
      if (pJalan) return; pJalan = true; pgP.bersih();
      var m = st2.mode, pt = st2.putus, pk = pgP.paket, info = '';
      pgP.node('PC1').classList.add('aktif');
      var pr = jalur(pgP, 'PC1', [{ ke: 'R1', label: 'request', kelas: '' }]);
      if (!pt) {
        pr = pr.then(function () { return pingBalik(pgP, ['R2']); }).then(function () {
          info = 'Reply from 192.168.12.10. Paket lewat kabel langsung R1–R2 ' + (m === 'ospf' ? '(cost 10, lebih kecil daripada 20 lewat R3).' : 'sesuai rute distance 1.');
        });
      } else if (m === 'static') {
        pr = pr.then(function () { labelPaket(pk, 'tidak ada rute aktif', 'gagal'); return jeda(1000); }).then(function () {
          pgP.node('R1').classList.add('gagal');
          info = 'Rute ke 192.168.12.0/24 lewat 10.1.12.2 tidak aktif karena ether1 putus, dan tidak ada rute lain. Ping gagal terus sampai admin mengubah rute atau kabel disambung lagi.';
        });
      } else if (m === 'float') {
        pr = pr.then(function () { return pingBalik(pgP, ['R3', 'R2']); }).then(function () {
          info = 'Rute distance 1 tidak aktif, jadi rute cadangan distance 2 lewat 10.1.13.2 (R3) dipakai. Balasan juga lewat R3 karena R2 punya rute cadangan ke LAN R1.';
        });
      } else {
        pr = pr.then(function () {
          if (!hitung) return;
          labelPaket(pk, 'menunggu konvergensi…', 'gagal');
          return jeda(1300).then(function () { clearTimeout(hitungT); hitung = false; tabelP(); });
        }).then(function () { return pingBalik(pgP, ['R3', 'R2']); }).then(function () {
          info = 'Beberapa ping hilang selama OSPF menghitung ulang (konvergensi). Setelah itu rute OSPF ke LAN R2 berpindah ke gateway 10.1.13.2 (R3, cost 20) tanpa diubah manual.';
        });
      }
      pr.then(function () { pk.hidden = true; pJalan = false; $('putus-info').textContent = info; });
    });
    gambarP();
    var AKIBAT = ['Gagal terus sampai admin mengubah rute', 'Pindah ke rute distance 2 lewat R3', 'Beberapa ping hilang, lalu OSPF otomatis lewat R3', 'Kembali lewat jalur langsung R1–R2', 'Tetap lewat kabel R1–R2 yang putus'];
    pasangPilihan({ kunci: 'prediksi', wadah: 'prediksi-soal', tombol: 'btn-cek-prediksi', cekEl: 'cek-prediksi', tugas: 'm2_putus', misi: 'm2', kosong: '— pilih yang terjadi —',
      petunjuk: 'Coba keadaan yang sama di panggung: pilih jenis routing, putuskan kabel, lalu ping.', data: [
        { s: '<b>Static saja</b>, kabel R1–R2 putus. Ping PC1 ke PC2…', o: AKIBAT, b: 0, j: 'rute statis tidak bisa mencari jalan lain sendiri.' },
        { s: '<b>Static + floating</b>, kabel R1–R2 putus. Ping PC1 ke PC2…', o: AKIBAT, b: 1, j: 'rute distance 1 tidak aktif, rute cadangan distance 2 lewat R3 mengambil alih.' },
        { s: '<b>OSPF</b>, kabel R1–R2 putus. Ping PC1 ke PC2…', o: AKIBAT, b: 2, j: 'OSPF menghitung ulang jalur; beberapa ping hilang selama konvergensi.' },
        { s: '<b>OSPF</b>, kabel R1–R2 disambung lagi. Ping PC1 ke PC2…', o: AKIBAT, b: 3, j: 'neighbor R1–R2 terbentuk lagi dan jalur langsung (cost 10) kembali dipakai.' }
      ] });

    // B. Status tabel routing setelah kabel putus (mode floating)
    var STATUS = ['Aktif (flag A)', 'Tidak aktif'];
    pasangPilihan({ kunci: 'flag', wadah: 'flag-soal', tombol: 'btn-cek-flag', cekEl: 'cek-flag', tugas: 'm2_tabel', misi: 'm2', kosong: '— pilih status —',
      petunjuk: 'Rute yang gateway-nya lewat ether1 tidak bisa dipakai. Dari rute yang tersisa, distance terkecil yang aktif.', data: [
        { s: '<code>10.1.12.0/30</code> · connected di ether1', o: STATUS, b: 1, j: 'ether1 putus, jadi rute connected-nya ikut tidak aktif.' },
        { s: '<code>10.1.13.0/30</code> · connected di ether2', o: STATUS, b: 0, j: 'link ke R3 masih normal.' },
        { s: '<code>192.168.11.0/24</code> · connected di ether3', o: STATUS, b: 0, j: 'LAN R1 tidak terpengaruh.' },
        { s: '<code>192.168.12.0/24</code> · gateway 10.1.12.2 · distance 1', o: STATUS, b: 1, j: 'gateway 10.1.12.2 tidak terjangkau karena ether1 putus.' },
        { s: '<code>192.168.12.0/24</code> · gateway 10.1.13.2 · distance 2', o: STATUS, b: 0, j: 'rute utama hilang, jadi cadangan distance 2 aktif.' },
        { s: '<code>192.168.13.0/24</code> · gateway 10.1.13.2 · distance 1', o: STATUS, b: 0, j: 'rute utama ke LAN R3 tetap normal.' },
        { s: '<code>192.168.13.0/24</code> · gateway 10.1.12.2 · distance 2', o: STATUS, b: 1, j: 'gateway-nya lewat ether1 yang putus, dan masih kalah dari distance 1.' }
      ] });

    // C. Rute pergi dan balik
    pasangPilihan({ kunci: 'balik', wadah: 'balik-soal', tombol: 'btn-cek-balik', cekEl: 'cek-balik', tugas: 'm2_balik', misi: 'm2', kosong: '— pilih jawaban —',
      petunjuk: 'Ikuti paketnya router demi router: setiap router harus tahu jalan ke tujuan, dan router tujuan harus tahu jalan pulang.', data: [
        { s: 'Kabel R1–R2 putus dan R1 memakai rute cadangan lewat R3. Agar paket PC1 → PC2 diteruskan, R3 harus punya rute ke…', o: ['LAN R1 (192.168.11.0/24)', 'LAN R2 (192.168.12.0/24)', 'Tidak perlu rute apa pun', 'Hanya 10.1.13.0/30'], b: 1, j: 'R3 berada di tengah jalur, jadi harus tahu jalan ke LAN R2.' },
        { s: 'Balasan PC2 → PC1 juga tidak bisa lewat kabel yang putus. R2 harus memakai rute ke LAN R1 lewat gateway…', o: ['10.1.12.1 (R1 langsung)', '10.1.23.2 (R3)', '192.168.12.1', 'Tidak perlu rute balik'], b: 1, j: 'R2 butuh rute cadangan ke 192.168.11.0/24 lewat R3 (10.1.23.2).' },
        { s: 'Semua kabel normal. Ping PC1 ke PC3 gagal, padahal R1 punya rute aktif ke 192.168.13.0/24. Yang paling dulu diperiksa…', o: ['Rute balik di R3 ke 192.168.11.0/24', 'Kabel LAN di PC1', 'DNS server', 'Password Winbox'], b: 0, j: 'request sampai ke PC3, tetapi balasannya butuh rute balik di R3.' }
      ] });

    // D. Isian singkat
    isian({ kunci: 'isian', wadah: 'isian-soal', tombol: 'btn-cek-isian', cekEl: 'cek-isian', tugas: 'm2_isian', misi: 'm2', data: [
      { s: 'Distance bawaan static route di MikroTik adalah …', terima: ['1', 'satu'], ph: 'angka', j: 'Static route distance 1.' },
      { s: 'Rute cadangan (floating static) pada praktik memakai distance …', terima: ['2', 'dua'], ph: 'angka', j: 'Distance 2, lebih besar dari rute utama.' },
      { s: 'Perintah terminal untuk menampilkan tabel routing: /ip route …', terima: ['print', '/ip route print', 'ip route print'], ph: '…', j: '/ip route print.' },
      { s: 'Keadaan ketika semua router sudah memiliki informasi routing yang sama setelah terjadi perubahan disebut …', terima: ['konvergensi', 'konvergen', 'convergence'], j: 'Konvergensi.' }
    ] });

    pasangKuis('m2', function () { segarkanSelesai('m2'); });
    segarkanSelesai('m2');
    $('btn-m2-selesai').addEventListener('click', function () { window.location.href = 'winbox.html'; });
  }

  /* ============================================================ MISI 3: IP ROUTES DAN OSPF DI WINBOX */
  if (halaman === 'winbox') {
    bannerUrut('m2', 'Misi 2', 'putus.html');
    // A. IP › Routes
    var CONN = [{ dst: '10.1.12.0/30', gw: 'ether1' }, { dst: '10.1.13.0/30', gw: 'ether2' }, { dst: '192.168.11.0/24', gw: 'ether3' }];
    var HARUS_RT = [
      { dst: '192.168.12.0/24', gw: '10.1.12.2', d: 1, nama: 'rute utama ke LAN R2 lewat R2 (10.1.12.2)' },
      { dst: '192.168.13.0/24', gw: '10.1.13.2', d: 1, nama: 'rute utama ke LAN R3 lewat R3 (10.1.13.2)' },
      { dst: '192.168.12.0/24', gw: '10.1.13.2', d: 2, nama: 'rute cadangan ke LAN R2 lewat R3 (10.1.13.2)' },
      { dst: '192.168.13.0/24', gw: '10.1.12.2', d: 2, nama: 'rute cadangan ke LAN R3 lewat R2 (10.1.12.2)' }
    ];
    var rute = ambil('wbRute') || [], dipilihRt = -1, staticMati = !!ambil('staticMati');
    function renderRute() {
      var ospfOk = !!prog().m3_ospf, h = '<thead><tr><th></th><th>Dst. Address</th><th>Gateway</th><th>Distance</th></tr></thead><tbody>';
      CONN.forEach(function (c) { h += '<tr><td>DAc</td><td>' + c.dst + '</td><td>' + c.gw + '</td><td>0</td></tr>'; });
      rute.forEach(function (r, i) {
        var utama = !rute.some(function (x) { return x.dst === r.dst && x.d < r.d; });
        var f = staticMati ? 'XS' : (utama ? 'AS' : 'S');
        h += '<tr data-i="' + i + '" class="' + (i === dipilihRt ? 'dipilih' : '') + (staticMati || !utama ? ' nonaktif' : '') + '"><td>' + f + '</td><td>' + esc(r.dst) + '</td><td>' + esc(r.gw) + '</td><td>' + r.d + '</td></tr>';
      });
      if (ospfOk) {
        var aktifStatic = function (dst) { return !staticMati && rute.some(function (x) { return x.dst === dst; }); };
        [['192.168.12.0/24', '10.1.12.2'], ['192.168.13.0/24', '10.1.13.2']].forEach(function (o) {
          h += '<tr class="' + (aktifStatic(o[0]) ? 'nonaktif' : '') + '"><td>' + (aktifStatic(o[0]) ? 'Do' : 'DAo') + '</td><td>' + o[0] + '</td><td>' + o[1] + '</td><td>110</td></tr>';
        });
      }
      if (!rute.length) h += '<tr class="kosong"><td colspan="4">Belum ada static route. Tekan + untuk menambah.</td></tr>';
      $('wb-rute').innerHTML = h + '</tbody>';
      $('btn-rt-hapus').disabled = dipilihRt < 0;
      $('rt-status').textContent = (CONN.length + rute.length + (ospfOk ? 2 : 0)) + ' items' + (staticMati && rute.length ? ' · static route dinonaktifkan (flag X)' : '');
    }
    $('wb-rute').addEventListener('click', function (e) {
      var tr = e.target.closest('tr[data-i]'); if (!tr) return;
      var i = +tr.getAttribute('data-i'); dipilihRt = dipilihRt === i ? -1 : i; renderRute();
    });
    $('btn-rt-hapus').addEventListener('click', function () {
      if (dipilihRt < 0) return; rute.splice(dipilihRt, 1); dipilihRt = -1; taruh('wbRute', rute); renderRute();
    });
    $('btn-rt-tambah').addEventListener('click', function () {
      $('rt-dst').value = ''; $('rt-gw').value = ''; $('rt-dist').value = '1'; $('rt-galat').textContent = '';
      $('dlg-rute').hidden = false; $('wb-rute-win').classList.add('ada-dialog'); $('rt-dst').focus();
    });
    function tutupDialog() { $('dlg-rute').hidden = true; $('wb-rute-win').classList.remove('ada-dialog'); }
    $('btn-rt-batal').addEventListener('click', tutupDialog);
    function cekCIDR(s) {
      var x = String(s || '').trim().split('/');
      if (x.length !== 2 || !/^\d{1,2}$/.test(x[1]) || +x[1] > 32) return { galat: 'Dst. Address ditulis lengkap dengan prefix, misalnya 192.168.12.0/24.' };
      var a = alasanTidakValid(x[0]); if (a) return { galat: 'Dst. Address tidak valid. ' + a };
      var p = +x[1], blok = Math.pow(2, 32 - p), n = ipKeInt(x[0].trim());
      if (n % blok !== 0) return { galat: 'Dst. Address harus alamat network. Untuk /' + p + ', tulis ' + intKeIP(n - n % blok) + '/' + p + '.' };
      return { dst: intKeIP(n) + '/' + p };
    }
    $('btn-rt-ok').addEventListener('click', function () {
      var c = cekCIDR($('rt-dst').value), gw = $('rt-gw').value.trim(), ds = $('rt-dist').value.trim(), g = '';
      if (c.galat) g = c.galat;
      else if (CONN.some(function (x) { return x.dst === c.dst; })) g = c.dst + ' sudah terhubung langsung ke R1 (connected), tidak perlu static route.';
      else if (alasanTidakValid(gw)) g = 'Gateway tidak valid. ' + alasanTidakValid(gw);
      else if (samaIP(gw, '10.1.12.1') || samaIP(gw, '10.1.13.1') || samaIP(gw, '192.168.11.1')) g = gw + ' adalah IP R1 sendiri. Gateway diisi IP router tetangga.';
      else if (!dalamJaringan(gw, '10.1.12.0', 30) && !dalamJaringan(gw, '10.1.13.0', 30)) g = 'Gateway ' + gw + ' tidak terhubung langsung ke R1. Pakai IP tetangga di link: 10.1.12.2 (R2) atau 10.1.13.2 (R3).';
      else if (parseIP(gw)[3] % 4 === 0 || parseIP(gw)[3] % 4 === 3) g = gw + ' adalah alamat network/broadcast link /30, bukan IP router.';
      else if (!/^\d{1,3}$/.test(ds) || +ds < 1 || +ds > 255) g = 'Distance diisi angka 1–255.';
      else if (rute.some(function (x) { return x.dst === c.dst && samaIP(x.gw, gw); })) g = 'Rute ke ' + c.dst + ' lewat ' + gw + ' sudah ada. Hapus yang lama jika ingin mengubah distance.';
      else if (rute.length >= 8) g = 'Daftar rute sudah penuh. Hapus rute yang tidak perlu.';
      if (g) { $('rt-galat').textContent = g; return; }
      rute.push({ dst: c.dst, gw: intKeIP(ipKeInt(gw)), d: +ds }); taruh('wbRute', rute);
      tutupDialog(); renderRute();
    });
    function cekRt(diam) {
      var c = [], ok = true;
      HARUS_RT.forEach(function (h) {
        var r = rute.filter(function (x) { return x.dst === h.dst && x.gw === h.gw; })[0];
        if (!r) { ok = false; c.push(['err', 'Belum ada ' + h.nama + (h.d === 2 ? ' dengan distance 2' : '') + '.']); }
        else if (r.d !== h.d) { ok = false; c.push(['err', '<b>' + h.dst + ' via ' + h.gw + '</b>: distance ' + r.d + ' belum tepat. ' + (h.d === 1 ? 'Rute utama memakai distance 1.' : 'Rute cadangan harus lebih besar dari rute utama: pakai distance 2.')]); }
        else c.push(['ok', '<b>' + h.dst + ' via ' + h.gw + '</b>, distance ' + h.d + ': ' + h.nama + '.']);
      });
      rute.forEach(function (r) {
        if (HARUS_RT.some(function (h) { return h.dst === r.dst && h.gw === r.gw; })) return;
        ok = false;
        c.push(['err', '<b>' + esc(r.dst) + ' via ' + esc(r.gw) + '</b> tidak dibutuhkan. ' + (r.dst === '192.168.12.0/24' || r.dst === '192.168.13.0/24' ? 'Gateway-nya tidak sesuai rancangan.' : 'R1 hanya butuh rute ke LAN R2 dan LAN R3.') + ' Pilih barisnya lalu tekan −.']);
      });
      if (ok && !prog().m3_static) setProg({ m3_static: true });
      if (ok || !diam) isiCek($('cek-rt'), c);
      segarkanSelesai('m3');
    }
    $('btn-cek-rt').addEventListener('click', function () { cekRt(false); });

    // B. Routing › OSPF
    var TPL = [{ net: '10.1.12.0/30', ket: 'link ke R2 (ether1)', link: true, ke: 'R2' }, { net: '10.1.13.0/30', ket: 'link ke R3 (ether2)', link: true, ke: 'R3' }, { net: '192.168.11.0/24', ket: 'LAN R1 (ether3)', link: false }];
    var ospfS = ambil('ospf') || { rid: '', area: '', t: [false, false, false], ps: [false, false, false] };
    $('ospf-rid').value = ospfS.rid || ''; $('ospf-area').value = ospfS.area || '';
    $('wb-tpl').innerHTML = '<thead><tr><th>Networks</th><th>Ikut</th><th>Passive</th></tr></thead><tbody>' + TPL.map(function (x, i) {
      return '<tr><td>' + x.net + '<br><small class="wb-ket">' + x.ket + '</small></td>' +
        '<td><label class="wb-cek-baris" for="tpl-' + i + '"><input type="checkbox" id="tpl-' + i + '"' + (ospfS.t[i] ? ' checked' : '') + '><span class="sr-only">' + x.net + ' ikut OSPF</span></label></td>' +
        '<td><label class="wb-cek-baris" for="pas-' + i + '"><input type="checkbox" id="pas-' + i + '"' + (ospfS.ps[i] ? ' checked' : '') + '><span class="sr-only">' + x.net + ' passive</span></label></td></tr>';
    }).join('') + '</tbody>';
    function lampuStatic() {
      $('static-lampu').className = 'lampu ' + (staticMati ? 'mati' : 'hidup');
      $('static-lampu').textContent = staticMati ? 'Static route nonaktif' : 'Static route aktif';
      $('btn-static').textContent = staticMati ? 'Aktifkan lagi static route' : 'Nonaktifkan semua static route';
    }
    $('btn-static').addEventListener('click', function () { staticMati = !staticMati; taruh('staticMati', staticMati); lampuStatic(); renderRute(); });
    function tampilOspf() {
      $('ospf-hasil').hidden = false;
      $('ospf-hasil').innerHTML = '<p class="kolom-judul">Beberapa detik kemudian…</p><pre class="cmd">[admin@R1] &gt; /routing ospf neighbor print\n 0 address=10.1.12.2 router-id=2.2.2.2 state="Full"\n 1 address=10.1.13.2 router-id=3.3.3.3 state="Full"</pre>';
    }
    function cekOspf(diam) {
      var rid = $('ospf-rid').value.trim(), area = $('ospf-area').value.trim(), c = [], ok = true;
      var t = TPL.map(function (x, i) { return $('tpl-' + i).checked; }), ps = TPL.map(function (x, i) { return $('pas-' + i).checked; });
      var a = alasanTidakValid(rid);
      if (a) { ok = false; c.push(['err', 'Router ID: ' + a + ' Router ID ditulis seperti alamat IPv4.']); }
      else if (samaIP(rid, '2.2.2.2') || samaIP(rid, '3.3.3.3')) { ok = false; c.push(['err', 'Router ID ' + esc(rid) + ' sudah dipakai ' + (samaIP(rid, '2.2.2.2') ? 'R2' : 'R3') + '. Router-id ganda memunculkan peringatan duplicate router-id dan neighbor tidak stabil.']); }
      else if (!samaIP(rid, '1.1.1.1')) { ok = false; c.push(['err', 'Pakai Router ID sesuai kartu peta alamat zona: R1 = 1.1.1.1.']); }
      else c.push(['ok', 'Router ID 1.1.1.1 unik di zona.']);
      if (!(samaIP(area, '0.0.0.0') || area === '0')) { ok = false; c.push(['err', area ? 'Area ID ' + esc(area) + ' berbeda dengan R2 dan R3 (backbone 0.0.0.0). Area kedua sisi link harus sama.' : 'Area ID masih kosong. Area backbone adalah 0.0.0.0.']); }
      else c.push(['ok', 'Area backbone 0.0.0.0, sama dengan R2 dan R3.']);
      TPL.forEach(function (x, i) {
        if (!t[i]) { ok = false; c.push(['err', '<b>' + x.net + '</b> belum ikut OSPF. ' + (x.link ? 'Tanpa network ini, hello tidak dikirim ke ' + x.ke + ' dan neighbor tidak terbentuk.' : 'LAN R1 tidak diiklankan, jadi R2 dan R3 tidak tahu jalan ke PC1.')]); }
        else if (x.link && ps[i]) { ok = false; c.push(['err', '<b>' + x.net + '</b> dibuat passive. Interface passive tidak mengirim hello, jadi neighbor dengan ' + x.ke + ' tidak terbentuk.']); }
        else if (!x.link && !ps[i]) { ok = false; c.push(['err', '<b>' + x.net + '</b> sebaiknya passive: LAN tetap diiklankan, tetapi hello tidak dikirim ke PC.']); }
        else c.push(['ok', '<b>' + x.net + '</b>: ' + (x.link ? 'ikut OSPF dan mengirim hello ke ' + x.ke + '.' : 'ikut OSPF sebagai passive.')]);
      });
      if (!staticMati) { ok = false; c.push(['err', 'Static route distance 1 masih aktif dan akan mengalahkan rute OSPF (distance 110). Tekan <b>Nonaktifkan semua static route</b> dulu.']); }
      if (ok) { c.push(['info', 'OSPF aktif. Neighbor 2.2.2.2 dan 3.3.3.3 berstatus Full, rute DAo muncul di IP › Routes.']); if (!prog().m3_ospf) setProg({ m3_ospf: true }); tampilOspf(); }
      if (ok || !diam) isiCek($('cek-ospf'), c);
      segarkanSelesai('m3'); renderRute();
    }
    $('btn-ospf').addEventListener('click', function () {
      taruh('ospf', { rid: $('ospf-rid').value.trim(), area: $('ospf-area').value.trim(), t: TPL.map(function (x, i) { return $('tpl-' + i).checked; }), ps: TPL.map(function (x, i) { return $('pas-' + i).checked; }) });
      cekOspf(false);
    });
    lampuStatic(); renderRute();
    if (prog().m3_static) cekRt(true);
    if (prog().m3_ospf) cekOspf(true);

    // C. Membaca hasil verifikasi
    isian({ kunci: 'verif', wadah: 'verif-soal', tombol: 'btn-cek-verif', cekEl: 'cek-verif', tugas: 'm3_verif', misi: 'm3', data: [
      { s: 'Berapa neighbor OSPF yang dimiliki R1?', terima: ['2', 'dua'], ph: 'angka', j: 'Dua neighbor: R2 (2.2.2.2) dan R3 (3.3.3.3).' },
      { s: 'Status neighbor yang menandakan OSPF berjalan normal adalah …', terima: ['Full', 'state=Full', 'state="Full"'], j: 'Full.' },
      { s: 'Gateway yang dipakai R1 menuju LAN R3 (192.168.13.0/24) adalah …', terima: ['10.1.13.2'], ph: '10.1.…', j: '10.1.13.2, IP R3 di link R1–R3.' },
      { s: 'Distance rute hasil OSPF adalah …', terima: ['110'], ph: 'angka', j: '110, distance bawaan OSPF di MikroTik.' }
    ] });

    // D. Kasus troubleshooting
    pasangPilihan({ kunci: 'kasus', wadah: 'kasus', tombol: 'btn-cek-kasus', cekEl: 'cek-kasus', tugas: 'm3_kasus', misi: 'm3', kosong: '— pilih penyebab —',
      petunjuk: 'Ikuti SOP: kabel dan interface, IP, ping tetangga, tabel routing (pergi dan balik), lalu neighbor, template, router-id, dan MTU.', data: [
        { s: 'Routing statis. Ping PC1 ke PC3 gagal, padahal di R1 rute ke 192.168.13.0/24 berflag AS.', o: ['Kabel LAN PC1 putus', 'R3 tidak memiliki rute balik ke LAN R1', 'Router-id R1 salah', 'MTU berbeda'], b: 1, j: 'Request sampai, tetapi R3 tidak tahu jalan pulang ke 192.168.11.0/24.' },
        { s: 'Neighbor R1–R2 tidak muncul. Di R2, interface-template berisi networks=10.1.21.0/30.', o: ['Network pada interface-template R2 tidak sesuai alamat link', 'LAN R2 dibuat passive', 'Static route sudah dinonaktifkan', 'Distance OSPF 110'], b: 0, j: 'Link R1–R2 adalah 10.1.12.0/30. Template yang salah membuat ether1 R2 tidak mengirim hello.' },
        { s: 'Neighbor R1–R2 tertahan pada status ExStart/Exchange dan tidak pernah Full.', o: ['Area ID berbeda', 'Router-id unik', 'Kabel di port yang salah', 'MTU interface kedua sisi berbeda'], b: 3, j: 'MTU yang tidak sama membuat pertukaran database macet. Samakan MTU kedua sisi.' },
        { s: 'Neighbor Full, tetapi tabel R1 menampilkan rute ke LAN R2 berflag AS (static), bukan DAo.', o: ['OSPF belum dipasang di R2', 'LAN R1 dibuat passive', 'Static route lama distance 1 masih aktif dan mengalahkan OSPF', 'Router-id 1.1.1.1 terlalu kecil'], b: 2, j: 'Static (1) lebih dipercaya daripada OSPF (110). Nonaktifkan static atau naikkan distance-nya di atas 110.' }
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
      ['Misi 1 · Tugas pilih rute terbaik (' + s.m1.nTugas + '/3)', s.m1.tugas + ' / ' + s.m1.maksTugas],
      ['Misi 1 · Kuis (' + s.m1.benar + '/5 benar × 3)', s.m1.kuis + ' / ' + s.m1.maksKuis],
      ['Misi 2 · Tugas kabel putus (' + s.m2.nTugas + '/4)', s.m2.tugas + ' / ' + s.m2.maksTugas],
      ['Misi 2 · Kuis (' + s.m2.benar + '/5 benar × 2)', s.m2.kuis + ' / ' + s.m2.maksKuis],
      ['Misi 3 · Tugas IP Routes dan OSPF (' + s.m3.nTugas + '/4)', s.m3.tugas + ' / ' + s.m3.maksTugas],
      ['Misi 3 · Kuis (' + s.m3.benar + '/5 benar × 4)', s.m3.kuis + ' / ' + s.m3.maksKuis]
    ];
    var ul = $('result-breakdown');
    baris.forEach(function (b) { var li = document.createElement('li'); li.innerHTML = '<span>' + esc(b[0]) + '</span><span class="result-value">' + b[1] + '</span>'; ul.appendChild(li); });
    var HAL = { m1: ['Misi 1', 'rute.html'], m2: ['Misi 2', 'putus.html'], m3: ['Misi 3', 'winbox.html'] };
    ['m1', 'm2', 'm3'].forEach(function (m) {
      if (ph[m] && s[m].tugas === s[m].maksTugas && s[m].benar === 5) return;
      var li = document.createElement('li'); li.className = 'saran';
      li.innerHTML = '<span>' + (ph[m] ? 'Mau skor penuh? Ulangi kuis ' + HAL[m][0] + '.' : HAL[m][0] + ' belum selesai.') + '</span><a class="btn btn-ghost" href="' + HAL[m][1] + '">Ke ' + HAL[m][0] + '</a>';
      ul.appendChild(li);
    });
  }
});
