// Praktikum: kirim kemajuan tiap kali siswa maju satu langkah, dan tandai selesai di langkah terakhir. Pindah layarnya diurus ruang.js.
(() => {
  const pk = document.getElementById('pk'), selesai = document.getElementById('pk-selesai'), lanjut = document.getElementById('lanjut');
  if (!pk) return;
  const total = Number(pk.dataset.total);
  const kirim = (data) => window.MIKRO.kirimUrl(pk.dataset.progres, data).catch(() => ({ ok: false }));
  pk.addEventListener('ruang:pindah', (ev) => {
    const { dari, ke } = ev.detail;
    if (ke > dari) kirim({ langkah: ke - 1 }).then((r) => { if (!r.ok) window.MIKRO.roti(r.pesan || 'Kemajuan belum tersimpan'); });
  });
  selesai?.addEventListener('click', () => {
    selesai.disabled = true;
    kirim({ langkah: total, selesai: true }).then((r) => {
      selesai.disabled = false;
      if (!r.ok) { window.MIKRO.roti(r.pesan || 'Gagal menyimpan. Coba lagi.'); return; }
      selesai.hidden = true; lanjut.hidden = false;
      const langkah = document.querySelector('.garis-besar [data-s] > [aria-current]')?.parentElement;
      if (langkah) langkah.dataset.s = 'selesai';
      window.MIKRO.roti('Praktikum selesai');
      lanjut.focus();
    });
  });
})();
