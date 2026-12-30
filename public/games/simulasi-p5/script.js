/* Mikronet — Simulasi Pertemuan 5 (multi-halaman): VLAN pada MikroTik.
   Misi 1: VLAN, access & trunk · Misi 2: alamat & inter-VLAN routing · Misi 3: bridge VLAN di Winbox.
   Skor akhir dilaporkan ke MIKRO-NET: parent.postMessage({type:'mikronet:hasil', skor, skorMaks:100}, '*'). */
document.addEventListener('DOMContentLoaded', function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };
  var halaman = document.body.getAttribute('data-halaman') || '';

  /* ---------- Penyimpanan ----------
     Di dalam iframe bersandbox, localStorage tidak dipakai. Progres disimpan di window.name (bertahan antarhalaman
     dalam satu iframe), dengan localStorage sebagai cadangan bila game dibuka langsung di browser. */
  var KUNCI = 'mikronet_p5_v1';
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
    m1: ['m1_broadcast', 'm1_port', 'm1_tag'],
    m2: ['m2_ip', 'm2_gw', 'm2_ping', 'm2_isian'],
    m3: ['m3_port', 'm3_vlan', 'm3_filter', 'm3_kasus']
  };
  var NAMA_TUGAS = {
    m1_broadcast: 'broadcast domain', m1_port: 'access atau trunk', m1_tag: 'perjalanan frame bertag',
    m2_ip: 'tebak VLAN dari IP', m2_gw: 'gateway & DHCP', m2_ping: 'prediksi ping antar-VLAN', m2_isian: 'isian singkat',
    m3_port: 'Bridge › Ports', m3_vlan: 'Bridge › VLANs', m3_filter: 'aktifkan VLAN filtering', m3_kasus: 'kasus troubleshooting'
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
      { q: 'VLAN membuat satu switch fisik menjadi…', opsi: ['Router', 'Beberapa jaringan logis (broadcast domain) yang terpisah', 'Access point', 'Lebih cepat dua kali lipat'], benar: 1,
        jelas: 'Setiap VLAN adalah <b>broadcast domain</b> sendiri, walaupun perangkatnya tersambung ke switch yang sama.' },
      { q: 'Broadcast yang dikirim PC di VLAN 20 akan diterima oleh…', opsi: ['Semua PC di switch', 'Hanya router', 'Hanya PC di VLAN 20', 'Hanya PC di VLAN 10'], benar: 2,
        jelas: 'Broadcast tidak menyeberang VLAN. Hanya anggota VLAN 20 yang menerimanya.' },
      { q: 'Port switch yang tersambung ke PC atau printer biasanya dijadikan…', opsi: ['Port access', 'Port trunk', 'Port console', 'Port WAN'], benar: 0,
        jelas: 'PC tidak mengenal tag VLAN, jadi port-nya <b>access</b>: anggota satu VLAN dan frame keluar tanpa tag.' },
      { q: 'Kabel antar-switch yang harus membawa VLAN 10 dan VLAN 20 sekaligus dipasang pada port…', opsi: ['Access VLAN 10', 'Access VLAN 20', 'Yang dimatikan', 'Trunk'], benar: 3,
        jelas: '<b>Trunk</b> membawa banyak VLAN dalam satu kabel; setiap frame diberi tag supaya tidak tertukar.' },
      { q: 'Standar pemberian tag VLAN pada frame Ethernet adalah…', opsi: ['IEEE 802.3', 'IEEE 802.1Q', 'IEEE 802.11', 'IEEE 802.1X'], benar: 1,
        jelas: '<b>IEEE 802.1Q</b> menyisipkan tag berisi VLAN ID ke dalam frame Ethernet.' },
      { q: 'Besar tag 802.1Q yang disisipkan ke dalam frame adalah…', opsi: ['1 bit', '64 byte', '4 byte', '1 KB'], benar: 2,
        jelas: 'Tag 802.1Q berukuran <b>4 byte</b>, 12 bit di antaranya berisi VLAN ID.' },
      { q: 'VLAN ID yang dapat dipakai berada pada rentang…', opsi: ['1–4094', '0–255', '1–100', '1–65535'], benar: 0,
        jelas: 'VLAN ID 12 bit: 0 dan 4095 dicadangkan, jadi yang dapat dipakai <b>1–4094</b>.' },
      { q: 'Dalam analogi gedung bertingkat, port trunk diibaratkan sebagai…', opsi: ['Lantai gedung', 'Resepsionis', 'Pintu ruang kelas', 'Lift yang melayani semua lantai'], benar: 3,
        jelas: 'Lantai = VLAN, lift = <b>trunk</b> yang membawa penghuni semua lantai, resepsionis = router yang mengantar antar-lantai.' }
    ],
    m2: [
      { q: 'PC di VLAN 10 ingin ping PC di VLAN 20. Yang dibutuhkan adalah…', opsi: ['Hub tambahan', 'Kabel crossover', 'Router sebagai gateway (inter-VLAN routing)', 'Repeater'], benar: 2,
        jelas: 'Beda VLAN berarti beda jaringan. Paket harus diteruskan oleh <b>router</b> melalui gateway masing-masing VLAN.' },
      { q: 'Gateway untuk PC di VLAN 20 pada praktik adalah…', opsi: ['192.168.20.1', '192.168.10.1', '192.168.20.255', '8.8.8.8'], benar: 0,
        jelas: 'Gateway VLAN 20 adalah IP interface <b>vlan20-siswa</b>, yaitu 192.168.20.1.' },
      { q: 'IP 192.168.20.77/24 termasuk VLAN…', opsi: ['10', '30', 'Tidak ada', '20'], benar: 3,
        jelas: 'Tiga oktet pertama 192.168.20 sama dengan network VLAN 20 (192.168.20.0/24).' },
      { q: 'Mengapa IP gateway tidak boleh masuk rentang DHCP?', opsi: ['Gateway menjadi lebih lambat', 'Alamat itu bisa dibagikan ke PC lain sehingga bentrok', 'DHCP server menjadi mati', 'Supaya NAT aktif'], benar: 1,
        jelas: 'Jika masuk pool, DHCP dapat memberikan alamat gateway ke PC, lalu terjadi <b>IP conflict</b>.' },
      { q: 'Lab siswa berisi 36 PC. Rentang DHCP yang cukup adalah…', opsi: ['192.168.20.11–192.168.20.40', '192.168.20.1–192.168.20.10', '192.168.20.11–192.168.20.200', '192.168.20.250–192.168.20.255'], benar: 2,
        jelas: '.11–.40 hanya 30 alamat. <b>.11–.200</b> memberi 190 alamat, cukup dan tidak memuat gateway .1.' },
      { q: 'Di MikroTik, IP gateway setiap VLAN dipasang pada…', opsi: ['Interface VLAN, misalnya vlan20-siswa', 'ether1', 'Port access ether3', 'DHCP client'], benar: 0,
        jelas: 'Interface VLAN dibuat di atas bridge1, lalu diberi IP. Itulah gateway VLAN tersebut.' },
      { q: 'Hop pertama tracert dari PC2 (VLAN 20) ke PC1 (VLAN 10) adalah…', opsi: ['192.168.10.11', '192.168.10.1', '192.168.20.1', '8.8.8.8'], benar: 2,
        jelas: 'Paket ke jaringan lain selalu dikirim dulu ke gateway PC itu sendiri: <b>192.168.20.1</b>.' },
      { q: 'Setelah inter-VLAN routing aktif, cara membatasi siswa mengakses VLAN guru adalah…', opsi: ['Mematikan DHCP', 'Mengganti kabel', 'Menghapus VLAN 20', 'Menambah firewall filter pada chain forward'], benar: 3,
        jelas: 'Paket antar-VLAN melewati <b>chain forward</b>, jadi dibatasi dengan firewall filter.' }
    ],
    m3: [
      { q: 'Di MikroTik RouterOS v7, VLAN pada port switch diatur dengan…', opsi: ['Hotspot', 'Bridge VLAN filtering', 'Queue', 'PPPoE'], benar: 1,
        jelas: 'Port dimasukkan ke bridge, lalu tabel Bridge VLAN dan PVID menentukan aturannya. Aturan berlaku saat <b>VLAN filtering</b> aktif.' },
      { q: 'PVID ether3 = 20 berarti…', opsi: ['ether3 mendapat IP .20', 'ether3 berkecepatan 20 Mbps', 'Frame tanpa tag yang masuk ether3 dimasukkan ke VLAN 20', 'ether3 hanya menerima frame bertag 20'], benar: 2,
        jelas: 'PVID adalah VLAN untuk frame <b>tanpa tag</b> yang masuk port, misalnya dari PC.' },
      { q: 'Agar router dapat menjadi gateway sebuah VLAN, pada tabel Bridge VLAN bridge1 harus…', opsi: ['Tagged', 'Untagged', 'Dihapus', 'Diberi PVID 20'], benar: 0,
        jelas: 'bridge1 harus <b>tagged</b> supaya interface VLAN di atas bridge menerima frame VLAN tersebut.' },
      { q: 'Frame types yang tepat untuk port trunk adalah…', opsi: ['admit all', 'admit only untagged and priority tagged', 'none', 'admit only VLAN tagged'], benar: 3,
        jelas: 'Trunk hanya membawa frame bertag, jadi <b>admit only VLAN tagged</b>.' },
      { q: 'Sebelum mengaktifkan VLAN filtering, sebaiknya…', opsi: ['Mencabut kabel ether1', 'Menyalakan Safe Mode di Winbox', 'Mematikan router', 'Menghapus semua IP'], benar: 1,
        jelas: 'Jika akses ke router hilang, <b>Safe Mode</b> membatalkan perubahan secara otomatis.' },
      { q: 'Perintah terminal untuk melihat tabel Bridge VLAN adalah…', opsi: ['/ip address print', '/ip route print', '/interface bridge vlan print', '/system reboot'], benar: 2,
        jelas: '<b>/interface bridge vlan print</b> menampilkan VLAN ID beserta port tagged dan untagged.' },
      { q: 'PC2 Siswa mendapat IP 192.168.10.x. Yang pertama kali diperiksa adalah…', opsi: ['PVID port ether3', 'NAT masquerade', 'DNS server', 'Password Winbox'], benar: 0,
        jelas: 'PC2 masuk VLAN yang salah. Frame tanpa tag dari PC2 masuk ke VLAN sesuai <b>PVID</b> port-nya.' },
      { q: 'SOP troubleshooting VLAN dimulai dari pemeriksaan…', opsi: ['Firewall', 'DHCP server', 'Reset router', 'Kabel dan link fisik'], benar: 3,
        jelas: 'Periksa dari lapisan bawah: <b>kabel/link</b>, port & PVID, tabel VLAN, IP, DHCP, baru NAT/firewall.' }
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

  /* ============================================================ BERANDA */
  if (halaman === 'beranda') {
    var p = prog(), d0 = muat();
    var kartuMisi = [
      { id: 'm1', buka: true, mulai: d0.bc || d0.srtPort || (d0.kuis && d0.kuis.m1) },
      { id: 'm2', buka: !!p.m1, mulai: d0.srtIp || d0.gw || (d0.kuis && d0.kuis.m2) },
      { id: 'm3', buka: !!p.m2, mulai: d0.wbPort || d0.wbVlan || (d0.kuis && d0.kuis.m3) }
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

  /* ============================================================ MISI 1: VLAN, ACCESS, TRUNK */
  if (halaman === 'vlan') {
    // A. Broadcast domain
    var modeVlan = !!ambil('bcMode'), bcJalan = false, pgBc = null;
    var PC_BC = { 'Guru 1': { x: 12, v: 10 }, 'Guru 2': { x: 37, v: 10 }, 'Siswa 1': { x: 63, v: 20 }, 'Siswa 2': { x: 88, v: 20 } };
    function gambarBc() {
      var nodes = { SW: { x: 50, y: 22, ikon: 'sw', ket: 'switch lab' } }, links = [];
      Object.keys(PC_BC).forEach(function (n) {
        nodes[n] = { x: PC_BC[n].x, y: 72, ikon: 'pc', ket: modeVlan ? 'VLAN ' + PC_BC[n].v : 'satu jaringan' };
        links.push(['SW', n, modeVlan ? 'v' + PC_BC[n].v : '']);
      });
      pgBc = panggung($('pg-bc'), { nodes: nodes, links: links });
      $('btn-bc-tanpa').setAttribute('aria-pressed', String(!modeVlan));
      $('btn-bc-vlan').setAttribute('aria-pressed', String(modeVlan));
      $('bc-info').textContent = modeVlan ? 'Mode: dengan VLAN (guru VLAN 10, siswa VLAN 20).' : 'Mode: tanpa VLAN (semua PC satu broadcast domain).';
    }
    function setMode(v) { if (bcJalan) return; modeVlan = v; taruh('bcMode', v); gambarBc(); }
    $('btn-bc-tanpa').addEventListener('click', function () { setMode(false); });
    $('btn-bc-vlan').addEventListener('click', function () { setMode(true); });
    $('btn-bc-kirim').addEventListener('click', function () {
      if (bcJalan) return; bcJalan = true; pgBc.bersih();
      var pk = pgBc.paket, dapat = [];
      pgBc.node('Siswa 1').classList.add('aktif');
      labelPaket(pk, 'broadcast', modeVlan ? 'tag20' : '');
      letakkan(pk, pgBc.titik('Siswa 1'));
      var pr = geser(pk, pgBc.titik('SW'), 600);
      ['Siswa 2', 'Guru 1', 'Guru 2'].forEach(function (n) {
        pr = pr.then(function () {
          if (modeVlan && PC_BC[n].v !== 20) return jeda(150);
          dapat.push(n); letakkan(pk, pgBc.titik('SW'));
          return geser(pk, pgBc.titik(n), 450).then(function () { pgBc.node(n).classList.add('sampai'); });
        });
      });
      pr.then(function () {
        pk.hidden = true; bcJalan = false;
        $('bc-info').textContent = 'Broadcast dari Siswa 1 diterima oleh: ' + dapat.join(', ') + '. ' + (modeVlan ? 'PC guru tidak menerimanya karena berada di VLAN lain.' : 'Semua PC menerimanya karena masih satu broadcast domain.');
      });
    });
    gambarBc();
    var BC = ['bc-g1', 'bc-g2', 'bc-s2'], bcSimpan = ambil('bc') || {};
    BC.forEach(function (id) { $(id).checked = !!bcSimpan[id]; });
    function cekBc(diam) {
      var v = {}; BC.forEach(function (id) { v[id] = $(id).checked; });
      var ok = !v['bc-g1'] && !v['bc-g2'] && v['bc-s2'];
      var c = [];
      if (ok) c.push(['ok', 'Tepat. Dengan VLAN, broadcast Siswa 1 hanya sampai ke anggota VLAN 20 (Siswa 2). Guru 1 dan Guru 2 aman dari broadcast siswa.']);
      else {
        if (v['bc-g1'] || v['bc-g2']) c.push(['err', 'PC guru berada di VLAN 10. Apakah broadcast bisa menyeberang ke VLAN lain?']);
        if (!v['bc-s2']) c.push(['err', 'Siswa 2 berada di VLAN yang sama dengan Siswa 1. Coba jalankan animasinya dalam mode dengan VLAN.']);
      }
      if (ok && !prog().m1_broadcast) setProg({ m1_broadcast: true });
      if (ok || !diam) isiCek($('cek-bc'), c);
      segarkanSelesai('m1');
    }
    $('btn-cek-bc').addEventListener('click', function () { var v = {}; BC.forEach(function (id) { v[id] = $(id).checked; }); taruh('bc', v); cekBc(false); });
    if (prog().m1_broadcast) cekBc(true);

    // B. Access atau trunk
    var JENIS = { a10: 'access VLAN 10', a20: 'access VLAN 20', tr: 'trunk' };
    var PORT = [
      { id: 'e1', t: 'ether1', k: 'ke router MikroTik (gateway VLAN 10 dan 20)', b: 'tr', j: 'router harus menerima frame kedua VLAN, jadi port ini trunk.' },
      { id: 'e2', t: 'ether2', k: 'PC ruang guru', b: 'a10', j: 'PC guru hanya butuh VLAN 10.' },
      { id: 'e3', t: 'ether3', k: 'PC lab siswa', b: 'a20', j: 'PC lab hanya butuh VLAN 20.' },
      { id: 'e4', t: 'ether4', k: 'ke switch lantai 2 (ada guru dan siswa)', b: 'tr', j: 'satu kabel membawa VLAN 10 dan 20, jadi trunk.' },
      { id: 'e5', t: 'ether5', k: 'printer ruang guru', b: 'a10', j: 'printer milik jaringan guru.' },
      { id: 'e6', t: 'ether6', k: 'access point WiFi siswa', b: 'a20', j: 'AP ini hanya melayani siswa.' },
      { id: 'e7', t: 'ether7', k: 'laptop wali kelas di ruang guru', b: 'a10', j: 'laptop guru masuk VLAN guru.' }
    ];
    sortir({ kunci: 'srtPort', wadah: 'srt-port', tombol: 'btn-cek-port', cekEl: 'cek-port', tugas: 'm1_port', misi: 'm1',
      petunjuk: 'Perangkat ini butuh satu VLAN saja, atau beberapa VLAN sekaligus?', item: PORT,
      bin: [{ id: 'a10', t: 'Access VLAN 10', k: 'GURU · tanpa tag', kelas: 'v10' }, { id: 'a20', t: 'Access VLAN 20', k: 'SISWA · tanpa tag', kelas: 'v20' }, { id: 'tr', t: 'Trunk', k: 'VLAN 10 + 20 · bertag', kelas: 'trunk' }],
      benar: function (it) { return it.b; }, jelas: function (it) { return JENIS[it.b] + ': ' + it.j; } });

    // C. Perjalanan frame bertag
    var pgTag = panggung($('pg-tag'), {
      nodes: { 'Siswa A': { x: 10, y: 74, ikon: 'pc', ket: 'lantai 1' }, SW1: { x: 30, y: 26, ikon: 'sw', ket: 'ether3 PVID 20' }, SW2: { x: 70, y: 26, ikon: 'sw', ket: 'lantai 2' },
        'Guru B': { x: 60, y: 74, ikon: 'pc', ket: 'access VLAN 10' }, 'Siswa B': { x: 90, y: 74, ikon: 'pc', ket: 'access VLAN 20' } },
      links: [['Siswa A', 'SW1', 'v20'], ['SW1', 'SW2', 'trunk'], ['SW2', 'Guru B', 'v10'], ['SW2', 'Siswa B', 'v20']],
      labels: [{ t: 'trunk ether4', x: 50, y: 17 }]
    });
    var tagJalan = false;
    $('btn-tag-jalan').addEventListener('click', function () {
      if (tagJalan) return; tagJalan = true; pgTag.bersih(); pgTag.node('Siswa A').classList.add('aktif');
      jalur(pgTag, 'Siswa A', [{ ke: 'SW1', label: 'tanpa tag', kelas: '' }, { ke: 'SW2', label: 'tag 20', kelas: 'tag20', ms: 800 }, { ke: 'Siswa B', label: 'tanpa tag', kelas: '' }]).then(function () {
        pgTag.node('Siswa B').classList.add('sampai'); pgTag.paket.hidden = true; tagJalan = false;
        $('tag-info').textContent = 'SW1 menambahkan tag 20 sebelum frame masuk trunk. SW2 melepas tag dan hanya meneruskannya ke port VLAN 20 (Siswa B).';
      });
    });
    var TAGO = ['Tanpa tag', 'Bertag VLAN 10', 'Bertag VLAN 20'];
    pasangPilihan({ kunci: 'tag', wadah: 'tag-soal', tombol: 'btn-cek-tag', cekEl: 'cek-tag', tugas: 'm1_tag', misi: 'm1', kosong: '— pilih —', petunjuk: 'PC tidak mengenal tag; trunk selalu memakai tag.', data: [
      { s: 'Frame dari Siswa A menuju SW1 (port access) dikirim…', o: TAGO, b: 0, j: 'PC mengirim frame biasa. SW1 memasukkannya ke VLAN 20 karena PVID ether3 = 20.' },
      { s: 'Saat melewati trunk SW1 → SW2, frame itu…', o: TAGO, b: 2, j: 'Di trunk, setiap frame membawa tag supaya SW2 tahu VLAN-nya.' },
      { s: 'Saat keluar dari SW2 menuju Siswa B, frame itu…', o: TAGO, b: 0, j: 'Port access melepas tag sebelum frame sampai ke PC.' },
      { s: 'Port SW2 mana yang boleh mengeluarkan frame ini?', o: ['Port Guru B (access VLAN 10)', 'Port Siswa B (access VLAN 20)', 'Keduanya'], b: 1, j: 'Frame VLAN 20 hanya keluar di port anggota VLAN 20.' }
    ] });

    pasangKuis('m1', function () { segarkanSelesai('m1'); });
    segarkanSelesai('m1');
    $('btn-m1-selesai').addEventListener('click', function () { window.location.href = 'alamat.html'; });
  }

  /* ============================================================ MISI 2: ALAMAT & INTER-VLAN ROUTING */
  if (halaman === 'alamat') {
    bannerUrut('m1', 'Misi 1', 'vlan.html');
    // A. Tebak VLAN dari IP
    var IPS = ['192.168.10.25', '192.168.20.150', '192.168.10.1', '192.168.30.7', '192.168.20.11', '169.254.12.5', '192.168.10.99', '192.168.21.20'];
    function vlanDari(ip) { return dalamJaringan(ip, '192.168.10.0', 24) ? 'v10' : dalamJaringan(ip, '192.168.20.0', 24) ? 'v20' : 'lain'; }
    var JELAS_IP = {
      '192.168.10.1': 'gateway VLAN 10 (vlan10-guru).', '169.254.12.5': 'alamat APIPA: PC ini gagal mendapat IP dari DHCP.',
      '192.168.30.7': 'network 192.168.30.0/24 bukan VLAN 10 atau 20.', '192.168.21.20': 'oktet ketiga 21, jadi bukan 192.168.20.0/24.'
    };
    sortir({ kunci: 'srtIp', wadah: 'srt-ip', tombol: 'btn-cek-ip', cekEl: 'cek-ip', tugas: 'm2_ip', misi: 'm2',
      petunjuk: 'Bandingkan tiga oktet pertama dengan network setiap VLAN (/24).',
      item: IPS.map(function (ip, i) { return { id: 'ip' + i, t: ip }; }),
      bin: [{ id: 'v10', t: 'VLAN 10 · GURU', k: '192.168.10.0/24', kelas: 'v10' }, { id: 'v20', t: 'VLAN 20 · SISWA', k: '192.168.20.0/24', kelas: 'v20' }, { id: 'lain', t: 'Bukan keduanya', k: 'jaringan lain / gagal DHCP' }],
      benar: function (it) { return vlanDari(it.t); },
      jelas: function (it) { return JELAS_IP[it.t] || ('termasuk ' + (vlanDari(it.t) === 'v10' ? 'VLAN 10' : 'VLAN 20') + '.'); } });

    // B. Gateway & rentang DHCP
    var KEB = [{ v: 10, net: '192.168.10.0', butuh: 20, nama: 'ruang guru (20 perangkat)' }, { v: 20, net: '192.168.20.0', butuh: 36, nama: 'lab siswa (36 PC)' }];
    var gwSimpan = ambil('gw') || {};
    ['gw-10', 'awal-10', 'akhir-10', 'gw-20', 'awal-20', 'akhir-20'].forEach(function (id) { if (gwSimpan[id]) $(id).value = gwSimpan[id]; });
    function cekGw(diam) {
      var c = [], ok = true;
      KEB.forEach(function (k) {
        var gw = $('gw-' + k.v).value.trim(), aw = $('awal-' + k.v).value.trim(), ak = $('akhir-' + k.v).value.trim(), L = 'VLAN ' + k.v + ': ';
        var salah = null;
        [[gw, 'gateway'], [aw, 'awal DHCP'], [ak, 'akhir DHCP']].some(function (x) {
          var a = alasanTidakValid(x[0]); if (a) { salah = x[1] + ' tidak valid. ' + a; return true; }
          if (!dalamJaringan(x[0], k.net, 24)) { salah = x[1] + ' ' + esc(x[0]) + ' bukan bagian dari ' + k.net + '/24.'; return true; }
          var akhirOktet = parseIP(x[0])[3]; if (akhirOktet === 0 || akhirOktet === 255) { salah = x[1] + ' memakai alamat network/broadcast yang tidak bisa diberikan ke perangkat.'; return true; }
          return false;
        });
        if (!salah && ipKeInt(aw) > ipKeInt(ak)) salah = 'awal DHCP harus lebih kecil dari akhir DHCP.';
        if (!salah && ipKeInt(gw) >= ipKeInt(aw) && ipKeInt(gw) <= ipKeInt(ak)) salah = 'gateway ' + esc(gw) + ' masuk ke rentang DHCP. Alamat itu bisa dibagikan ke PC lain dan bentrok.';
        var n = salah ? 0 : ipKeInt(ak) - ipKeInt(aw) + 1;
        if (!salah && n < k.butuh) salah = 'rentang DHCP hanya ' + n + ' alamat, padahal ' + k.nama + ' butuh minimal ' + k.butuh + '.';
        if (salah) { ok = false; c.push(['err', L + salah]); }
        else c.push(['ok', L + 'gateway ' + esc(gw) + ', DHCP ' + esc(aw) + '–' + esc(ak) + ' (' + n + ' alamat) untuk ' + k.nama + '.']);
      });
      if (ok && !prog().m2_gw) setProg({ m2_gw: true });
      if (ok || !diam) isiCek($('cek-gw'), c);
      segarkanSelesai('m2');
    }
    $('btn-cek-gw').addEventListener('click', function () {
      var v = {}; ['gw-10', 'awal-10', 'akhir-10', 'gw-20', 'awal-20', 'akhir-20'].forEach(function (id) { v[id] = $(id).value.trim(); });
      taruh('gw', v); cekGw(false);
    });
    if (prog().m2_gw) cekGw(true);

    // C. Prediksi ping antar-VLAN + animasi
    var pgPing = panggung($('pg-ping'), {
      nodes: { R: { x: 50, y: 16, ikon: 'router', ket: 'vlan10 .10.1 · vlan20 .20.1' }, SW: { x: 50, y: 50, ikon: 'sw', ket: '' },
        PC1: { x: 18, y: 80, ikon: 'pc', ket: '192.168.10.11' }, PC2: { x: 82, y: 80, ikon: 'pc', ket: '192.168.20.11' } },
      links: [['R', 'SW', 'trunk'], ['SW', 'PC1', 'v10'], ['SW', 'PC2', 'v20']]
    });
    var pingJalan = false;
    $('btn-ping-jalan').addEventListener('click', function () {
      if (pingJalan) return; pingJalan = true; pgPing.bersih();
      var sk = $('ping-skenario').value, pk = pgPing.paket, pr, info = '';
      function akhir(node, gagal, teks) { pgPing.node(node).classList.add(gagal ? 'gagal' : 'sampai'); info = teks; }
      if (sk === '1') {
        pgPing.node('PC1').classList.add('aktif');
        pr = jalur(pgPing, 'PC1', [{ ke: 'SW', label: 'ke 192.168.20.11?', kelas: 'tag10' }]).then(function () { labelPaket(pk, 'tidak ada gateway', 'gagal'); return jeda(700); })
          .then(function () { akhir('SW', true, 'Belum ada interface VLAN ber-IP di router, jadi tidak ada yang meneruskan paket ke VLAN 20. Request timed out.'); });
      } else if (sk === '2') {
        pgPing.node('PC1').classList.add('aktif');
        pr = jalur(pgPing, 'PC1', [{ ke: 'SW', label: 'request', kelas: 'tag10' }, { ke: 'R', label: 'tag 10' }, { ke: 'SW', label: 'tag 20', kelas: 'tag20' }, { ke: 'PC2', label: 'request', kelas: 'tag20' },
          { ke: 'SW', label: 'reply', kelas: 'balas' }, { ke: 'R' }, { ke: 'SW' }, { ke: 'PC1' }])
          .then(function () { akhir('PC1', false, 'Router meneruskan paket dari vlan10-guru ke vlan20-siswa lalu membawa balasannya kembali. Reply from 192.168.20.11.'); });
      } else if (sk === '3') {
        pgPing.node('PC1').classList.add('aktif');
        pr = jalur(pgPing, 'PC1', [{ ke: 'SW', label: 'request', kelas: 'tag10' }, { ke: 'R' }, { ke: 'SW', label: 'request', kelas: 'tag20' }, { ke: 'PC2' }])
          .then(function () { labelPaket(pk, 'gateway 192.168.10.1?', 'gagal'); return jeda(900); })
          .then(function () { akhir('PC2', true, 'Request sampai, tetapi PC2 mengirim balasan ke gateway 192.168.10.1 yang tidak ada di jaringannya. Balasan tidak pernah sampai.'); });
      } else {
        pgPing.node('PC2').classList.add('aktif');
        pr = jalur(pgPing, 'PC2', [{ ke: 'SW', label: 'request', kelas: 'tag20' }, { ke: 'R' }]).then(function () { labelPaket(pk, 'drop (firewall)', 'gagal'); return jeda(800); })
          .then(function () { akhir('R', true, 'Router menerima paket, tetapi aturan firewall forward membuang paket dari vlan20-siswa ke vlan10-guru.'); });
      }
      pr.then(function () { pk.hidden = true; pingJalan = false; $('ping-info').textContent = info; });
    });
    var HSL = ['Berhasil', 'Gagal: belum ada gateway antar-VLAN', 'Gagal: gateway di PC salah', 'Gagal: diblokir firewall'];
    pasangPilihan({ kunci: 'ping', wadah: 'ping-soal', tombol: 'btn-cek-ping', cekEl: 'cek-ping', tugas: 'm2_ping', misi: 'm2', kosong: '— pilih hasil —', petunjuk: 'Coba jalankan skenario yang sama pada animasi di atas.', data: [
      { s: '<b>Skenario 1.</b> VLAN 10 dan 20 sudah dibuat, tetapi interface VLAN di router belum diberi IP. PC1 (IP statis 192.168.10.11) ping PC2 (192.168.20.11).', o: HSL, b: 1, j: 'Tanpa gateway, tidak ada yang meneruskan paket ke jaringan lain.' },
      { s: '<b>Skenario 2.</b> Interface vlan10-guru 192.168.10.1 dan vlan20-siswa 192.168.20.1 sudah dibuat; kedua PC mendapat IP dari DHCP. PC1 ping PC2.', o: HSL, b: 0, j: 'Inter-VLAN routing berjalan: router meneruskan paket lewat gateway masing-masing.' },
      { s: '<b>Skenario 3.</b> Sama dengan skenario 2, tetapi PC2 diisi manual dengan gateway 192.168.10.1.', o: HSL, b: 2, j: 'Gateway harus berada di jaringan PC itu sendiri (192.168.20.1).' },
      { s: '<b>Skenario 4.</b> Sama dengan skenario 2, ditambah aturan firewall <code>drop in-interface=vlan20-siswa out-interface=vlan10-guru</code>. PC2 ping PC1.', o: HSL, b: 3, j: 'Aturan forward membuang paket dari VLAN siswa ke VLAN guru. Inilah cara mengisolasi VLAN.' }
    ] });

    // D. Isian singkat
    isian({ kunci: 'isian', wadah: 'isian-soal', tombol: 'btn-cek-isian', cekEl: 'cek-isian', tugas: 'm2_isian', misi: 'm2', data: [
      { s: 'Port yang membawa banyak VLAN sekaligus dengan tag disebut port …', terima: ['trunk', 'port trunk'], j: 'Trunk membawa banyak VLAN dalam satu kabel.' },
      { s: 'Standar tag VLAN adalah IEEE 802.…', terima: ['1Q', '802.1Q', 'IEEE 802.1Q'], ph: '1?', j: 'IEEE 802.1Q.' },
      { s: 'Gateway untuk PC di VLAN 20 pada praktik adalah …', terima: ['192.168.20.1'], ph: '192.168.…', j: '192.168.20.1, IP interface vlan20-siswa.' },
      { s: 'PC yang gagal mendapat IP dari DHCP memakai alamat berawalan … (dua oktet pertama)', terima: ['169.254', '169.254.x.x', '169.254.0.0'], ph: '…', j: '169.254.x.x (APIPA).' }
    ] });

    pasangKuis('m2', function () { segarkanSelesai('m2'); });
    segarkanSelesai('m2');
    $('btn-m2-selesai').addEventListener('click', function () { window.location.href = 'winbox.html'; });
  }

  /* ============================================================ MISI 3: BRIDGE VLAN DI WINBOX */
  if (halaman === 'winbox') {
    bannerUrut('m2', 'Misi 2', 'alamat.html');
    var FT = ['admit all', 'admit only untagged and priority tagged', 'admit only VLAN tagged'];
    var BARIS_PORT = [{ p: 'ether2', ket: 'PC1 Guru', pvid: '10', ft: 1 }, { p: 'ether3', ket: 'PC2 Siswa', pvid: '20', ft: 1 }, { p: 'ether4', ket: 'trunk ke kelompok lain', pvid: null, ft: 2 }];
    var wbPort = ambil('wbPort') || {};
    $('wb-ports').innerHTML = '<thead><tr><th>Interface</th><th>Bridge</th><th>PVID</th><th>Frame Types</th></tr></thead><tbody>' + BARIS_PORT.map(function (b) {
      var s = wbPort[b.p] || { pvid: '1', ft: '0' };
      return '<tr><td>' + b.p + ' <small class="wb-ket">(' + b.ket + ')</small></td><td>bridge1</td><td><label class="sr-only" for="pvid-' + b.p + '">PVID ' + b.p + '</label><select class="wb-sel" id="pvid-' + b.p + '">' +
        ['1', '10', '20'].map(function (v) { return '<option' + (s.pvid === v ? ' selected' : '') + '>' + v + '</option>'; }).join('') + '</select></td><td><label class="sr-only" for="ft-' + b.p + '">Frame types ' + b.p + '</label><select class="wb-sel" id="ft-' + b.p + '">' +
        FT.map(function (f, i) { return '<option value="' + i + '"' + (String(s.ft) === String(i) ? ' selected' : '') + '>' + f + '</option>'; }).join('') + '</select></td></tr>';
    }).join('') + '</tbody>';
    function cekPort(diam) {
      var c = [], ok = true;
      BARIS_PORT.forEach(function (b) {
        var pv = $('pvid-' + b.p).value, ft = +$('ft-' + b.p).value, salah = [];
        if (b.pvid && pv !== b.pvid) salah.push(b.ket + ' harus masuk VLAN ' + b.pvid + ', jadi PVID-nya ' + b.pvid);
        if (ft !== b.ft) salah.push(b.ft === 1 ? 'PC tidak mengenal tag, pilih frame types <i>admit only untagged and priority tagged</i>' : 'port trunk hanya menerima frame bertag, pilih <i>admit only VLAN tagged</i>');
        if (salah.length) { ok = false; c.push(['err', '<b>' + b.p + '</b>: ' + salah.join('; ') + '.']); }
        else c.push(['ok', '<b>' + b.p + '</b>: ' + (b.pvid ? 'access VLAN ' + b.pvid + ' (PVID ' + b.pvid + ', frame tanpa tag).' : 'trunk, hanya frame bertag.')]);
      });
      if (ok && !prog().m3_port) setProg({ m3_port: true });
      if (ok || !diam) isiCek($('cek-wb-port'), c);
      segarkanSelesai('m3'); statusFilter();
    }
    $('btn-wb-port').addEventListener('click', function () {
      var v = {}; BARIS_PORT.forEach(function (b) { v[b.p] = { pvid: $('pvid-' + b.p).value, ft: $('ft-' + b.p).value }; });
      taruh('wbPort', v); cekPort(false);
    });

    var T_PORT = ['bridge1', 'ether2', 'ether3', 'ether4'], U_PORT = ['ether2', 'ether3', 'ether4'];
    var HARUS = { 10: { t: ['bridge1', 'ether4'], u: ['ether2'] }, 20: { t: ['bridge1', 'ether4'], u: ['ether3'] } };
    var wbVlan = ambil('wbVlan') || {};
    $('wb-vlans').innerHTML = '<thead><tr><th>VLAN IDs</th><th>Tagged</th><th>Untagged</th></tr></thead><tbody>' + [10, 20].map(function (v) {
      var s = wbVlan[v] || { t: [], u: [] };
      function kotak(jenis, daftar) {
        return '<div class="wb-cek-baris">' + daftar.map(function (p) {
          var id = 'vl-' + v + '-' + jenis + '-' + p;
          return '<label for="' + id + '"><input type="checkbox" id="' + id + '"' + (s[jenis].indexOf(p) >= 0 ? ' checked' : '') + '> ' + p + '</label>';
        }).join('') + '</div>';
      }
      return '<tr><td>' + v + '</td><td>' + kotak('t', T_PORT) + '</td><td>' + kotak('u', U_PORT) + '</td></tr>';
    }).join('') + '</tbody>';
    function bacaVlan() {
      var o = {};
      [10, 20].forEach(function (v) {
        o[v] = { t: T_PORT.filter(function (p) { return $('vl-' + v + '-t-' + p).checked; }), u: U_PORT.filter(function (p) { return $('vl-' + v + '-u-' + p).checked; }) };
      });
      return o;
    }
    function cekVlan(diam) {
      var c = [], ok = true, o = bacaVlan();
      [10, 20].forEach(function (v) {
        var s = o[v], h = HARUS[v], salah = [];
        s.t.forEach(function (p) { if (s.u.indexOf(p) >= 0) salah.push(p + ' tidak boleh tagged sekaligus untagged'); });
        if (s.t.indexOf('bridge1') < 0) salah.push('bridge1 belum tagged, jadi router tidak bisa menjadi gateway VLAN ' + v);
        if (s.t.indexOf('ether4') < 0) salah.push('ether4 (trunk) belum tagged, jadi VLAN ' + v + ' tidak sampai ke kelompok lain');
        s.t.forEach(function (p) { if (p !== 'bridge1' && p !== 'ether4' && s.u.indexOf(p) < 0) salah.push(p + ' tersambung ke PC, jangan dijadikan tagged'); });
        h.u.forEach(function (p) { if (s.u.indexOf(p) < 0) salah.push(p + ' belum untagged di VLAN ' + v); });
        s.u.forEach(function (p) { if (h.u.indexOf(p) < 0 && s.t.indexOf(p) < 0) salah.push(p + ' bukan anggota VLAN ' + v + ', jangan dijadikan untagged'); });
        if (salah.length) { ok = false; c.push(['err', '<b>VLAN ' + v + '</b>: ' + salah.join('; ') + '.']); }
        else c.push(['ok', '<b>VLAN ' + v + '</b>: tagged ' + h.t.join(', ') + '; untagged ' + h.u.join(', ') + '.']);
      });
      if (ok && !prog().m3_vlan) setProg({ m3_vlan: true });
      if (ok || !diam) isiCek($('cek-wb-vlan'), c);
      segarkanSelesai('m3'); statusFilter();
    }
    $('btn-wb-vlan').addEventListener('click', function () { taruh('wbVlan', bacaVlan()); cekVlan(false); });

    // C. Safe Mode lalu VLAN filtering
    var safe = false;
    function lampuSafe() {
      $('btn-safe').classList.toggle('aktif', safe); $('btn-safe').setAttribute('aria-pressed', String(safe));
      $('safe-lampu').className = 'lampu ' + (safe ? 'kuning' : 'mati'); $('safe-lampu').textContent = safe ? 'Safe Mode aktif' : 'Safe Mode mati';
    }
    function statusFilter() {
      var p = prog();
      $('wb-status').textContent = 'Ports: ' + (p.m3_port ? 'benar' : 'belum diperiksa/benar') + ' · VLANs: ' + (p.m3_vlan ? 'benar' : 'belum diperiksa/benar') + ' · VLAN filtering: ' + (p.m3_filter ? 'yes' : 'no');
    }
    $('btn-safe').addEventListener('click', function () {
      safe = !safe; lampuSafe();
      if (!safe && prog().m3_filter) isiCek($('cek-filter'), [['ok', 'Safe Mode dinonaktifkan. Konfigurasi tersimpan secara permanen.']]);
    });
    function tampilUji() {
      $('uji-hasil').hidden = false;
      $('uji-hasil').innerHTML = '<p class="kolom-judul">Hasil uji di PC</p><pre class="cmd">C:\\PC1&gt; ipconfig\n   IPv4 Address : 192.168.10.14\n   Default Gateway : 192.168.10.1\n\nC:\\PC2&gt; ipconfig\n   IPv4 Address : 192.168.20.12\n   Default Gateway : 192.168.20.1\n\nC:\\PC1&gt; ping 192.168.20.12\n   Reply from 192.168.20.12: bytes=32 time=1ms TTL=127\n\nC:\\PC2&gt; ping 8.8.8.8\n   Reply from 8.8.8.8: bytes=32 time=18ms TTL=116</pre>';
    }
    $('btn-filter').addEventListener('click', function () {
      var nyala = $('cb-filter').checked, p = prog(), benar = p.m3_port && p.m3_vlan, c;
      if (!nyala) c = [['info', 'VLAN filtering masih <b>no</b>: aturan PVID dan tabel VLAN belum berlaku. Centang VLAN Filtering lalu Apply.']];
      else if (!benar && !safe) { $('cb-filter').checked = false; c = [['err', 'Winbox terputus dan PC mendapat 169.254.x.x. Konfigurasi Ports/VLANs belum benar dan Safe Mode mati, jadi perubahan tetap tersimpan. Saat praktikum, Anda perlu masuk lewat MAC atau me-reset router. (Simulasi mengembalikan VLAN filtering ke no.)']]; }
      else if (!benar) { $('cb-filter').checked = false; c = [['err', 'Winbox sempat terputus, tetapi Safe Mode membatalkan perubahan otomatis. Perbaiki dulu Bagian A dan B sampai benar.']]; }
      else if (!safe) { $('cb-filter').checked = false; c = [['err', 'Konfigurasinya sudah benar, tetapi kebiasaan ini berisiko. Nyalakan <b>Safe Mode</b> dulu, baru aktifkan VLAN filtering.']]; }
      else {
        c = [['ok', 'VLAN filtering aktif dengan Safe Mode menyala. PC1 dan PC2 mendapat IP dari VLAN masing-masing.'], ['info', 'Langkah terakhir di praktik: matikan Safe Mode supaya konfigurasi tersimpan.']];
        if (!p.m3_filter) setProg({ m3_filter: true });
        tampilUji();
      }
      isiCek($('cek-filter'), c); segarkanSelesai('m3'); statusFilter();
    });
    lampuSafe();
    if (prog().m3_port) cekPort(true);
    if (prog().m3_vlan) cekVlan(true);
    if (prog().m3_filter) { $('cb-filter').checked = true; tampilUji(); }
    statusFilter();

    // D. Kasus troubleshooting
    pasangPilihan({ kunci: 'kasus', wadah: 'kasus', tombol: 'btn-cek-kasus', cekEl: 'cek-kasus', tugas: 'm3_kasus', misi: 'm3', kosong: '— pilih penyebab —', petunjuk: 'Ikuti SOP: mulai dari port dan PVID, lalu tabel VLAN, IP/DHCP, baru NAT/firewall.', data: [
      { s: 'Setelah VLAN filtering aktif, PC2 Siswa (ether3) mendapat IP 192.168.10.45.', o: ['NAT terhapus', 'PVID ether3 diisi 10', 'Kabel trunk putus', 'DNS salah'], b: 1, j: 'Frame tanpa tag dari PC2 masuk VLAN sesuai PVID; PVID 10 membuatnya menjadi anggota VLAN guru.' },
      { s: 'Tabel Ports sudah benar, tetapi PC1 dan PC2 sama-sama mendapat 169.254.x.x setelah VLAN filtering aktif.', o: ['Password Winbox salah', 'ether1 tidak mendapat IP', 'bridge1 belum tagged di tabel Bridge VLAN', 'Channel WiFi bentrok'], b: 2, j: 'Tanpa bridge1 tagged, DHCP server di interface VLAN tidak menerima permintaan dari PC.' },
      { s: 'PC1 dan PC2 mendapat IP yang benar dan bisa saling ping, tetapi tidak bisa membuka internet.', o: ['NAT masquerade atau DHCP client ether1 bermasalah', 'PVID salah', 'Tabel Bridge VLAN salah', 'Interface VLAN belum dibuat'], b: 0, j: 'VLAN dan routing sudah benar; masalahnya di jalur keluar ke R-ISP.' },
      { s: 'Kelompok A menyambung ether4 ke kelompok B, tetapi PC VLAN 10 kelompok A tidak menerima IP dari DHCP kelompok B.', o: ['Safe Mode aktif', 'Gateway 192.168.10.1', 'PVID ether2 = 10', 'VLAN 10 belum tagged di ether4 pada salah satu router'], b: 3, j: 'Trunk harus membawa VLAN 10 sebagai tagged di kedua router.' }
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
      ['Misi 1 · Tugas VLAN, access & trunk (' + s.m1.nTugas + '/3)', s.m1.tugas + ' / ' + s.m1.maksTugas],
      ['Misi 1 · Kuis (' + s.m1.benar + '/5 benar × 3)', s.m1.kuis + ' / ' + s.m1.maksKuis],
      ['Misi 2 · Tugas alamat & inter-VLAN routing (' + s.m2.nTugas + '/4)', s.m2.tugas + ' / ' + s.m2.maksTugas],
      ['Misi 2 · Kuis (' + s.m2.benar + '/5 benar × 2)', s.m2.kuis + ' / ' + s.m2.maksKuis],
      ['Misi 3 · Tugas bridge VLAN di Winbox (' + s.m3.nTugas + '/4)', s.m3.tugas + ' / ' + s.m3.maksTugas],
      ['Misi 3 · Kuis (' + s.m3.benar + '/5 benar × 4)', s.m3.kuis + ' / ' + s.m3.maksKuis]
    ];
    var ul = $('result-breakdown');
    baris.forEach(function (b) { var li = document.createElement('li'); li.innerHTML = '<span>' + esc(b[0]) + '</span><span class="result-value">' + b[1] + '</span>'; ul.appendChild(li); });
    var HAL = { m1: ['Misi 1', 'vlan.html'], m2: ['Misi 2', 'alamat.html'], m3: ['Misi 3', 'winbox.html'] };
    ['m1', 'm2', 'm3'].forEach(function (m) {
      if (ph[m] && s[m].tugas === s[m].maksTugas && s[m].benar === 5) return;
      var li = document.createElement('li'); li.className = 'saran';
      li.innerHTML = '<span>' + (ph[m] ? 'Mau skor penuh? Ulangi kuis ' + HAL[m][0] + '.' : HAL[m][0] + ' belum selesai.') + '</span><a class="btn btn-ghost" href="' + HAL[m][1] + '">Ke ' + HAL[m][0] + '</a>';
      ul.appendChild(li);
    });
  }
});
