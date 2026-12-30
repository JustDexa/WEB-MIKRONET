// Mengerjakan pretest dan post-test: hitung mundur, simpan otomatis (dengan coba ulang), dan kumpulkan. Pindah soal diurus ruang.js.
// Waktu yang berlaku selalu waktu di server; hitung mundur di sini hanya tampilan. Tanpa JavaScript, formulir tetap bisa dikirim biasa.
(() => {
  const form = document.getElementById('kuis');
  if (!form || !window.MIKRO) return;
  const { jawab: urlJawab, selesai: urlSelesai } = form.dataset, total = Number(form.dataset.total);
  const tenggat = performance.now() + Number(form.dataset.sisa) * 1000;
  const $ = (id) => document.getElementById(id);
  const elWaktu = $('waktu'), elStatus = $('simpan-status'), elUmum = $('pengumuman'), tombol = $('kumpul');
  const jawaban = {};
  let kotor = false, menyimpan = false, selesai = false, tundaSimpan = null, tundaUlang = null;
  form.querySelectorAll('input[type=radio]:checked').forEach((r) => { jawaban[r.dataset.soal] = Number(r.value); });

  const status = (teks, galat = false) => { elStatus.textContent = teks; elStatus.classList.toggle('galat', galat); };
  // Seluruh jawaban dikirim sekaligus, jadi satu permintaan yang gagal tidak menghilangkan jawaban lain.
  const simpan = () => {
    if (selesai || menyimpan || !kotor) return;
    menyimpan = true; kotor = false;
    window.MIKRO.kirimUrl(urlJawab, { j: jawaban }).then((r) => {
      menyimpan = false;
      if (r?.selesai && r.url) { selesai = true; location.href = r.url; return; }
      if (!r?.ok) throw new Error('gagal');
      status('Tersimpan');
      if (kotor) simpan();
    }).catch(() => {
      menyimpan = false; kotor = true;
      status('Belum tersimpan. Sistem sedang mencoba kembali.', true);
      clearTimeout(tundaUlang); tundaUlang = setTimeout(simpan, 4000);
    });
  };
  form.addEventListener('change', (ev) => {
    if (ev.target.type !== 'radio') return;
    jawaban[ev.target.dataset.soal] = Number(ev.target.value);
    kotor = true; clearTimeout(tundaSimpan); tundaSimpan = setTimeout(simpan, 350);
  });

  // Kirim jawaban terakhir, lalu pindah ke hasil. Bila gagal, kirim formulir biasa (pilihan sudah membawa jawaban).
  const kumpulkan = () => {
    if (selesai) return;
    selesai = true;
    tombol.disabled = true;
    clearTimeout(tundaSimpan); clearTimeout(tundaUlang);
    window.MIKRO.kirimUrl(urlSelesai, { j: jawaban }).then((r) => {
      if (!r?.ok || !r.url) throw new Error('gagal');
      location.href = r.url;
    }).catch(() => form.submit());
  };
  form.addEventListener('submit', (ev) => {
    ev.preventDefault();
    if (selesai) return;
    const sisa = total - Object.keys(jawaban).length;
    window.MIKRO.konfirmasi(sisa > 0 ? `Masih ada ${sisa} soal yang belum dijawab. Tetap kumpulkan? Jawaban tidak dapat diubah setelah dikumpulkan.` : 'Kumpulkan sekarang? Jawaban tidak dapat diubah setelah dikumpulkan.', 'Kumpulkan').then((ya) => {
      if (ya) kumpulkan(); else if (sisa > 0) window.RUANG?.ke(window.RUANG.belum()[0]);
    });
  });

  // Pengumuman untuk pembaca layar hanya di beberapa titik penting, bukan tiap detik.
  const sudah = {};
  const umum = (kunci, teks) => { if (!sudah[kunci]) { sudah[kunci] = true; elUmum.textContent = teks; } };
  const detik = () => {
    const sisa = Math.max(0, Math.ceil((tenggat - performance.now()) / 1000));
    elWaktu.textContent = `${String(Math.floor(sisa / 60)).padStart(2, '0')}:${String(sisa % 60).padStart(2, '0')}`;
    if (sisa <= 60) { elWaktu.parentElement.classList.remove('chip--kuning'); elWaktu.parentElement.classList.add('chip--merah'); }
    if (sisa <= 300 && sisa > 60) umum('lima', 'Sisa waktu lima menit.');
    if (sisa <= 60 && sisa > 0) umum('satu', 'Sisa waktu satu menit.');
    if (sisa <= 0) { umum('habis', 'Waktu habis. Jawaban telah dikumpulkan.'); clearInterval(pengulang); kumpulkan(); }
  };
  const pengulang = setInterval(detik, 500);
  detik();
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') { clearTimeout(tundaSimpan); simpan(); } });
})();
