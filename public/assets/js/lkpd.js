// Pengumpulan, LKPD, remidi, dan pengayaan: simpan otomatis (sedikit tertunda), unggah berkas, hapus berkas.
(() => {
  const form = document.getElementById('form-lkpd');
  if (!form) return;
  const status = document.getElementById('status-simpan');
  const { simpan: urlSimpan, unggah: urlUnggah, hapus: urlHapus } = form.dataset;
  let tunda = null, kotor = {}, menyimpan = false;

  const tampil = (teks, galat = false) => {
    status.classList.toggle('galat', galat);
    status.textContent = teks;
  };
  const kembalikan = (paket) => { kotor = { ...paket, ...kotor }; };
  const jadwal = () => { clearTimeout(tunda); tunda = setTimeout(simpan, 800); };
  function simpan() {
    if (menyimpan || !Object.keys(kotor).length) return;
    const paket = kotor;
    kotor = {}; menyimpan = true;
    tampil('Menyimpan…');
    window.MIKRO.kirimUrl(urlSimpan, { jawaban: paket }).then((d) => {
      menyimpan = false;
      if (d.ok) tampil(`Tersimpan ${d.waktu}`); else { kembalikan(paket); tampil(d.pesan || 'Gagal menyimpan. Periksa koneksi.', true); return; }
      if (Object.keys(kotor).length) jadwal();
    }).catch(() => {
      menyimpan = false; kembalikan(paket);
      tampil('Belum tersimpan. Sistem akan mencoba kembali.', true);
      setTimeout(simpan, 4000);
    });
  }
  const catat = (ev) => {
    const m = /^j\[(.+)\]$/.exec(ev.target.name || '');
    if (!m || (ev.target.type === 'radio' && !ev.target.checked)) return;
    kotor[m[1]] = ev.target.value;
    jadwal();
  };
  form.addEventListener('input', catat);
  form.addEventListener('change', catat);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') { clearTimeout(tunda); simpan(); } });

  /* ---------- berkas bukti ---------- */
  const el = (nama, isi = {}, teks = '') => { const x = Object.assign(document.createElement(nama), isi); if (teks) x.textContent = teks; return x; };
  const baris = (b) => {
    const li = el('li'), x = el('button', { type: 'button' }, '×');
    li.dataset.berkas = b.id; x.dataset.hapusBerkas = b.id; x.setAttribute('aria-label', `Hapus ${b.nama}`);
    li.append(el('a', { href: b.url, target: '_blank', rel: 'noopener' }, b.nama), el('small', {}, b.ukuran), x);
    if (b.gambar) li.dataset.gambar = b.url;
    return li;
  };
  // Sesudah berkas bertambah atau dihapus: tulisan tombol, tanda hijau, gambar kecil, dan jumlah bukti ikut berubah.
  const segarkan = (butir) => {
    const li = form.querySelector(`[data-unggah-butir="${butir}"]`).closest('.butir-berkas'), input = li.querySelector('input'), maks = Number(li.querySelector('label').dataset.maks);
    const punya = [...li.querySelectorAll('[data-berkas]')], n = punya.length;
    li.classList.toggle('ada', n > 0);
    input.disabled = n >= maks;
    li.querySelector('label > span').textContent = n === 0 ? 'Pilih berkas' : n >= maks ? 'Sudah' : 'Tambah';
    const gambar = punya.map((x) => x.dataset.gambar).find(Boolean);
    if (gambar || !n) li.querySelector('label > i').style.backgroundImage = gambar ? `url("${gambar}")` : '';
    const bukti = document.querySelector('[data-bukti] b');
    if (bukti) bukti.textContent = form.querySelectorAll('.butir-berkas.ada').length;
    form.dispatchEvent(new CustomEvent('berkas:ubah', { bubbles: true }));
  };
  form.addEventListener('change', (ev) => {
    const input = ev.target.closest('[data-unggah-butir]'), f = input?.files[0];
    if (!f) return;
    if (f.size > 20 * 1024 * 1024) { tampil('Berkas terlalu besar (maks. 20 MB)', true); input.value = ''; return; }
    const isi = new FormData(), butir = input.dataset.unggahButir;
    isi.append('butir_id', butir); isi.append('berkas', f);
    tampil('Mengunggah…');
    fetch(urlUnggah, { method: 'POST', credentials: 'same-origin', headers: { Accept: 'application/json', 'X-Requested-With': 'fetch', 'X-CSRF-TOKEN': window.MIKRO.csrf }, body: isi })
      .then((r) => r.json().catch(() => ({ ok: false, pesan: 'Unggahan gagal. Berkas mungkin melebihi batas server.' })))
      .then((d) => {
        input.value = '';
        if (!d.ok) { tampil(d.pesan || 'Unggahan gagal', true); return; }
        form.querySelector(`[data-daftar="${butir}"]`).append(baris(d.berkas));
        segarkan(butir); tampil('Berkas terunggah');
      }).catch(() => { input.value = ''; tampil('Unggahan gagal. Periksa koneksi.', true); });
  });
  form.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-hapus-berkas]');
    if (!b) return;
    window.MIKRO.konfirmasi('Hapus berkas ini?', 'Hapus').then((ya) => {
      if (!ya) return;
      window.MIKRO.kirimUrl(`${urlHapus}${b.dataset.hapusBerkas}/hapus`, {}).then((d) => {
        if (!d.ok) { tampil(d.pesan || 'Gagal menghapus', true); return; }
        const butir = b.closest('[data-daftar]').dataset.daftar;
        b.closest('[data-berkas]').remove(); segarkan(butir); tampil('Berkas dihapus');
      }).catch(() => tampil('Gagal menghapus. Periksa koneksi.', true));
    });
  });
})();
