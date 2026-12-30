// Simulasi: menerima skor dari game (di dalam iframe bersandbox) lewat postMessage, lalu mengirimnya ke server.
// Kontrak untuk pembuat game: parent.postMessage({type:'mikronet:hasil', skor: 8, skorMaks: 10}, '*')
// Simpan progres (opsional): game menyimpan state-nya di window.name lalu mengirim
//   parent.postMessage({type:'mikronet:simpan', data: window.name}, '*')
// Saat halaman dibuka lagi, data terakhir dipasang sebagai atribut name iframe, jadi window.name game langsung berisi progres itu.
(() => {
  const bingkai = document.getElementById('game');
  if (!bingkai) return;
  const { hasil: urlHasil, progres: urlProgres } = bingkai.dataset;
  const status = document.getElementById('game-status'), lanjut = document.getElementById('lanjut'), lewati = document.getElementById('game-selesai');
  const beres = (teks) => {
    status.textContent = teks; status.className = 'chip chip--hijau';
    lanjut.hidden = false;
    if (lewati) lewati.hidden = true;
  };

  // Progres dikirim sedikit tertunda (supaya tidak tiap klik), dan langsung saat halaman ditutup.
  let antre = null, tunda = null, terakhir = bingkai.name || '';
  const kirimProgres = (tetap) => {
    clearTimeout(tunda);
    if (antre === null || antre === terakhir || !urlProgres) return;
    const data = antre;
    antre = null;
    fetch(urlProgres, {
      method: 'POST', credentials: 'same-origin', keepalive: Boolean(tetap),
      headers: { 'Content-Type': 'application/json', Accept: 'application/json', 'X-Requested-With': 'fetch', 'X-CSRF-TOKEN': window.MIKRO.csrf },
      body: JSON.stringify({ data }),
    }).then((r) => { if (r.ok) terakhir = data; }).catch(() => {});
  };
  addEventListener('pagehide', () => kirimProgres(true));
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') kirimProgres(true); });

  addEventListener('message', (ev) => {
    // Hanya terima pesan dari iframe game kita sendiri.
    if (ev.source !== bingkai.contentWindow) return;
    const d = ev.data;
    if (d?.type === 'mikronet:simpan' && typeof d.data === 'string') {
      if (d.data.length > 60000) return;
      antre = d.data; clearTimeout(tunda); tunda = setTimeout(kirimProgres, 800);
      return;
    }
    if (d?.type !== 'mikronet:hasil') return;
    const skor = parseInt(d.skor, 10), skorMaks = parseInt(d.skorMaks, 10);
    if (!(skorMaks > 0) || !(skor >= 0) || skor > skorMaks) return;
    window.MIKRO.kirimUrl(urlHasil, { skor, skorMaks }).then((r) => {
      if (r.ok) beres(`Skor ${skor} / ${skorMaks}`); else window.MIKRO.roti(r.pesan || 'Skor gagal dicatat');
    }).catch(() => window.MIKRO.roti('Skor gagal dicatat. Periksa koneksi.'));
  });

  lewati?.addEventListener('click', () => {
    window.MIKRO.konfirmasi('Tandai simulasi selesai tanpa skor? Gunakan opsi ini hanya jika simulasi tidak dapat dibuka di perangkat Anda.', 'Tandai selesai').then((ya) => {
      if (ya) window.MIKRO.kirimUrl(urlHasil, { selesai: true }).then((r) => { if (r.ok) beres('Sudah selesai'); });
    });
  });
})();
