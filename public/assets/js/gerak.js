// Gerak bersama semua halaman: titik data yang berjalan di gambar jaringan dan penanda "halaman sudah tiba".
// Mati sendiri bila perangkat meminta gerak dikurangi, memakai mode hemat data, atau memorinya kecil.
(() => {
  const akar = document.documentElement;
  const semua = (s) => [...document.querySelectorAll(s)];
  const diam = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // siap = gambar pertama sudah tampil; tiba = animasi masuk selesai, jadi perubahan berikutnya tidak mengulangnya.
  requestAnimationFrame(() => requestAnimationFrame(() => akar.classList.add('siap')));
  setTimeout(() => akar.classList.add('tiba'), 1800);
  if (diam || navigator.connection?.saveData || navigator.deviceMemory <= 2) return;

  let istirahat = 0; // waktu titik boleh berjalan lagi
  const titik = (teks) => {
    const n = (teks.match(/-?[\d.]+/g) || []).map(Number);
    return n.reduce((hasil, y, i) => (i % 2 ? [...hasil, [n[i - 1], y]] : hasil), []);
  };
  const jalankan = (el, jalur, jeda) => {
    const jarak = jalur.map((p, i) => (i ? Math.hypot(p[0] - jalur[i - 1][0], p[1] - jalur[i - 1][1]) : 0));
    const total = jarak.reduce((a, b) => a + b, 0);
    if (!total) return;
    const waktu = { duration: total * 9, delay: jeda };
    let j = 0;
    istirahat = Math.max(istirahat, performance.now() + jeda + waktu.duration + 20000);
    el.getAnimations().forEach((a) => a.cancel());
    el.animate(jalur.map((p, i) => ({ transform: `translate(${p[0]}px,${p[1]}px)`, offset: Math.min(1, (j += jarak[i]) / total) })), waktu);
    el.animate([{ opacity: 0 }, { opacity: 1, offset: 0.06 }, { opacity: 1, offset: 0.94 }, { opacity: 0 }], waktu);
  };
  // Cukup satu putaran lalu berhenti: gerak yang tidak pernah selesai memaksa layar digambar ulang terus.
  const berangkat = () => {
    semua('[data-rute]').forEach((el, i) => jalankan(el, titik(el.dataset.rute), i * 500));
    semua('.jar :is(.kirim,.paket)').forEach((garis, i) => {
      const kotak = garis.closest('.jar'), m = garis.getScreenCTM(), b = kotak.getBoundingClientRect();
      if (!m || !b.width) return;
      const jalur = garis.tagName === 'line'
        ? [['x1', 'y1'], ['x2', 'y2']].map((p) => p.map((a) => Number(garis.getAttribute(a))))
        : titik(garis.getAttribute(garis.tagName === 'path' ? 'd' : 'points'));
      garis.titik ||= kotak.appendChild(document.createElement('i'));
      jalankan(garis.titik, jalur.map(([x, y]) => [m.a * x + m.e - b.left, m.d * y + m.f - b.top]), 400 + i * 600);
    });
  };
  let tunda;
  berangkat();
  addEventListener('resize', () => { clearTimeout(tunda); tunda = setTimeout(berangkat, 250); });
  // Jalan lagi saat halaman dipakai sesudah jeda, kecuali di ruang belajar supaya tidak mengganggu.
  if (!document.querySelector('.ruang')) {
    ['pointermove', 'pointerdown', 'scroll', 'keydown'].forEach((n) => addEventListener(n, () => { if (performance.now() > istirahat) berangkat(); }, { passive: true }));
  }
})();
