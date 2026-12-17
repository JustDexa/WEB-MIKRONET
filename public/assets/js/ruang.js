// Ruang belajar: satu hal per layar. Tanpa JavaScript semua layar tampil berurutan, jadi isinya tetap bisa dikerjakan.
// Skrip lain (lkpd.js, praktikum.js, kuis.js) mendengar kejadian "ruang:pindah" dan memakai window.RUANG.
(() => {
  const ruang = document.querySelector('.ruang');
  const jalurAktif = ruang?.querySelector('.garis-besar > ol > [data-s] > [aria-current]');
  // Di HP daftar langkah bisa digeser ke samping: pastikan langkah sekarang terlihat.
  if (jalurAktif) { const ol = jalurAktif.closest('ol'); if (ol.scrollWidth > ol.clientWidth) ol.scrollLeft = jalurAktif.offsetLeft - 60; }

  // Layar penuh untuk slide dan simulasi; perangkat tanpa dukungan layar penuh (iPhone) memakai mode yang menutupi halaman.
  const tombolPenuh = ruang?.querySelector('[data-penuh]'), panggung = ruang?.querySelector('[data-panggung]');
  if (tombolPenuh && panggung) {
    const fokus = (ya) => { panggung.classList.toggle('penuh', ya); document.documentElement.classList.toggle('kunci-gulir', ya); dispatchEvent(new Event('resize')); };
    const keluar = () => { if (document.fullscreenElement) document.exitFullscreen(); else fokus(false); };
    tombolPenuh.addEventListener('click', () => {
      if (panggung.requestFullscreen) panggung.requestFullscreen().then(() => fokus(true), () => fokus(true)); else fokus(true);
    });
    ruang.querySelector('[data-keluar-penuh]')?.addEventListener('click', keluar);
    document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) fokus(false); });
    addEventListener('keydown', (ev) => { if (ev.key === 'Escape' && panggung.classList.contains('penuh')) keluar(); });
  }

  const layar = ruang ? [...ruang.querySelectorAll('.layar')] : [];
  if (!layar.length || !ruang.querySelector('[data-maju]')) return;
  const $ = (s) => ruang.querySelector(s);
  const maju = $('[data-maju]'), mundur = $('[data-mundur]'), akhir = $('[data-akhir]'), hitung = $('[data-hitung]');
  const loncat = [...ruang.querySelectorAll('[data-layar]')];
  let i = Math.max(0, layar.findIndex((x) => x.hasAttribute('data-awal')));

  // Sudah diisi? Dipakai untuk tanda hijau di nomor soal dan pengingat sebelum mengirim.
  const terisi = (x) => {
    const wajib = [...x.querySelectorAll('textarea,input[type=text],select')].filter((y) => !('bebas' in y.dataset) && !y.readOnly);
    if (!wajib.every((y) => y.value.trim())) return false;
    if (![...x.querySelectorAll('fieldset[data-wajib]')].every((f) => f.querySelector('input:checked'))) return false;
    return [...x.querySelectorAll('[data-wajib-berkas]')].every((b) => b.querySelector('[data-berkas]'));
  };
  const punyaIsian = layar.some((x) => x.querySelector('textarea,input:not([type=checkbox]),[data-wajib-berkas]'));
  const warnai = () => loncat.forEach((b) => {
    const a = Number(b.dataset.layar), z = Number(b.dataset.sampai ?? a);
    if (i >= a && i <= z) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
    b.classList.toggle('lewat', !punyaIsian && i > z);
    if (punyaIsian) b.classList.toggle('ada', terisi(layar[a]));
  });
  const ke = (k, gulir) => {
    const dulu = i;
    i = Math.max(0, Math.min(layar.length - 1, k));
    layar.forEach((x, n) => { x.hidden = n !== i; });
    const habis = i === layar.length - 1;
    maju.hidden = habis; mundur.hidden = layar.length === 1; mundur.disabled = i === 0;
    if (akhir) akhir.hidden = !habis;
    if (hitung) hitung.textContent = layar.length > 1 ? `${i + 1} dari ${layar.length}` : '';
    warnai();
    if (dulu === i) return;
    window.MIKRO?.tiba?.(); window.MIKRO?.gerak?.(layar[i], { opacity: 0 }, 260);
    if (gulir && scrollY > ruang.offsetTop) scrollTo(0, 0);
    ruang.dispatchEvent(new CustomEvent('ruang:pindah', { detail: { dari: dulu + 1, ke: i + 1, total: layar.length } }));
  };
  maju.addEventListener('click', () => ke(i + 1, true));
  mundur.addEventListener('click', () => ke(i - 1, true));
  loncat.forEach((b) => b.addEventListener('click', () => ke(Number(b.dataset.layar), true)));
  addEventListener('keydown', (ev) => {
    if (/INPUT|TEXTAREA|SELECT/.test(ev.target.tagName) || document.querySelector('dialog[open]') || ev.altKey || ev.ctrlKey || ev.metaKey) return;
    if (ev.key === 'ArrowRight') ke(i + 1, true);
    if (ev.key === 'ArrowLeft') ke(i - 1, true);
  });
  ['input', 'change', 'berkas:ubah'].forEach((n) => ruang.addEventListener(n, warnai));
  window.RUANG = {
    ke,
    segarkan: warnai,
    kini: () => i + 1,
    total: layar.length,
    belum: () => layar.map((x, n) => (terisi(x) ? -1 : n)).filter((n) => n >= 0),
  };
  ruang.classList.add('ruang--siap');
  ke(i);

  // Formulir yang belum lengkap tidak dikirim: tunjukkan layar pertama yang masih kosong.
  const form = $('form.meja[data-lengkap]');
  form?.addEventListener('submit', (ev) => {
    const kosong = window.RUANG.belum();
    if (!kosong.length) return;
    ev.preventDefault(); ev.stopPropagation();
    window.MIKRO.roti(`${kosong.length} ${form.dataset.lengkap}`);
    ke(kosong[0], true);
  });
})();
