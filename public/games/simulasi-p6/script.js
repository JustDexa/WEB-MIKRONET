/* Mikronet — Simulasi Pertemuan 6 (multi-halaman): Proxy Server, Manajemen Bandwidth, dan Load Balancing pada MikroTik.
   Misi 1: Bagi Bandwidth · Misi 2: Dua Jalur ISP · Misi 3: Web Proxy di Winbox.
   Teknik DMI yang dipakai:
   (1) Navigasi tombol & halaman: beranda -> misi 1-3 (terkunci berurutan) -> hasil, tombol Selesai/Kembali di setiap misi.
   (2) Objek interaktif beranimasi: Misi 1A bilah kecepatan beraliran yang bereaksi pada metode antrean, FastTrack, dan PC aktif;
       Misi 2A panggung paket yang mengalir lewat WAN1/WAN2 sesuai tabel route, NAT, dan jalur ISP1 yang diputus.
   (3) Drag & drop (sortir): Misi 1B memilih simple queue/PCQ/queue tree; Misi 3C memilih Web Proxy Access/tls-host/tidak diblokir.
   (4) Kuis pilihan ganda (pasangKuis): 5 soal acak per misi dari BANK.
   (5) Kuis isian singkat (isian): Misi 1C (angka bandwidth, classifier, FastTrack) dan Misi 2D (ECMP, check-gateway, masquerade, torch).
   Skor akhir dilaporkan ke MIKRO-NET: parent.postMessage({type:'mikronet:hasil', skor, skorMaks:100}, '*'). */
