// Praktikum: satu langkah per layar. Tanpa JS, semua langkah tampil berurutan (halaman tetap bisa dibaca).
(function () {
  'use strict';
  var pk = document.getElementById('pk');
  if (!pk) return;
  var total = parseInt(pk.dataset.total, 10), sekarang = parseInt(pk.dataset.mulai, 10) || 1;
  var selesai = pk.dataset.selesai === '1', url = pk.dataset.progres;
  var daftar = pk.querySelectorAll('.pk-langkah'), nav = document.getElementById('pk-nav'), atas = document.getElementById('pk-atas');
  var info = document.getElementById('pk-info'), isi = document.getElementById('pk-isi'), batang = document.getElementById('pk-batang');
  var prev = document.getElementById('pk-prev'), next = document.getElementById('pk-next'), status = document.getElementById('pk-status');
  var lanjut = document.getElementById('lanjut');
  pk.classList.add('pk--js'); nav.hidden = false; atas.hidden = false;

  function tampil(n, fokus) {
    sekarang = Math.max(1, Math.min(total, n));
    for (var i = 0; i < daftar.length; i++) daftar[i].hidden = (i + 1) !== sekarang;
    info.textContent = 'Langkah ' + sekarang + ' dari ' + total;
    var persen = Math.round((sekarang - (selesai ? 0 : 1)) / total * 100);
    isi.style.width = (selesai ? 100 : Math.max(0, persen)) + '%';
    batang.setAttribute('aria-valuenow', selesai ? total : sekarang - 1);
    prev.disabled = sekarang <= 1;
    next.textContent = sekarang >= total ? (selesai ? 'Selesai' : 'Selesai praktikum') : 'Sudah, lanjut';
    next.disabled = sekarang >= total && selesai;
    // Layar tidak melompat: hanya gulir bila bagian atas panduan sudah keluar dari layar.
    if (fokus) { var atasPk = pk.getBoundingClientRect().top; if (atasPk < 0 || atasPk > window.innerHeight * 0.6) pk.scrollIntoView({ block: 'start' }); }
  }
  function kirim(data) { return window.MIKRO.kirimUrl(url, data); }

  prev.addEventListener('click', function () { tampil(sekarang - 1, true); });
  next.addEventListener('click', function () {
    if (sekarang < total) {
      var selesaiN = sekarang;
      kirim({ langkah: selesaiN }).then(function (r) { if (!r.ok && status) status.textContent = r.pesan || 'Kemajuan belum tersimpan.'; });
      tampil(sekarang + 1, true);
      return;
    }
    next.disabled = true;
    kirim({ langkah: total, selesai: true }).then(function (r) {
      if (r.ok) {
        selesai = true; tampil(total, false);
        status.textContent = 'Praktikum selesai. Lanjut ke Pengumpulan untuk mengunggah hasilmu.';
        if (lanjut) { lanjut.hidden = false; lanjut.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
      } else { next.disabled = false; status.textContent = r.pesan || 'Gagal menyimpan. Coba lagi.'; }
    });
  });
  tampil(sekarang, false);
})();
