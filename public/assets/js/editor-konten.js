// Penyunting isi modul: praktikum, pengumpulan, LKPD, refleksi, remidi, pengayaan, dan kuis awal.
// Tiap isian dibuat oleh fungsi yang mengembalikan { el, ambil() }. Gabungan ambil() berbentuk sama dengan berkas
// database/content/*.json, lalu dikirim ke server untuk diperiksa (KontenValidasi) dan disimpan.
(() => {
  const akar = document.getElementById('editor');
  if (!akar) return;
  const { roti, gerak, susunHal } = window.MIKRO;
  const awal = document.getElementById('pengantar'), tombol = document.getElementById('btn-simpan-isi');
  const kotakGalat = document.getElementById('editor-galat'), keadaan = document.getElementById('editor-status');
  const gudang = document.getElementById('ikon').content;
  const data = (id) => JSON.parse(document.getElementById(id).textContent || 'null');
  const JENIS = akar.dataset.jenis, { kunci: KUNCI, asli: ASLI, gambar: GALERI } = data('data-kunci');
  const HURUF = 'ABCDE';
  let urut = 0, kotor = false;

  /* ---------- alat kecil ---------- */
  const ikon = (nama) => gudang.querySelector(`[data-i="${nama}"]`).firstElementChild.cloneNode(true);
  const buat = (tag, at = {}, ...anak) => {
    const x = document.createElement(tag);
    Object.entries(at).forEach(([k, v]) => {
      if (k.startsWith('on')) x.addEventListener(k.slice(2), v);
      else if (v !== false && v != null) x.setAttribute(k, v === true ? '' : v);
    });
    x.append(...anak.flat().filter((a) => a != null && a !== false));
    return x;
  };
  const berubah = () => { kotor = true; keadaan.textContent = 'Belum disimpan'; };
  [akar, awal].forEach((x) => { x?.addEventListener('input', berubah); x?.addEventListener('change', berubah); });
  addEventListener('beforeunload', (ev) => { if (kotor) ev.preventDefault(); });
  const baris = (t) => t.split('\n').map((s) => s.trim()).filter(Boolean);
  const sel = (t) => t.split('|').map((s) => s.trim());
  // Tombol hapus meminta diketuk dua kali, jadi satu ketukan yang meleset tidak menghapus apa-apa.
  const yakin = (b, hapus) => {
    const teks = b.querySelector('span') || b, semula = teks.textContent;
    if (b.yakin) { hapus(); return; }
    b.yakin = setTimeout(() => { b.yakin = null; teks.textContent = semula; b.classList.remove('tb--bahaya'); }, 2600);
    teks.textContent = 'Yakin?'; b.classList.add('tb--bahaya');
  };

  /* ---------- isian ---------- */
  const isian = (label, kendali, ket) => buat('div', { class: 'isian' }, buat('label', {}, label, kendali), ket && buat('small', {}, ket));
  const teks = (label, nilai, o = {}) => {
    const k = buat(o.baris ? 'textarea' : 'input', { type: !o.baris && 'text', rows: o.baris, maxlength: o.maks || 500, placeholder: o.contoh, class: o.mono && 'mono', spellcheck: o.mono && 'false' });
    k.value = nilai ?? '';
    return { el: isian(label, k, o.ket), ambil: () => k.value.trim(), k };
  };
  const angka = (label, nilai, min, max, mati) => {
    const k = buat('input', { type: 'number', min, max, step: 1, disabled: mati, inputmode: 'numeric' });
    k.value = nilai ?? '';
    return { el: isian(label, k), ambil: () => parseInt(k.value, 10) || 0, k };
  };
  const pilih = (label, nilai, opsi, mati) => {
    const k = buat('select', { class: 'pilih', disabled: mati }, opsi.map(([v, t]) => buat('option', { value: v, selected: v === nilai }, t)));
    return { el: isian(label, k), ambil: () => k.value, k };
  };
  const centang = (label, nilai) => {
    const k = buat('input', { type: 'checkbox' });
    k.checked = nilai;
    return { el: buat('label', { class: 'cek' }, k, buat('span', {}, label)), ambil: () => k.checked };
  };
  const perBaris = (label, isi, o = {}) => { const t = teks(label, (isi || []).join('\n'), { baris: 3, maks: 6000, ...o }); return { el: t.el, ambil: () => baris(t.ambil()) }; };
  const kolomTeks = (label, isi, banyak, o = {}) => { // satu baris = beberapa kolom yang dipisah |
    const t = teks(label, (isi || []).map((r) => r.join(' | ')).join('\n'), { baris: 4, maks: 12000, ...o });
    return { el: t.el, ambil: () => baris(t.ambil()).map((r) => { const c = sel(r); return Array.from({ length: banyak }, (_, i) => c[i] || ''); }) };
  };
  // Baris pertama adalah judul kolom. Tabel tanpa judul kolom dimulai dengan baris kosong.
  const tabel = (label, v) => {
    const ada = v?.kolom?.length || v?.baris?.length;
    const t = teks(label, ada ? [v.kolom || [], ...(v.baris || [])].map((r) => r.join(' | ')).join('\n') : '', { baris: 3, maks: 8000, mono: true, contoh: 'Perangkat | Alamat IP\nPC1 | 192.168.1.2' });
    return { el: t.el, ambil: () => {
      if (!t.ambil()) return null;
      const [k, ...b] = t.k.value.replace(/\s+$/, '').split('\n');
      return { kolom: k.trim() ? sel(k) : [], baris: b.filter((s) => s.trim()).map(sel) };
    } };
  };
  const gambar = (label, isi, maks) => {
    const daftar = [...(isi || [])], deret = buat('div', { class: 'deret-gambar' });
    const unggah = buat('input', { type: 'file', accept: 'image/png,image/jpeg,image/webp,image/gif', 'aria-label': `Unggah ${label.toLowerCase()}` }), teksUnggah = buat('span', {}, 'Tambah gambar');
    const galeri = buat('select', { class: 'pilih', 'aria-label': 'Gunakan gambar yang tersedia' });
    const aksi = buat('div', { class: 'aksi-gambar' }, buat('label', { class: 'tb tb--garis tb--kecil unggah-kecil' }, ikon('camera'), teksUnggah, unggah), galeri);
    const susun = () => {
      deret.replaceChildren(...daftar.map((g, i) => buat('figure', {}, buat('img', { src: `${akar.dataset.folder}/${encodeURIComponent(g)}`, alt: g, loading: 'lazy' }),
        buat('button', { type: 'button', class: 'ikon-tb', 'aria-label': `Lepas ${g}`, title: 'Lepas', onclick: () => { daftar.splice(i, 1); susun(); berubah(); } }, ikon('x')))));
      deret.hidden = !daftar.length; aksi.hidden = daftar.length >= maks;
      galeri.replaceChildren(buat('option', { value: '' }, 'Gunakan yang tersedia'), ...GALERI.filter((g) => !daftar.includes(g)).map((g) => buat('option', { value: g }, g)));
      galeri.hidden = galeri.length < 2;
    };
    const pakai = (g) => { if (g && daftar.length < maks) { daftar.push(g); berubah(); } susun(); };
    galeri.addEventListener('change', () => pakai(galeri.value));
    unggah.addEventListener('change', async () => {
      if (!unggah.files[0]) return;
      const f = new FormData(); f.append('gambar', unggah.files[0]);
      teksUnggah.textContent = 'Mengunggah…';
      try {
        const j = await (await fetch(akar.dataset.unggah, { method: 'POST', body: f, headers: KEPALA })).json();
        if (!j.ok) throw new Error(j.pesan);
        GALERI.push(j.nama); pakai(j.nama);
      } catch (e) { roti(e.message || 'Gambar belum diunggah. Coba lagi.'); }
      teksUnggah.textContent = 'Tambah gambar'; unggah.value = '';
    });
    susun();
    return { el: buat('div', { class: 'isian isian--gambar' }, buat('b', {}, label), deret, aksi), ambil: () => [...daftar] };
  };
  const KEPALA = { 'X-CSRF-TOKEN': akar.dataset.csrf, 'X-Requested-With': 'fetch', Accept: 'application/json' };

  /* ---------- susunan ---------- */
  const geser = (naik, turun) => [buat('button', { type: 'button', class: 'ikon-tb ikon-tb--naik', 'aria-label': 'Naikkan', onclick: naik }, ikon('arrow')), buat('button', { type: 'button', class: 'ikon-tb ikon-tb--turun', 'aria-label': 'Turunkan', onclick: turun }, ikon('arrow'))];
  /** Entri yang bisa ditambah, dihapus, dan digeser. Urutan di layar selalu mengikuti urutan di `entri`. */
  const deretan = (wadah, o) => {
    const entri = [];
    const segarkan = () => { entri.forEach((e, i) => e.nomor?.(i + 1)); if (wadah.dataset.hal) susunHal(wadah); o.hitung?.(); };
    const pindah = (e, arah) => {
      const i = entri.indexOf(e), lain = entri[i + arah];
      if (!lain) return;
      entri[i] = lain; entri[i + arah] = e;
      if (arah < 0) lain.el.before(e.el); else lain.el.after(e.el);
      berubah(); segarkan(); gerak(e.el, { opacity: .3, transform: `translateY(${arah * -24}px)` });
      e.el.scrollIntoView({ block: 'nearest' });
    };
    const hapus = (e) => { entri.splice(entri.indexOf(e), 1); e.el.remove(); berubah(); segarkan(); roti('Dihapus'); };
    const tambah = (d, baru) => {
      const e = o.susun(d, { naik: () => pindah(e, -1), turun: () => pindah(e, 1), hapus: () => hapus(e), terkunci: !baru && Boolean(o.terkunci?.(d)) });
      entri.push(e); wadah.append(e.el);
      if (baru) { wadah.hal = 999; berubah(); segarkan(); e.buka?.(); }
      return e;
    };
    return { tambah, segarkan, ambil: () => entri.map((e) => e.ambil()), banyak: () => entri.length };
  };
  /** Daftar soal, langkah, atau isian: satu baris per butir, diketuk untuk mengubah isinya. */
  const daftarButir = (isi, o) => {
    const grup = `g${++urut}`, u = buat('ul', { class: 'isi-soal' });
    const d = deretan(u, { terkunci: o.terkunci, hitung: o.hitung, susun: (x, aksi) => {
      const w = o.susun(x, aksi.terkunci), no = buat('i', { class: 'nomor-soal' }), b = buat('b'), kecil = buat('small');
      const ringkas = () => { const [t, k] = o.ringkas(w.ambil()); b.textContent = t || 'Baru'; kecil.textContent = k || ''; kecil.hidden = !k; };
      const det = buat('details', { name: grup }, buat('summary', {}, no, buat('span', {}, b, kecil), ikon(aksi.terkunci ? 'lock' : 'edit')),
        buat('div', { class: 'isi-ubah' }, w.el, buat('p', {}, buat('button', { type: 'button', class: 'tb tb--kecil', onclick: () => { det.open = false; det.querySelector('summary').focus(); } }, 'Selesai'),
          !aksi.terkunci && buat('button', { type: 'button', class: 'tb tb--garis tb--kecil', onclick: (ev) => yakin(ev.currentTarget, aksi.hapus) }, 'Hapus'), ...geser(aksi.naik, aksi.turun))));
      det.addEventListener('toggle', ringkas);
      ringkas();
      return { el: buat('li', {}, det), ambil: w.ambil, nomor: (n) => { no.textContent = n; }, buka: () => { det.open = true; det.querySelector('input,textarea')?.focus(); } };
    } });
    (isi || []).forEach((x) => d.tambah(x));
    d.segarkan();
    const tambah = !o.tetap && buat('button', { type: 'button', class: 'tambah-isi', onclick: () => d.tambah(o.baru(), true) }, ikon('tambah'), o.tambah);
    return { ...d, el: [u, tambah] };
  };
  const kartu = (judul, ...isi) => buat('section', { class: 'kartu' }, judul && buat('header', {}, buat('h2', {}, judul[0] ?? judul), judul[1]), ...isi);
  /** Tahap atau bagian: kartu berjudul yang berisi daftar butir. Tiga kartu per halaman. */
  const daftarBagian = (isi, o) => {
    const wadah = buat('div', { class: 'tumpuk', 'data-hal': 3 });
    const d = deretan(wadah, { terkunci: o.terkunci, susun: (x, aksi) => {
      const judul = buat('input', { class: 'judul-ubah', maxlength: 150, 'aria-label': 'Judul bagian', placeholder: o.contoh }), w = o.susun(x);
      judul.value = x.judul || '';
      const hapus = !aksi.terkunci && buat('button', { type: 'button', class: 'tb tb--garis tb--kecil', onclick: (ev) => yakin(ev.currentTarget, aksi.hapus) }, 'Hapus');
      return { el: buat('section', { class: 'kartu' }, buat('header', {}, judul, buat('div', { class: 'aksi-bagian' }, ...geser(aksi.naik, aksi.turun), hapus)), w.el), ambil: () => ({ judul: judul.value.trim(), ...w.ambil() }), buka: () => judul.focus() };
    } });
    (isi || []).forEach((x) => d.tambah(x));
    d.segarkan();
    return { ...d, el: [wadah, buat('button', { type: 'button', class: 'tb tb--garis', onclick: () => d.tambah(o.baru(), true) }, ikon('tambah'), o.tambah)] };
  };
  /** Pengantar praktikum: beberapa hal pendek yang jarang diubah, masing-masing dilipat. */
  const lipatan = (u) => {
    const grup = `g${++urut}`;
    return buat('section', { class: 'kartu' }, buat('ul', { class: 'isi-soal' }, u.map(([ik, judul, hitung, ...w]) => {
      const kecil = buat('small'), isi = () => { kecil.textContent = hitung() || 'Belum ada'; };
      const det = buat('details', { name: grup }, buat('summary', {}, buat('i', { class: 'petak-ikon' }, ikon(ik)), buat('span', {}, buat('b', {}, judul), kecil), ikon('edit')),
        buat('div', { class: 'isi-ubah' }, w.map((x) => x.el), buat('p', {}, buat('button', { type: 'button', class: 'tb tb--kecil', onclick: () => { det.open = false; } }, 'Selesai'))));
      det.addEventListener('toggle', isi); isi();
      return buat('li', {}, det);
    })));
  };
  const banyak = (w, satuan = 'baris') => () => { const n = w.ambil().length; return n ? `${n} ${satuan}` : ''; };

  /* ---------- praktikum ---------- */
  const praktikum = (d) => {
    d ||= {};
    const judul = teks('Judul', d.judul, { maks: 200 }), sub = teks('Keterangan singkat', d.sub, { baris: 2, maks: 600 }), kosong = teks('Tulisan saat langkah tidak bergambar', d.tanpa_gambar, { maks: 200 });
    const durasi = teks('Durasi', d.durasi, { maks: 40, contoh: '± 90 menit' }), tujuan = perBaris('Satu per baris', d.tujuan, { baris: 4 }), alat = perBaris('Satu per baris', d.alat, { baris: 4 });
    const teori = kolomTeks('Istilah | arti', (d.teori || []).map((t) => [t.istilah, t.arti]), 2), tp = d.topologi || {};
    const tabelIp = tabel('Tabel alamat IP, kolom dipisah |', tp), gambarTp = gambar('Gambar', tp.gambar ? [tp.gambar] : [], 1), altTp = teks('Keterangan gambar', tp.alt, { maks: 200 }), catatanTp = teks('Catatan', tp.catatan, { baris: 2, maks: 500 });
    const masalah = kolomTeks('Gejala | penyebab | solusi', d.masalah, 3, { baris: 5 }), tantangan = perBaris('Satu per baris', d.tantangan);
    awal.replaceChildren(lipatan([
      ['file', 'Judul', judul.ambil, judul, sub, kosong], ['clock', 'Durasi', durasi.ambil, durasi], ['target', 'Tujuan', banyak(tujuan), tujuan], ['wrench', 'Alat', banyak(alat), alat], ['book', 'Istilah', banyak(teori), teori],
      ['network', 'Topologi dan alamat IP', () => { const t = tabelIp.ambil(); return [t && `${t.baris.length} baris`, gambarTp.ambil().length && '1 gambar'].filter(Boolean).join(', '); }, gambarTp, altTp, tabelIp, catatanTp],
      ['balas', 'Jika macet', banyak(masalah), masalah], ['star', 'Tantangan', banyak(tantangan), tantangan],
    ]));
    const langkah = (l) => {
      const w = { judul: teks('Judul langkah', l.judul, { maks: 150 }), isi: teks('Instruksi', l.isi, { baris: 4, maks: 2500 }), kode_label: teks('Nama kotak perintah', l.kode_label, { maks: 80, contoh: 'Command Prompt' }), kode: teks('Perintah', l.kode, { baris: 3, maks: 6000, mono: true }),
        catatan: teks('Catatan', l.catatan, { baris: 2, maks: 1000 }), tabel: tabel('Tabel, kolom dipisah |', l.tabel), cek: perBaris('Pastikan, satu per baris', l.cek, { baris: 2 }), gambar: gambar('Gambar', l.gambar, 4) };
      return { el: Object.values(w).map((x) => x.el), ambil: () => Object.fromEntries(Object.entries(w).map(([k, x]) => [k, x.ambil()])) };
    };
    const tahap = daftarBagian(d.tahap, { contoh: 'Tahap A · Persiapan', tambah: 'Tambah tahap', baru: () => ({ langkah: [{}] }), susun: (t) => {
      const u = daftarButir(t.langkah, { susun: langkah, tambah: 'Tambah langkah', baru: () => ({}), ringkas: (x) => [x.judul, x.gambar.length ? `${x.gambar.length} gambar` : ''] });
      return { el: u.el, ambil: () => ({ langkah: u.ambil() }) };
    } });
    akar.replaceChildren(...tahap.el);
    return () => {
      const t = tabelIp.ambil() || { kolom: [], baris: [] };
      return { judul: judul.ambil(), sub: sub.ambil(), durasi: durasi.ambil(), tanpa_gambar: kosong.ambil(), tujuan: tujuan.ambil(), alat: alat.ambil(), teori: teori.ambil().map(([istilah, arti]) => ({ istilah, arti })),
        topologi: { gambar: gambarTp.ambil()[0] || '', alt: altTp.ambil(), ...t, catatan: catatanTp.ambil() }, tahap: tahap.ambil(), tantangan: tantangan.ambil(), masalah: masalah.ambil() };
    };
  };

  /* ---------- pengumpulan ---------- */
  const JENIS_ISIAN = [['teks', 'Teks singkat'], ['paragraf', 'Paragraf'], ['angka', 'Angka'], ['pilihan', 'Pilihan'], ['berkas', 'Unggah berkas']];
  const pengumpulan = (d) => {
    d ||= {};
    const lama = new Map((ASLI?.bagian || []).flatMap((b) => b.butir || []).map((x) => [x.id, x.jenis])), dipakai = (x) => Boolean(KUNCI.terkumpul && x.id && lama.has(x.id));
    const judul = teks('Judul', d.judul, { maks: 200 }), petunjuk = teks('Petunjuk', d.petunjuk, { baris: 3, maks: 800 });
    awal.replaceChildren(kartu('', buat('div', { class: 'tumpuk' }, judul.el, petunjuk.el)));
    const butir = (x, mati) => {
      const label = teks('Nama isian', x.label, { maks: 300 }), jenis = pilih('Jenis', x.jenis || 'teks', JENIS_ISIAN, mati), opsi = perBaris('Pilihan, satu per baris', x.opsi), maks = angka('Paling banyak berapa berkas', x.maks_berkas || 3, 1, 10);
      const ket = teks('Petunjuk', x.petunjuk, { maks: 400 }), wajib = centang('Wajib diisi', x.wajib !== false);
      const tampil = () => { opsi.el.hidden = jenis.ambil() !== 'pilihan'; maks.el.hidden = jenis.ambil() !== 'berkas'; };
      jenis.k.addEventListener('change', tampil); tampil();
      return { el: [label, jenis, opsi, maks, ket, wajib].map((w) => w.el), ambil: () => {
        const o = { id: x.id || '', jenis: jenis.ambil(), label: label.ambil(), petunjuk: ket.ambil(), wajib: wajib.ambil() };
        if (o.jenis === 'pilihan') o.opsi = opsi.ambil();
        if (o.jenis === 'berkas') o.maks_berkas = maks.ambil();
        return o;
      } };
    };
    const bagian = daftarBagian(d.bagian, { contoh: 'Judul bagian', tambah: 'Tambah bagian', terkunci: (b) => (b.butir || []).some(dipakai), baru: () => ({ butir: [{}] }), susun: (b) => {
      const ket = teks('Petunjuk bagian', b.petunjuk, { maks: 600 });
      const u = daftarButir(b.butir, { susun: butir, terkunci: dipakai, tambah: 'Tambah isian', baru: () => ({}), ringkas: (x) => [x.label, `${JENIS_ISIAN.find(([k]) => k === x.jenis)[1]}${x.wajib ? '' : ', boleh kosong'}`] });
      // Petunjuk bagian jarang dipakai, jadi kotaknya baru muncul bila ada isinya atau diminta.
      const buka = buat('button', { type: 'button', class: 'tambah-isi', hidden: Boolean(b.petunjuk), onclick: () => { buka.hidden = true; ket.el.hidden = false; ket.k.focus(); } }, ikon('tambah'), 'Tambah petunjuk');
      ket.el.hidden = !b.petunjuk;
      return { el: [...u.el, buka, ket.el], ambil: () => ({ petunjuk: ket.ambil(), butir: u.ambil() }) };
    } });
    const total = buat('small'), hitung = () => { total.textContent = `${rubrik ? rubrik.ambil().reduce((a, r) => a + r.maks, 0) : 0} poin`; };
    let rubrik = null;
    rubrik = daftarButir(d.rubrik, { tambah: 'Tambah kriteria', tetap: KUNCI.dinilai, terkunci: () => KUNCI.dinilai, hitung, baru: () => ({ maks: 10 }), ringkas: (r) => [r.kriteria, `${r.maks} poin`], susun: (r) => {
      const k = teks('Kriteria', r.kriteria, { baris: 2, maks: 300 }), m = angka('Skor maksimal', r.maks || 10, 1, 100, KUNCI.dinilai);
      m.k.addEventListener('input', hitung);
      return { el: [k.el, m.el], ambil: () => ({ kriteria: k.ambil(), maks: m.ambil() }) };
    } });
    hitung();
    akar.replaceChildren(...bagian.el, kartu(['Rubrik', total], ...rubrik.el));
    return () => ({ judul: judul.ambil(), petunjuk: petunjuk.ambil(), bagian: bagian.ambil(), rubrik: rubrik.ambil() });
  };

  /* ---------- soal: LKPD, remidi, pengayaan, kuis awal ---------- */
  const soal = (d) => {
    d ||= {};
    const kuis = JENIS === 'diagnostik', asli = new Map([...(ASLI?.pg || []), ...(ASLI?.uraian || [])].map((s) => [s.id, s])), dipakai = (s) => Boolean(KUNCI.terkumpul && s.id && asli.has(s.id));
    let nomor = Math.max(0, ...[...(d.pg || []), ...(d.uraian || [])].map((s) => Number(/(\d+)$/.exec(s.id || '')?.[1] || 0)));
    const judul = teks('Judul', d.judul, { maks: 200 }), petunjuk = teks('Petunjuk', d.petunjuk, { baris: 2, maks: 800 }), tujuan = perBaris('Tujuan, satu per baris', d.tujuan), poin = angka('Poin tiap pilihan ganda', d.poin_pg || 5, 1, 20, KUNCI.terkumpul);
    awal.replaceChildren(kartu('', buat('div', { class: 'tumpuk' }, judul.el, petunjuk.el, !kuis && tujuan.el, !kuis && poin.el)));
    const pilihan = (s, mati) => {
      const tanya = teks('Pertanyaan', s.soal, { baris: 2, maks: 1500 }), bahas = teks('Pembahasan', s.bahas, { baris: 2, maks: 1500 }), topik = teks('Topik', s.topik, { maks: 60, contoh: 'Subnetting' }), nama = `k${++urut}`, u = [];
      const opsi = buat('fieldset', { class: 'opsi-ubah' }, buat('legend', {}, 'Pilihan, tandai jawaban yang benar'), Array.from({ length: mati ? s.opsi.length : 5 }, (_, i) => {
        const r = buat('input', { type: 'radio', name: nama, disabled: mati, 'aria-label': `${HURUF[i]} jawaban benar` }), t = buat('input', { type: 'text', maxlength: 400, 'aria-label': `Pilihan ${HURUF[i]}`, placeholder: i > 3 && 'Boleh kosong' });
        r.checked = i === s.kunci; t.value = s.opsi?.[i] ?? ''; u.push([r, t]);
        return buat('div', {}, buat('label', { title: 'Jadikan jawaban benar' }, r, buat('i', {}, HURUF[i])), t);
      }));
      return { el: [tanya.el, opsi, bahas.el, topik.el], ambil: () => {
        const isi = u.map(([, t]) => t.value.trim());
        while (isi.length > (mati ? s.opsi.length : 2) && !isi.at(-1)) isi.pop();
        return { id: s.id || '', soal: tanya.ambil(), opsi: isi, kunci: mati ? s.kunci : u.findIndex(([r]) => r.checked), bahas: bahas.ambil(), topik: topik.ambil() };
      } };
    };
    const urai = (s, mati) => {
      const tanya = teks('Pertanyaan', s.soal, { baris: 3, maks: 2000 }), kunci = teks('Kunci untuk guru', s.kunci, { baris: 4, maks: 3000 }), maks = angka('Skor maksimal', s.maks || 10, 1, 100, mati), topik = teks('Topik', s.topik, { maks: 60 });
      maks.k.addEventListener('input', () => hitung());
      return { el: [tanya.el, kunci.el, maks.el, topik.el], ambil: () => ({ id: s.id || '', soal: tanya.ambil(), kunci: kunci.ambil(), maks: maks.ambil(), topik: topik.ambil() }) };
    };
    let pg = null, uraian = null;
    const totalPg = buat('small'), totalUr = buat('small');
    const hitung = () => {
      if (!pg || !uraian) return;
      totalPg.textContent = kuis ? `${pg.banyak()} soal` : `${pg.banyak() * poin.ambil()} poin`;
      totalUr.textContent = `${uraian.ambil().reduce((a, s) => a + s.maks, 0)} poin`;
    };
    pg = daftarButir(d.pg, { susun: pilihan, terkunci: dipakai, hitung, tambah: 'Tambah soal', baru: () => ({ id: `pg${++nomor}`, kunci: -1 }), ringkas: (s) => [s.soal, s.topik] });
    uraian = daftarButir(kuis ? [] : d.uraian, { susun: urai, terkunci: dipakai, hitung, tambah: 'Tambah soal', baru: () => ({ id: `u${++nomor}`, maks: 10 }), ringkas: (s) => [s.soal, [s.topik, `${s.maks} poin`].filter(Boolean).join(', ')] });
    poin.k.addEventListener('input', hitung); hitung();
    akar.replaceChildren(...[kartu(['Pilihan ganda', totalPg], ...pg.el), !kuis && kartu(['Uraian', totalUr], ...uraian.el)].filter(Boolean));
    return () => ({ judul: judul.ambil(), petunjuk: petunjuk.ambil(), tujuan: tujuan.ambil(), poin_pg: poin.ambil(), pg: pg.ambil(), uraian: uraian.ambil() });
  };

  /* ---------- refleksi ---------- */
  const refleksi = (d) => {
    const u = daftarButir((d?.pertanyaan || []).map((t) => ({ t })), { tambah: 'Tambah pertanyaan', baru: () => ({ t: '' }), ringkas: (t) => [t], susun: (x) => { const t = teks('Pertanyaan', x.t, { baris: 2, maks: 300 }); return { el: [t.el], ambil: t.ambil }; } });
    akar.replaceChildren(kartu('', ...u.el));
    return () => ({ pertanyaan: u.ambil().filter(Boolean) });
  };

  /* ---------- simpan ---------- */
  const PENYUNTING = { praktikum, lkpd: pengumpulan, lembar: soal, remidi: soal, pengayaan: soal, diagnostik: soal, refleksi };
  let ambil = PENYUNTING[JENIS](data('data-isi'));
  const galat = (u) => {
    kotakGalat.replaceChildren('Belum tersimpan', buat('ul', {}, u.map((t) => buat('li', {}, t))));
    kotakGalat.hidden = false; kotakGalat.scrollIntoView({ block: 'center' });
  };
  tombol.addEventListener('click', async () => {
    kotakGalat.hidden = true; tombol.disabled = true; keadaan.textContent = 'Menyimpan…';
    try {
      const r = await fetch(akar.dataset.simpan, { method: 'POST', headers: { ...KEPALA, 'Content-Type': 'application/json' }, body: JSON.stringify({ isi: ambil() }) });
      const j = await r.json();
      if (!j.ok) { galat(j.galat || [j.pesan || 'Coba lagi.']); keadaan.textContent = 'Belum disimpan'; } else {
        const y = scrollY;
        ambil = PENYUNTING[JENIS](j.isi); scrollTo(0, y);
        kotor = false; keadaan.textContent = `Tersimpan ${j.waktu.replace(':', '.')}`; roti(j.pesan);
      }
    } catch { galat(['Koneksi terputus. Simpan kembali setelah terhubung.']); keadaan.textContent = 'Belum disimpan'; }
    tombol.disabled = false;
  });
})();