document.addEventListener('DOMContentLoaded', function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };
  var halaman = document.body.getAttribute('data-halaman') || '';

  /* ---------- Penyimpanan ----------
     Di dalam iframe bersandbox, localStorage tidak dipakai. Progres disimpan di window.name (bertahan antarhalaman
     dalam satu iframe), dengan localStorage sebagai cadangan bila game dibuka langsung di browser. */
  var KUNCI = 'mikronet_p6_v1';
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
    m1: ['m1_adil', 'm1_metode', 'm1_isian'],
    m2: ['m2_ecmp', 'm2_skenario', 'm2_route', 'm2_isian'],
    m3: ['m3_proxy', 'm3_nat', 'm3_blokir', 'm3_kasus']
  };
  var NAMA_TUGAS = {
    m1_adil: 'rebutan bandwidth', m1_metode: 'pilih metode antrean', m1_isian: 'isian singkat',
    m2_ecmp: 'ECMP & failover', m2_skenario: 'prediksi skenario', m2_route: 'membaca tabel route', m2_isian: 'isian singkat',
    m3_proxy: 'IP › Web Proxy', m3_nat: 'NAT redirect', m3_blokir: 'proxy atau tls-host', m3_kasus: 'kasus troubleshooting'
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
      { q: 'Manajemen bandwidth di jaringan sekolah bertujuan untuk…', opsi: ['Menambah kapasitas internet dari ISP', 'Mengatur kecepatan maksimum tiap pengguna agar pemakaian adil', 'Memblokir situs tertentu', 'Mengganti kabel yang rusak'], benar: 1,
        jelas: 'Queue tidak menambah kapasitas. Queue <b>mengatur pembagian</b> kapasitas yang ada supaya tidak dikuasai satu pengguna.' },
      { q: 'Format max-limit pada simple queue MikroTik adalah…', opsi: ['upload/download', 'download/upload', 'minimum/maksimum', 'jam/menit'], benar: 0,
        jelas: 'Angka pertama <b>upload</b>, angka kedua <b>download</b>. 1M/2M = upload 1 Mbps, download 2 Mbps.' },
      { q: 'Simple queue dengan max-limit=2M/6M membatasi download PC menjadi…', opsi: ['2 Mbps', '8 Mbps', '4 Mbps', '6 Mbps'], benar: 3,
        jelas: 'Download adalah angka kedua, yaitu <b>6 Mbps</b>.' },
      { q: 'PCQ dengan max-limit 12M dipakai 3 PC yang mengunduh bersamaan. Tiap PC kira-kira mendapat…', opsi: ['12 Mbps', '4 Mbps', '3 Mbps', '36 Mbps'], benar: 1,
        jelas: 'PCQ membagi rata ke PC yang aktif: 12 ÷ 3 = <b>4 Mbps</b>.' },
      { q: 'Pada PCQ untuk upload, classifier yang tepat adalah…', opsi: ['dst-address', 'dst-port', 'src-address', 'protocol'], benar: 2,
        jelas: 'Paket upload berasal dari PC, jadi PC dikenali dari <b>alamat asal (src-address)</b>.' },
      { q: 'Queue sudah dibuat dengan benar tetapi kecepatan tidak terbatas. Yang pertama diperiksa adalah…', opsi: ['Aturan FastTrack di firewall filter', 'Password Winbox', 'Warna kabel LAN', 'Nama router'], benar: 0,
        jelas: '<b>FastTrack</b> melewatkan proses queue. Nonaktifkan aturan fasttrack-connection agar queue bekerja.' },
      { q: 'Kelebihan PCQ dibanding simple queue per PC untuk lab 36 komputer adalah…', opsi: ['Bisa memblokir situs', 'Tidak perlu IP address', 'Bagian PC yang diam otomatis dipakai PC lain yang aktif', 'Internet menjadi dua kali lebih cepat'], benar: 2,
        jelas: 'PCQ membagi kapasitas ke PC yang <b>sedang aktif</b>, jadi tidak ada bandwidth yang menganggur. Cukup satu aturan untuk seluruh LAN.' },
      { q: 'Simple queue dibaca dari atas ke bawah. Artinya…', opsi: ['Queue terbawah selalu dipakai', 'Semua queue dijumlahkan', 'Urutan tidak berpengaruh', 'Queue pertama yang targetnya cocok yang dipakai'], benar: 3,
        jelas: 'Paket diperiksa dari atas; <b>target pertama yang cocok</b> yang menentukan batasnya. Karena itu urutan queue penting.' }
    ],
    m2: [
      { q: 'Load balancing pada dua ISP berarti…', opsi: ['Koneksi dibagi ke kedua jalur sehingga keduanya terpakai', 'Satu unduhan pasti dua kali lebih cepat', 'ISP kedua hanya untuk cadangan', 'Bandwidth tiap PC dibagi rata'], benar: 0,
        jelas: 'Load balancing membagi <b>koneksi</b>. Satu koneksi tetap lewat satu jalur, tetapi total kapasitas kedua ISP terpakai.' },
      { q: 'ECMP terbentuk jika dua default route…', opsi: ['Memakai gateway yang sama', 'Salah satunya dinonaktifkan', 'Memiliki distance yang sama', 'Berada di VLAN berbeda'], benar: 2,
        jelas: 'Dua route ke 0.0.0.0/0 dengan <b>distance sama</b> sama-sama aktif, sehingga router membagi koneksi ke keduanya.' },
      { q: 'Fungsi check-gateway=ping pada route adalah…', opsi: ['Mempercepat ping', 'Menonaktifkan route otomatis bila gateway tidak membalas ping', 'Memblokir ping dari internet', 'Mengganti DNS server'], benar: 1,
        jelas: 'Router mem-ping gateway secara berkala. Bila gagal, route <b>dinonaktifkan sementara</b> dan lalu lintas pindah ke route lain.' },
      { q: 'Mengapa NAT masquerade harus dipasang di ether1 dan ether2?', opsi: ['Supaya DHCP berjalan', 'Supaya queue aktif', 'Supaya proxy aktif', 'Supaya koneksi yang keluar lewat WAN mana pun memakai alamat WAN tersebut'], benar: 3,
        jelas: 'Alamat 192.168.x.x tidak dikenal di internet. Koneksi lewat WAN2 hanya berhasil bila ada <b>masquerade di ether2</b>.' },
      { q: 'Route WAN1 distance 1 dan route WAN2 distance 2. Kondisi ini disebut…', opsi: ['ECMP', 'Failover: WAN2 menjadi cadangan', 'PCC', 'Queue tree'], benar: 1,
        jelas: 'Route dengan distance lebih kecil dipakai lebih dulu. WAN2 baru dipakai saat route WAN1 tidak aktif, jadi WAN2 hanya <b>cadangan</b>.' },
      { q: 'Tool MikroTik untuk melihat lalu lintas pada sebuah interface secara langsung adalah…', opsi: ['Torch', 'Ping', 'Netwatch', 'Export'], benar: 0,
        jelas: '<b>/tool torch interface=ether1</b> menampilkan lalu lintas yang sedang lewat, cocok untuk membuktikan kedua WAN terpakai.' },
      { q: 'PCC berbeda dari ECMP karena…', opsi: ['Tidak membutuhkan NAT', 'Hanya untuk satu ISP', 'Menandai koneksi dengan mangle sehingga rasio pembagian dapat diatur', 'Tidak membutuhkan route'], benar: 2,
        jelas: 'PCC memakai <b>mangle</b> dan tabel routing tiap ISP. Konfigurasinya lebih panjang, tetapi pembagiannya stabil dan rasionya bisa diatur.' },
      { q: 'Kelemahan check-gateway=ping sebagai pendeteksi failover adalah…', opsi: ['Membuat router mati', 'Menghapus NAT', 'Tidak bisa dipakai di RouterOS v7', 'Hanya memeriksa gateway terdekat, bukan internet di belakangnya'], benar: 3,
        jelas: 'Gateway ISP bisa tetap membalas ping walau internet di belakangnya putus. check-gateway hanya memeriksa <b>gateway</b>.' }
    ],
    m3: [
      { q: 'Proxy server adalah…', opsi: ['Perantara antara klien dan server web', 'Alat pemberi IP otomatis', 'Kabel penghubung dua ISP', 'Antrean bandwidth'], benar: 0,
        jelas: 'Klien meminta halaman kepada proxy, lalu <b>proxy</b> yang mengambilkannya dari server web.' },
      { q: 'Tiga manfaat proxy di jaringan sekolah adalah…', opsi: ['Memberi IP, DNS, dan NAT', 'Cache, filter situs, dan catatan akses', 'VLAN, trunk, dan access', 'Queue, PCQ, dan ECMP'], benar: 1,
        jelas: 'Proxy dapat menyimpan <b>cache</b>, <b>memfilter</b> situs, dan <b>mencatat</b> akses.' },
      { q: 'Pada proxy transparan, HTTP port 80 dari LAN dibelokkan dengan NAT chain…', opsi: ['srcnat', 'forward', 'dstnat', 'input'], benar: 2,
        jelas: 'Paket yang tujuannya diubah ditangani di <b>dstnat</b>. srcnat dipakai untuk masquerade paket keluar.' },
      { q: 'Action NAT untuk membelokkan paket ke port proxy di router itu sendiri adalah…', opsi: ['masquerade', 'accept', 'drop', 'redirect'], benar: 3,
        jelas: '<b>redirect</b> membelokkan paket ke router sendiri pada port To Ports. dst-nat dipakai bila tujuannya alamat lain.' },
      { q: 'Situs HTTPS tidak dapat diblokir oleh web proxy transparan karena…', opsi: ['Lalu lintasnya terenkripsi di port 443', 'HTTPS memakai UDP', 'HTTPS tidak memakai IP', 'Proxy hanya untuk email'], benar: 0,
        jelas: 'Isi HTTPS <b>terenkripsi</b> dan tidak dibelokkan ke proxy. Gunakan firewall filter tls-host.' },
      { q: 'Parameter firewall filter untuk memblokir situs HTTPS berdasarkan nama domain adalah…', opsi: ['dst-host', 'tls-host', 'src-mac-address', 'to-ports'], benar: 1,
        jelas: '<b>tls-host</b> mencocokkan nama domain pada awal koneksi HTTPS (TLS SNI). dst-host dipakai di Web Proxy Access.' },
      { q: 'Setelah proxy aktif, semua situs HTTP tidak bisa dibuka. Penyebab paling mungkin adalah…', opsi: ['Distance route berbeda', 'FastTrack aktif', 'To Ports redirect tidak sama dengan port proxy', 'PCQ penuh'], benar: 2,
        jelas: 'HTTP dibelokkan ke port yang tidak dilayani proxy. <b>Samakan To Ports dengan port proxy</b>.' },
      { q: 'Aturan reject HTTPS di firewall filter sebaiknya diletakkan…', opsi: ['Paling bawah', 'Di chain input', 'Di tab NAT', 'Di atas aturan yang menerima (accept) lalu lintas forward'], benar: 3,
        jelas: 'Aturan dibaca dari atas ke bawah. Jika aturan accept lebih dulu cocok, aturan reject <b>tidak pernah tercapai</b>.' }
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


  /* ============================================================ BERANDA */
  if (halaman === 'beranda') {
    var p = prog(), d0 = muat();
    var kartuMisi = [
      { id: 'm1', buka: true, mulai: d0.bw || d0.srtMetode || d0.isianBw || (d0.kuis && d0.kuis.m1) },
      { id: 'm2', buka: !!p.m1, mulai: d0.rute || d0.skenario || d0.bacaRute || d0.isianLb || (d0.kuis && d0.kuis.m2) },
      { id: 'm3', buka: !!p.m2, mulai: d0.wbProxy || d0.wbNat || d0.srtBlokir || d0.kasus || (d0.kuis && d0.kuis.m3) }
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

  /* ============================================================ MISI 1: BAGI BANDWIDTH */
  function angka(x) { var s = (Math.round(x * 10) / 10).toFixed(1).replace('.', ','); return s.replace(/,0$/, ''); }
  if (halaman === 'bandwidth') {
    // A. Rebutan bandwidth: bilah kecepatan beranimasi yang bereaksi pada metode, FastTrack, dan PC yang aktif.
    var TOTAL = 20;
    var PC_BW = [{ n: 'PC1', k: 'unduh game 5 GB', w: 6 }, { n: 'PC2', k: 'belajar daring', w: 1 }, { n: 'PC3', k: 'video materi', w: 1 }, { n: 'PC4', k: 'kirim tugas', w: 1 }];
    var NAMA_MODE = { tanpa: 'tanpa queue', simple: 'simple queue 1M/2M per PC', pcq: 'PCQ 20M untuk LAN' };
    var bw = ambil('bw') || { mode: 'tanpa', ft: true, aktif: [true, true, true, true] };
    function hitungBw() {
      var efektif = bw.ft ? 'tanpa' : bw.mode, sp = [0, 0, 0, 0], n = 0, tw = 0;
      PC_BW.forEach(function (pc, i) { if (bw.aktif[i]) { n++; tw += pc.w; } });
      PC_BW.forEach(function (pc, i) {
        if (!bw.aktif[i]) return;
        if (efektif === 'tanpa') sp[i] = TOTAL * pc.w / tw;
        else if (efektif === 'simple') sp[i] = 2;
        else sp[i] = TOTAL / n;
      });
      var pakai = sp.reduce(function (a, b) { return a + b; }, 0);
      return { sp: sp, n: n, efektif: efektif, pakai: pakai };
    }
    function gambarBw() {
      var h = hitungBw(), html = '<div class="bw-induk"><b>Internet sekolah</b><span>' + angka(h.pakai) + ' dari ' + TOTAL + ' Mbps terpakai</span>' +
        '<div class="bw-jalur"><div class="bw-isi induk" style="width:' + (h.pakai / TOTAL * 100) + '%"></div></div></div>';
      PC_BW.forEach(function (pc, i) {
        var v = h.sp[i], dur = v > 0 ? Math.max(0.25, 5 / v) : 0;
        html += '<div class="bw-baris' + (i === 0 ? ' rakus' : '') + (bw.aktif[i] ? '' : ' diam') + '"><button type="button" class="bw-pc" data-pc="' + i + '" aria-pressed="' + bw.aktif[i] + '"><b>' + pc.n + '</b><small>' + (bw.aktif[i] ? pc.k : 'diam (tidak mengunduh)') + '</small></button>' +
          '<div class="bw-jalur"><div class="bw-isi" style="width:' + (v / TOTAL * 100) + '%;' + (dur ? 'animation-duration:' + dur + 's' : 'animation:none') + '"></div></div><span class="bw-angka">' + angka(v) + ' Mbps</span></div>';
      });
      $('bw-wadah').innerHTML = html;
      document.querySelectorAll('[data-mode]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-mode') === bw.mode)); });
      $('bw-ft').setAttribute('aria-pressed', String(bw.ft));
      $('bw-ft-lampu').className = 'lampu ' + (bw.ft ? 'kuning' : 'mati'); $('bw-ft-lampu').textContent = bw.ft ? 'FastTrack aktif' : 'FastTrack nonaktif';
      var pesan, kelas = '';
      if (bw.ft && bw.mode !== 'tanpa') { pesan = 'Queue sudah terpasang, tetapi FastTrack aktif sehingga paket melewati proses queue. Hasilnya sama seperti tanpa queue!'; kelas = 'err'; }
      else if (h.efektif === 'tanpa') pesan = h.n ? 'Tanpa aturan, PC yang membuka paling banyak koneksi menguasai jalur. ' + (bw.aktif[0] && h.n > 1 ? 'PC1 mendapat ' + angka(h.sp[0]) + ' Mbps, PC lain hanya kebagian sisa.' : '') : 'Tidak ada PC yang mengunduh.';
      else if (h.efektif === 'simple') pesan = 'Setiap PC dibatasi download 2 Mbps. Adil, tetapi ' + angka(TOTAL - h.pakai) + ' Mbps menganggur karena batasnya kaku.';
      else pesan = h.n ? 'PCQ membagi rata ' + TOTAL + ' Mbps ke ' + h.n + ' PC yang aktif: masing-masing ± ' + angka(TOTAL / h.n) + ' Mbps. Ketuk salah satu PC agar diam, lalu lihat bagiannya berpindah ke PC lain.' : 'Tidak ada PC yang mengunduh.';
      $('bw-pesan').textContent = pesan; $('bw-pesan').className = 'bw-pesan ' + kelas;
      if ($('cek-bw').children.length) $('cek-bw').classList.add('usang');
    }
    function ubahBw(patch) { for (var k in patch) bw[k] = patch[k]; taruh('bw', bw); gambarBw(); }
    document.querySelectorAll('[data-mode]').forEach(function (b) { b.addEventListener('click', function () { ubahBw({ mode: b.getAttribute('data-mode') }); }); });
    $('bw-ft').addEventListener('click', function () { ubahBw({ ft: !bw.ft }); });
    $('bw-wadah').addEventListener('click', function (e) {
      var b = e.target.closest('.bw-pc'); if (!b) return;
      var a = bw.aktif.slice(), i = +b.getAttribute('data-pc'); a[i] = !a[i]; ubahBw({ aktif: a });
    });
    function cekBw(diam) {
      var h = hitungBw(), c = [], semua = bw.aktif.every(Boolean), ok = false;
      if (!semua) c.push(['err', 'Ketuk PC yang diam supaya keempat PC mengunduh bersamaan. Keadilan diuji saat semua berebut.']);
      else if (bw.ft && bw.mode !== 'tanpa') c.push(['err', 'Queue ' + NAMA_MODE[bw.mode] + ' tidak bekerja karena FastTrack aktif. Matikan FastTrack dulu.']);
      else if (h.efektif === 'tanpa') c.push(['err', 'Tanpa queue, PC1 menguasai ' + angka(h.sp[0]) + ' Mbps. Pilih salah satu metode antrean.']);
      else if (h.efektif === 'simple') c.push(['err', 'Keempat PC sama-sama 2 Mbps, tetapi ' + angka(TOTAL - h.pakai) + ' Mbps menganggur. Cari metode yang membagi seluruh 20 Mbps.']);
      else { ok = true; c.push(['ok', 'Tepat. PCQ dengan FastTrack nonaktif memberi keempat PC masing-masing 5 Mbps dan seluruh 20 Mbps terpakai.']); if (bw.ft === false) c.push(['info', 'Di praktik: /ip firewall filter disable [find action=fasttrack-connection], lalu buat queue type pcq-up dan pcq-down.']); }
      if (ok && !prog().m1_adil) setProg({ m1_adil: true });
      $('cek-bw').classList.remove('usang');
      if (ok || !diam) isiCek($('cek-bw'), c);
      segarkanSelesai('m1');
    }
    $('btn-cek-bw').addEventListener('click', function () { cekBw(false); });
    gambarBw();
    if (prog().m1_adil) { isiCek($('cek-bw'), [['ok', 'Bagian ini sudah selesai: PCQ dengan FastTrack nonaktif membagi 20 Mbps secara adil.']]); }

    // B. Simple queue, PCQ, atau queue tree?
    var NAMA_Q = { sq: 'simple queue', pcq: 'PCQ', qt: 'queue tree' };
    var MINTA = [
      { id: 'q1', t: 'Laptop tamu', k: 'batasi 192.168.10.45 maks. 1 Mbps', b: 'sq', j: 'satu target dengan batas tetap.' },
      { id: 'q2', t: '36 PC lab', k: 'bagi rata 20 Mbps', b: 'pcq', j: 'banyak pengguna dibagi rata otomatis.' },
      { id: 'q3', t: 'Ujian daring', k: 'utamakan di atas unduhan umum', b: 'qt', j: 'butuh prioritas bertingkat.' },
      { id: 'q4', t: 'Kamera CCTV', k: 'upload jangan lebih dari 2 Mbps', b: 'sq', j: 'satu perangkat dengan batas tetap.' },
      { id: 'q5', t: 'Hotspot kantin', k: 'pengguna berganti-ganti tiap jam', b: 'pcq', j: 'PCQ otomatis menyesuaikan jumlah pengguna yang aktif.' },
      { id: 'q6', t: 'Ruang guru', k: 'prioritas lebih tinggi saat jaringan penuh', b: 'qt', j: 'prioritas antarkelompok diatur dengan queue tree.' },
      { id: 'q7', t: 'PC operator', k: 'sering mengunduh berkas besar', b: 'sq', j: 'cukup satu simple queue untuk PC itu.' }
    ];
    sortir({ kunci: 'srtMetode', wadah: 'srt-metode', tombol: 'btn-cek-metode', cekEl: 'cek-metode', tugas: 'm1_metode', misi: 'm1',
      petunjuk: 'Satu target dengan batas tetap, banyak pengguna dibagi rata, atau butuh prioritas?', item: MINTA,
      bin: [{ id: 'sq', t: 'Simple queue', k: 'satu target, batas tetap', kelas: 'q-sq' }, { id: 'pcq', t: 'PCQ', k: 'bagi rata otomatis', kelas: 'q-pcq' }, { id: 'qt', t: 'Queue tree', k: 'prioritas (pengayaan)', kelas: 'q-qt' }],
      benar: function (it) { return it.b; }, jelas: function (it) { return NAMA_Q[it.b] + ': ' + it.j; } });

    // C. Isian singkat
    isian({ kunci: 'isianBw', wadah: 'isian-bw', tombol: 'btn-cek-isian-bw', cekEl: 'cek-isian-bw', tugas: 'm1_isian', misi: 'm1', data: [
      { s: 'Simple queue max-limit=1M/4M. Batas download-nya … Mbps', terima: ['4', '4m', '4 mbps', '4mbps'], ph: 'angka', j: '4 Mbps (angka kedua adalah download).' },
      { s: 'PCQ 8M dipakai 4 PC yang aktif. Tiap PC mendapat sekitar … Mbps', terima: ['2', '2m', '2 mbps', '±2', '± 2'], ph: 'angka', j: '8 ÷ 4 = 2 Mbps.' },
      { s: 'Classifier PCQ untuk download adalah …-address', terima: ['dst', 'dst-address'], ph: '…-address', j: 'dst-address: paket download menuju PC.' },
      { s: 'Fitur yang harus dinonaktifkan agar queue bekerja adalah …', terima: ['fasttrack', 'fast track', 'fasttrack-connection'], j: 'FastTrack.' }
    ] });

    pasangKuis('m1', function () { segarkanSelesai('m1'); });
    segarkanSelesai('m1');
    $('btn-m1-selesai').addEventListener('click', function () { window.location.href = 'isp.html'; });
  }

  /* ============================================================ MISI 2: DUA JALUR ISP */
  if (halaman === 'isp') {
    bannerUrut('m1', 'Misi 1', 'bandwidth.html');
    IKON.awan = '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M18 46h29a10 10 0 0 0 1-20 14 14 0 0 0-27-3 11 11 0 0 0-3 23z" fill="#009BFF"/><path d="M24 36h16M32 28v16" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>';
    // A. Tabel route + NAT, panggung paket dua ISP.
    var rute = ambil('rute') || { d1: '1', d2: '2', c1: 'none', c2: 'none', nat2: false };
    var putus = false, kirimJalan = false;
    function routeAktif(r, i) { return !(i === 1 && putus && r['c1'] === 'ping'); }
    function pilihJalur(r) {
      // Route aktif dengan distance terkecil dipakai; bila dua-duanya sama, koneksi dibagi (ECMP).
      var aktif = [1, 2].filter(function (i) { return routeAktif(r, i); });
      var min = Math.min.apply(null, aktif.map(function (i) { return +r['d' + i]; }));
      return aktif.filter(function (i) { return +r['d' + i] === min; });
    }
    function gambarRute() {
      var r = rute, dipakai = pilihJalur(r);
      $('wb-rute').innerHTML = '<thead><tr><th></th><th>Dst. Address</th><th>Gateway</th><th>Distance</th><th>Check Gateway</th></tr></thead><tbody>' + [1, 2].map(function (i) {
        var aktif = routeAktif(r, i), flag = (aktif ? 'A' : 'I') + 's' + (dipakai.length === 2 && dipakai.indexOf(i) >= 0 ? '+' : '');
        return '<tr' + (aktif ? '' : ' class="nonaktif"') + '><td title="Flags">' + flag + '</td><td>0.0.0.0/0</td><td>10.10.' + i + '.1</td>' +
          '<td><label class="sr-only" for="rt-d' + i + '">Distance route ' + i + '</label><select class="wb-sel" id="rt-d' + i + '">' + ['1', '2'].map(function (v) { return '<option' + (r['d' + i] === v ? ' selected' : '') + '>' + v + '</option>'; }).join('') + '</select></td>' +
          '<td><label class="sr-only" for="rt-c' + i + '">Check gateway route ' + i + '</label><select class="wb-sel" id="rt-c' + i + '">' + ['none', 'ping'].map(function (v) { return '<option' + (r['c' + i] === v ? ' selected' : '') + '>' + v + '</option>'; }).join('') + '</select></td></tr>';
      }).join('') + '</tbody>';
      $('nat-e2').checked = !!r.nat2;
    }
    var pgIsp = null;
    function gambarPanggung() {
      pgIsp = panggung($('pg-isp'), {
        nodes: { Internet: { x: 50, y: 11, ikon: 'awan', ket: '' }, ISP1: { x: 20, y: 38, ikon: 'router', ket: 'gw 10.10.1.1' }, ISP2: { x: 80, y: 38, ikon: 'router', ket: 'gw 10.10.2.1' },
          'R-Kelompok': { x: 50, y: 60, ikon: 'router', ket: '' }, LAN: { x: 50, y: 84, ikon: 'sw', ket: 'PC1 · PC2' } },
        links: [['Internet', 'ISP1', putus ? 'putus' : 'isp1'], ['Internet', 'ISP2', 'isp2'], ['ISP1', 'R-Kelompok', 'isp1'], ['ISP2', 'R-Kelompok', 'isp2'], ['R-Kelompok', 'LAN', '']],
        labels: [{ t: 'WAN1 ether1', x: 25, y: 64 }, { t: 'WAN2 ether2', x: 75, y: 64 }].concat(putus ? [{ t: '✕ jalur ISP1 putus', x: 26, y: 25, k: 'merah' }] : [])
      });
      if (putus) pgIsp.node('ISP1').classList.add('gagal');
      $('btn-putus').setAttribute('aria-pressed', String(putus));
      $('btn-putus').textContent = putus ? 'Sambungkan lagi jalur ISP1' : 'Putuskan jalur ISP1';
    }
    function bacaForm() { return { d1: $('rt-d1').value, d2: $('rt-d2').value, c1: $('rt-c1').value, c2: $('rt-c2').value, nat2: $('nat-e2').checked }; }
    $('btn-rute-apply').addEventListener('click', function () {
      if (kirimJalan) return;
      rute = bacaForm(); taruh('rute', rute); gambarRute();
      var dp = pilihJalur(rute);
      $('isp-info').textContent = 'Konfigurasi diterapkan. Route yang dipakai sekarang: ' + dp.map(function (i) { return 'WAN' + i; }).join(' dan ') + (dp.length === 2 ? ' (ECMP).' : '.');
      if ($('cek-rute').children.length) $('cek-rute').classList.add('usang');
    });
    $('btn-putus').addEventListener('click', function () {
      if (kirimJalan) return;
      putus = !putus; gambarPanggung(); gambarRute();
      $('isp-info').textContent = putus ? (rute.c1 === 'ping' ? 'Jalur ISP1 putus. check-gateway gagal mendapat balasan dari 10.10.1.1, jadi route WAN1 dinonaktifkan (flag I).' : 'Jalur ISP1 putus, tetapi route WAN1 tanpa check-gateway tetap aktif. Router tidak tahu jalurnya mati.') : 'Jalur ISP1 tersambung lagi.';
    });
    $('btn-kirim').addEventListener('click', function () {
      if (kirimJalan) return; kirimJalan = true;
      var r = rute, dp = pilihJalur(r), hit = { 1: 0, 2: 0, gagal: 0 }, alasan = [];
      pgIsp.bersih(); if (putus) pgIsp.node('ISP1').classList.add('gagal');
      var pr = Promise.resolve();
      [0, 1, 2, 3].forEach(function (k) {
        pr = pr.then(function () {
          var w = dp[k % dp.length], isp = 'ISP' + w, kelas = w === 1 ? 'tag10' : 'tag20';
          pgIsp.node('LAN').classList.add('aktif');
          return jalur(pgIsp, 'LAN', [{ ke: 'R-Kelompok', label: 'koneksi ' + (k + 1), kelas: kelas, ms: 380 }, { ke: isp, label: 'lewat WAN' + w, kelas: kelas, ms: 420 }]).then(function () {
            if (w === 1 && putus) { hit.gagal++; labelPaket(pgIsp.paket, 'gateway mati', 'gagal'); alasan.push('route WAN1 tetap dipakai padahal jalurnya putus'); return jeda(550); }
            if (w === 2 && !r.nat2) { hit.gagal++; labelPaket(pgIsp.paket, 'tanpa NAT: tak berbalas', 'gagal'); alasan.push('tidak ada masquerade di ether2'); return jeda(550); }
            hit[w]++;
            return geser(pgIsp.paket, pgIsp.titik('Internet'), 380).then(function () { labelPaket(pgIsp.paket, 'berhasil', 'balas'); return jeda(250); });
          });
        });
      });
      pr.then(function () {
        pgIsp.paket.hidden = true; kirimJalan = false;
        pgIsp.node('LAN').classList.remove('aktif');
        pgIsp.node('Internet').classList.add(hit.gagal ? 'gagal' : 'sampai');
        $('isp-torch').innerHTML = '<b>Torch</b> · ether1: ' + hit[1] + ' koneksi · ether2: ' + hit[2] + ' koneksi · gagal: ' + hit.gagal;
        var u = alasan.filter(function (x, i) { return alasan.indexOf(x) === i; });
        $('isp-info').textContent = hit.gagal ? 'Ada koneksi gagal: ' + u.join('; ') + '.' : (hit[1] && hit[2] ? 'Semua berhasil dan terbagi ke dua ISP.' : 'Semua berhasil, tetapi hanya lewat satu ISP' + (putus ? ' karena jalur ISP1 putus (failover bekerja).' : '.'));
      });
    });
    function cekRute(diam) {
      var r = rute, c = [], ok = true;
      if (r.d1 !== r.d2) { ok = false; c.push(['err', 'Distance WAN1 (' + r.d1 + ') dan WAN2 (' + r.d2 + ') berbeda: route dengan distance lebih besar hanya menjadi cadangan, jadi belum load balancing.']); }
      else c.push(['ok', 'Distance kedua route sama (' + r.d1 + '): terbentuk ECMP, koneksi dibagi ke dua ISP.']);
      if (!r.nat2) { ok = false; c.push(['err', 'Koneksi yang lewat WAN2 akan gagal karena belum ada NAT masquerade di ether2.']); }
      else c.push(['ok', 'NAT masquerade ada di kedua WAN.']);
      if (r.c1 !== 'ping' || r.c2 !== 'ping') { ok = false; c.push(['err', 'check-gateway belum ping di ' + (r.c1 !== 'ping' && r.c2 !== 'ping' ? 'kedua route' : r.c1 !== 'ping' ? 'route WAN1' : 'route WAN2') + '. Bila jalurnya putus, route tetap aktif dan sebagian koneksi dikirim ke jalur mati.']); }
      else c.push(['ok', 'check-gateway=ping di kedua route: route yang gatewaynya mati dinonaktifkan otomatis (failover).']);
      var form = $('rt-d1') ? bacaForm() : r;
      if (['d1', 'd2', 'c1', 'c2', 'nat2'].some(function (k) { return form[k] !== r[k]; })) c.unshift(['info', 'Ada perubahan yang belum di-Apply. Yang diperiksa adalah konfigurasi yang sudah diterapkan.']);
      if (ok && !prog().m2_ecmp) setProg({ m2_ecmp: true });
      $('cek-rute').classList.remove('usang');
      if (ok || !diam) isiCek($('cek-rute'), c);
      segarkanSelesai('m2');
    }
    $('btn-cek-rute').addEventListener('click', function () { cekRute(false); });
    gambarRute(); gambarPanggung();
    if (prog().m2_ecmp) cekRute(true);

    // B. Prediksi skenario
    var HSL = ['Terbagi ke dua ISP, semua berhasil', 'Hanya ISP1 yang terpakai', 'Sebagian koneksi gagal', 'Tetap jalan, semua lewat ISP2'];
    pasangPilihan({ kunci: 'skenario', wadah: 'skenario-soal', tombol: 'btn-cek-skenario', cekEl: 'cek-skenario', tugas: 'm2_skenario', misi: 'm2', kosong: '— pilih hasil —', petunjuk: 'Coba konfigurasi yang sama di Bagian A, lalu kirim koneksi.', data: [
      { s: '<b>Skenario 1.</b> WAN1 distance 1, WAN2 distance 2, tanpa check-gateway, NAT di kedua WAN. Dua PC membuka banyak situs.', o: HSL, b: 1, j: 'Distance WAN2 lebih besar, jadi WAN2 hanya cadangan.' },
      { s: '<b>Skenario 2.</b> Kedua route distance 1 dengan check-gateway=ping, NAT di kedua WAN. Dua PC membuka banyak situs.', o: HSL, b: 0, j: 'ECMP lengkap: koneksi dibagi ke dua ISP.' },
      { s: '<b>Skenario 3.</b> Seperti skenario 2, lalu jalur ISP1 putus.', o: HSL, b: 3, j: 'check-gateway menonaktifkan route WAN1 sehingga semua koneksi pindah ke ISP2 (failover).' },
      { s: '<b>Skenario 4.</b> Kedua route distance 1 dengan check-gateway=ping, tetapi NAT hanya ada di ether1.', o: HSL, b: 2, j: 'Koneksi yang kebagian WAN2 keluar dengan alamat 192.168.x.x dan tidak pernah berbalas.' }
    ] });

    // C. Membaca tabel route
    pasangPilihan({ kunci: 'bacaRute', wadah: 'rute-soal', tombol: 'btn-cek-baca', cekEl: 'cek-baca', tugas: 'm2_route', misi: 'm2', kosong: '— pilih jawaban —', petunjuk: 'Perhatikan flag A, I, dan + serta kolom DISTANCE.', data: [
      { s: 'Output 1: tanda <b>+</b> pada route 0 dan 1 menunjukkan…', o: ['Route cadangan', 'ECMP: kedua route dipakai bersamaan', 'Route dinonaktifkan', 'Route dinamis dari DHCP'], b: 1, j: 'Flag + berarti ECMP.' },
      { s: 'Output 2: route 0 berflag <b>I</b> (tidak aktif) karena…', o: ['Distance route 0 terlalu kecil', 'NAT ether1 terhapus', 'check-gateway=ping tidak mendapat balasan dari 10.10.1.1', 'Queue PCQ penuh'], b: 2, j: 'check-gateway menonaktifkan route yang gatewaynya tidak membalas.' },
      { s: 'Output 2: lewat mana koneksi baru dari LAN ke internet?', o: ['Semua lewat 10.10.2.1 (ISP2)', 'Bergantian ISP1 dan ISP2', 'Semua lewat 10.10.1.1 (ISP1)', 'Tidak ada yang bisa keluar'], b: 0, j: 'Hanya route 1 yang aktif, jadi semua lewat ISP2.' },
      { s: 'Output 3: mengapa ISP2 tidak dipakai padahal jalurnya normal?', o: ['Gateway ISP2 salah', 'Route 1 tidak aktif', 'Distance route 1 lebih besar sehingga hanya menjadi cadangan', 'ether2 tidak punya IP'], b: 2, j: 'Route berflag s tanpa A dan distance 2: cadangan yang baru aktif bila route 0 mati.' }
    ] });

    // D. Isian singkat
    isian({ kunci: 'isianLb', wadah: 'isian-lb', tombol: 'btn-cek-isian-lb', cekEl: 'cek-isian-lb', tugas: 'm2_isian', misi: 'm2', data: [
      { s: 'Load balancing dengan dua default route yang distance-nya sama disebut …', terima: ['ecmp', 'equal cost multi-path', 'equal cost multipath'], j: 'ECMP (Equal Cost Multi-Path).' },
      { s: 'Agar route nonaktif otomatis saat gateway mati, isi check-gateway=…', terima: ['ping'], ph: 'check-gateway=?', j: 'check-gateway=ping.' },
      { s: 'Action NAT yang harus ada di ether1 dan ether2 adalah …', terima: ['masquerade', 'action=masquerade'], j: 'masquerade.' },
      { s: 'Tool MikroTik untuk melihat lalu lintas sebuah interface secara langsung adalah …', terima: ['torch', '/tool torch', 'tool torch'], j: 'Torch (/tool torch).' }
    ] });

    pasangKuis('m2', function () { segarkanSelesai('m2'); });
    segarkanSelesai('m2');
    $('btn-m2-selesai').addEventListener('click', function () { window.location.href = 'proxy.html'; });
  }

  /* ============================================================ MISI 3: WEB PROXY DI WINBOX */
  if (halaman === 'proxy') {
    bannerUrut('m2', 'Misi 2', 'isp.html');
    // A. IP > Web Proxy
    var PORT_DIPAKAI = { '80': 'port 80 adalah HTTP yang justru akan dibelokkan', '8291': 'port 8291 dipakai Winbox', '22': 'port 22 dipakai SSH', '53': 'port 53 dipakai DNS', '443': 'port 443 dipakai HTTPS' };
    var wp = ambil('wbProxy');
    if (wp) { $('px-enabled').checked = !!wp.en; $('px-port').value = wp.port; $('px-disk').checked = !!wp.disk; }
    function portProxy() { return (ambil('wbProxy') || { port: '8080' }).port; }
    function statusPx() {
      var s = ambil('wbProxy');
      $('px-status').textContent = s ? 'Status: ' + (s.en ? 'running pada port ' + s.port : 'disabled') + ' · cache on disk: ' + (s.disk ? 'yes' : 'no') : 'Status: disabled';
    }
    function cekPx(diam) {
      var s = ambil('wbProxy') || { en: false, port: '8080', disk: true }, c = [], ok = true, port = String(s.port).trim();
      if (!s.en) { ok = false; c.push(['err', 'Web proxy belum aktif. Centang <b>Enabled</b>.']); }
      if (!/^\d{1,5}$/.test(port) || +port < 1 || +port > 65535) { ok = false; c.push(['err', 'Port harus angka 1–65535.']); }
      else if (PORT_DIPAKAI[port]) { ok = false; c.push(['err', 'Jangan pakai port ' + port + ': ' + PORT_DIPAKAI[port] + '. Pakai 8080 seperti di modul.']); }
      else if (port !== '8080') c.push(['info', 'Port ' + port + ' boleh, tetapi praktik memakai 8080. Pastikan To Ports di NAT nanti sama dengan port ini.']);
      if (s.disk) { ok = false; c.push(['err', 'Matikan <b>Cache On Disk</b>: cache yang terus ditulis ke disk mempercepat kerusakan memori flash router.']); }
      if (ok) c.unshift(['ok', 'Web proxy berjalan pada port ' + esc(port) + ' tanpa cache di disk. Perintahnya: /ip proxy set enabled=yes port=' + esc(port) + ' cache-on-disk=no']);
      if (ok && !prog().m3_proxy) setProg({ m3_proxy: true });
      if (ok || !diam) isiCek($('cek-px'), c);
      segarkanSelesai('m3');
    }
    $('btn-px-apply').addEventListener('click', function () {
      taruh('wbProxy', { en: $('px-enabled').checked, port: $('px-port').value.trim(), disk: $('px-disk').checked });
      statusPx(); cekPx(false);
    });
    statusPx();
    if (prog().m3_proxy) cekPx(true);

    // B. NAT redirect transparan
    var NAT_ID = ['chain', 'src', 'proto', 'port', 'aksi', 'ke'];
    var wn = ambil('wbNat');
    if (wn) NAT_ID.forEach(function (k) { if (wn[k] !== undefined) $('nat-' + k).value = wn[k]; });
    function cekNat(diam) {
      var s = ambil('wbNat') || {}, c = [], ok = true, pp = String(portProxy()).trim();
      function salah(t) { ok = false; c.push(['err', t]); }
      if (s.chain !== 'dstnat') salah('Chain: <b>srcnat</b> dipakai untuk paket keluar (masquerade). Membelokkan tujuan paket dari LAN memakai <b>dstnat</b>.');
      if ((s.src || '').replace(/\s/g, '') !== '192.168.10.0/24') salah('Src. Address: isi network LAN <b>192.168.10.0/24</b> supaya hanya lalu lintas siswa yang dibelokkan.');
      if (s.proto !== 'tcp') salah('Protocol: HTTP berjalan di atas <b>tcp</b>.');
      if (String(s.port || '').trim() === '443') salah('Dst. Port 443 adalah HTTPS yang terenkripsi dan tidak bisa diproses web proxy. Belokkan HTTP port 80 saja.');
      else if (String(s.port || '').trim() !== '80') salah('Dst. Port: yang dibelokkan ke proxy adalah HTTP, yaitu port <b>80</b>.');
      if (s.aksi === 'dst-nat') salah('Action: dst-nat dipakai bila tujuannya alamat lain. Proxy ada di router ini sendiri, jadi pakai <b>redirect</b>.');
      else if (s.aksi !== 'redirect') salah('Action: pakai <b>redirect</b> untuk membelokkan paket ke port proxy di router sendiri.');
      if (String(s.ke || '').trim() !== pp) salah('To Ports ' + esc(String(s.ke || '').trim() || '(kosong)') + ' tidak sama dengan port proxy ' + esc(pp) + '. Akibatnya semua situs HTTP tidak bisa dibuka.');
      if (ok) c.push(['ok', 'Aturan benar: /ip firewall nat add chain=dstnat src-address=192.168.10.0/24 protocol=tcp dst-port=80 action=redirect to-ports=' + esc(pp)]);
      if (ok && !prog().m3_nat) setProg({ m3_nat: true });
      if (ok || !diam) isiCek($('cek-nat'), c);
      segarkanSelesai('m3');
    }
    $('btn-nat-apply').addEventListener('click', function () {
      var v = {}; NAT_ID.forEach(function (k) { v[k] = $('nat-' + k).value.trim(); });
      taruh('wbNat', v); cekNat(false);
    });
    if (prog().m3_nat) cekNat(true);

    // C. Blokir lewat proxy atau firewall?
    var NAMA_B = { px: 'Web Proxy Access', tls: 'firewall tls-host', izin: 'jangan diblokir' };
    var SITUS = [
      { id: 's1', t: 'http://judi-online.example', k: 'situs judi', b: 'px', j: 'HTTP lewat proxy, cukup dst-host=*judi-online.example action=deny.' },
      { id: 's2', t: 'https://slot-gacor.example', k: 'situs judi', b: 'tls', j: 'HTTPS tidak lewat proxy, jadi diblokir dengan tls-host.' },
      { id: 's3', t: 'https://elearning.sekolah.example', k: 'e-learning sekolah', b: 'izin', j: 'situs belajar tetap dibuka.' },
      { id: 's4', t: 'http://game-bajakan.example', k: 'unduhan game bajakan', b: 'px', j: 'HTTP, diblokir di Web Proxy Access.' },
      { id: 's5', t: 'https://konten-dewasa.example', k: 'tidak sesuai usia', b: 'tls', j: 'HTTPS, diblokir dengan firewall tls-host.' },
      { id: 's6', t: 'http://perpustakaan.sekolah.example', k: 'katalog perpustakaan', b: 'izin', j: 'situs belajar, walaupun masih HTTP.' },
      { id: 's7', t: 'https://phishing-hadiah.example', k: 'penipuan berhadiah', b: 'tls', j: 'HTTPS berbahaya, diblokir dengan tls-host.' }
    ];
    sortir({ kunci: 'srtBlokir', wadah: 'srt-blokir', tombol: 'btn-cek-blokir', cekEl: 'cek-blokir', tugas: 'm3_blokir', misi: 'm3',
      petunjuk: 'Lihat awal alamatnya (http:// atau https://) dan apakah situs ini dibutuhkan untuk belajar.', item: SITUS,
      bin: [{ id: 'px', t: 'Web Proxy Access', k: 'HTTP · dst-host deny', kelas: 'b-px' }, { id: 'tls', t: 'Firewall tls-host', k: 'HTTPS · reject', kelas: 'b-tls' }, { id: 'izin', t: 'Jangan diblokir', k: 'situs belajar', kelas: 'b-izin' }],
      benar: function (it) { return it.b; }, jelas: function (it) { return NAMA_B[it.b] + ': ' + it.j; } });
    function tampilUji() {
      if (!prog().m3_blokir) return;
      $('uji-blokir').hidden = false;
      $('uji-blokir').innerHTML = '<p class="kolom-judul">Uji dari browser PC1</p><div class="peramban">' + SITUS.map(function (s) {
        var hasil = s.b === 'px' ? ['tolak', 'ERROR: Forbidden (ditolak web proxy)'] : s.b === 'tls' ? ['tolak', 'Koneksi diputus (tcp-reset)'] : ['buka', 'Halaman terbuka'];
        return '<div class="peramban-baris ' + hasil[0] + '"><span class="mono">' + esc(s.t) + '</span><b>' + hasil[1] + '</b></div>';
      }).join('') + '</div>';
    }
    $('btn-cek-blokir').addEventListener('click', function () { setTimeout(tampilUji, 0); });
    tampilUji();

    // D. Kasus troubleshooting
    pasangPilihan({ kunci: 'kasus', wadah: 'kasus', tombol: 'btn-cek-kasus', cekEl: 'cek-kasus', tugas: 'm3_kasus', misi: 'm3', kosong: '— pilih penyebab —', petunjuk: 'Ikuti SOP: catat gejala, periksa dari bawah (interface, IP, route, NAT, firewall) baru fitur proxy/queue.', data: [
      { s: 'Setelah web proxy aktif, semua situs HTTP tidak bisa dibuka, sedangkan situs HTTPS normal.', o: ['Distance route berbeda', 'To Ports redirect tidak sama dengan port proxy', 'FastTrack aktif', 'DHCP server mati'], b: 1, j: 'HTTP dibelokkan ke port yang tidak dilayani proxy. Samakan port.' },
      { s: 'Situs judi sudah dimasukkan ke Web Proxy Access (dst-host), tetapi masih bisa dibuka. Alamatnya diawali https://.', o: ['Proxy belum di-restart', 'Kabel LAN longgar', 'NAT ether2 hilang', 'Situs memakai HTTPS, perlu firewall tls-host'], b: 3, j: 'HTTPS tidak lewat web proxy. Blokir dengan tls-host di firewall filter.' },
      { s: 'Simple queue PC1 1M/2M terpasang, tetapi PC1 masih bisa mengunduh 15 Mbps.', o: ['FastTrack aktif', 'Web proxy mati', 'Distance WAN2 = 2', 'Port proxy 8080'], b: 0, j: 'FastTrack melewatkan proses queue.' },
      { s: 'Kedua route sudah check-gateway=ping. Saat jalur ISP1 putus, internet mati total padahal ISP2 normal.', o: ['PCQ classifier tertukar', 'Port redirect salah', 'NAT masquerade ether2 tidak ada', 'Cache on disk aktif'], b: 2, j: 'Route WAN2 sudah dipakai, tetapi koneksinya tidak berbalas tanpa masquerade di ether2.' }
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
      ['Misi 1 · Tugas bagi bandwidth (' + s.m1.nTugas + '/3)', s.m1.tugas + ' / ' + s.m1.maksTugas],
      ['Misi 1 · Kuis (' + s.m1.benar + '/5 benar × 3)', s.m1.kuis + ' / ' + s.m1.maksKuis],
      ['Misi 2 · Tugas dua jalur ISP (' + s.m2.nTugas + '/4)', s.m2.tugas + ' / ' + s.m2.maksTugas],
      ['Misi 2 · Kuis (' + s.m2.benar + '/5 benar × 2)', s.m2.kuis + ' / ' + s.m2.maksKuis],
      ['Misi 3 · Tugas web proxy di Winbox (' + s.m3.nTugas + '/4)', s.m3.tugas + ' / ' + s.m3.maksTugas],
      ['Misi 3 · Kuis (' + s.m3.benar + '/5 benar × 4)', s.m3.kuis + ' / ' + s.m3.maksKuis]
    ];
    var ul = $('result-breakdown');
    baris.forEach(function (b) { var li = document.createElement('li'); li.innerHTML = '<span>' + esc(b[0]) + '</span><span class="result-value">' + b[1] + '</span>'; ul.appendChild(li); });
    var HAL = { m1: ['Misi 1', 'bandwidth.html'], m2: ['Misi 2', 'isp.html'], m3: ['Misi 3', 'proxy.html'] };
    ['m1', 'm2', 'm3'].forEach(function (m) {
      if (ph[m] && s[m].tugas === s[m].maksTugas && s[m].benar === 5) return;
      var li = document.createElement('li'); li.className = 'saran';
      li.innerHTML = '<span>' + (ph[m] ? 'Mau skor penuh? Ulangi kuis ' + HAL[m][0] + '.' : HAL[m][0] + ' belum selesai.') + '</span><a class="btn btn-ghost" href="' + HAL[m][1] + '">Ke ' + HAL[m][0] + '</a>';
      ul.appendChild(li);
    });
  }
});
