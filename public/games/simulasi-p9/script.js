/* Mikronet — Simulasi Pertemuan 9 (multi-halaman): Perencanaan Jaringan dan Topologi.
   Misi 1: Susun Topologi · Misi 2: Hemat Alamat (VLSM) · Misi 3: Bandwidth, Perangkat, dan RAB.
   Teknik DMI yang dipakai:
   (1) Navigasi tombol & halaman: beranda → topologi.html → vlsm.html → anggaran.html → hasil.html, misi terbuka berurutan.
   (2) Objek interaktif beranimasi: Misi 1 panggung topologi (broadcast bergerak sesuai topologi yang dipilih),
       Misi 2 peta alamat /22 (blok subnet tumbuh dan bayangan subnet mengikuti ketikan), Misi 3 meter bandwidth dan meter anggaran.
   (3) Seret & lepas (sortir): Misi 1 perangkat ke lapisan topologi, Misi 2 kebutuhan host ke prefix.
   (4) Kuis pilihan ganda (pasangKuis): 5 soal acak di setiap misi.
   (5) Kuis isian singkat (isian): Misi 2 bagian D.
   Skor akhir dilaporkan ke MIKRO-NET: parent.postMessage({type:'mikronet:hasil', skor, skorMaks:100}, '*'). */
document.addEventListener('DOMContentLoaded', function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };
  var halaman = document.body.getAttribute('data-halaman') || '';

  /* ---------- Penyimpanan ----------
     Di dalam iframe bersandbox, localStorage tidak dipakai. Progres disimpan di window.name (bertahan antarhalaman
     dalam satu iframe), dengan localStorage sebagai cadangan bila game dibuka langsung di browser. */
  var KUNCI = 'mikronet_p9_v1';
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
    m1: ['m1_langkah', 'm1_lapis', 'm1_topo'],
    m2: ['m2_prefix', 'm2_tabel', 'm2_silang', 'm2_isian'],
    m3: ['m3_bw', 'm3_perangkat', 'm3_rab', 'm3_validasi']
  };
  var NAMA_TUGAS = {
    m1_langkah: 'langkah perencanaan', m1_lapis: 'perangkat ke lapisan', m1_topo: 'pilih topologi',
    m2_prefix: 'prefix tiap segmen', m2_tabel: 'tabel VLSM', m2_silang: 'pemeriksaan silang', m2_isian: 'isian singkat',
    m3_bw: 'estimasi bandwidth', m3_perangkat: 'pilih perangkat', m3_rab: 'RAB sesuai anggaran', m3_validasi: 'validasi Packet Tracer'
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
      { q: 'Perencanaan jaringan dengan pendekatan top-down dimulai dari…', opsi: ['Memilih merek perangkat', 'Kebutuhan pengguna dan organisasi', 'Memasang kabel', 'Mengonfigurasi router'], benar: 1,
        jelas: 'Top-down berarti mulai dari <b>kebutuhan pengguna</b>, baru turun ke teknologi dan perangkat.' },
      { q: 'Lapisan yang menjadi titik sambung perangkat pengguna ke jaringan adalah…', opsi: ['Core', 'Distribution', 'Access', 'Tepi (edge)'], benar: 2,
        jelas: 'Lapisan <b>access</b> berisi switch akses dan access point tempat PC, kamera, dan laptop tersambung.' },
      { q: 'Collapsed core berarti…', opsi: ['Lapisan core dan distribution digabung dalam satu switch layer 3', 'Jaringan tanpa switch', 'Semua PC langsung ke router tepi', 'Lapisan access dihapus'], benar: 0,
        jelas: 'Pada <b>collapsed core</b>, satu switch layer 3 menjadi tulang punggung sekaligus gateway antar-VLAN. Hemat untuk satu gedung.' },
      { q: 'Kelemahan utama topologi star dengan satu switch pusat adalah…', opsi: ['Sulit dipasang', 'Tidak bisa memakai kabel UTP', 'Boros alamat IP', 'Switch pusat menjadi titik gagal tunggal'], benar: 3,
        jelas: 'Jika switch pusat mati, semua perangkat ikut terputus: <b>titik gagal tunggal</b>.' },
      { q: 'Cadangan jumlah host yang disarankan saat analisis kebutuhan adalah sekitar…', opsi: ['5%', '10%', '20%', '100%'], benar: 2,
        jelas: 'Tambahkan sekitar <b>20%</b> untuk perangkat baru, lalu bulatkan ke atas.' },
      { q: 'WiFi tamu dipisah VLAN dari komputer TU terutama supaya…', opsi: ['Data administrasi terlindungi dan akses bisa dibatasi', 'Sinyal WiFi lebih kuat', 'Jumlah alamat IP bertambah', 'Kabel menjadi lebih pendek'], benar: 0,
        jelas: 'VLAN terpisah memecah broadcast domain dan memungkinkan <b>aturan akses</b> antar-VLAN.' },
      { q: 'Topologi extended star tanpa VLAN memiliki kekurangan…', opsi: ['Tidak bisa diperluas', 'Harus memakai fiber optik', 'Tidak membutuhkan switch', 'Broadcast domain menjadi sangat besar'], benar: 3,
        jelas: 'Semua switch tersambung tanpa segmentasi, sehingga broadcast satu perangkat sampai ke <b>seluruh gedung</b>.' },
      { q: 'Cara mengumpulkan data kebutuhan dengan bertanya langsung kepada pengguna dan pimpinan disebut…', opsi: ['Observasi', 'Wawancara', 'Simulasi', 'Validasi'], benar: 1,
        jelas: '<b>Wawancara</b> menggali kebutuhan, layanan, data sensitif, dan anggaran dari klien.' }
    ],
    m2: [
      { q: 'Langkah pertama menghitung VLSM adalah…', opsi: ['Memilih prefix /24 untuk semua', 'Mengurutkan kebutuhan host dari yang terbesar', 'Mengurutkan nama ruang sesuai abjad', 'Mulai dari kebutuhan terkecil'], benar: 1,
        jelas: 'Blok terbesar ditempatkan lebih dulu supaya setiap subnet dapat mulai di <b>kelipatan ukuran bloknya</b>.' },
      { q: 'Jumlah host valid pada prefix /26 adalah…', opsi: ['64', '30', '62', '126'], benar: 2,
        jelas: 'Blok /26 berisi 64 alamat, dikurangi network dan broadcast menjadi <b>62 host</b>.' },
      { q: 'Segmen WiFi dengan 300 perangkat membutuhkan prefix…', opsi: ['/23', '/24', '/25', '/22'], benar: 0,
        jelas: '/24 hanya 254 host. <b>/23</b> memberi 510 host dan sudah cukup.' },
      { q: 'Network subnet /27 yang valid adalah…', opsi: ['172.16.42.200', '172.16.42.180', '172.16.42.130', '172.16.42.192'], benar: 3,
        jelas: 'Blok /27 berukuran 32, jadi harus dimulai di kelipatan 32: .0, .32, …, .160, <b>.192</b>, .224.' },
      { q: 'Broadcast address subnet 172.16.42.128/26 adalah…', opsi: ['172.16.42.191', '172.16.42.255', '172.16.42.129', '172.16.42.192'], benar: 0,
        jelas: '.128 + 64 − 1 = <b>.191</b>.' },
      { q: 'Link antara switch core dan router tepi paling hemat memakai prefix…', opsi: ['/24', '/28', '/30', '/29'], benar: 2,
        jelas: 'Link hanya butuh 2 host; <b>/30</b> memberi tepat 2 host.' },
      { q: 'Subnet mask untuk prefix /28 adalah…', opsi: ['255.255.255.224', '255.255.255.240', '255.255.255.248', '255.255.255.192'], benar: 1,
        jelas: '/28 = 28 bit network: oktet terakhir 11110000 = <b>240</b>.' },
      { q: 'VLSM lebih hemat daripada membagi blok menjadi subnet sama besar karena…', opsi: ['Memakai IP publik', 'Tidak membutuhkan gateway', 'Menghapus broadcast address', 'Ukuran setiap subnet disesuaikan dengan kebutuhannya'], benar: 3,
        jelas: 'Dengan VLSM, TU 12 host cukup /28, tidak perlu /24 seperti WiFi. Sisa alamat dapat <b>dicadangkan</b>.' }
    ],
    m3: [
      { q: 'Rumus estimasi kebutuhan bandwidth per segmen adalah…', opsi: ['Jumlah perangkat × persentase aktif × Mbps per pengguna aktif', 'Jumlah perangkat + Mbps per pengguna', 'Jumlah switch × jumlah port', 'Harga paket ÷ jumlah pengguna'], benar: 0,
        jelas: '<b>Perangkat × % aktif × Mbps per pengguna aktif</b>, lalu jumlahkan semua segmen.' },
      { q: '100 perangkat WiFi, 20% aktif, masing-masing 0,5 Mbps. Kebutuhannya…', opsi: ['50 Mbps', '20 Mbps', '10 Mbps', '5 Mbps'], benar: 2,
        jelas: '100 × 20% = 20 pengguna aktif; 20 × 0,5 = <b>10 Mbps</b>.' },
      { q: 'Switch PoE dipilih untuk…', opsi: ['Menghubungkan ke ISP', 'Mencatu daya kamera CCTV dan access point lewat kabel UTP', 'Menyimpan rekaman CCTV', 'Menggantikan router'], benar: 1,
        jelas: '<b>Power over Ethernet</b> mengirim data sekaligus daya listrik lewat satu kabel UTP.' },
      { q: 'Perangkat yang menjadi gateway semua VLAN pada rancangan Gedung C adalah…', opsi: ['Access point', 'Switch PoE', 'Switch akses 2960', 'Switch core layer 3'], benar: 3,
        jelas: 'SVI di <b>switch core layer 3</b> menjadi gateway dan merutekan antar-VLAN.' },
      { q: 'Perintah agar switch 3560 dapat merutekan antar-VLAN adalah…', opsi: ['ip routing', 'switchport mode trunk', 'no shutdown', 'vlan 20'], benar: 0,
        jelas: 'Tanpa <b>ip routing</b>, switch layer 3 tidak meneruskan paket antar-VLAN.' },
      { q: 'Harga pada RAB rancangan sebaiknya…', opsi: ['Dibuat setinggi mungkin', 'Tidak perlu dicantumkan', 'Disalin dari tahun lalu tanpa diperiksa', 'Ditulis sebagai perkiraan dan diperbarui dengan penawaran distributor'], benar: 3,
        jelas: 'Harga pasar berubah. Tulis sebagai <b>perkiraan</b>, sebutkan sumbernya, dan perbarui saat pengadaan.' },
      { q: 'Perintah untuk memastikan VLAN sudah dibuat di switch adalah…', opsi: ['show ip route', 'show vlan brief', 'show running-config interface', 'ipconfig'], benar: 1,
        jelas: '<b>show vlan brief</b> menampilkan daftar VLAN beserta port anggotanya.' },
      { q: 'Rekaman CCTV disimpan di NVR lokal. Akibatnya pada estimasi bandwidth internet…', opsi: ['CCTV dihitung dua kali', 'CCTV butuh 100 Mbps', 'CCTV tidak dihitung sebagai kebutuhan internet', 'Internet harus 1 Gbps'], benar: 2,
        jelas: 'Lalu lintas kamera ke NVR berada di jaringan lokal, <b>tidak melewati internet</b>.' }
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

  /* ============================================================ KOMPONEN BERSAMA */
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


  /* ---------- Ikon tambahan P9 ---------- */
  IKON.lap = '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="14" y="16" width="36" height="24" rx="3" fill="#0B3B7B"/><rect x="18" y="20" width="28" height="16" rx="2" fill="#F7B217"/><path d="M8 44h48l-4 6H12z" fill="#0B3B7B"/></svg>';

  // Angka gaya Indonesia: 57.6 -> "57,6"; 46000000 -> "Rp 46.000.000".
  function koma(n) { return String(Math.round(n * 10) / 10).replace('.', ','); }
  function rupiah(n) { return 'Rp ' + String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  function angka(t) { var s = String(t || '').trim().replace(/\s|mbps/gi, '').replace(',', '.'); return /^\d+(\.\d+)?$/.test(s) ? parseFloat(s) : null; }

  /* ============================================================ BERANDA */
  if (halaman === 'beranda') {
    var p = prog(), d0 = muat();
    var kartuMisi = [
      { id: 'm1', buka: true, mulai: d0.langkah || d0.srtLapis || d0.topo || (d0.kuis && d0.kuis.m1) },
      { id: 'm2', buka: !!p.m1, mulai: d0.srtPrefix || d0.vlsm || d0.silang || (d0.kuis && d0.kuis.m2) },
      { id: 'm3', buka: !!p.m2, mulai: d0.bw || d0.perangkat || d0.rab || (d0.kuis && d0.kuis.m3) }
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

  /* ============================================================ MISI 1: SUSUN TOPOLOGI */
  if (halaman === 'topologi') {
    // A. Lima langkah perencanaan
    var LANGKAH = ['1. Analisis kebutuhan', '2. Analisis kapasitas', '3. Desain logis', '4. Desain fisik', '5. Validasi dan dokumentasi'];
    pasangPilihan({ kunci: 'langkah', wadah: 'langkah-soal', tombol: 'btn-cek-langkah', cekEl: 'cek-langkah', tugas: 'm1_langkah', misi: 'm1', kosong: '— pilih langkah —',
      petunjuk: 'Ingat urutan top-down: kebutuhan → kapasitas → desain logis → desain fisik → validasi.', data: [
      { s: 'Menggambar diagram logis, membagi VLAN, dan menghitung VLSM.', o: LANGKAH, b: 2, j: 'desain logis menghasilkan diagram dan tabel IP.' },
      { s: 'Mewawancarai klien dan mendata pengguna serta layanan di setiap ruang.', o: LANGKAH, b: 0, j: 'analisis kebutuhan selalu paling awal.' },
      { s: 'Menguji rancangan di Packet Tracer lalu menyusun dokumen rancangan.', o: LANGKAH, b: 4, j: 'validasi dan dokumentasi menutup proses perencanaan.' },
      { s: 'Menghitung jumlah host plus cadangan 20% dan estimasi bandwidth.', o: LANGKAH, b: 1, j: 'analisis kapasitas mengubah data kebutuhan menjadi angka.' },
      { s: 'Memilih perangkat, menentukan letak rak dan jalur kabel, lalu menyusun RAB.', o: LANGKAH, b: 3, j: 'desain fisik menghasilkan tabel perangkat dan RAB.' }
    ] });

    // B. Perangkat ke lapisan
    var LAPIS = { tepi: 'Tepi', core: 'Core + distribution', akses: 'Access', user: 'Perangkat pengguna' };
    var ALAT_LAPIS = [
      { id: 'r', t: 'R-Edge', k: 'router ke ISP, NAT', b: 'tepi', j: 'router tepi menghubungkan gedung ke ISP.' },
      { id: 'c', t: 'Core L3', k: 'switch 3560, gateway VLAN', b: 'core', j: 'pada collapsed core, core dan distribution digabung di switch layer 3 ini.' },
      { id: 's1', t: 'SW-Lab', k: 'switch 2960 di lab', b: 'akses', j: 'switch per area tempat PC lab tersambung.' },
      { id: 's2', t: 'SW-Guru', k: 'switch ruang guru dan TU', b: 'akses', j: 'switch akses untuk area kantor.' },
      { id: 's3', t: 'SW-PoE', k: 'mencatu kamera dan AP', b: 'akses', j: 'switch akses yang sekaligus memberi daya PoE.' },
      { id: 'ap', t: 'Access point', k: 'WiFi siswa dan tamu', b: 'akses', j: 'AP adalah titik sambung pengguna nirkabel.' },
      { id: 'pc', t: 'PC Lab', k: '72 unit', b: 'user', j: 'perangkat yang dipakai pengguna.' },
      { id: 'cam', t: 'Kamera CCTV', k: '24 unit', b: 'user', j: 'perangkat ujung di VLAN CCTV.' },
      { id: 'srv', t: 'Server', k: 'aplikasi sekolah', b: 'user', j: 'perangkat ujung yang melayani pengguna lain.' }
    ];
    sortir({ kunci: 'srtLapis', wadah: 'srt-lapis', tombol: 'btn-cek-lapis', cekEl: 'cek-lapis', tugas: 'm1_lapis', misi: 'm1',
      petunjuk: 'Apakah perangkat ini menghubungkan ke ISP, menjadi tulang punggung, menyambungkan pengguna, atau dipakai pengguna?', item: ALAT_LAPIS,
      bin: [{ id: 'tepi', t: 'Tepi (edge)', k: 'ke ISP' }, { id: 'core', t: 'Core + distribution', k: 'collapsed core', kelas: 'trunk' }, { id: 'akses', t: 'Access', k: 'titik sambung pengguna', kelas: 'v10' }, { id: 'user', t: 'Perangkat pengguna', k: 'end device', kelas: 'v20' }],
      benar: function (it) { return it.b; }, jelas: function (it) { return LAPIS[it.b] + ': ' + it.j; } });

    // C. Bandingkan topologi di panggung, lalu pilih topologi untuk setiap kasus
    var modeTopo = ambil('topoMode') || 'star', topoJalan = false, pgTopo = null;
    var UJUNG = [
      { id: 'Tamu', x: 8, ikon: 'lap', v: 10, sw: 'SW-Perpus' }, { id: 'Siswa', x: 29, ikon: 'lap', v: 10, sw: 'SW-Perpus' },
      { id: 'PC Lab', x: 50, ikon: 'pc', v: 20, sw: 'SW-Lab' }, { id: 'Guru', x: 71, ikon: 'pc', v: 30, sw: 'SW-Kantor' }, { id: 'TU', x: 92, ikon: 'pc', v: 60, sw: 'SW-Kantor' }
    ];
    var WARNA_V = { 10: 'v10', 20: 'v20', 30: 'v30', 60: 'v40' };
    var NAMA_MODE = { star: 'star (satu switch pusat)', ext: 'extended star tanpa VLAN', cc: 'collapsed core dengan VLAN' };
    function pusatTopo() { return modeTopo === 'cc' ? 'Core L3' : 'Pusat'; }
    function gambarTopo() {
      var nodes = {}, links = [], pusat = pusatTopo();
      nodes[pusat] = { x: 50, y: modeTopo === 'star' ? 20 : 13, ikon: 'sw', ket: modeTopo === 'cc' ? 'gateway VLAN' : 'switch pusat' };
      if (modeTopo !== 'star') {
        [['SW-Perpus', 19], ['SW-Lab', 50], ['SW-Kantor', 81]].forEach(function (s) {
          nodes[s[0]] = { x: s[1], y: 46, ikon: 'sw', ket: '' };
          links.push([pusat, s[0], modeTopo === 'cc' ? 'trunk' : '']);
        });
      }
      UJUNG.forEach(function (u) {
        nodes[u.id] = { x: u.x, y: 80, ikon: u.ikon, ket: modeTopo === 'cc' ? 'VLAN ' + u.v : '' };
        links.push([modeTopo === 'star' ? pusat : u.sw, u.id, modeTopo === 'cc' ? WARNA_V[u.v] : '']);
      });
      pgTopo = panggung($('pg-topo'), { nodes: nodes, links: links });
      ['star', 'ext', 'cc'].forEach(function (m) { $('btn-topo-' + m).setAttribute('aria-pressed', String(m === modeTopo)); });
      $('topo-info').textContent = 'Mode: ' + NAMA_MODE[modeTopo] + '. Tekan tombol kirim untuk melihat ke mana broadcast laptop tamu pergi.';
    }
    function setTopo(m) { if (topoJalan) return; modeTopo = m; taruh('topoMode', m); gambarTopo(); }
    ['star', 'ext', 'cc'].forEach(function (m) { $('btn-topo-' + m).addEventListener('click', function () { setTopo(m); }); });
    function lompat(a, b, ms) { var pk = pgTopo.paket; letakkan(pk, pgTopo.titik(a)); return geser(pk, pgTopo.titik(b), ms || 420); }
    $('btn-topo-bc').addEventListener('click', function () {
      if (topoJalan) return; topoJalan = true; pgTopo.bersih();
      var pk = pgTopo.paket, pusat = pusatTopo(), dapat = [];
      pgTopo.node('Tamu').classList.add('aktif'); labelPaket(pk, 'broadcast', modeTopo === 'cc' ? 'tag10' : '');
      function sampai(n) { dapat.push(n); pgTopo.node(n).classList.add(n === 'TU' || n === 'Guru' ? 'gagal' : 'sampai'); }
      var pr;
      if (modeTopo === 'star') {
        pr = lompat('Tamu', pusat, 550);
        ['Siswa', 'PC Lab', 'Guru', 'TU'].forEach(function (n) { pr = pr.then(function () { return lompat(pusat, n); }).then(function () { sampai(n); }); });
      } else {
        pr = lompat('Tamu', 'SW-Perpus', 450).then(function () { return lompat('SW-Perpus', 'Siswa'); }).then(function () { sampai('Siswa'); })
          .then(function () { return lompat('SW-Perpus', pusat); });
        if (modeTopo === 'cc') {
          pr = pr.then(function () { labelPaket(pk, 'berhenti di VLAN 10', 'gagal'); return jeda(900); });
        } else {
          [['SW-Lab', ['PC Lab']], ['SW-Kantor', ['Guru', 'TU']]].forEach(function (s) {
            pr = pr.then(function () { return lompat(pusat, s[0]); });
            s[1].forEach(function (n) { pr = pr.then(function () { return lompat(s[0], n); }).then(function () { sampai(n); }); });
          });
        }
      }
      pr.then(function () {
        pk.hidden = true; topoJalan = false;
        $('topo-info').textContent = modeTopo === 'cc'
          ? 'Broadcast tamu hanya sampai ke anggota VLAN 10 (Siswa). Core L3 tidak meneruskan broadcast ke VLAN lain, jadi komputer Guru dan TU aman.'
          : 'Broadcast tamu sampai ke ' + dapat.join(', ') + '. Tanpa VLAN, komputer Guru dan TU berada dalam satu broadcast domain dengan tamu.';
      });
    });
    gambarTopo();
    var TOPO = ['Star', 'Extended star', 'Hierarkis tiga lapis', 'Collapsed core'];
    pasangPilihan({ kunci: 'topo', wadah: 'topo-soal', tombol: 'btn-cek-topo', cekEl: 'cek-topo', tugas: 'm1_topo', misi: 'm1', kosong: '— pilih topologi —',
      petunjuk: 'Perhatikan ukuran jaringan, kebutuhan segmentasi, dan anggarannya.', data: [
      { s: 'Warnet kecil: 8 PC dalam satu ruang, semua pengguna setara.', o: TOPO, b: 0, j: 'jaringan kecil satu ruang cukup satu switch pusat.' },
      { s: 'Kampus lima gedung dengan ribuan pengguna; setiap gedung punya switch distribusi sendiri.', o: TOPO, b: 2, j: 'jaringan besar banyak gedung butuh core, distribution, dan access terpisah.' },
      { s: 'Gedung C: satu gedung, tujuh segmen VLAN, anggaran terbatas, butuh gateway antar-VLAN.', o: TOPO, b: 3, j: 'satu switch layer 3 menjadi core sekaligus gateway semua VLAN; hemat untuk satu gedung.' },
      { s: 'Kantor dua lantai menambah satu switch di setiap lantai; semua pengguna boleh satu jaringan.', o: TOPO, b: 1, j: 'beberapa switch star yang tersambung ke switch pusat.' }
    ] });

    pasangKuis('m1', function () { segarkanSelesai('m1'); });
    segarkanSelesai('m1');
    $('btn-m1-selesai').addEventListener('click', function () { window.location.href = 'vlsm.html'; });
  }

  /* ============================================================ MISI 2: HEMAT ALAMAT (VLSM) */
  if (halaman === 'vlsm') {
    bannerUrut('m1', 'Misi 1', 'topologi.html');
    var AWAL = ipKeInt('172.16.40.0'), TOTAL = 1024;
    var SEG = [
      { id: 'wifi', n: 'WiFi siswa/tamu', v: '10', h: 300, p: 23 }, { id: 'lab', n: 'Lab komputer', v: '20', h: 76, p: 25 },
      { id: 'guru', n: 'Ruang guru', v: '30', h: 50, p: 26 }, { id: 'cctv', n: 'CCTV', v: '40', h: 25, p: 27 },
      { id: 'perpus', n: 'Perpustakaan', v: '50', h: 20, p: 27 }, { id: 'tu', n: 'Tata usaha', v: '60', h: 12, p: 28 },
      { id: 'mgmt', n: 'Manajemen', v: '99', h: 10, p: 28 }, { id: 'srv', n: 'Server', v: '80', h: 6, p: 29 },
      { id: 'link', n: 'Link core–router', v: '—', h: 2, p: 30 }
    ];
    (function () { var a = AWAL; SEG.forEach(function (s, i) { s.i = i; s.uk = Math.pow(2, 32 - s.p); s.net = a; s.bc = a + s.uk - 1; a = s.bc + 1; }); })();
    var DIISI = ['lab', 'guru', 'cctv', 'perpus', 'tu'];
    function segById(id) { for (var i = 0; i < SEG.length; i++) if (SEG[i].id === id) return SEG[i]; return null; }

    // A. Kebutuhan host ke prefix
    var PREFIX = [23, 24, 25, 26, 27, 28, 29, 30];
    sortir({ kunci: 'srtPrefix', wadah: 'srt-prefix', tombol: 'btn-cek-prefix', cekEl: 'cek-prefix', tugas: 'm2_prefix', misi: 'm2',
      petunjuk: 'Cari prefix terkecil yang host validnya (ukuran blok − 2) masih cukup.',
      item: SEG.map(function (s) { return { id: s.id, t: s.n, k: s.h + ' host', p: s.p, h: s.h }; }),
      bin: PREFIX.map(function (p) { return { id: 'p' + p, t: '/' + p, k: (Math.pow(2, 32 - p) - 2) + ' host' }; }),
      benar: function (it) { return 'p' + it.p; },
      jelas: function (it) { return it.h + ' host → /' + it.p + (it.p < 30 ? ' (/' + (it.p + 1) + ' hanya ' + (Math.pow(2, 31 - it.p) - 2) + ' host).' : ', tepat 2 host.'); } });

    // B. Tabel VLSM + peta alamat
    var vlsmSimpan = ambil('vlsm') || {};
    function sel(s) {
      var pref = prog().m2_prefix ? '/' + s.p : '/?';
      var dasar = '<th scope="row">' + (s.id === 'link' ? 'Link' : 'VLAN ' + s.v) + '</th><td class="sebaris" data-label="Segmen">' + s.n + ' <small class="mono">(' + s.h + ' host)</small></td><td class="mono sebaris" data-label="Prefix" data-prefix="' + s.id + '">' + pref + '</td>';
      if (DIISI.indexOf(s.id) >= 0) {
        return '<tr>' + dasar + '<td data-label="Network"><label class="sr-only" for="net-' + s.id + '">Network ' + s.n + '</label><input class="input mono" id="net-' + s.id + '" inputmode="decimal" autocomplete="off" placeholder="172.16.4?.?" value="' + esc(vlsmSimpan['net-' + s.id] || '') + '"></td>' +
          '<td data-label="Broadcast"><label class="sr-only" for="bc-' + s.id + '">Broadcast ' + s.n + '</label><input class="input mono" id="bc-' + s.id + '" inputmode="decimal" autocomplete="off" value="' + esc(vlsmSimpan['bc-' + s.id] || '') + '"></td></tr>';
      }
      var tampil = s.id === 'wifi' || prog().m2_tabel;
      return '<tr class="' + (tampil ? '' : 'baris-tunggu') + '">' + dasar + '<td class="mono sebaris" data-label="Network">' + (tampil ? intKeIP(s.net) : '…') + '</td><td class="mono sebaris" data-label="Broadcast">' + (tampil ? intKeIP(s.bc) : '…') + '</td></tr>';
    }
    function gambarTabel() {
      $('tabel-vlsm').innerHTML = '<thead><tr><th>VLAN</th><th>Segmen (host)</th><th>Prefix</th><th>Network</th><th>Broadcast</th></tr></thead><tbody>' + SEG.map(sel).join('') + '</tbody>';
      DIISI.forEach(function (id) { ['net-', 'bc-'].forEach(function (k) { $(k + id).addEventListener('input', gambarPeta); }); });
    }
    function tampilPrefix() { var ok = !!prog().m2_prefix; SEG.forEach(function (s) { var c = document.querySelector('[data-prefix="' + s.id + '"]'); if (c) c.textContent = ok ? '/' + s.p : '/?'; }); }
    $('btn-cek-prefix').addEventListener('click', tampilPrefix);

    // Peta alamat: satu batang = 1.024 alamat. Subnet tampil sebagai blok berwarna yang tumbuh; ketikan network memunculkan bayangan.
    var sudahTampil = {};
    function blok(kelas, a, uk, label, judul) {
      return '<div class="seg ' + kelas + '" data-kiri="' + ((a - AWAL) / TOTAL * 100) + '" data-lebar="' + (uk / TOTAL * 100) + '" title="' + esc(judul) + '"><span>' + label + '</span></div>';
    }
    function benarBaris(id) { var s = segById(id); return samaIP($('net-' + id).value, intKeIP(s.net)) && samaIP($('bc-' + id).value, intKeIP(s.bc)); }
    function gambarPeta() {
      var h = '', selesai = !!prog().m2_tabel, terpakai = [];
      SEG.forEach(function (s) {
        var resmi = s.id === 'wifi' || selesai || (DIISI.indexOf(s.id) >= 0 && benarBaris(s.id));
        if (resmi) { h += blok('seg-' + s.i, s.net, s.uk, s.uk >= 128 ? s.n.split(' ')[0] + ' /' + s.p : (s.uk >= 64 ? '/' + s.p : ''), s.n + ' ' + intKeIP(s.net) + '/' + s.p); terpakai.push([s.net, s.bc]); }
      });
      DIISI.forEach(function (id) {
        var s = segById(id), t = $('net-' + id).value.trim();
        if (selesai || benarBaris(id) || !parseIP(t)) return;
        var a = ipKeInt(t);
        if (a < AWAL || a >= AWAL + TOTAL) return;
        var salah = a % s.uk !== 0 || a + s.uk > AWAL + TOTAL;
        terpakai.forEach(function (r) { if (a <= r[1] && a + s.uk - 1 >= r[0]) salah = true; });
        h += blok('hantu' + (salah ? ' salah' : ''), a, Math.min(s.uk, AWAL + TOTAL - a), s.uk >= 64 ? '?' : '', s.n + ' (rencana) ' + t + '/' + s.p);
      });
      if (selesai) { var akhir = SEG[SEG.length - 1].bc + 1; h += blok('seg-sisa', akhir, AWAL + TOTAL - akhir, 'sisa', 'Sisa ' + (AWAL + TOTAL - akhir) + ' alamat'); }
      $('peta-bar').innerHTML = h;
      $('peta-bar').querySelectorAll('.seg').forEach(function (el, i) {
        var kunci = el.className + '@' + el.getAttribute('data-kiri');
        el.style.left = el.getAttribute('data-kiri') + '%';
        if (sudahTampil[kunci] || el.classList.contains('hantu')) { el.style.width = el.getAttribute('data-lebar') + '%'; return; }
        sudahTampil[kunci] = true; el.style.width = '0';
        setTimeout(function () { el.style.width = el.getAttribute('data-lebar') + '%'; }, 40 + i * 60);
      });
      var dipakai = terpakai.reduce(function (n, r) { return n + r[1] - r[0] + 1; }, 0);
      $('peta-info').textContent = selesai ? 'Semua segmen teralokasi. Sisa ' + intKeIP(SEG[SEG.length - 1].bc + 1) + ' – 172.16.43.255 (' + (TOTAL - dipakai) + ' alamat) dicadangkan untuk gedung berikutnya.'
        : 'Terpakai ' + dipakai + ' dari 1.024 alamat. Kotak bergaris adalah rencana Anda; merah berarti tumpang tindih atau bukan kelipatan blok.';
    }
    function cekVlsm(diam) {
      var c = [], ok = true;
      DIISI.forEach(function (id) {
        var s = segById(id), n = $('net-' + id).value.trim(), b = $('bc-' + id).value.trim(), L = '<b>' + s.n + '</b> (/' + s.p + ', blok ' + s.uk + '): ', salah = '';
        var an = alasanTidakValid(n), ab = alasanTidakValid(b);
        if (an) salah = 'network tidak valid. ' + an;
        else if (ipKeInt(n) % s.uk !== 0) salah = 'network ' + esc(n) + ' bukan kelipatan ' + s.uk + '. Subnet /' + s.p + ' harus mulai di kelipatan ukuran bloknya.';
        else if (!samaIP(n, intKeIP(s.net))) salah = 'network belum tepat. Subnet ini dimulai tepat setelah broadcast segmen di atasnya.';
        else if (ab) salah = 'broadcast tidak valid. ' + ab;
        else if (!samaIP(b, intKeIP(s.bc))) salah = 'broadcast belum tepat. Broadcast = network + ' + (s.uk - 1) + '.';
        if (salah) { ok = false; c.push(['err', L + salah]); }
        else c.push(['ok', L + intKeIP(s.net) + ' – ' + intKeIP(s.bc) + ', gateway ' + intKeIP(s.net + 1) + '.']);
      });
      if (ok && !prog().m2_tabel) { setProg({ m2_tabel: true }); gambarTabel(); }
      if (ok) c.push(['info', 'Baris Manajemen, Server, dan link core–router sekarang terisi. Perhatikan sisa alamat di peta.']);
      if (ok || !diam) isiCek($('cek-vlsm'), c);
      gambarPeta(); segarkanSelesai('m2');
    }
    $('btn-cek-vlsm').addEventListener('click', function () {
      var v = {}; DIISI.forEach(function (id) { v['net-' + id] = $('net-' + id).value.trim(); v['bc-' + id] = $('bc-' + id).value.trim(); });
      vlsmSimpan = v; taruh('vlsm', v); cekVlsm(false);
    });
    gambarTabel(); gambarPeta();
    if (prog().m2_tabel) cekVlsm(true);

    // C. Pemeriksaan silang
    var SILANG = ['Sudah benar', 'Prefix terlalu kecil', 'Boros alamat', 'Network bukan kelipatan blok', 'Tumpang tindih dengan subnet lain'];
    pasangPilihan({ kunci: 'silang', wadah: 'silang-soal', tombol: 'btn-cek-silang', cekEl: 'cek-silang', tugas: 'm2_silang', misi: 'm2', kosong: '— pilih temuan —',
      petunjuk: 'Periksa: host cukup? network di kelipatan blok? rentangnya bertabrakan dengan subnet lain?', data: [
      { s: 'WiFi (300 host) diberi prefix <code>/24</code>.', o: SILANG, b: 1, j: '/24 hanya 254 host; 300 host butuh /23.' },
      { s: 'Ruang guru (50 host) diberi <code>172.16.42.160/26</code>.', o: SILANG, b: 3, j: 'blok /26 berukuran 64, jadi harus mulai di .0, .64, .128, atau .192.' },
      { s: 'Lab diberi <code>172.16.42.0/25</code> dan ruang guru <code>172.16.42.64/26</code>.', o: SILANG, b: 4, j: 'lab /25 mencakup .0–.127, sehingga .64–.127 dipakai dua subnet.' },
      { s: 'Server (6 host) diberi <code>172.16.43.32/29</code>.', o: SILANG, b: 0, j: '/29 memberi tepat 6 host dan .32 adalah kelipatan 8.' },
      { s: 'Tata usaha (12 host) diberi prefix <code>/24</code>.', o: SILANG, b: 2, j: '/24 berisi 254 host untuk 12 perangkat; /28 sudah cukup.' }
    ] });

    // D. Isian singkat
    isian({ kunci: 'isian', wadah: 'isian-soal', tombol: 'btn-cek-isian', cekEl: 'cek-isian', tugas: 'm2_isian', misi: 'm2', data: [
      { s: 'Jumlah host valid pada prefix /27 adalah …', terima: ['30', '30 host'], ph: 'angka', j: '2⁵ − 2 = 30 host.' },
      { s: 'Blok /22 berisi … alamat.', terima: ['1024', '1.024', '1024 alamat', '1.024 alamat'], ph: 'angka', j: '2¹⁰ = 1.024 alamat.' },
      { s: 'Subnet mask untuk prefix /26 adalah …', terima: ['255.255.255.192'], ph: '255.255.255.…', j: '255.255.255.192.' },
      { s: 'Broadcast address subnet 172.16.42.128/26 adalah …', terima: ['172.16.42.191'], ph: '172.16.42.…', j: '.128 + 64 − 1 = 172.16.42.191.' }
    ] });

    pasangKuis('m2', function () { segarkanSelesai('m2'); });
    segarkanSelesai('m2');
    $('btn-m2-selesai').addEventListener('click', function () { window.location.href = 'anggaran.html'; });
  }

  /* ============================================================ MISI 3: BANDWIDTH, PERANGKAT, DAN RAB */
  if (halaman === 'anggaran') {
    bannerUrut('m2', 'Misi 2', 'vlsm.html');
    // A. Estimasi bandwidth + meter
    var BW = [
      { id: 'wifi', n: 'WiFi siswa dan tamu', d: 250, a: 40, m: 0.5 }, { id: 'lab', n: 'Lab komputer', d: 72, a: 80, m: 1 },
      { id: 'guru', n: 'Ruang guru', d: 40, a: 50, m: 1 }, { id: 'perpus', n: 'Perpustakaan', d: 20, a: 50, m: 0.5 },
      { id: 'tu', n: 'Tata usaha', d: 12, a: 100, m: 1 }
    ];
    BW.forEach(function (r, i) { r.i = i; r.k = Math.round(r.d * r.a / 100 * r.m * 10) / 10; });
    var TOTAL_BW = Math.round(BW.reduce(function (n, r) { return n + r.k; }, 0) * 10) / 10, PAKET = [50, 100, 150, 200, 500], PAKET_BENAR = 150, SKALA = 200;
    var bwSimpan = ambil('bw') || {};
    $('tabel-bw').innerHTML = '<thead><tr><th>Segmen</th><th>Perangkat</th><th>% Aktif</th><th>Mbps/pengguna</th><th>Kebutuhan (Mbps)</th></tr></thead><tbody>' + BW.map(function (r) {
      return '<tr><th scope="row"><span class="bw-titik bw-' + r.i + '"></span>' + r.n + '</th><td class="mono sebaris" data-label="Perangkat">' + r.d + '</td><td class="mono sebaris" data-label="% Aktif">' + r.a + '%</td><td class="mono sebaris" data-label="Mbps/pengguna">' + koma(r.m) + '</td>' +
        '<td data-label="Kebutuhan (Mbps)"><label class="sr-only" for="bw-' + r.id + '">Kebutuhan ' + r.n + '</label><input class="input mono" id="bw-' + r.id + '" inputmode="decimal" autocomplete="off" placeholder="Mbps" value="' + esc(bwSimpan[r.id] || '') + '"></td></tr>';
    }).join('') + '</tbody>';
    $('bw-paket').innerHTML = '<option value="">— pilih paket —</option>' + PAKET.map(function (p) { return '<option value="' + p + '"' + (String(bwSimpan.paket) === String(p) ? ' selected' : '') + '>' + p + ' Mbps</option>'; }).join('');
    function gambarMeter() {
      var h = '', total = 0;
      BW.forEach(function (r) {
        var v = angka($('bw-' + r.id).value); if (v === null || v <= 0) return;
        h += '<div class="ukur-seg bw-' + r.i + '" style="width:' + Math.min(100, v / SKALA * 100) + '%" title="' + esc(r.n) + ' ' + koma(v) + ' Mbps"></div>'; total += v;
      });
      $('ukur-isi').innerHTML = h;
      var pk = +$('bw-paket').value, tanda = $('ukur-tanda');
      tanda.hidden = !pk; tanda.style.left = Math.min(100, pk / SKALA * 100) + '%'; tanda.classList.toggle('kurang', pk > 0 && pk < total);
      $('ukur-tanda-teks').textContent = pk ? 'paket ' + pk : '';
      $('ukur-info').textContent = 'Total hasil perhitungan: ' + koma(total) + ' Mbps' + (pk ? ' · paket ' + pk + ' Mbps ' + (pk >= total ? 'cukup.' : 'tidak cukup!') : '.');
    }
    BW.forEach(function (r) { $('bw-' + r.id).addEventListener('input', gambarMeter); });
    $('bw-paket').addEventListener('change', gambarMeter);
    function cekBw(diam) {
      var c = [], ok = true;
      BW.forEach(function (r) {
        var v = angka($('bw-' + r.id).value), L = '<b>' + r.n + '</b>: ';
        if (v === null) { ok = false; c.push(['err', L + 'isi dengan angka (boleh memakai koma).']); }
        else if (Math.abs(v - r.k) > 0.05) { ok = false; c.push(['err', L + koma(v) + ' Mbps belum tepat. Hitung ' + r.d + ' × ' + r.a + '% dulu (pengguna aktif), lalu kalikan ' + koma(r.m) + ' Mbps.']); }
        else c.push(['ok', L + r.d + ' × ' + r.a + '% × ' + koma(r.m) + ' = ' + koma(r.k) + ' Mbps.']);
      });
      var pk = +$('bw-paket').value;
      if (!pk) { ok = false; c.push(['err', 'Pilih paket langganan internet.']); }
      else if (pk < TOTAL_BW) { ok = false; c.push(['err', 'Paket ' + pk + ' Mbps lebih kecil dari total kebutuhan ' + koma(TOTAL_BW) + ' Mbps.']); }
      else if (pk > PAKET_BENAR) { ok = false; c.push(['err', 'Paket ' + pk + ' Mbps memang cukup, tetapi jauh lebih besar (dan lebih mahal) dari kebutuhan. Pilih paket terkecil yang masih di atas total.']); }
      else c.push(['ok', 'Total ' + koma(TOTAL_BW) + ' Mbps, jadi paket ' + PAKET_BENAR + ' Mbps adalah pilihan terkecil yang cukup.']);
      if (ok && !prog().m3_bw) setProg({ m3_bw: true });
      if (ok || !diam) isiCek($('cek-bw'), c);
      segarkanSelesai('m3');
    }
    $('btn-cek-bw').addEventListener('click', function () {
      var v = { paket: $('bw-paket').value }; BW.forEach(function (r) { v[r.id] = $('bw-' + r.id).value.trim(); });
      taruh('bw', v); cekBw(false);
    });
    gambarMeter();
    if (prog().m3_bw) cekBw(true);

    // B. Pilih perangkat
    var ALAT = ['Router tepi', 'Switch core layer 3', 'Switch akses managed', 'Switch PoE', 'Access point WiFi 6', 'UPS'];
    pasangPilihan({ kunci: 'perangkat', wadah: 'perangkat-soal', tombol: 'btn-cek-perangkat', cekEl: 'cek-perangkat', tugas: 'm3_perangkat', misi: 'm3', kosong: '— pilih perangkat —',
      petunjuk: 'Cocokkan kebutuhan dengan fungsi utama perangkat.', data: [
      { s: 'Mencatu daya 24 kamera CCTV lewat kabel UTP.', o: ALAT, b: 3, j: 'switch PoE mengirim data dan daya lewat satu kabel.' },
      { s: 'Menjadi gateway semua VLAN dan merutekan antar-VLAN.', o: ALAT, b: 1, j: 'SVI di switch core layer 3 adalah gateway setiap VLAN.' },
      { s: 'Menghubungkan Gedung C ke ISP dan menjalankan NAT.', o: ALAT, b: 0, j: 'router tepi adalah pintu keluar ke internet.' },
      { s: 'Melayani WiFi siswa dan tamu dengan SSID dan VLAN berbeda.', o: ALAT, b: 4, j: 'AP multi-SSID memetakan setiap SSID ke VLAN-nya.' },
      { s: 'Menjaga perangkat inti tetap menyala saat listrik padam sesaat.', o: ALAT, b: 5, j: 'UPS memberi daya cadangan untuk rak inti.' },
      { s: 'Menyambungkan 36 PC di satu lab dan mendukung VLAN 802.1Q.', o: ALAT, b: 2, j: 'switch akses managed di setiap area.' }
    ] });

    // C. RAB dengan meter anggaran
    var ANGGARAN = 60000000;
    var RAB = [
      { id: 'router', n: 'Router tepi', h: 3500000, min: 1, j: 'satu jalur ke ISP butuh satu router tepi.' },
      { id: 'core', n: 'Switch core layer 3', h: 6000000, min: 1, j: 'satu switch layer 3 sebagai gateway semua VLAN.' },
      { id: 'akses', n: 'Switch akses managed 48 port', h: 2500000, min: 3, j: 'tiga area kabel (lab, guru/TU, perpustakaan) masing-masing satu switch.' },
      { id: 'poe', n: 'Switch PoE 16 port', h: 3000000, min: 2, j: '24 kamera + 6 AP = 30 perangkat PoE, satu switch hanya 16 port.' },
      { id: 'ap', n: 'Access point WiFi 6', h: 1500000, min: 6, j: 'survei sinyal menetapkan 6 titik AP.' },
      { id: 'ups', n: 'Rak 20U dan UPS 2000 VA', h: 6000000, min: 1, j: 'satu rak inti dengan UPS.' },
      { id: 'kabel', n: 'Paket kabel UTP Cat6 dan aksesori', h: 8000000, min: 1, j: 'satu paket untuk seluruh ruang.' }
    ];
    var rabSimpan = ambil('rab') || {};
    $('tabel-rab').innerHTML = '<thead><tr><th>Perangkat</th><th>Harga satuan</th><th>Jumlah</th><th>Subtotal</th></tr></thead><tbody>' + RAB.map(function (r) {
      var s = rabSimpan[r.id] !== undefined ? +rabSimpan[r.id] : 0, op = '';
      for (var i = 0; i <= 8; i++) op += '<option' + (i === s ? ' selected' : '') + '>' + i + '</option>';
      return '<tr><th scope="row">' + r.n + '</th><td class="mono sebaris" data-label="Harga satuan">' + rupiah(r.h) + '</td><td data-label="Jumlah"><label class="sr-only" for="rab-' + r.id + '">Jumlah ' + r.n + '</label><select class="input input-pendek mono" id="rab-' + r.id + '">' + op + '</select></td><td class="mono sebaris" data-label="Subtotal" id="sub-' + r.id + '">Rp 0</td></tr>';
    }).join('') + '</tbody>';
    function totalRab() { return RAB.reduce(function (n, r) { var q = +$('rab-' + r.id).value; $('sub-' + r.id).textContent = rupiah(q * r.h); return n + q * r.h; }, 0); }
    function gambarAnggaran() {
      var t = totalRab(), pct = t / ANGGARAN * 100, isi = $('anggaran-isi');
      isi.style.width = Math.min(100, pct) + '%'; isi.classList.toggle('lewat', t > ANGGARAN);
      $('anggaran-info').textContent = 'Total ' + rupiah(t) + ' dari anggaran ' + rupiah(ANGGARAN) + (t > ANGGARAN ? ': melebihi anggaran ' + rupiah(t - ANGGARAN) + '!' : ' · sisa ' + rupiah(ANGGARAN - t) + '.');
    }
    RAB.forEach(function (r) { $('rab-' + r.id).addEventListener('change', gambarAnggaran); });
    function cekRab(diam) {
      var c = [], ok = true, t = totalRab();
      RAB.forEach(function (r) {
        var q = +$('rab-' + r.id).value, L = '<b>' + r.n + '</b>: ';
        if (q < r.min) { ok = false; c.push(['err', L + q + ' unit belum memenuhi kebutuhan. Baca lagi kartu kebutuhan di atas.']); }
        else c.push(['ok', L + q + ' unit' + (q > r.min ? ' (lebih dari kebutuhan minimum ' + r.min + '; tulis alasannya di dokumen rancangan).' : ': ' + r.j)]);
      });
      if (t > ANGGARAN) { ok = false; c.push(['err', 'Total ' + rupiah(t) + ' melebihi anggaran ' + rupiah(ANGGARAN) + '. Kurangi perangkat yang melebihi kebutuhan.']); }
      else if (ok) c.push(['ok', 'Total ' + rupiah(t) + ', masih di bawah anggaran ' + rupiah(ANGGARAN) + '.']);
      if (ok && !prog().m3_rab) setProg({ m3_rab: true });
      if (ok || !diam) isiCek($('cek-rab'), c);
      segarkanSelesai('m3');
    }
    $('btn-cek-rab').addEventListener('click', function () {
      var v = {}; RAB.forEach(function (r) { v[r.id] = $('rab-' + r.id).value; }); taruh('rab', v); cekRab(false);
    });
    gambarAnggaran();
    if (prog().m3_rab) cekRab(true);

    // D. Validasi di Packet Tracer
    var PT = ['Trunk core ke switch akses belum aktif', 'ip routing belum diaktifkan di core', 'R-Edge belum punya rute balik ke blok /22', 'Pool DHCP untuk VLAN itu belum dibuat', 'Konfigurasi sudah benar'];
    pasangPilihan({ kunci: 'validasi', wadah: 'validasi-soal', tombol: 'btn-cek-validasi', cekEl: 'cek-validasi', tugas: 'm3_validasi', misi: 'm3', kosong: '— pilih penyebab —',
      petunjuk: 'Perhatikan sampai mana paket berhasil, lalu cari bagian konfigurasi yang belum ada.', data: [
      { s: 'PC Lab mendapat IP 172.16.42.12, tetapi PC Perpus mendapat 169.254.7.20. Di core hanya ada <code>ip dhcp pool LAB</code>.', o: PT, b: 3, j: 'setiap VLAN yang memakai DHCP butuh pool sendiri.' },
      { s: 'PC Lab dan PC Guru bisa ping gateway masing-masing, tetapi ping PC Lab ke PC Guru gagal. <code>show ip route</code> di core hanya menampilkan "Default gateway is not set".', o: PT, b: 1, j: 'tanpa ip routing, switch 3560 tidak merutekan antar-VLAN.' },
      { s: 'Dari core, <code>ping 172.16.43.41</code> berhasil. Dari PC Lab, ping ke 172.16.43.41 menghasilkan Request timed out.', o: PT, b: 2, j: 'router tepi tidak tahu jalan pulang ke 172.16.40.0/22 lewat 172.16.43.42.' },
      { s: 'Semua port PC di SW-Lab sudah access VLAN 20, tetapi PC Lab tetap 169.254.x.x. <code>show interfaces trunk</code> di core kosong.', o: PT, b: 0, j: 'tanpa trunk, frame VLAN 20 dari SW-Lab tidak sampai ke core.' },
      { s: 'PC Lab mendapat IP dari DHCP, ping ke PC Guru dan ke 172.16.43.41 berhasil.', o: PT, b: 4, j: 'keempat pengujian berhasil; tangkap layar untuk dokumen.' }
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
      ['Misi 1 · Tugas susun topologi (' + s.m1.nTugas + '/3)', s.m1.tugas + ' / ' + s.m1.maksTugas],
      ['Misi 1 · Kuis (' + s.m1.benar + '/5 benar × 3)', s.m1.kuis + ' / ' + s.m1.maksKuis],
      ['Misi 2 · Tugas hemat alamat (' + s.m2.nTugas + '/4)', s.m2.tugas + ' / ' + s.m2.maksTugas],
      ['Misi 2 · Kuis (' + s.m2.benar + '/5 benar × 2)', s.m2.kuis + ' / ' + s.m2.maksKuis],
      ['Misi 3 · Tugas bandwidth, perangkat, dan RAB (' + s.m3.nTugas + '/4)', s.m3.tugas + ' / ' + s.m3.maksTugas],
      ['Misi 3 · Kuis (' + s.m3.benar + '/5 benar × 4)', s.m3.kuis + ' / ' + s.m3.maksKuis]
    ];
    var ul = $('result-breakdown');
    baris.forEach(function (b) { var li = document.createElement('li'); li.innerHTML = '<span>' + esc(b[0]) + '</span><span class="result-value">' + b[1] + '</span>'; ul.appendChild(li); });
    var HAL = { m1: ['Misi 1', 'topologi.html'], m2: ['Misi 2', 'vlsm.html'], m3: ['Misi 3', 'anggaran.html'] };
    ['m1', 'm2', 'm3'].forEach(function (m) {
      if (ph[m] && s[m].tugas === s[m].maksTugas && s[m].benar === 5) return;
      var li = document.createElement('li'); li.className = 'saran';
      li.innerHTML = '<span>' + (ph[m] ? 'Mau skor penuh? Ulangi kuis ' + HAL[m][0] + '.' : HAL[m][0] + ' belum selesai.') + '</span><a class="btn btn-ghost" href="' + HAL[m][1] + '">Ke ' + HAL[m][0] + '</a>';
      ul.appendChild(li);
    });
  }
});
