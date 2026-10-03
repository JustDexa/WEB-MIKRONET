// Halaman mengerjakan kuis: hitung mundur, simpan otomatis (dengan coba ulang), penanda kemajuan, kumpulkan.
// Waktu yang berlaku selalu waktu di server; hitung mundur di sini hanya tampilan. Tanpa JavaScript, formulir tetap bisa dikirim biasa.
(function () {
  'use strict';
  var form = document.getElementById('kuis');
  if (!form || !window.MIKRO) return;

  var urlJawab = form.getAttribute('data-jawab');
  var urlSelesai = form.getAttribute('data-selesai');
  var total = parseInt(form.getAttribute('data-total'), 10) || 0;
  var tenggat = performance.now() + (parseInt(form.getAttribute('data-sisa'), 10) || 0) * 1000;
  var elWaktu = document.getElementById('waktu');
  var elTeks = document.getElementById('terjawab-teks');
  var elBar = document.getElementById('terjawab-bar');
  var elStatus = document.getElementById('simpan-status');
  var elUmum = document.getElementById('pengumuman');
  var tombol = document.getElementById('kumpul');
  var jawaban = {};
  var kotor = false, menyimpan = false, selesai = false, timerSimpan = null, timerUlang = null;

  form.querySelectorAll('input[type=radio]:checked').forEach(function (r) { jawaban[r.getAttribute('data-soal')] = parseInt(r.value, 10); });

  function status(teks, galat) {
    elStatus.textContent = teks;
    elStatus.classList.toggle('kuis-status--galat', !!galat);
  }
  function perbaruiKemajuan(id) {
    var n = Object.keys(jawaban).length;
    elTeks.innerHTML = '<b>' + n + '</b> dari ' + total + ' terjawab';
    elBar.style.width = (total ? Math.round(n / total * 100) : 0) + '%';
    if (id) {
      var t = form.querySelector('[data-nav="' + id + '"]');
      if (t) { t.classList.add('navsoal--isi'); var sr = t.querySelector('.sr'); if (sr) sr.textContent = ' sudah dijawab'; }
    }
  }

  // Simpan seluruh peta jawaban sekaligus, jadi satu permintaan yang gagal tidak menghilangkan jawaban lain.
  function simpan() {
    if (selesai || menyimpan || !kotor) return;
    menyimpan = true; kotor = false;
    status('Menyimpan…');
    window.MIKRO.kirimUrl(urlJawab, { j: jawaban }).then(function (r) {
      menyimpan = false;
      if (r && r.selesai && r.url) { selesai = true; window.location.href = r.url; return; }
      if (r && r.ok) { status(kotor ? 'Menyimpan…' : 'Tersimpan otomatis'); if (kotor) simpan(); return; }
      throw new Error('gagal');
    }).catch(function () {
      menyimpan = false; kotor = true;
      status('Belum tersimpan. Mencoba lagi…', true);
      clearTimeout(timerUlang); timerUlang = setTimeout(simpan, 4000);
    });
  }
  function jadwalSimpan() { kotor = true; status('Menyimpan…'); clearTimeout(timerSimpan); timerSimpan = setTimeout(simpan, 350); }

  form.addEventListener('change', function (e) {
    var r = e.target;
    if (!r || r.type !== 'radio') return;
    jawaban[r.getAttribute('data-soal')] = parseInt(r.value, 10);
    perbaruiKemajuan(r.getAttribute('data-soal'));
    jadwalSimpan();
  });

  // Kumpulkan: kirim jawaban terakhir, lalu pindah ke hasil. Bila gagal, kirim formulir biasa (radio sudah membawa jawaban).
  function kumpulkan() {
    if (selesai) return;
    selesai = true;
    if (tombol) { tombol.disabled = true; tombol.textContent = 'Mengumpulkan…'; }
    clearTimeout(timerSimpan); clearTimeout(timerUlang);
    window.MIKRO.kirimUrl(urlSelesai, { j: jawaban }).then(function (r) {
      if (r && r.ok && r.url) { window.location.href = r.url; return; }
      throw new Error('gagal');
    }).catch(function () { form.submit(); });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (selesai) return;
    var sisa = total - Object.keys(jawaban).length;
    var pesan = sisa > 0 ? 'Masih ada ' + sisa + ' soal yang belum dijawab. Kumpulkan sekarang? Jawaban tidak bisa diubah lagi.' : 'Semua soal sudah dijawab. Kumpulkan sekarang? Jawaban tidak bisa diubah lagi.';
    window.MIKRO.konfirmasi(pesan, 'Kumpulkan').then(function (ok) { if (ok) kumpulkan(); });
  });

  // Hitung mundur. Pengumuman untuk pembaca layar hanya di beberapa titik penting, bukan tiap detik.
  var sudahUmum = {};
  function umum(kunci, teks) { if (!sudahUmum[kunci]) { sudahUmum[kunci] = 1; elUmum.textContent = teks; } }
  function detik() {
    var sisa = Math.max(0, Math.ceil((tenggat - performance.now()) / 1000));
    var m = Math.floor(sisa / 60), d = sisa % 60;
    elWaktu.textContent = (m < 10 ? '0' : '') + m + ':' + (d < 10 ? '0' : '') + d;
    elWaktu.parentNode.classList.toggle('kuis-waktu--habis', sisa <= 60);
    if (sisa <= 300 && sisa > 60) umum('lima', 'Sisa waktu lima menit.');
    if (sisa <= 60 && sisa > 0) umum('satu', 'Sisa waktu satu menit.');
    if (sisa <= 0) { umum('habis', 'Waktu habis. Jawabanmu dikumpulkan.'); clearInterval(pengulang); kumpulkan(); }
  }
  var pengulang = setInterval(detik, 500);
  detik();

  // Jawaban yang belum sempat tersimpan dikirim saat tab disembunyikan atau ditutup.
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') { clearTimeout(timerSimpan); simpan(); } });
})();
