// Penampil materi: satu slide PDF per layar. Halaman terjauh yang dibaca dikirim ke server, dan tombol "Lanjut" terbuka di slide terakhir.
(() => {
  const $ = (id) => document.getElementById(id);
  const pv = $('pv');
  if (!pv) return;
  const area = $('pv-area'), kanvas = $('pv-kanvas'), prev = $('pv-prev'), next = $('pv-next'), lanjut = $('lanjut'), status = $('pv-status');
  const info = document.querySelector('[data-hitung]');
  const { pdf: urlPdf, progres: urlProgres } = pv.dataset, mulai = Number(pv.dataset.mulai) || 0;

  // Bila PDF.js gagal dimuat (mis. tanpa internet), tampilkan PDF lewat penampil bawaan peramban.
  const cadangan = () => {
    const bingkai = document.createElement('iframe');
    bingkai.src = urlPdf; bingkai.title = 'Materi PDF';
    area.className = 'pv-area pv-area--cadangan'; area.replaceChildren(bingkai);
    prev.hidden = true;
    next.textContent = 'Sudah selesai membaca'; next.disabled = false; next.hidden = !lanjut.hidden;
    next.onclick = () => window.MIKRO.kirimUrl(urlProgres, { tuntas: true }).then((d) => { if (d.ok) { next.hidden = true; lanjut.hidden = false; } });
  };
  if (typeof pdfjsLib === 'undefined') { cadangan(); return; }
  pdfjsLib.GlobalWorkerOptions.workerSrc = pv.dataset.worker;

  let pdf = null, total = 0, kini = 1, terjauh = mulai, terkirim = -1, menggambar = false, antri = false, tundaKirim = null;
  const kirim = () => {
    clearTimeout(tundaKirim);
    tundaKirim = setTimeout(() => {
      if (terjauh === terkirim) return;
      const v = terkirim = terjauh;
      window.MIKRO.kirimUrl(urlProgres, { halaman: v, total })
        .then((d) => { status.textContent = d.ok ? '' : 'Kemajuan belum tersimpan'; if (!d.ok) terkirim = -1; })
        .catch(() => { terkirim = -1; status.textContent = 'Kemajuan belum tersimpan'; });
    }, 600);
  };
  const gambar = (n) => pdf.getPage(n).then((hal) => {
    const asli = hal.getViewport({ scale: 1 }), penuh = pv.classList.contains('penuh');
    const lebar = penuh ? innerWidth : area.clientWidth, tinggi = penuh ? innerHeight : Infinity;
    const skala = Math.min(lebar / asli.width, tinggi / asli.height), rapat = Math.min(devicePixelRatio || 1, 2.5);
    const v = hal.getViewport({ scale: skala * rapat });
    kanvas.width = Math.floor(v.width); kanvas.height = Math.floor(v.height);
    kanvas.style.width = `${Math.floor(v.width / rapat)}px`; kanvas.style.height = `${Math.floor(v.height / rapat)}px`;
    return hal.render({ canvasContext: kanvas.getContext('2d'), viewport: v }).promise;
  });
  const ke = (n) => {
    if (!total) return;
    kini = Math.max(1, Math.min(total, n));
    const habis = kini === total;
    info.textContent = `${kini} dari ${total}`;
    prev.disabled = kini === 1; next.hidden = habis; lanjut.hidden = !habis;
    if (menggambar) { antri = true; return; }
    menggambar = true;
    gambar(kini).then(() => {
      menggambar = false;
      area.classList.remove('memuat');
      terjauh = Math.max(terjauh, kini); kirim();
      if (antri) { antri = false; ke(kini); }
    }).catch(() => { menggambar = false; cadangan(); });
  };
  prev.addEventListener('click', () => ke(kini - 1));
  next.addEventListener('click', () => ke(kini + 1));
  addEventListener('keydown', (ev) => {
    if (/INPUT|TEXTAREA|SELECT/.test(ev.target.tagName) || document.querySelector('dialog[open]')) return;
    if (ev.key === 'ArrowRight' || ev.key === 'PageDown') ke(kini + 1);
    if (ev.key === 'ArrowLeft' || ev.key === 'PageUp') ke(kini - 1);
  });
  // Geser jari di HP: kiri = berikutnya, kanan = sebelumnya.
  let x0 = null;
  area.addEventListener('touchstart', (ev) => { x0 = ev.touches.length === 1 ? ev.touches[0].clientX : null; }, { passive: true });
  area.addEventListener('touchend', (ev) => {
    if (x0 === null) return;
    const dx = ev.changedTouches[0].clientX - x0;
    x0 = null;
    if (Math.abs(dx) > 60) ke(kini + (dx < 0 ? 1 : -1));
  }, { passive: true });
  let tundaUkuran;
  addEventListener('resize', () => { clearTimeout(tundaUkuran); tundaUkuran = setTimeout(() => ke(kini), 150); });

  pdfjsLib.getDocument({ url: urlPdf, withCredentials: true }).promise.then((d) => {
    pdf = d; total = d.numPages;
    ke(mulai > 0 && mulai < total ? mulai : 1);
  }).catch(cadangan);
})();
