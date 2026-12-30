/* Mikronet — Simulasi Pertemuan 10 (multi-halaman): Evaluasi Rancangan Topologi, Pemanfaatan AI, dan Dokumentasi Digital.
   Misi 1: Auditor Jaringan · Misi 2: Periksa Fakta AI · Misi 3: Dokumentator Drive.
   Teknik DMI yang dipakai:
   (1) Navigasi tombol & halaman: beranda → audit.html → fakta.html → dokumentasi.html → hasil.html, misi terkunci berurutan (semua misi).
   (2) Objek interaktif beranimasi: panggung topologi yang bereaksi saat perangkat dimatikan dan diuji ping (Misi 1A); asisten AI tiruan
       yang mengetik rekomendasi dan grafik lalu lintas yang tumbuh lalu bisa diketuk (Misi 2B, 2C); histori versi dokumen yang diputar (Misi 3C).
   (3) Drag & drop (sortir): temuan audit ke aspek (Misi 1B), data prompt aman/sensitif (Misi 2A), berkas ke folder Drive dan urutan 5 slide (Misi 3A, 3D).
   (4) Kuis pilihan ganda (pasangKuis): 5 soal acak per misi, ditambah keputusan verifikasi rekomendasi AI (Misi 2B, pasangPilihan).
   (5) Kuis isian singkat (isian): Misi 2D.
   Skor akhir dilaporkan ke MIKRO-NET: parent.postMessage({type:'mikronet:hasil', skor, skorMaks:100}, '*'). */
