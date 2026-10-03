// Kalkulator subnetting IPv4 (semua hitungan di browser).
(function () {
  'use strict';
  var ip = document.getElementById('sn-ip'), cidr = document.getElementById('sn-cidr'), out = document.getElementById('sn-hasil'), galat = document.getElementById('sn-galat');
  if (!ip) return;
  function ke32(s) {
    var p = s.trim().split('.');
    if (p.length !== 4) return null;
    var n = 0;
    for (var i = 0; i < 4; i++) { if (!/^\d{1,3}$/.test(p[i]) || +p[i] > 255) return null; n = n * 256 + (+p[i]); }
    return n;
  }
  function teks(n) { return [n >>> 24 & 255, n >>> 16 & 255, n >>> 8 & 255, n & 255].join('.'); }
  function biner(n) { return [n >>> 24 & 255, n >>> 16 & 255, n >>> 8 & 255, n & 255].map(function (b) { return ('00000000' + b.toString(2)).slice(-8); }).join('.'); }
  function kelas(a) { var o = a >>> 24; return o < 128 ? 'A' : o < 192 ? 'B' : o < 224 ? 'C' : o < 240 ? 'D (multicast)' : 'E'; }
  function hitung() {
    var a = ke32(ip.value), c = parseInt(cidr.value.replace('/', ''), 10);
    out.innerHTML = ''; galat.textContent = ''; galat.className = 'cek-kode';
    if (a === null) { galat.textContent = 'Alamat IP belum benar (contoh: 192.168.10.37).'; galat.className = 'cek-kode no'; return; }
    if (!(c >= 0 && c <= 32)) { galat.textContent = 'Prefix harus antara 0 dan 32.'; galat.className = 'cek-kode no'; return; }
    var mask = c === 0 ? 0 : (0xFFFFFFFF << (32 - c)) >>> 0;
    var net = (a & mask) >>> 0, bc = (net | (~mask >>> 0)) >>> 0;
    var jumlah = Math.pow(2, 32 - c), host = c >= 31 ? (c === 31 ? 2 : 1) : jumlah - 2;
    var pertama = c >= 31 ? net : net + 1, terakhir = c >= 31 ? bc : bc - 1;
    var baris = [['Alamat jaringan', teks(net)], ['Broadcast', teks(bc)], ['Subnet mask', teks(mask)], ['Wildcard mask', teks(~mask >>> 0)],
      ['Host pertama', teks(pertama)], ['Host terakhir', teks(terakhir)], ['Jumlah host valid', String(host)], ['Kelas IP (awal)', kelas(a)],
      ['IP dalam biner', biner(a)], ['Mask dalam biner', biner(mask)]];
    baris.forEach(function (b) {
      var d = document.createElement('div'), s = document.createElement('small'), v = document.createElement('b');
      s.textContent = b[0]; v.textContent = b[1]; d.appendChild(s); d.appendChild(v); out.appendChild(d);
    });
  }
  ip.addEventListener('input', hitung); cidr.addEventListener('input', hitung); hitung();
})();
