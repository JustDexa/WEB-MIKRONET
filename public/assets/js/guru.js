// Halaman guru: menghitung total saat menilai, dan memastikan porsi nilai berjumlah 100%.
(() => {
  const rubrik = document.getElementById('rubrik');
  if (rubrik) {
    const baris = [...rubrik.querySelectorAll('.kriteria')], total = rubrik.querySelector('[data-total]');
    const angka = (b) => b.querySelector('[type=number]'), geser = (b) => b.querySelector('[type=range]');
    // Kriteria yang belum disentuh tetap kosong dan wajib diisi, jadi tidak ada yang diam-diam bernilai nol.
    const hitung = () => {
      const isi = baris.map((b) => angka(b).value).filter((v) => v !== '');
      total.textContent = isi.length ? Math.round((Number(rubrik.dataset.dasar) + isi.reduce((a, v) => a + Number(v), 0)) / Math.max(1, Number(rubrik.dataset.maks)) * 100) : '–';
    };
    rubrik.addEventListener('input', (ev) => {
      const b = ev.target.closest('.kriteria');
      if (!b) return;
      if (ev.target === geser(b)) angka(b).value = geser(b).value; else geser(b).value = angka(b).value || geser(b).min;
      hitung();
    });
    baris.forEach((b) => geser(b).addEventListener('pointerup', () => { angka(b).value = geser(b).value; hitung(); }));
  }

  const bobot = document.getElementById('bobot');
  if (bobot) {
    const geseran = [...bobot.querySelectorAll('[type=range]')], ruas = [...bobot.querySelectorAll('.bobot-batang span')], kirim = bobot.querySelector('section .tb');
    bobot.addEventListener('input', () => {
      const v = geseran.map((x) => Number(x.value)), jumlah = v.reduce((a, x) => a + x, 0);
      ruas.forEach((x, i) => { x.style.flex = v[i]; x.firstElementChild.textContent = `${v[i]}%`; x.hidden = !v[i]; });
      geseran.forEach((x, i) => { x.previousElementSibling.textContent = `${v[i]}%`; });
      bobot.querySelector('.galat').textContent = jumlah === 100 ? '' : `Jumlahnya ${jumlah}%, harus 100%`;
      kirim.disabled = jumlah !== 100;
    });
  }
})();
