// LKPD: simpan otomatis (debounce), unggah berkas, hapus berkas.
(function () {
  'use strict';
  var form = document.getElementById('form-lkpd');
  if (!form || form.dataset.terkunci === '1') return;
  var status = document.getElementById('status-simpan');
  var urlSimpan = form.dataset.simpan, urlUnggah = form.dataset.unggah, urlHapus = form.dataset.hapus;
  var tunda = null, kotor = {}, menyimpan = false;

  function tampil(teks, galat) {
    if (!status) return;
    status.className = 'status-simpan' + (galat ? ' galat' : '');
    status.textContent = teks;
  }

  function simpan() {
    if (menyimpan || !Object.keys(kotor).length) return;
    var paket = kotor; kotor = {}; menyimpan = true;
    tampil('Menyimpan…');
    window.MIKRO.kirimUrl(urlSimpan, { jawaban: paket }).then(function (d) {
      menyimpan = false;
      if (d.ok) { tampil('✓ Tersimpan otomatis ' + d.waktu); }
      else { Object.keys(paket).forEach(function (k) { if (!(k in kotor)) kotor[k] = paket[k]; }); tampil(d.pesan || 'Gagal menyimpan. Periksa koneksi.', true); }
      if (Object.keys(kotor).length) jadwal();
    }).catch(function () {
      menyimpan = false;
      Object.keys(paket).forEach(function (k) { if (!(k in kotor)) kotor[k] = paket[k]; });
      tampil('Gagal menyimpan. Periksa koneksi, akan dicoba lagi.', true);
      setTimeout(simpan, 4000);
    });
  }
  function jadwal() { clearTimeout(tunda); tunda = setTimeout(simpan, 800); }

  function catat(el) {
    var m = /^j\[(.+)\]$/.exec(el.name || '');
    if (!m) return;
    if (el.type === 'radio' && !el.checked) return;
    kotor[m[1]] = el.value;
    tampil('Mengetik…');
    jadwal();
  }
  form.addEventListener('input', function (e) { catat(e.target); });
  form.addEventListener('change', function (e) { catat(e.target); });
  // Unggah berkas
  function buatItem(b) {
    var d = document.createElement('div'); d.className = 'berkas-item'; d.dataset.berkas = b.id;
    if (b.gambar) { var im = document.createElement('img'); im.src = b.url; im.alt = ''; d.appendChild(im); }
    var a = document.createElement('a'); a.href = b.url; a.target = '_blank'; a.rel = 'noopener'; a.textContent = b.nama; d.appendChild(a);
    var u = document.createElement('span'); u.className = 'mini'; u.textContent = b.ukuran; d.appendChild(u);
    var x = document.createElement('button'); x.type = 'button'; x.dataset.hapusBerkas = b.id; x.textContent = '✕'; x.setAttribute('aria-label', 'Hapus'); d.appendChild(x);
    return d;
  }
  // Sembunyikan tombol unggah bila jumlah berkas butir itu sudah maksimal.
  function segarkanKuota(butir) {
    var daftar = form.querySelector('[data-daftar="' + butir + '"]'), inp = form.querySelector('[data-unggah-butir="' + butir + '"]');
    if (!daftar || !inp) return;
    var label = inp.closest('label'), maks = parseInt(label.dataset.maks, 10) || 3, penuh = daftar.querySelectorAll('.berkas-item').length >= maks;
    label.hidden = penuh;
    var teks = label.nextElementSibling; if (teks && teks.classList.contains('penuh-teks')) teks.hidden = !penuh;
  }
  form.querySelectorAll('[data-unggah-butir]').forEach(function (inp) {
    inp.addEventListener('change', function () {
      var f = inp.files[0]; if (!f) return;
      if (f.size > 20 * 1024 * 1024) { tampil('Berkas terlalu besar (maks. 20 MB).', true); inp.value = ''; return; }
      var fd = new FormData(); fd.append('butir_id', inp.dataset.unggahButir); fd.append('berkas', f);
      tampil('Mengunggah ' + f.name + '…');
      fetch(urlUnggah, { method: 'POST', credentials: 'same-origin', headers: { 'Accept': 'application/json', 'X-Requested-With': 'fetch', 'X-CSRF-TOKEN': window.MIKRO.csrf }, body: fd })
        .then(function (r) { return r.json().catch(function () { return { ok: false, pesan: 'Unggahan gagal (berkas mungkin melebihi batas server).' }; }); })
        .then(function (d) {
          inp.value = '';
          if (!d.ok) { tampil(d.pesan || 'Unggahan gagal.', true); return; }
          form.querySelector('[data-daftar="' + inp.dataset.unggahButir + '"]').appendChild(buatItem(d.berkas));
          segarkanKuota(inp.dataset.unggahButir);
          tampil('✓ Berkas terunggah');
        }).catch(function () { inp.value = ''; tampil('Unggahan gagal. Periksa koneksi.', true); });
    });
  });
  form.addEventListener('click', function (e) {
    var b = e.target.closest('[data-hapus-berkas]'); if (!b) return;
    window.MIKRO.konfirmasi('Hapus berkas ini?', 'Hapus berkas').then(function (ok) {
      if (!ok) return;
      window.MIKRO.kirimUrl(urlHapus + b.dataset.hapusBerkas + '/hapus', {}).then(function (d) {
        if (d.ok) { var dft = b.closest('[data-daftar]'); b.closest('.berkas-item').remove(); if (dft) segarkanKuota(dft.dataset.daftar); tampil('✓ Berkas dihapus'); } else tampil(d.pesan || 'Gagal menghapus.', true);
      });
    });
  });
})();
