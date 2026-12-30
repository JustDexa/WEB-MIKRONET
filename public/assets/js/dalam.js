// Perilaku halaman sesudah masuk: pindah halaman, tab, keterangan, pencarian, daftar per halaman, laci, dan pesan singkat.
(() => {
  const $ = (s, a = document) => a.querySelector(s);
  const $$ = (s, a = document) => [...a.querySelectorAll(s)];
  const el = (nama, kelas = '', teks) => {
    const x = document.createElement(nama);
    if (kelas) x.className = kelas;
    if (teks !== undefined) x.textContent = teks;
    return x;
  };
  const akar = document.documentElement;
  const LUNAK = 'cubic-bezier(.2,.7,.2,1)';
  const diam = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tiba = () => akar.classList.add('tiba');
  const gerak = (x, dari, ms = 320, lain = {}) => { if (!diam && x) x.animate([{ ...dari, offset: 0 }], { duration: ms, easing: LUNAK, ...lain }); };
  const sesi = {
    ambil(k) { try { return sessionStorage.getItem('mikronet-' + k); } catch { return null; } },
    simpan(k, v) { try { sessionStorage.setItem('mikronet-' + k, v); } catch { /* mode privat */ } },
  };

  /* ---------- pindah halaman ---------- */
  // Penanda kuning di menu samping bergeser dari menu sebelumnya.
  const menu = $('.sisi nav [aria-current]');
  if (menu) {
    const dulu = sesi.ambil('menu');
    sesi.simpan('menu', menu.offsetTop);
    if (dulu !== null && Number(dulu) !== menu.offsetTop) ['::before', '::after'].forEach((s) => gerak(menu, { transform: `translateY(${dulu - menu.offsetTop}px)` }, 420, { pseudoElement: s }));
  }
  // Tab yang halamannya terpisah: judul dan bilah diam, hanya isinya yang berganti dan penandanya berpindah.
  const bilah = $('nav.pilah');
  const alamat = (a) => { const u = new URL(a.href); return u.pathname + u.search; };
  const iniHalaman = location.pathname + location.search;
  const datang = (vt) => {
    akar.classList.toggle('pindah', Boolean(vt));
    const dari = sesi.ambil('dari') || '', jalur = (s) => s.split('?')[0];
    if (diam || !dari) return;
    const u = bilah ? $$('a', bilah) : [], kini = u.findIndex((a) => a.hasAttribute('aria-current'));
    let lama = u.findIndex((a) => alamat(a) === dari);
    if (lama < 0) lama = u.findIndex((a) => jalur(alamat(a)) === jalur(dari));
    if (lama < 0 && jalur(dari) !== location.pathname) return;
    if (vt) { tiba(); akar.dataset.tetap = ''; vt.finished.finally(() => delete akar.dataset.tetap); }
    if (lama < 0 || kini < 0 || lama === kini) return;
    const a = u[lama].getBoundingClientRect(), b = u[kini].getBoundingClientRect();
    if (Math.abs(a.top - b.top) < 2) gerak(u[kini], { transform: `translateX(${a.left - b.left}px) scaleX(${a.width / b.width})` }, 320, { pseudoElement: '::before' });
  };
  if ('onpagereveal' in window) addEventListener('pagereveal', (ev) => datang(ev.viewTransition)); else datang();
  ['pageswap', 'pagehide'].forEach((n) => addEventListener(n, () => sesi.simpan('dari', iniHalaman)));

  /* ---------- keterangan (ikon tanda seru) ---------- */
  let gelembung = null, pemilik = null, tetap = false, asal = null;
  const tutupInfo = () => {
    if (!pemilik) return;
    pemilik.setAttribute('aria-expanded', 'false'); pemilik.removeAttribute('aria-describedby');
    pemilik = null; tetap = false; gelembung.hidden = true;
  };
  const letakInfo = () => {
    gelembung.style.left = gelembung.style.top = '0';
    const r = asal = pemilik.getBoundingClientRect(), g = gelembung.getBoundingClientRect(), lebar = akar.clientWidth;
    const tengah = r.left + r.width / 2, kiri = Math.max(12, Math.min(tengah - 44, lebar - g.width - 12));
    const atas = r.bottom + 12 + g.height > innerHeight - 8 && r.top - 12 - g.height > 8;
    gelembung.classList.toggle('atasnya', atas);
    gelembung.style.left = `${kiri}px`;
    gelembung.style.top = `${atas ? r.top - 12 - g.height : r.bottom + 12}px`;
    gelembung.style.setProperty('--x', `${tengah - kiri}px`);
    return atas;
  };
  const bukaInfo = (x) => {
    tutupInfo();
    if (!gelembung) { gelembung = el('div', 'gelembung'); gelembung.id = 'keterangan'; gelembung.setAttribute('role', 'tooltip'); document.body.append(gelembung); }
    pemilik = x;
    gelembung.replaceChildren(el('b', '', x.getAttribute('aria-label').replace('Keterangan ', '')), el('span', '', x.dataset.info));
    gelembung.hidden = false;
    const atas = letakInfo();
    x.setAttribute('aria-expanded', 'true'); x.setAttribute('aria-describedby', 'keterangan');
    gerak(gelembung, { opacity: 0, transform: `translateY(${atas ? 6 : -6}px)` }, 180);
  };
  if ($('.info')) {
    addEventListener('click', (ev) => {
      const x = ev.target.closest?.('.info');
      if (!x) return tutupInfo();
      ev.preventDefault();
      if (pemilik === x && tetap) return tutupInfo();
      if (pemilik !== x) bukaInfo(x); else letakInfo();
      tetap = true;
    });
    document.addEventListener('pointerover', (ev) => { const x = ev.pointerType === 'mouse' && ev.target.closest('.info'); if (x && pemilik !== x && !tetap) bukaInfo(x); });
    document.addEventListener('pointerout', (ev) => { if (pemilik && !tetap && ev.target.closest('.info') === pemilik && !pemilik.contains(ev.relatedTarget)) tutupInfo(); });
    addEventListener('keydown', (ev) => { if (ev.key === 'Escape') tutupInfo(); });
    addEventListener('scroll', () => {
      if (!pemilik) return;
      const r = pemilik.getBoundingClientRect();
      if (Math.abs(r.top - asal.top) + Math.abs(r.left - asal.left) > 4) tutupInfo();
    }, { passive: true, capture: true });
    addEventListener('resize', tutupInfo);
  }

  /* ---------- pesan singkat di bawah layar ---------- */
  let waktu;
  const roti = (teks) => {
    $('.roti')?.remove();
    const r = el('p', 'roti', teks);
    r.setAttribute('role', 'status');
    document.body.append(r);
    clearTimeout(waktu);
    waktu = setTimeout(() => r.remove(), 3200);
  };
  const dariServer = $('p.roti');
  if (dariServer) { document.body.append(dariServer); waktu = setTimeout(() => dariServer.remove(), 3200); }

  /* ---------- daftar panjang: data-hal = banyak baris per halaman ---------- */
  // Baris yang tidak lolos pencarian ditandai x.luput, jadi nomor halamannya mengikuti hasil pencarian.
  const susunHal = (k) => {
    const per = Number(k.dataset.hal), baris = [...k.children].filter((x) => !x.luput);
    const banyak = Math.max(1, Math.ceil(baris.length / per)), h = k.hal = Math.min(Math.max(1, k.hal || 1), banyak);
    [...k.children].forEach((x) => { x.hidden = true; });
    baris.slice((h - 1) * per, h * per).forEach((x) => { x.hidden = false; });
    const dasar = k.closest('table') || k;
    let nav = dasar.nextElementSibling;
    if (!nav?.matches('.hal')) { nav = el('nav', 'hal'); nav.setAttribute('aria-label', 'Halaman'); nav.kotak = k; dasar.after(nav); }
    nav.hidden = banyak === 1;
    if (nav.hidden) { nav.replaceChildren(); return; }
    const tombol = (isi, ke, nama) => { const b = el('button', '', isi); b.type = 'button'; b.dataset.ke = ke; b.setAttribute('aria-label', nama); return b; };
    const dekat = h === 1 || h === banyak ? 2 : 1;
    const nomor = Array.from({ length: banyak }, (_, i) => i + 1).filter((i) => banyak < 6 || i === 1 || i === banyak || Math.abs(i - h) <= dekat);
    const isi = [];
    nomor.forEach((i, j) => {
      if (j && i - nomor[j - 1] > 1) isi.push(el('i', '', '…'));
      const b = tombol(i, i, `Halaman ${i}`);
      if (i === h) b.setAttribute('aria-current', 'page');
      isi.push(b);
    });
    const mundur = tombol('‹', h - 1, 'Halaman sebelumnya'), maju = tombol('›', h + 1, 'Halaman berikutnya');
    mundur.disabled = h === 1; maju.disabled = h === banyak;
    const deret = el('div');
    deret.append(mundur, ...isi, maju);
    nav.replaceChildren(el('p', '', `${(h - 1) * per + 1}–${Math.min(h * per, baris.length)} dari ${baris.length}`), deret);
  };
  $$('[data-hal]').forEach(susunHal);
  addEventListener('click', (ev) => {
    const b = ev.target.closest?.('.hal button');
    if (!b) return;
    const nav = b.closest('.hal'), k = nav.kotak;
    tiba(); k.hal = Number(b.dataset.ke); susunHal(k);
    $('[aria-current]', nav)?.focus({ preventScroll: true });
    [...k.children].filter((x) => !x.hidden).forEach((x) => gerak(x, { opacity: 0 }, 240));
    const atas = k.closest('.kartu,.dk') || k;
    if (atas.getBoundingClientRect().top < 0) atas.scrollIntoView({ block: 'start', behavior: diam ? 'auto' : 'smooth' });
  });

  /* ---------- mencari dan menyaring daftar di halaman ini ---------- */
  // Dalam satu .saring: [data-cari="#daftar > li"] mencari teks, [data-pilah="#daftar > li"] menyaring menurut data-jenis baris.
  const saring = (x) => {
    const a = x.closest('.saring') || x.closest('section,main');
    const c = $('[data-cari]', a), p = $('[data-pilah]', a);
    const baris = $$(c?.dataset.cari || p.dataset.pilah), k = baris[0]?.closest('[data-hal]');
    const kata = (c?.value || '').toLowerCase().trim(), jenis = (p && $('[aria-pressed=true]', p)?.dataset.saring) || '';
    const dulu = new Map(baris.filter((b) => !b.hidden).map((b) => [b, b.getBoundingClientRect()]));
    let ada = 0;
    tiba();
    baris.forEach((b) => {
      const cocok = b.textContent.toLowerCase().includes(kata) && (!jenis || ` ${b.dataset.jenis} `.includes(` ${jenis} `));
      b.luput = !cocok; ada += cocok;
      if (!k) b.hidden = !cocok;
    });
    if (k) { k.hal = 1; susunHal(k); }
    const kosong = $('[data-kosong]', a.parentElement);
    if (kosong) kosong.hidden = ada > 0;
    baris.filter((b) => !b.hidden).forEach((b) => {
      const s = dulu.get(b), z = b.getBoundingClientRect();
      if (!s) gerak(b, { opacity: 0, transform: 'translateY(12px)' });
      else if (s.left !== z.left || s.top !== z.top) gerak(b, { transform: `translate(${s.left - z.left}px,${s.top - z.top}px)` });
    });
  };
  addEventListener('input', (ev) => { if (ev.target.matches?.('[data-cari]')) saring(ev.target); });

  /* ---------- tab di satu halaman: isi lama memudar, lalu isi yang dipilih muncul ---------- */
  const bukaTab = (b) => {
    const tab = $$('[role=tab]', b.parentElement), panel = tab.map((t) => document.getElementById(t.getAttribute('aria-controls')));
    const lama = panel.find((x) => !x.hidden), baru = panel[tab.indexOf(b)], bar = b.parentElement;
    tab.forEach((t) => { t.setAttribute('aria-selected', t === b); t.tabIndex = t === b ? 0 : -1; });
    const ganti = () => { panel.forEach((x) => { x.hidden = x !== baru; }); gerak(baru, { opacity: 0 }, 260); };
    bar.pudar?.cancel(); bar.pudar = null;
    if (lama === baru) return;
    tiba();
    if (diam || !lama) { ganti(); return; }
    const a = bar.pudar = lama.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120, easing: 'ease-in', fill: 'forwards' });
    a.onfinish = () => { if (bar.pudar !== a) return; bar.pudar = null; ganti(); a.cancel(); };
  };
  // Alamat berakhiran #id panel langsung membuka tab itu.
  const dituju = document.getElementById(location.hash.slice(1));
  if (dituju?.matches('[role=tabpanel]')) {
    const b = $(`[aria-controls="${dituju.id}"]`);
    $$('[role=tab]', b.parentElement).forEach((t) => { const ya = t === b; t.setAttribute('aria-selected', ya); document.getElementById(t.getAttribute('aria-controls')).hidden = !ya; });
  }
  addEventListener('hashchange', () => { const b = location.hash && $(`[aria-controls="${CSS.escape(location.hash.slice(1))}"]`); if (b) { bukaTab(b); scrollTo(0, 0); } });
  if (!diam) addEventListener('click', (ev) => {
    const b = ev.target.closest?.('.pilah button'), lama = b && $('[aria-pressed=true],[aria-selected=true]', b.parentElement);
    if (!lama || lama === b) return;
    const a = lama.getBoundingClientRect(), z = b.getBoundingClientRect();
    b.animate([{ transform: `translateX(${a.left - z.left}px) scaleX(${a.width / z.width})` }, { transform: 'none' }], { pseudoElement: '::before', duration: 300, easing: LUNAK });
  }, true);
  addEventListener('keydown', (ev) => {
    const t = ev.target.closest?.('[role=tab]'), arah = { ArrowRight: 1, ArrowLeft: -1 }[ev.key];
    if (!t || !arah) return;
    const u = $$('[role=tab]', t.parentElement), n = u[(u.indexOf(t) + arah + u.length) % u.length];
    n.focus(); n.click(); ev.preventDefault(); ev.stopPropagation();
  });

  // Menutup laci menghentikan video di dalamnya.
  $$('dialog.laci').forEach((d) => d.addEventListener('close', () => {
    $$('video', d).forEach((v) => v.pause());
    $$('iframe', d).forEach((f) => { f.src = f.src; });
  }));

  /* ---------- klik umum ---------- */
  const salin = (teks) => {
    const ok = () => roti('Tersalin');
    if (navigator.clipboard) navigator.clipboard.writeText(teks).then(ok, () => roti(teks)); else roti(teks);
  };
  document.addEventListener('click', (ev) => {
    const c = (s) => ev.target.closest(s);
    let x;
    if ((x = c('[role=tab]'))) bukaTab(x);
    if ((x = c('[data-pilah] button'))) { $$('button', x.parentElement).forEach((b) => b.setAttribute('aria-pressed', b === x)); saring(x); }
    if ((x = c('[data-laci]'))) document.getElementById(x.dataset.laci).showModal();
    if (c('[data-tutup]') || ev.target.matches('dialog.laci')) ev.target.closest('dialog').close();
    // "Balas" di satu balasan: menyebut nama orangnya di kotak balas.
    if ((x = c('[data-balas]'))) {
      const k = $('#balas textarea');
      if (!k.value.trim()) k.value = `@${x.dataset.balas} `;
      k.focus(); k.setSelectionRange(k.value.length, k.value.length);
    }
    if ((x = c('[data-kode]'))) salin(x.dataset.kode);
    if ((x = c('[data-salin-kode]'))) salin($('pre', x.parentElement).textContent.trim());
    // Yang terkunci tidak membuka halaman, cukup memberi tahu sebabnya.
    if ((x = c('[data-s=kunci] > a, a[aria-disabled=true], .rak > .kunci'))) {
      ev.preventDefault();
      roti(x.closest('[data-alasan]')?.dataset.alasan || 'Selesaikan langkah sebelumnya untuk melanjutkan');
    }
  });
  /* ---------- sakelar yang langsung menyimpan ---------- */
  // Dibalik seketika, lalu disimpan di belakang. Bila gagal, sakelarnya kembali ke posisi semula.
  const balik = (s, nyala) => { s.setAttribute('aria-checked', nyala); $('span', s).textContent = s.dataset.teks.split('|')[nyala ? 0 : 1]; };
  const kirimDiam = async (f) => {
    const r = await fetch(f.action, { method: 'POST', body: new FormData(f), credentials: 'same-origin' });
    const h = new DOMParser().parseFromString(await r.text(), 'text/html'), salah = $('.pesan--galat:not([hidden])', h);
    if (!r.ok || salah) throw new Error(salah?.textContent.trim());
    roti($('p.roti', h)?.textContent.trim() || 'Tersimpan');
    return h;
  };
  const simpanSakelar = async (f, s) => {
    const nyala = s.getAttribute('aria-checked') !== 'true';
    const tunggu = kirimDiam(f);
    tiba(); balik(s, nyala);
    const h = await tunggu.catch((e) => { balik(s, !nyala); throw e; });
    const baru = $$('form[data-saklar]', h).find((x) => x.dataset.saklar === f.dataset.saklar);
    if (!baru) { location.reload(); return; }
    $$('input[type=hidden]', f).forEach((x) => { const y = $(`input[name="${x.name}"]`, baru); if (y) x.value = y.value; });
    balik(s, $('.saklar', baru).getAttribute('aria-checked') === 'true');
  };
  // data-saklar: sakelar. data-diam: formulir kecil (durasi, link video) yang disimpan tanpa memuat ulang halaman.
  document.addEventListener('submit', async (ev) => {
    const f = ev.target, sakelar = f.matches('form[data-saklar]');
    if (!sakelar && !f.matches('form[data-diam]')) return;
    ev.preventDefault();
    if (f.sibuk) return;
    f.sibuk = true;
    const isian = $$('input:not([type=hidden])', f);
    try {
      if (sakelar) await simpanSakelar(f, $('.saklar', f));
      else { await kirimDiam(f); isian.forEach((x) => { x.defaultValue = x.value; }); }
    } catch (e) {
      isian.forEach((x) => { x.value = x.defaultValue; });
      roti(e.message && !(e instanceof TypeError) ? e.message : 'Belum tersimpan. Coba lagi.');
    }
    f.sibuk = false;
  });
  // Pilihan yang langsung berlaku (kelas, modul): kirim formulirnya begitu diganti.
  document.addEventListener('change', (ev) => {
    const x = ev.target;
    if (x.matches('[data-langsung] select,[data-langsung] input,[data-diam] input')) x.form.requestSubmit();
    if (x.matches('[data-nama-berkas]') && x.files[0]) $('b', x.parentElement).textContent = x.files[0].name;
  });
  // Impor soal: langsung terlihat berapa soal yang siap dan baris mana yang belum lengkap.
  $('[data-impor] textarea')?.addEventListener('input', (ev) => {
    const u = ev.target.value.split('\n').map((t, i) => [t, i + 1]).filter(([t]) => t.trim()), kurang = u.find(([t]) => t.split(t.includes('\t') ? '\t' : '|').length < 5), o = $('output', ev.target.form);
    o.textContent = !u.length ? '' : kurang ? `Baris ${kurang[1]} belum lengkap` : `${u.length} soal siap`;
    o.className = kurang ? 'salah' : '';
  });

  window.MIKRO = Object.assign(window.MIKRO || {}, { roti, gerak, tiba, susunHal });
})();