document.addEventListener('DOMContentLoaded', function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };
  var halaman = document.body.getAttribute('data-halaman') || '';

  /* ---------- Penyimpanan ----------
     Di dalam iframe bersandbox, localStorage tidak dipakai. Progres disimpan di window.name (bertahan antarhalaman
     dalam satu iframe), dengan localStorage sebagai cadangan bila game dibuka langsung di browser. */
  var KUNCI = 'mikronet_p10_v1';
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
    m1: ['m1_spof', 'm1_temuan', 'm1_vlsm'],
    m2: ['m2_privasi', 'm2_fakta', 'm2_anomali', 'm2_isian'],
    m3: ['m3_folder', 'm3_akses', 'm3_versi', 'm3_slide']
  };
  var NAMA_TUGAS = {
    m1_spof: 'single point of failure', m1_temuan: 'kelompokkan temuan', m1_vlsm: 'prefix VLSM & efisiensi',
    m2_privasi: 'data aman di prompt', m2_fakta: 'periksa rekomendasi AI', m2_anomali: 'deteksi anomali', m2_isian: 'isian singkat',
    m3_folder: 'berkas ke folder', m3_akses: 'hak akses', m3_versi: 'histori versi', m3_slide: 'urutan 5 slide'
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
      { q: 'Dua rancangan sama-sama berhasil ping ke semua komputer. Kesimpulan yang tepat adalah…', opsi: ['Keduanya pasti sama baiknya', 'Ping hanya membuktikan konektivitas; efisiensi, keamanan, dan skalabilitas tetap harus dinilai', 'Rancangan yang lebih mahal pasti lebih baik', 'Audit tidak diperlukan lagi'], benar: 1,
        jelas: 'Ping yang berhasil hanya membuktikan <b>konektivitas</b>. Rancangan bisa tetap boros, tidak aman, atau sulit dikembangkan.' },
      { q: 'Kantor guru butuh 25 host dan memakai /27 (30 host). Efisiensinya sekitar…', opsi: ['10%', '50%', '83%', '100%'], benar: 2,
        jelas: '25 ÷ 30 × 100% ≈ <b>83%</b>. Bandingkan dengan /24: 25 ÷ 254 ≈ 9,8%.' },
      { q: 'Satu switch inti tanpa cadangan yang menghubungkan semua ruang disebut…', opsi: ['Single point of failure', 'Port trunk', 'Topologi hierarkis', 'VLAN tamu'], benar: 0,
        jelas: 'Jika switch itu mati, semua ruang terputus. Itulah <b>single point of failure</b>.' },
      { q: 'Indikator skalabilitas yang baik adalah…', opsi: ['Semua port switch inti sudah terpakai', 'Semua ruang dalam satu VLAN', 'Hanya ada satu uplink', 'Ada ruang alamat dan port cadangan serta susunan inti–distribusi–akses'], benar: 3,
        jelas: 'Jaringan yang <b>skalabel</b> bisa ditambah ruang baru cukup dengan menambah switch akses, tanpa dirombak.' },
      { q: 'Lab dengan 40 host paling efisien memakai prefix…', opsi: ['/24', '/26', '/27', '/28'], benar: 1,
        jelas: '/27 hanya 30 host (tidak cukup). <b>/26</b> menyediakan 2⁶ − 2 = 62 host.' },
      { q: 'WiFi tamu berada di jaringan yang sama dengan server. Temuan ini termasuk aspek…', opsi: ['Efisiensi', 'Skalabilitas', 'Keamanan', 'Biaya'], benar: 2,
        jelas: 'Tamu bisa menjangkau data dan layanan penting. Ini kelemahan <b>keamanan</b>; perbaikannya VLAN terpisah dan ACL.' },
      { q: 'Saat memberi skor 1–4 pada rubrik evaluasi, auditor wajib…', opsi: ['Memberi skor 4 untuk semua indikator', 'Menyamakan skor dengan kelompok lain', 'Menunggu skor dari guru', 'Menyertakan temuan dan alasan untuk setiap skor'], benar: 3,
        jelas: 'Skor tanpa <b>alasan</b> tidak dapat diperiksa dan tidak membantu kelompok pemilik memperbaiki rancangannya.' },
      { q: 'Dalam audit silang, sikap yang benar adalah…', opsi: ['Mengkritik rancangannya, bukan orangnya, disertai saran', 'Mengaudit rancangan sendiri supaya cepat', 'Menghapus tulisan kelompok pemilik', 'Menyembunyikan temuan supaya tidak menyinggung'], benar: 0,
        jelas: 'Kritik ditujukan pada <b>rancangan</b>, ditulis santun sebagai komentar, dan disertai saran perbaikan.' }
    ],
    m2: [
      { q: 'Mengapa AI generatif bisa memberi jawaban yang salah dengan nada yakin?', opsi: ['Karena AI menghitung jaringan secara langsung', 'Karena AI menyusun jawaban dari pola bahasa pada data latihnya', 'Karena AI selalu tersambung ke router sekolah', 'Karena AI tidak bisa membaca bahasa Indonesia'], benar: 1,
        jelas: 'AI menebak susunan kata yang paling mungkin dari <b>pola</b>, bukan memeriksa fakta. Karena itu jawabannya harus diverifikasi.' },
      { q: 'Jawaban AI yang terdengar meyakinkan tetapi tidak sesuai fakta disebut…', opsi: ['Baseline', 'Anomali', 'Halusinasi', 'Prompt'], benar: 2,
        jelas: '<b>Halusinasi</b> AI, misalnya menyebut /26 menyediakan 64 host yang dapat dipakai.' },
      { q: 'Data yang boleh ditulis di prompt untuk menganalisis rancangan adalah…', opsi: ['Jumlah host tiap ruang dan tabel VLSM dengan IP privat', 'Password router', 'IP publik sekolah', 'Nama dan NIS siswa'], benar: 0,
        jelas: 'Jumlah host dan IP privat dibutuhkan untuk analisis. Password, IP publik, dan data pribadi harus <b>disamarkan</b>.' },
      { q: 'Kalimat "Tandai informasi yang masih perlu diverifikasi" pada templat prompt berguna untuk…', opsi: ['Membuat jawaban lebih panjang', 'Mempercepat internet', 'Menyembunyikan kesalahan AI', 'Membantu Pemeriksa Fakta memilih bagian yang perlu diverifikasi lebih dulu'], benar: 3,
        jelas: 'Penanda keraguan membantu memprioritaskan <b>verifikasi</b>, walaupun bagian lain tetap harus diperiksa.' },
      { q: 'Langkah pertama memverifikasi angka host dari AI adalah…', opsi: ['Menanyakan ulang sampai AI setuju', 'Menghitung ulang dengan 2ⁿ − 2', 'Langsung menerapkannya ke router', 'Menghapus percakapan'], benar: 1,
        jelas: '<b>Hitung ulang</b> dulu, lalu bandingkan dengan bahan bacaan dan uji di Packet Tracer.' },
      { q: 'Bagaimana mencantumkan bantuan AI pada laporan kelompok?', opsi: ['Tidak perlu dicantumkan', 'Cukup menulis "dibantu internet"', 'Menulis layanan yang dipakai, tanggal, dan prompt-nya', 'Mengakui sebagai tulisan sendiri'], benar: 2,
        jelas: 'Penggunaan AI dicantumkan seperti sumber lain: <b>layanan, tanggal, dan prompt</b>. Ini bagian dari sikap jujur.' },
      { q: 'Deteksi anomali dengan machine learning bekerja dengan cara…', opsi: ['Memblokir semua lalu lintas malam hari', 'Mengganti router secara otomatis', 'Menambah bandwidth', 'Mempelajari pola lalu lintas normal lalu menandai yang menyimpang'], benar: 3,
        jelas: 'Model membentuk <b>baseline</b> perilaku normal, lalu menandai yang jauh menyimpang. Administrator yang memutuskan tindakannya.' },
      { q: 'Siapa yang bertanggung jawab atas keputusan menerapkan rekomendasi AI?', opsi: ['Kelompok atau teknisi yang menerapkannya', 'Layanan AI', 'Penyedia internet', 'Tidak ada'], benar: 0,
        jelas: 'AI hanya rekan diskusi. <b>Keputusan dan tanggung jawab</b> tetap pada manusia yang menerapkannya.' }
    ],
    m3: [
      { q: 'Log prompt AI dan lembar verifikasi disimpan di subfolder…', opsi: ['01-Perencanaan', '02-Evaluasi', '03-Konfigurasi', '05-Presentasi'], benar: 1,
        jelas: '<b>02-Evaluasi</b> berisi lembar evaluasi, log prompt AI, dan lembar verifikasi.' },
      { q: 'Nama berkas yang sesuai konvensi TanggalKelompok_Isi_Versi adalah…', opsi: ['final fix banget.docx', 'Untitled document', 'tugas jaringan.docx', '20261209_Kel3_Evaluasi-Topologi_v2'], benar: 3,
        jelas: 'Nama baku memudahkan mencari, mengurutkan, dan melacak versi berkas.' },
      { q: 'Hak akses yang tepat untuk guru penilai yang hanya memberi masukan adalah…', opsi: ['Pemilik', 'Editor', 'Pemberi komentar', 'Siapa saja yang memiliki link dapat mengedit'], benar: 2,
        jelas: '<b>Pemberi komentar</b> bisa memberi masukan tanpa mengubah isi dokumen.' },
      { q: 'Mengapa opsi "Siapa saja yang memiliki link dapat mengedit" sebaiknya dihindari?', opsi: ['Tautan bisa diteruskan ke siapa saja yang lalu dapat mengubah atau menghapus isi', 'Berkas menjadi lebih lambat dibuka', 'Guru tidak bisa membuka berkas', 'Histori versi akan hilang'], benar: 0,
        jelas: 'Tautan publik dapat <b>diteruskan</b> tanpa kendali. Berikan akses sesuai peran saja.' },
      { q: 'Bagian dokumen terhapus tidak sengaja oleh teman. Fitur Google Docs untuk memulihkannya adalah…', opsi: ['Ekspor PDF', 'Hitungan kata', 'Mode layar penuh', 'Histori versi'], benar: 3,
        jelas: '<b>File › Histori versi</b> memperlihatkan siapa mengubah apa dan dapat memulihkan versi lama.' },
      { q: 'Supaya masukan untuk tulisan teman tidak langsung menimpa tulisannya, gunakan…', opsi: ['Mode Saran atau komentar', 'Menghapus lalu menulis ulang', 'Membuat salinan baru setiap kali', 'Mengubah hak akses teman menjadi Pelihat'], benar: 0,
        jelas: '<b>Mode Saran</b> dan komentar membuat pemilik tulisan bisa menerima atau menolak perubahan.' },
      { q: 'Pada presentasi 5 slide, slide ke-3 berisi…', opsi: ['Kebutuhan dan rancangan awal', 'Kesimpulan dan rencana pengembangan', 'Rekomendasi AI yang diterima, ditolak, dan alasannya', 'Hasil uji Packet Tracer'], benar: 2,
        jelas: 'Urutannya: rancangan awal, temuan audit, <b>rekomendasi AI</b>, perbaikan dan uji, lalu kesimpulan.' },
      { q: 'Format umpan balik pada lembar peer review adalah…', opsi: ['Nilai angka saja', 'Satu hal yang sudah baik, satu saran perbaikan, dan satu pertanyaan', 'Daftar kesalahan penyaji', 'Komentar bebas tanpa saran'], benar: 1,
        jelas: 'Format ini membuat masukan <b>seimbang dan santun</b>: ada pujian, saran, dan pertanyaan.' }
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

  /* ---------- Ikon tambahan P10 ---------- */
  IKON.awan = '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M20 46h26a10 10 0 0 0 0-20 14 14 0 0 0-27-3A11 11 0 0 0 20 46z" fill="#009BFF"/></svg>';
  IKON.ap = '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="14" y="38" width="36" height="12" rx="4" fill="#0B3B7B"/><circle cx="32" cy="44" r="2.5" fill="#F7B217"/><path d="M19 29a18 18 0 0 1 26 0M25 34a9 9 0 0 1 14 0" stroke="#009BFF" stroke-width="3.5" fill="none" stroke-linecap="round"/></svg>';
  IKON.server = '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="16" y="10" width="32" height="44" rx="4" fill="#0B3B7B"/><rect x="21" y="16" width="22" height="6" rx="2" fill="#009BFF"/><rect x="21" y="27" width="22" height="6" rx="2" fill="#009BFF"/><rect x="21" y="38" width="22" height="6" rx="2" fill="#009BFF"/><circle cx="40" cy="48" r="2" fill="#F7B217"/></svg>';

  /* ============================================================ BERANDA */
  if (halaman === 'beranda') {
    var p = prog(), d0 = muat();
    var kartuMisi = [
      { id: 'm1', buka: true, mulai: d0.spof || d0.srtTemuan || d0.vlsm || (d0.kuis && d0.kuis.m1) },
      { id: 'm2', buka: !!p.m1, mulai: d0.srtPrivasi || d0.fakta || d0.anomali || d0.isian || (d0.kuis && d0.kuis.m2) },
      { id: 'm3', buka: !!p.m2, mulai: d0.srtFolder || d0.akses || d0.versi || d0.srtSlide || (d0.kuis && d0.kuis.m3) }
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

  /* ============================================================ MISI 1: AUDITOR JARINGAN */
  if (halaman === 'audit') {
    // A. Uji ping rancangan contoh + single point of failure (panggung beranimasi)
    var RUANG = ['Lab TKJ', 'Lab RPL', 'Kantor', 'AP WiFi', 'Server'];
    var NODE_AUDIT = {
      Internet: { x: 50, y: 9, ikon: 'awan', ket: '' },
      'R-Sekolah': { x: 50, y: 31, ikon: 'router', ket: '' },
      'SW Inti': { x: 50, y: 54, ikon: 'sw', ket: '24/24 port · 1 uplink' },
      'Lab TKJ': { x: 10, y: 80, ikon: 'sw', ket: '40 host' },
      'Lab RPL': { x: 30, y: 80, ikon: 'sw', ket: '40 host' },
      Kantor: { x: 50, y: 80, ikon: 'sw', ket: '25 host' },
      'AP WiFi': { x: 70, y: 80, ikon: 'ap', ket: '100 host' },
      Server: { x: 90, y: 80, ikon: 'server', ket: '6 host' }
    };
    var MATI = {
      '': { nama: '', putus: [] },
      inti: { nama: 'SW Inti', node: 'SW Inti', putus: RUANG },
      uplink: { nama: 'Uplink R-Sekolah–SW Inti', uplink: true, putus: RUANG },
      tkj: { nama: 'SW Lab TKJ', node: 'Lab TKJ', putus: ['Lab TKJ'] },
      ap: { nama: 'AP WiFi', node: 'AP WiFi', putus: ['AP WiFi'] },
      server: { nama: 'Server', node: 'Server', putus: ['Server'] }
    };
    var mati = '', auditJalan = false, pgAudit = null;
    function gambarAudit() {
      var m = MATI[mati], intiMati = m.node === 'SW Inti';
      var links = [['Internet', 'R-Sekolah', 'link'], ['R-Sekolah', 'SW Inti', (m.uplink || intiMati) ? 'putus' : 'trunk']];
      RUANG.forEach(function (r) { links.push(['SW Inti', r, (intiMati || m.node === r) ? 'putus' : '']); });
      pgAudit = panggung($('pg-audit'), { nodes: NODE_AUDIT, links: links });
      if (m.node) pgAudit.node(m.node).classList.add('mati');
    }
    $('matikan-pilih').addEventListener('change', function () {
      if (auditJalan) { this.value = mati; return; }
      mati = this.value; gambarAudit();
      $('audit-info').textContent = mati ? MATI[mati].nama + ' dimatikan. Tekan Uji ping untuk melihat akibatnya.' : 'Semua perangkat menyala.';
    });
    $('btn-ping-semua').addEventListener('click', function () {
      if (auditJalan) return; auditJalan = true; gambarAudit();
      var m = MATI[mati], pk = pgAudit.paket, pr = Promise.resolve(), gagal = [];
      pgAudit.node('R-Sekolah').classList.add('aktif');
      RUANG.forEach(function (r) {
        pr = pr.then(function () {
          labelPaket(pk, 'ping ' + r, '');
          if (m.putus.indexOf(r) < 0) {
            return jalur(pgAudit, 'R-Sekolah', [{ ke: 'SW Inti', ms: 380 }, { ke: r, ms: 420 }]).then(function () { pgAudit.node(r).classList.add('sampai'); });
          }
          var langkah = (m.uplink || m.node === 'SW Inti') ? [{ ke: 'SW Inti', ms: 420 }] : [{ ke: 'SW Inti', ms: 380 }, { ke: r, ms: 420 }];
          return jalur(pgAudit, 'R-Sekolah', langkah).then(function () { labelPaket(pk, 'RTO', 'gagal'); pgAudit.node(r).classList.add('gagal'); gagal.push(r); return jeda(250); });
        });
      });
      pr.then(function () {
        pk.hidden = true; auditJalan = false;
        var t = mati ? MATI[mati].nama + ' mati. ' : '';
        if (!gagal.length) t += 'Ping ke kelima ruang berhasil. Tetapi apakah itu berarti rancangannya efisien, aman, dan siap berkembang?';
        else t += 'Ruang terputus: ' + gagal.join(', ') + ' (' + gagal.length + ' dari 5 ruang).';
        $('audit-info').textContent = t;
      });
    });
    gambarAudit();
    $('audit-info').textContent = 'Semua perangkat menyala. Tekan Uji ping ke semua ruang.';

    var SPOF = ['inti', 'uplink', 'tkj', 'ap', 'server'], spofSimpan = ambil('spof') || {};
    SPOF.forEach(function (k) { $('spof-' + k).checked = !!spofSimpan[k]; });
    function bacaSpof() { var v = {}; SPOF.forEach(function (k) { v[k] = $('spof-' + k).checked; }); return v; }
    function cekSpof(diam) {
      var v = bacaSpof(), c = [], ok = v.inti && v.uplink && !v.tkj && !v.ap && !v.server;
      if (ok) c.push(['ok', 'Tepat. SW Inti dan satu-satunya uplink adalah <b>single point of failure</b>: bila salah satunya gagal, kelima ruang terputus. Perbaikannya: switch inti cadangan atau uplink ganda.']);
      else {
        if (!v.inti || !v.uplink) c.push(['err', 'Masih ada bagian yang bila gagal memutus kelima ruang sekaligus. Matikan setiap perangkat satu per satu, lalu uji ping.']);
        if (v.tkj || v.ap || v.server) c.push(['err', 'Perangkat yang bila mati hanya memutus satu ruang bukan single point of failure seluruh jaringan.']);
      }
      if (ok && !prog().m1_spof) setProg({ m1_spof: true });
      if (ok || !diam) isiCek($('cek-spof'), c);
      segarkanSelesai('m1');
    }
    $('btn-cek-spof').addEventListener('click', function () { taruh('spof', bacaSpof()); cekSpof(false); });
    if (prog().m1_spof) cekSpof(true);

    // B. Kelompokkan temuan (seret & lepas)
    var ASPEK = { ef: 'Efisiensi', ka: 'Keamanan', sk: 'Skalabilitas' };
    var TEMUAN = [
      { id: 't1', t: 'Server 6 host memakai /24', b: 'ef', j: 'hanya 6 dari 254 alamat terpakai (≈ 2,4%).' },
      { id: 't2', t: 'WiFi tamu satu jaringan dengan kantor dan server', b: 'ka', j: 'tamu bisa menjangkau data guru dan server.' },
      { id: 't3', t: 'Switch inti 24/24 port sudah terpakai', b: 'sk', j: 'tidak ada port cadangan untuk ruang baru.' },
      { id: 't4', t: 'Membeli 3 router padahal 1 router cukup', b: 'ef', j: 'perangkat berlebih membuat biaya tidak sebanding manfaat.' },
      { id: 't5', t: 'Password WiFi ditempel di dinding', b: 'ka', j: 'siapa saja yang lewat bisa masuk ke jaringan.' },
      { id: 't6', t: 'Tanpa susunan inti–distribusi–akses', b: 'sk', j: 'menambah gedung berarti merombak jaringan.' },
      { id: 't7', t: 'Satu switch inti tanpa cadangan', b: 'ka', j: 'single point of failure mengancam ketersediaan layanan.' },
      { id: 't8', t: 'Semua ruang memakai /24 tanpa melihat kebutuhan', b: 'ef', j: 'prefix belum disesuaikan dengan jumlah host (belum VLSM).' }
    ];
    sortir({ kunci: 'srtTemuan', wadah: 'srt-temuan', tombol: 'btn-cek-temuan', cekEl: 'cek-temuan', tugas: 'm1_temuan', misi: 'm1',
      petunjuk: 'Tanyakan: ini soal pemborosan, soal perlindungan dan ketersediaan, atau soal kesiapan berkembang?', item: TEMUAN,
      bin: [{ id: 'ef', t: 'Efisiensi', k: 'alamat, perangkat, biaya', kelas: 'ef' }, { id: 'ka', t: 'Keamanan', k: 'perlindungan & ketersediaan', kelas: 'ka' }, { id: 'sk', t: 'Skalabilitas', k: 'siap dikembangkan', kelas: 'sk' }],
      benar: function (it) { return it.b; }, jelas: function (it) { return ASPEK[it.b] + ': ' + it.j; } });

    // C. Efisiensi dan prefix VLSM
    var SEG = [{ id: 'wifi', nama: 'WiFi siswa', butuh: 100 }, { id: 'tkj', nama: 'Lab TKJ', butuh: 40 }, { id: 'rpl', nama: 'Lab RPL', butuh: 40 }, { id: 'kantor', nama: 'Kantor guru', butuh: 25 }, { id: 'server', nama: 'Server', butuh: 6 }];
    var PFX = [23, 24, 25, 26, 27, 28, 29, 30];
    function hostDari(p) { return Math.pow(2, 32 - p) - 2; }
    function persen(a, b) { return String(Math.round(a / b * 1000) / 10).replace('.', ',') + '%'; }
    function prefixTepat(n) { for (var q = 30; q >= 1; q--) if (hostDari(q) >= n) return q; return 0; }
    var vlsmSimpan = ambil('vlsm') || {};
    $('vlsm-baris').innerHTML = SEG.map(function (s) {
      return '<tr><th scope="row">' + s.nama + '</th><td data-label="Butuh">' + s.butuh + ' host</td><td data-label="Rancangan contoh" class="mono">/24 · ' + persen(s.butuh, 254) + '</td>' +
        '<td data-label="Prefix VLSM"><label class="sr-only" for="pfx-' + s.id + '">Prefix ' + s.nama + '</label><select class="input mono" id="pfx-' + s.id + '"><option value="">— pilih —</option>' +
        PFX.map(function (q) { return '<option value="' + q + '"' + (String(vlsmSimpan[s.id]) === String(q) ? ' selected' : '') + '>/' + q + '</option>'; }).join('') + '</select></td>' +
        '<td data-label="Host tersedia" class="mono" id="ts-' + s.id + '">—</td><td data-label="Efisiensi" class="mono" id="ef-' + s.id + '">—</td></tr>';
    }).join('');
    function hitungVlsm() {
      SEG.forEach(function (s) {
        var v = $('pfx-' + s.id).value, ts = $('ts-' + s.id), ef = $('ef-' + s.id);
        if (!v) { ts.textContent = '—'; ef.textContent = '—'; ef.className = 'mono'; return; }
        var h = hostDari(+v); ts.textContent = '2^' + (32 - v) + ' − 2 = ' + h;
        if (h < s.butuh) { ef.textContent = 'tidak cukup'; ef.className = 'mono nilai-buruk'; }
        else { ef.textContent = persen(s.butuh, h); ef.className = 'mono ' + (+v === prefixTepat(s.butuh) ? 'nilai-baik' : 'nilai-sedang'); }
      });
    }
    SEG.forEach(function (s) { $('pfx-' + s.id).addEventListener('change', hitungVlsm); });
    hitungVlsm();
    function cekVlsm(diam) {
      var c = [], ok = true;
      SEG.forEach(function (s) {
        var v = $('pfx-' + s.id).value, t = prefixTepat(s.butuh);
        if (!v) { ok = false; c.push(['err', s.nama + ': prefix belum dipilih.']); return; }
        var h = hostDari(+v);
        if (h < s.butuh) { ok = false; c.push(['err', s.nama + ': /' + v + ' hanya ' + h + ' host, tidak cukup untuk ' + s.butuh + ' host.']); }
        else if (+v !== t) { ok = false; c.push(['err', s.nama + ': /' + v + ' cukup, tetapi boros (efisiensi ' + persen(s.butuh, h) + '). Masih ada prefix lebih kecil yang cukup.']); }
        else c.push(['ok', s.nama + ': /' + v + ' memberi ' + h + ' host, efisiensi ' + persen(s.butuh, h) + ' (rancangan contoh hanya ' + persen(s.butuh, 254) + ').']);
      });
      if (ok && !prog().m1_vlsm) setProg({ m1_vlsm: true });
      if (ok || !diam) isiCek($('cek-vlsm'), c);
      segarkanSelesai('m1');
    }
    $('btn-cek-vlsm').addEventListener('click', function () { var v = {}; SEG.forEach(function (s) { v[s.id] = $('pfx-' + s.id).value; }); taruh('vlsm', v); cekVlsm(false); });
    if (prog().m1_vlsm) cekVlsm(true);

    pasangKuis('m1', function () { segarkanSelesai('m1'); });
    segarkanSelesai('m1');
    $('btn-m1-selesai').addEventListener('click', function () { window.location.href = 'fakta.html'; });
  }

  /* ============================================================ MISI 2: PERIKSA FAKTA AI */
  if (halaman === 'fakta') {
    bannerUrut('m1', 'Misi 1', 'audit.html');
    // A. Privasi prompt (seret & lepas)
    var DATA_PROMPT = [
      { id: 'd1', t: 'Lab TKJ butuh 40 host', b: 'aman', j: 'jumlah host dibutuhkan untuk menilai efisiensi.' },
      { id: 'd2', t: 'Password WiFi: Sawit#2026', b: 'samar', j: 'tulis PASSWORD-DISAMARKAN.' },
      { id: 'd3', t: 'IP publik sekolah 103.47.xx.xx', b: 'samar', j: 'tulis IP-PUBLIK.' },
      { id: 'd4', t: 'Tabel VLSM 192.168.20.0/23', b: 'aman', j: 'IP privat aman dipakai sebagai contoh.' },
      { id: 'd5', t: 'Nama dan NIS siswa pengguna lab', b: 'samar', j: 'data pribadi dilindungi UU PDP; cukup jumlah host.' },
      { id: 'd6', t: 'Satu switch inti 24 port, satu uplink', b: 'aman', j: 'deskripsi topologi dibutuhkan dan tidak rahasia.' },
      { id: 'd7', t: 'Username admin router: admin-tkj', b: 'samar', j: 'akun admin tidak dibutuhkan untuk menilai rancangan.' },
      { id: 'd8', t: 'WiFi tamu satu VLAN dengan server', b: 'aman', j: 'kelemahan rancangan boleh dibahas tanpa data rahasia.' }
    ];
    sortir({ kunci: 'srtPrivasi', wadah: 'srt-privasi', tombol: 'btn-cek-privasi', cekEl: 'cek-privasi', tugas: 'm2_privasi', misi: 'm2',
      petunjuk: 'Apakah data ini bisa dipakai orang lain untuk masuk ke jaringan atau mengenali seseorang?', item: DATA_PROMPT,
      bin: [{ id: 'aman', t: 'Boleh ditulis di prompt', k: 'dibutuhkan untuk analisis', kelas: 'aman' }, { id: 'samar', t: 'Samarkan atau hapus', k: 'data sensitif', kelas: 'samar' }],
      benar: function (it) { return it.b; }, jelas: function (it) { return (it.b === 'aman' ? 'boleh: ' : 'samarkan: ') + it.j; } });

    // B. Asisten AI tiruan (animasi mengetik) + kalkulator + keputusan verifikasi
    var REKOM = [
      { t: 'Kantor guru (25 host) cukup memakai /28 supaya hemat.', b: 1, j: '/28 hanya 2⁴ − 2 = 14 host. Kantor butuh /27 (30 host).' },
      { t: 'Server (6 host) cukup memakai /29.', b: 0, j: '2³ − 2 = 6 host, pas dengan kebutuhan (efisiensi 100%).' },
      { t: 'Lab TKJ memakai /26 karena /26 menyediakan 64 host yang dapat dipakai.', b: 1, j: 'Prefix-nya tepat, tetapi angkanya keliru: 2⁶ − 2 = 62 host. Koreksi sebelum dicatat.' },
      { t: 'Tamu cukup diberi password WiFi berbeda agar aman.', b: 1, j: 'Password tidak memisahkan jaringan. Tamu yang satu VLAN tetap bisa menjangkau server.' },
      { t: 'Pindahkan WiFi tamu ke VLAN 60 dengan ACL yang hanya mengizinkan akses internet.', b: 2, j: 'Arahnya sesuai bahan bacaan, tetapi ACL mudah salah arah. Uji dulu: ping tamu ke server harus gagal, ke internet harus berhasil.' }
    ];
    var VONIS = ['Diterima: terbukti benar', 'Ditolak/dikoreksi: terbukti keliru', 'Uji dulu di Packet Tracer'];
    var chatJalan = false;
    function gelembung(kelas, html) { var d = document.createElement('div'); d.className = 'chat-gelembung ' + kelas; d.innerHTML = html; $('chat').appendChild(d); return d; }
    function isiChat(animasi) {
      $('chat').innerHTML = '';
      gelembung('saya', '<b>Penanya AI</b>Peran Anda: auditor jaringan SMK. Kebutuhan: Lab TKJ 40, Lab RPL 40, kantor 25, WiFi siswa 100, server 6 host. Rancangan: semua ruang /24, satu switch inti, password PASSWORD-DISAMARKAN. Berikan paling banyak 5 rekomendasi. Tandai informasi yang masih perlu diverifikasi.');
      var ai = gelembung('ai', '<b>Asisten AI (tiruan)</b><ol class="chat-ol"></ol><small class="chat-catatan">Saya cukup yakin dengan semua rekomendasi di atas.</small>');
      var ol = ai.querySelector('ol');
      function tambah(r) { var li = document.createElement('li'); li.textContent = r.t; ol.appendChild(li); return li; }
      if (!animasi) { REKOM.forEach(tambah); ai.classList.add('lengkap'); return Promise.resolve(); }
      ai.classList.add('mengetik');
      return jeda(900).then(function () {
        ai.classList.remove('mengetik');
        return REKOM.reduce(function (pr, r) { return pr.then(function () { tambah(r).className = 'muncul'; return jeda(450); }); }, Promise.resolve());
      }).then(function () { ai.classList.add('lengkap'); });
    }
    $('btn-kirim-prompt').addEventListener('click', function () {
      if (chatJalan) return; chatJalan = true;
      isiChat(true).then(function () { chatJalan = false; taruh('chat', true); });
    });
    if (ambil('chat')) isiChat(false);
    else $('chat').innerHTML = '<p class="chat-kosong">Belum ada percakapan. Tekan <b>Kirim prompt</b>.</p>';
    function hitungKalk() {
      var q = parseInt($('kalk-prefix').value.replace('/', ''), 10), n = 32 - q;
      $('kalk-hasil').innerHTML = 'n = 32 − ' + q + ' = ' + n + ' → 2<sup>' + n + '</sup> − 2 = <b>' + (Math.pow(2, n) - 2) + ' host</b>';
    }
    $('kalk-prefix').addEventListener('change', hitungKalk); hitungKalk();
    pasangPilihan({ kunci: 'fakta', wadah: 'fakta-soal', tombol: 'btn-cek-fakta', cekEl: 'cek-fakta', tugas: 'm2_fakta', misi: 'm2', kosong: '— pilih keputusan —',
      petunjuk: 'Hitung ulang angkanya dengan kalkulator, bandingkan dengan bahan bacaan, dan ingat: perubahan konfigurasi keamanan diuji dulu.',
      data: REKOM.map(function (r) { return { s: 'AI: “' + esc(r.t) + '”', o: VONIS, b: r.b, j: r.j }; }) });

    // C. Deteksi anomali lalu lintas (grafik beranimasi, batang bisa diketuk)
    var LALU = [{ jam: '00', v: 3, n: 3 }, { jam: '02', v: 46, n: 3 }, { jam: '04', v: 41, n: 3 }, { jam: '06', v: 9, n: 8 }, { jam: '08', v: 63, n: 60 }, { jam: '10', v: 68, n: 65 },
      { jam: '12', v: 37, n: 40 }, { jam: '14', v: 57, n: 60 }, { jam: '16', v: 24, n: 22 }, { jam: '18', v: 7, n: 6 }, { jam: '20', v: 4, n: 4 }, { jam: '22', v: 3, n: 3 }];
    var ANOMALI = ['02', '04'], SKALA = 72;
    var anSimpan = ambil('anomali') || {}, pilihJam = anSimpan.jam || [], grafikMuat = !!ambil('grafikMuat');
    if (anSimpan.t !== undefined) $('anomali-tindakan').value = anSimpan.t;
    function tinggi(v) { return Math.round(v / SKALA * 100); }
    function gambarGrafik(animasi) {
      $('grafik').classList.toggle('kosong', !grafikMuat);
      $('grafik').innerHTML = LALU.map(function (d) {
        var dipilih = pilihJam.indexOf(d.jam) >= 0;
        return '<button type="button" class="batang' + (dipilih ? ' dipilih' : '') + '" data-jam="' + d.jam + '" aria-pressed="' + dipilih + '" aria-label="Pukul ' + d.jam + '.00: ' + (grafikMuat ? d.v + ' GB, pola normal ' + d.n + ' GB' : 'belum dimuat') + '"' + (grafikMuat ? '' : ' disabled') + '>' +
          '<span class="batang-isi" style="height:' + (grafikMuat && !animasi ? tinggi(d.v) : 0) + '%"></span>' + (grafikMuat ? '<span class="batang-normal" style="bottom:' + tinggi(d.n) + '%"></span>' : '') + '<span class="batang-jam">' + d.jam + '</span></button>';
      }).join('');
      if (animasi) {
        void $('grafik').offsetWidth;
        $('grafik').querySelectorAll('.batang-isi').forEach(function (b, i) { setTimeout(function () { b.style.height = tinggi(LALU[i].v) + '%'; }, 70 * i); });
      }
    }
    $('btn-muat-grafik').addEventListener('click', function () { grafikMuat = true; taruh('grafikMuat', true); gambarGrafik(true); });
    $('grafik').addEventListener('click', function (e) {
      var b = e.target.closest('.batang'); if (!b || !grafikMuat) return;
      var j = b.getAttribute('data-jam'), i = pilihJam.indexOf(j);
      if (i >= 0) pilihJam.splice(i, 1); else pilihJam.push(j);
      b.classList.toggle('dipilih', i < 0); b.setAttribute('aria-pressed', String(i < 0));
      if ($('cek-anomali').children.length) $('cek-anomali').classList.add('usang');
    });
    gambarGrafik(false);
    function cekAnomali(diam) {
      var c = [], ok = true, tind = $('anomali-tindakan').value;
      var lebih = pilihJam.filter(function (j) { return ANOMALI.indexOf(j) < 0; }), kurang = ANOMALI.filter(function (j) { return pilihJam.indexOf(j) < 0; });
      $('cek-anomali').classList.remove('usang');
      if (!grafikMuat) { ok = false; c.push(['err', 'Muat dulu data lalu lintasnya.']); }
      else {
        if (lebih.length) { ok = false; c.push(['err', 'Pukul ' + lebih.sort().map(function (j) { return j + '.00'; }).join(', ') + ' masih dekat dengan pola normalnya. Ramai pada jam pelajaran itu wajar.']); }
        if (kurang.length) { ok = false; c.push(['err', 'Masih ada jam yang lalu lintasnya jauh di atas pola normal. Bandingkan setiap batang dengan garis putus-putus.']); }
        if (!lebih.length && !kurang.length) c.push(['ok', 'Tepat. Pukul 02.00 dan 04.00 lab kosong dan pola normalnya hampir nol, tetapi lalu lintasnya melonjak. Itulah <b>anomali</b>.']);
      }
      if (tind === '') { ok = false; c.push(['err', 'Tindakan belum dipilih.']); }
      else if (tind !== '1') { ok = false; c.push(['err', 'Tindakan belum tepat. Mesin hanya menandai anomali; administrator yang memeriksa lalu memutuskan.']); }
      else c.push(['ok', 'Administrator memeriksa PC itu dan memindai malware, tanpa mematikan seluruh jaringan.']);
      if (ok && !prog().m2_anomali) setProg({ m2_anomali: true });
      if (ok || !diam) isiCek($('cek-anomali'), c);
      segarkanSelesai('m2');
    }
    $('btn-cek-anomali').addEventListener('click', function () { taruh('anomali', { jam: pilihJam.slice(), t: $('anomali-tindakan').value }); cekAnomali(false); });
    if (prog().m2_anomali) cekAnomali(true);

    // D. Isian singkat
    isian({ kunci: 'isian', wadah: 'isian-soal', tombol: 'btn-cek-isian', cekEl: 'cek-isian', tugas: 'm2_isian', misi: 'm2', data: [
      { s: 'Jumlah host yang dapat dipakai pada prefix /26 adalah …', terima: ['62', '62 host'], ph: 'angka', j: '2⁶ − 2 = 62 host, bukan 64.' },
      { s: 'Jawaban AI yang terdengar meyakinkan tetapi tidak sesuai fakta disebut …', terima: ['halusinasi', 'halusinasi ai', 'hallucination'], j: 'Halusinasi AI.' },
      { s: 'Gambaran perilaku normal jaringan yang menjadi pembanding dalam deteksi anomali disebut …', terima: ['baseline', 'base line'], j: 'Baseline.' },
      { s: 'Prefix terkecil yang cukup untuk ruang dengan 30 host adalah /…', terima: ['27', '/27'], ph: '/?', j: '/27 menyediakan 2⁵ − 2 = 30 host.' }
    ] });

    pasangKuis('m2', function () { segarkanSelesai('m2'); });
    segarkanSelesai('m2');
    $('btn-m2-selesai').addEventListener('click', function () { window.location.href = 'dokumentasi.html'; });
  }

  /* ============================================================ MISI 3: DOKUMENTATOR DRIVE */
  if (halaman === 'dokumentasi') {
    bannerUrut('m2', 'Misi 2', 'fakta.html');
    // A. Berkas ke folder (seret & lepas)
    var FOLDER = { f1: '01-Perencanaan', f2: '02-Evaluasi', f3: '03-Konfigurasi', f4: '04-Dokumentasi', f5: '05-Presentasi' };
    var BERKAS = [
      { id: 'b1', t: '20261209_Kel3_Log-Prompt-AI_v1', b: 'f2', j: 'log prompt AI termasuk evaluasi.' },
      { id: 'b2', t: '20261202_Kel3_Tabel-VLSM_v2', b: 'f1', j: 'tabel VLSM adalah dokumen perencanaan dari P9.' },
      { id: 'b3', t: '20261209_Kel3_Uji-Ping-Tamu.png', b: 'f4', j: 'tangkapan layar hasil uji masuk dokumentasi.' },
      { id: 'b4', t: '20261209_Kel3_Presentasi_v3', b: 'f5', j: 'Google Slides final masuk presentasi.' },
      { id: 'b5', t: '20261209_Kel3_Rancangan-Perbaikan_v1.pkt', b: 'f3', j: 'berkas Packet Tracer masuk konfigurasi.' },
      { id: 'b6', t: '20261202_Kel3_RAB_v1', b: 'f1', j: 'rencana anggaran termasuk perencanaan.' },
      { id: 'b7', t: '20261209_Kel3_Lembar-Verifikasi_v1', b: 'f2', j: 'lembar verifikasi saran AI termasuk evaluasi.' },
      { id: 'b8', t: '20261209_Kel3_Foto-Rak-Switch.jpg', b: 'f4', j: 'foto perangkat dan kegiatan masuk dokumentasi.' }
    ];
    sortir({ kunci: 'srtFolder', wadah: 'srt-folder', tombol: 'btn-cek-folder', cekEl: 'cek-folder', tugas: 'm3_folder', misi: 'm3',
      petunjuk: 'Lihat bagian Isi pada nama berkas: perencanaan, evaluasi, konfigurasi, bukti uji, atau presentasi?', item: BERKAS,
      bin: [{ id: 'f1', t: '📁 01-Perencanaan', k: 'kebutuhan, topologi, VLSM, RAB' }, { id: 'f2', t: '📁 02-Evaluasi', k: 'evaluasi, log AI, verifikasi' }, { id: 'f3', t: '📁 03-Konfigurasi', k: '.pkt, export' },
        { id: 'f4', t: '📁 04-Dokumentasi', k: 'foto, tangkapan layar' }, { id: 'f5', t: '📁 05-Presentasi', k: 'Google Slides final' }],
      benar: function (it) { return it.b; }, jelas: function (it) { return FOLDER[it.b] + ': ' + it.j; } });

    // B. Dialog Bagikan tiruan
    var AKSES = ['Pelihat', 'Pemberi komentar', 'Editor'];
    var ORANG = [
      { id: 'anggota', nama: 'Anggota Kelompok 3 (4 orang)', ava: 'K3', b: 2, j: 'anggota mengerjakan dokumen bersama.' },
      { id: 'guru', nama: 'Guru penilai', ava: 'G', b: 1, j: 'guru memberi masukan tanpa mengubah isi.' },
      { id: 'reviewer', nama: 'Kelompok 4 (auditor)', ava: 'K4', b: 1, j: 'auditor menuliskan temuan sebagai komentar.' },
      { id: 'kepsek', nama: 'Kepala sekolah (membaca hasil final)', ava: 'KS', b: 0, j: 'cukup membaca rancangan final.' }
    ];
    var aksesSimpan = ambil('akses') || {};
    $('bagi-orang').innerHTML = ORANG.map(function (o) {
      return '<div class="bagi-baris"><span class="bagi-ava" aria-hidden="true">' + o.ava + '</span><label class="bagi-nama" for="akses-' + o.id + '">' + o.nama + '</label><select class="input" id="akses-' + o.id + '"><option value="">— pilih —</option>' +
        AKSES.map(function (a, i) { return '<option value="' + i + '"' + (String(aksesSimpan[o.id]) === String(i) ? ' selected' : '') + '>' + a + '</option>'; }).join('') + '</select></div>';
    }).join('');
    if (aksesSimpan.umum !== undefined) $('akses-umum').value = aksesSimpan.umum;
    function cekAkses(diam) {
      var c = [], ok = true;
      ORANG.forEach(function (o) {
        var v = $('akses-' + o.id).value;
        if (v === '') { ok = false; c.push(['err', o.nama + ': hak akses belum dipilih.']); }
        else if (+v === o.b) c.push(['ok', o.nama + ': ' + AKSES[o.b] + ', karena ' + o.j]);
        else { ok = false; c.push(['err', o.nama + ': ' + AKSES[+v] + ' belum tepat. ' + (+v > o.b ? 'Hak ini terlalu besar untuk perannya.' : 'Hak ini terlalu kecil untuk perannya.')]); }
      });
      var u = $('akses-umum').value;
      if (u === '0') c.push(['ok', 'Akses umum Dibatasi: hanya orang yang ditambahkan yang bisa membuka.']);
      else { ok = false; c.push(['err', 'Akses umum lewat link berisiko: tautan bisa diteruskan ke siapa saja' + (u === '2' ? ' dan mereka bisa mengubah atau menghapus isi.' : '.')]); }
      if (ok && !prog().m3_akses) setProg({ m3_akses: true });
      if (ok || !diam) isiCek($('cek-akses'), c);
      segarkanSelesai('m3');
    }
    $('btn-bagikan').addEventListener('click', function () {
      var v = { umum: $('akses-umum').value }; ORANG.forEach(function (o) { v[o.id] = $('akses-' + o.id).value; });
      taruh('akses', v); cekAkses(false);
    });
    if (prog().m3_akses) cekAkses(true);

    // C. Histori versi (animasi perubahan dokumen)
    var BAGIAN_DOK = ['Topologi dan tabel VLSM', 'Temuan audit tiga aspek', 'Rekomendasi AI dan verifikasi'];
    var VERSI = [
      { id: 'v1', waktu: '9 Des, 08.10', oleh: 'Rina', nama: 'Sebelum audit', isi: [0], ubah: 'menambahkan topologi dan tabel VLSM' },
      { id: 'v2', waktu: '9 Des, 08.40', oleh: 'Bima', isi: [0, 1], baru: 1, ubah: 'menambahkan temuan audit' },
      { id: 'v3', waktu: '9 Des, 09.15', oleh: 'Sari', isi: [0, 1, 2], baru: 2, ubah: 'menambahkan rekomendasi AI dan verifikasi' },
      { id: 'v4', waktu: '9 Des, 09.30', oleh: 'Dodi', isi: [0, 2], hapus: 1, ubah: 'tidak sengaja menghapus temuan audit' }
    ];
    var versiPilih = (ambil('versi') || {}).pilih || '', historiJalan = false;
    function gambarDok(vi, sorot) {
      var v = VERSI[vi];
      $('versi-dok').innerHTML = '<div class="dok-judul">20261209_Kel3_Evaluasi-Topologi</div>' + BAGIAN_DOK.map(function (b, i) {
        if (v.isi.indexOf(i) >= 0) return '<div class="dok-bagian' + (sorot && v.baru === i ? ' baru' : '') + '"><b>' + (i + 1) + '.</b> ' + b + '<span class="dok-garis"></span><span class="dok-garis pendek"></span></div>';
        if (sorot && v.hapus === i) return '<div class="dok-bagian hapus"><b>' + (i + 1) + '.</b> ' + b + '</div>';
        return '';
      }).join('');
    }
    function gambarDaftar(aktif) {
      $('versi-daftar').innerHTML = '<div class="daftar-judul">Histori versi</div>' + VERSI.slice().reverse().map(function (v) {
        return '<button type="button" class="versi-item' + (versiPilih === v.id ? ' dipilih' : '') + (aktif === v.id ? ' aktif' : '') + '" data-versi="' + v.id + '" aria-pressed="' + (versiPilih === v.id) + '"><b>' + v.waktu + (v.nama ? ' · “' + v.nama + '”' : '') + '</b><small>' + v.oleh + ' ' + v.ubah + '</small></button>';
      }).join('');
    }
    $('versi-daftar').addEventListener('click', function (e) {
      var b = e.target.closest('.versi-item'); if (!b || historiJalan) return;
      versiPilih = b.getAttribute('data-versi'); var vi = +versiPilih.slice(1) - 1;
      gambarDaftar(versiPilih); gambarDok(vi, false);
      $('versi-info').textContent = 'Pratinjau versi ' + VERSI[vi].waktu + ' (' + VERSI[vi].oleh + '). Tekan Pulihkan bila ini versi yang benar.';
    });
    $('btn-putar-histori').addEventListener('click', function () {
      if (historiJalan) return; historiJalan = true; versiPilih = '';
      VERSI.reduce(function (pr, v, i) {
        return pr.then(function () { gambarDaftar(v.id); gambarDok(i, true); $('versi-info').textContent = v.waktu + ': ' + v.oleh + ' ' + v.ubah + '.'; return jeda(1100); });
      }, Promise.resolve()).then(function () {
        historiJalan = false; taruh('historiDiputar', true);
        $('versi-info').textContent = 'Versi terakhir kehilangan bagian Temuan audit. Klik versi yang ingin dipulihkan untuk melihat pratinjaunya.';
      });
    });
    gambarDaftar(''); gambarDok(3, false);
    $('versi-info').textContent = 'Dokumen sekarang (versi terakhir). Ada yang hilang? Putar histori versinya.';
    function cekVersi(diam) {
      var c = [], ok = versiPilih === 'v3';
      if (!versiPilih) c.push(['err', 'Pilih dulu satu versi di daftar Histori versi.']);
      else if (ok) c.push(['ok', 'Tepat. Versi 09.15 (Sari) masih memuat ketiga bagian. Setelah dipulihkan, beri nama versinya, misalnya "Final", lalu ingatkan teman memakai mode Saran.']);
      else if (versiPilih === 'v4') c.push(['err', 'Versi ini justru yang kehilangan bagian Temuan audit.']);
      else c.push(['err', 'Versi ini lengkap sampai waktunya, tetapi pekerjaan teman sesudahnya (' + (versiPilih === 'v1' ? 'temuan audit dan rekomendasi AI' : 'rekomendasi AI') + ') ikut hilang. Cari versi terbaru yang masih lengkap.']);
      if (ok && !prog().m3_versi) setProg({ m3_versi: true });
      if (ok || !diam) isiCek($('cek-versi'), c);
      if (ok) gambarDok(2, false);
      segarkanSelesai('m3');
    }
    $('btn-pulihkan').addEventListener('click', function () { if (historiJalan) return; taruh('versi', { pilih: versiPilih }); cekVersi(false); });
    if (prog().m3_versi) cekVersi(true);

    // D. Urutan presentasi 5 slide (seret & lepas)
    var SLIDE = [
      { id: 'sl3', t: 'Rekomendasi AI', k: 'diterima, ditolak, dan alasannya', b: 'n3' },
      { id: 'sl5', t: 'Kesimpulan', k: 'keterbatasan dan rencana pengembangan', b: 'n5' },
      { id: 'sl1', t: 'Kebutuhan dan rancangan awal', k: 'topologi dan tabel VLSM', b: 'n1' },
      { id: 'sl4', t: 'Rancangan perbaikan', k: 'hasil uji di Packet Tracer', b: 'n4' },
      { id: 'sl2', t: 'Temuan audit', k: 'tiga aspek beserta skor', b: 'n2' }
    ];
    sortir({ kunci: 'srtSlide', wadah: 'srt-slide', tombol: 'btn-cek-slide', cekEl: 'cek-slide', tugas: 'm3_slide', misi: 'm3',
      petunjuk: 'Ceritakan seperti alur kerja hari ini: rancangan awal, audit, AI, perbaikan, lalu kesimpulan.', item: SLIDE,
      bin: [1, 2, 3, 4, 5].map(function (n) { return { id: 'n' + n, t: 'Slide ' + n }; }),
      benar: function (it) { return it.b; }, jelas: function (it) { return 'tepat di slide ' + it.b.slice(1) + '.'; } });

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
      ['Misi 1 · Tugas auditor jaringan (' + s.m1.nTugas + '/3)', s.m1.tugas + ' / ' + s.m1.maksTugas],
      ['Misi 1 · Kuis (' + s.m1.benar + '/5 benar × 3)', s.m1.kuis + ' / ' + s.m1.maksKuis],
      ['Misi 2 · Tugas periksa fakta AI (' + s.m2.nTugas + '/4)', s.m2.tugas + ' / ' + s.m2.maksTugas],
      ['Misi 2 · Kuis (' + s.m2.benar + '/5 benar × 2)', s.m2.kuis + ' / ' + s.m2.maksKuis],
      ['Misi 3 · Tugas dokumentator Drive (' + s.m3.nTugas + '/4)', s.m3.tugas + ' / ' + s.m3.maksTugas],
      ['Misi 3 · Kuis (' + s.m3.benar + '/5 benar × 4)', s.m3.kuis + ' / ' + s.m3.maksKuis]
    ];
    var ul = $('result-breakdown');
    baris.forEach(function (b) { var li = document.createElement('li'); li.innerHTML = '<span>' + esc(b[0]) + '</span><span class="result-value">' + b[1] + '</span>'; ul.appendChild(li); });
    var HAL = { m1: ['Misi 1', 'audit.html'], m2: ['Misi 2', 'fakta.html'], m3: ['Misi 3', 'dokumentasi.html'] };
    ['m1', 'm2', 'm3'].forEach(function (m) {
      if (ph[m] && s[m].tugas === s[m].maksTugas && s[m].benar === 5) return;
      var li = document.createElement('li'); li.className = 'saran';
      li.innerHTML = '<span>' + (ph[m] ? 'Mau skor penuh? Ulangi kuis ' + HAL[m][0] + '.' : HAL[m][0] + ' belum selesai.') + '</span><a class="btn btn-ghost" href="' + HAL[m][1] + '">Ke ' + HAL[m][0] + '</a>';
      ul.appendChild(li);
    });
  }
});
