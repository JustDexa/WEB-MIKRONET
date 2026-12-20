// Kalkulator IP (semua hitungan di peramban): bit jaringan berwarna, lalu hasilnya.
(() => {
  const $ = (id) => document.getElementById(id);
  const ip = $('sn-ip'), cidr = $('sn-cidr'), hasil = $('sn-hasil'), galat = $('sn-galat'), bit = $('sn-bit');
  if (!ip) return;
  const keAngka = (s) => {
    const p = s.trim().split('.');
    if (p.length !== 4 || !p.every((x) => /^\d{1,3}$/.test(x) && Number(x) <= 255)) return null;
    return p.reduce((n, x) => n * 256 + Number(x), 0);
  };
  const teks = (n) => [24, 16, 8, 0].map((g) => (n >>> g) & 255).join('.');
  const kelas = (a) => { const o = a >>> 24; return o < 128 ? 'A' : o < 192 ? 'B' : o < 224 ? 'C' : o < 240 ? 'D (multicast)' : 'E'; };
  const hitung = () => {
    const a = keAngka(ip.value), c = /^\d{1,2}$/.test(cidr.value.trim()) ? Number(cidr.value) : -1;
    hasil.replaceChildren(); bit.replaceChildren();
    galat.textContent = a === null ? 'Alamat IP belum benar, contoh 192.168.10.37' : c < 0 || c > 32 ? 'Prefix harus 0 sampai 32' : '';
    if (galat.textContent) return;
    const mask = c === 0 ? 0 : (0xFFFFFFFF << (32 - c)) >>> 0, net = (a & mask) >>> 0, bc = (net | (~mask >>> 0)) >>> 0;
    const host = c === 32 ? 1 : c === 31 ? 2 : 2 ** (32 - c) - 2;
    [...a.toString(2).padStart(32, '0')].forEach((x, i) => { const b = document.createElement('i'); b.textContent = x; if (i < c) b.className = 'net'; bit.append(b); });
    [['Alamat jaringan', teks(net)], ['Broadcast', teks(bc)], ['Subnet mask', teks(mask)], ['Host pertama', teks(c >= 31 ? net : net + 1)], ['Host terakhir', teks(c >= 31 ? bc : bc - 1)],
      ['Jumlah host', host.toLocaleString('id-ID')], ['Wildcard mask', teks(~mask >>> 0)], ['Besar blok', (2 ** (32 - c)).toLocaleString('id-ID')], ['Kelas', kelas(a)]].forEach(([k, v]) => {
      const d = document.createElement('div'), dt = document.createElement('dt'), dd = document.createElement('dd');
      dt.textContent = k; dd.textContent = v; dd.className = 'mono'; d.append(dt, dd); hasil.append(d);
    });
  };
  [ip, cidr].forEach((x) => x.addEventListener('input', hitung));
  ip.form.addEventListener('submit', (ev) => ev.preventDefault());
  hitung();
})();
