// Penampil materi PDF: satu halaman per layar (seperti slide) atau mode gulir. Kemajuan baca dikirim ke server.
(function () {
  'use strict';
  var pv = document.getElementById('pv');
  if (!pv) return;
  var area = document.getElementById('pv-area'), kanvas = document.getElementById('pv-kanvas');
  var info = document.getElementById('pv-info'), prev = document.getElementById('pv-prev'), next = document.getElementById('pv-next');
  var tombolMode = document.getElementById('pv-mode'), statusEl = document.getElementById('pv-status');
  var urlPdf = pv.dataset.pdf, urlProgres = pv.dataset.progres, mulai = parseInt(pv.dataset.mulai, 10) || 0;

  var lanjut = document.getElementById('lanjut');
  function cadangan(pesan) {
    // Bila PDF.js gagal dimuat (mis. tanpa internet), tampilkan PDF lewat penampil bawaan browser.
    area.className = 'pv-area';
    area.innerHTML = '';
    var f = document.createElement('iframe'); f.src = urlPdf; f.title = 'Materi PDF'; f.style.cssText = 'width:100%;height:75vh;border:0;background:#fff';
    area.appendChild(f);
    [prev, next, tombolMode, info].forEach(function (x) { if (x) x.style.display = 'none'; });
    if (statusEl) statusEl.textContent = pesan + ' Kemajuan baca tidak tercatat otomatis. Setelah selesai membaca, tekan tombol di bawah.';
    var b = document.createElement('button'); b.type = 'button'; b.className = 'btn btn--utama'; b.textContent = 'Saya sudah selesai membaca';
    b.addEventListener('click', function () {
      window.MIKRO.kirimUrl(urlProgres, { tuntas: true }).then(function (d) {
        if (d.ok) { b.disabled = true; if (lanjut) lanjut.hidden = false; if (statusEl) statusEl.textContent = 'Materi ditandai selesai.'; }
      });
    });
    area.parentNode.appendChild(b);
  }

  if (typeof pdfjsLib === 'undefined') { cadangan('Penampil halaman tidak bisa dimuat.'); return; }
  pdfjsLib.GlobalWorkerOptions.workerSrc = pv.dataset.worker;

  var pdf = null, total = 0, sekarang = 1, terjauh = mulai, modeGulir = false, sedangRender = false, antri = null, tundaKirim = null, terkirim = -1;

  function kirim() {
    clearTimeout(tundaKirim);
    tundaKirim = setTimeout(function () {
      if (terjauh === terkirim) return;
      var v = terjauh; terkirim = v;
      window.MIKRO.kirimUrl(urlProgres, { halaman: v, total: total }).then(function (d) {
        if (statusEl) statusEl.textContent = d.ok ? 'Kemajuan tersimpan: halaman ' + v + ' dari ' + total + '.' : 'Kemajuan belum tersimpan.';
      }).catch(function () { terkirim = -1; });
    }, 700);
  }
  function cekLanjut() { if (lanjut && total > 0 && terjauh >= total) lanjut.hidden = false; }
  function tandai(n) { if (n > terjauh) { terjauh = n; } kirim(); cekLanjut(); }

  function renderKe(canvas, n, lebarMaks, tinggiMaks) {
    return pdf.getPage(n).then(function (page) {
      var v1 = page.getViewport({ scale: 1 });
      var skala = Math.min(lebarMaks / v1.width, tinggiMaks ? tinggiMaks / v1.height : Infinity);
      var dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      var v = page.getViewport({ scale: skala * dpr });
      canvas.width = Math.floor(v.width); canvas.height = Math.floor(v.height);
      canvas.style.width = Math.floor(v.width / dpr) + 'px'; canvas.style.height = Math.floor(v.height / dpr) + 'px';
      return page.render({ canvasContext: canvas.getContext('2d'), viewport: v }).promise;
    });
  }

  function ukuranTersedia() {
    var lebar = Math.max(240, area.clientWidth - (window.innerWidth < 560 ? 16 : 36));
    var tinggi = Math.max(300, window.innerHeight - (document.fullscreenElement ? 110 : 230));
    return [lebar, tinggi];
  }

  function tampilHalaman(n) {
    n = Math.max(1, Math.min(total, n));
    sekarang = n;
    info.textContent = 'Halaman ' + n + ' / ' + total;
    prev.disabled = n <= 1; next.disabled = n >= total;
    if (sedangRender) { antri = n; return; }
    sedangRender = true;
    var u = ukuranTersedia();
    renderKe(kanvas, n, u[0], u[1]).then(function () {
      sedangRender = false;
      area.classList.remove('memuat');
      tandai(n);
      if (antri !== null && antri !== n) { var a = antri; antri = null; tampilHalaman(a); } else antri = null;
    }).catch(function () { sedangRender = false; cadangan('Halaman gagal ditampilkan.'); });
  }

  var rasio = 0.5625; // tinggi/lebar halaman; diperbarui dari halaman pertama PDF
  function bangunGulir(keHalaman) {
    area.className = 'pv-area gulir'; area.innerHTML = '';
    area.scrollTop = 0;
    var u = ukuranTersedia(), kanvasList = [];
    var pengamat = new IntersectionObserver(function (entri) {
      entri.forEach(function (en) {
        if (!en.isIntersecting) return;
        var c = en.target, n = parseInt(c.dataset.n, 10);
        if (!c.dataset.jadi) { c.dataset.jadi = '1'; renderKe(c, n, u[0], 0).catch(function () {}); }
        sekarang = n; info.textContent = 'Halaman ' + n + ' / ' + total; tandai(n);
      });
    }, { root: area, threshold: 0.35 });
    for (var i = 1; i <= total; i++) {
      // Tempat kosong seukuran halaman asli, supaya posisi gulir tidak melompat saat halaman selesai digambar.
      var c = document.createElement('canvas'); c.dataset.n = i; c.style.width = u[0] + 'px'; c.style.height = Math.round(u[0] * rasio) + 'px'; c.style.background = '#fff';
      area.appendChild(c); kanvasList.push(c); pengamat.observe(c);
    }
    prev.disabled = next.disabled = true;
    // Langsung ke halaman yang sedang dibaca; halaman sebelumnya tetap bisa digulir ke atas.
    var tujuan = kanvasList[(keHalaman || 1) - 1];
    if (tujuan && keHalaman > 1) area.scrollTop = Math.max(0, tujuan.offsetTop - 12);
  }

  function ubahMode() {
    modeGulir = !modeGulir;
    tombolMode.textContent = modeGulir ? 'Mode halaman' : 'Mode gulir';
    if (modeGulir) bangunGulir(sekarang);
    else { area.className = 'pv-area'; area.innerHTML = ''; area.appendChild(kanvas); tampilHalaman(sekarang); }
  }

  prev.addEventListener('click', function () { tampilHalaman(sekarang - 1); });
  next.addEventListener('click', function () { tampilHalaman(sekarang + 1); });
  tombolMode.addEventListener('click', ubahMode);
  document.addEventListener('keydown', function (e) {
    if (modeGulir || /INPUT|TEXTAREA|SELECT/.test((e.target.tagName || ''))) return;
    if (e.key === 'ArrowRight' || e.key === 'PageDown') tampilHalaman(sekarang + 1);
    if (e.key === 'ArrowLeft' || e.key === 'PageUp') tampilHalaman(sekarang - 1);
  });
  // Geser jari di HP: kiri = berikutnya, kanan = sebelumnya.
  var x0 = null;
  area.addEventListener('touchstart', function (e) { x0 = modeGulir ? null : e.touches[0].clientX; }, { passive: true });
  area.addEventListener('touchend', function (e) {
    if (x0 === null) return;
    var dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 60) tampilHalaman(sekarang + (dx < 0 ? 1 : -1));
  }, { passive: true });
  var tombolFull = document.getElementById('pv-full');
  if (tombolFull) {
    if (!pv.requestFullscreen) tombolFull.style.display = 'none';
    tombolFull.addEventListener('click', function () {
      if (document.fullscreenElement) document.exitFullscreen(); else pv.requestFullscreen().catch(function () {});
    });
    document.addEventListener('fullscreenchange', function () {
      pv.style.background = document.fullscreenElement ? '#fff' : '';
      area.style.minHeight = document.fullscreenElement ? 'calc(100vh - 70px)' : '';
      if (modeGulir) bangunGulir(sekarang); else tampilHalaman(sekarang);
    });
  }
  var tundaUkuran;
  window.addEventListener('resize', function () {
    clearTimeout(tundaUkuran);
    tundaUkuran = setTimeout(function () { if (modeGulir) bangunGulir(sekarang); else tampilHalaman(sekarang); }, 250);
  });

  pdfjsLib.getDocument({ url: urlPdf, withCredentials: true }).promise.then(function (d) {
    pdf = d; total = d.numPages;
    d.getPage(1).then(function (pg) { var v = pg.getViewport({ scale: 1 }); if (v.width > 0) rasio = v.height / v.width; }).catch(function () {});
    var awal = (mulai > 0 && mulai < total) ? mulai : 1;
    tampilHalaman(awal);
  }).catch(function () { cadangan('PDF tidak bisa dibuka di penampil halaman.'); });
})();
