<?php
// Potongan tampilan kecil yang dipakai berulang di halaman dalam: chip, batang kemajuan, inisial, sampul modul, gambar jaringan, ikon keterangan.
// Semua teks yang masuk ke sini di-escape di dalam fungsinya, jadi tampilan boleh langsung mencetak hasilnya.

/** Label kecil berwarna. Warna: '' (biru), 'hijau', 'kuning', 'merah', 'abu'. */
function chip(string $teks, string $warna = '', string $atribut = ''): string
{
    return '<span class="chip' . ($warna ? ' chip--' . $warna : '') . '"' . ($atribut ? ' ' . $atribut : '') . '>' . e($teks) . '</span>';
}

/** Batang kemajuan $n dari $dari. */
function batang(int|float $n, int|float $dari, string $kelas = ''): string
{
    $persen = $dari > 0 ? max(0, min(100, round($n / $dari * 100, 1))) : 0;
    return '<span class="bar' . ($kelas ? ' ' . $kelas : '') . '" role="img" aria-label="' . e($n . ' dari ' . $dari) . '"><i style="width:' . $persen . '%"></i></span>';
}

/** Batang putih-kuning di kartu angka berwarna. $kkm menambah garis batas. */
function ukur(int|float $persen, ?int $kkm = null): string
{
    return '<span class="ukur" style="--n:' . max(0, min(100, $persen)) . '%' . ($kkm ? ';--kkm:' . $kkm . '%' : '') . '"' . ($kkm ? ' data-kkm="KKM ' . $kkm . '"' : '') . '></span>';
}

/** Deretan kotak kecil: $n terisi dari $dari. */
function ruas_angka(int $n, int $dari): string
{
    $s = '';
    for ($i = 0; $i < min($dari, 20); $i++) {
        $s .= $i < $n ? '<i class="isi"></i>' : '<i></i>';
    }
    return '<span class="ruas-angka">' . $s . '</span>';
}

/** Lingkaran inisial (huruf pertama dari dua kata pertama). */
function muka(string $nama, string $kelas = ''): string
{
    $kata = preg_split('/\s+/u', trim($nama), -1, PREG_SPLIT_NO_EMPTY) ?: ['?'];
    $huruf = implode('', array_map(fn($k) => mb_substr($k, 0, 1), array_slice($kata, 0, 2)));
    return '<i class="muka' . ($kelas ? ' ' . $kelas : '') . '" aria-hidden="true">' . e(mb_strtoupper($huruf)) . '</i>';
}

function petak_ikon(string $ikon, string $kelas = ''): string
{
    return '<i class="petak-ikon' . ($kelas ? ' ' . $kelas : '') . '">' . icon($ikon, 20) . '</i>';
}

/** Tombol bulat bertanda seru berisi keterangan singkat (teksnya di keterangan.php). Kosong bila kuncinya tidak ada. */
function info(string $kunci): string
{
    static $ket = null;
    $ket ??= require ROOT . '/app/Core/keterangan.php';
    if (!isset($ket[$kunci])) {
        return '';
    }
    [$judul, $teks] = $ket[$kunci];
    return '<button type="button" class="info" aria-expanded="false" aria-label="Keterangan ' . e($judul) . '" data-info="' . e($teks) . '">' . icon('info', 18) . '</button>';
}

/** Gambar sampul modul. Modul buatan guru yang belum punya gambar memakai gambar jaringan. */
function sampul(?int $nomor, string $atribut = ''): string
{
    if ($nomor && is_file(ROOT . '/public/assets/img/sampul/' . $nomor . '.webp')) {
        return '<img src="' . e(asset('img/sampul/' . $nomor . '.webp')) . '" alt="" width="1280" height="880"' . ($atribut ? ' ' . $atribut : '') . '>';
    }
    return gambar_jaringan();
}

/** Garis dan titik jaringan di atas bidang biru (menu samping, kartu lanjut belajar). Garis "kirim" dilewati titik data. */
function gambar_jaringan(): string
{
    static $s = null;
    if ($s !== null) {
        return $s;
    }
    $titik = [[36, 312, 5], [120, 168, 7, 1], [216, 288, 5], [300, 104, 9, 1], [396, 248, 6], [480, 88, 7], [558, 220, 6, 1], [348, 368, 4], [180, 40, 4], [504, 344, 4]];
    $garis = [[0, 1], [1, 2], [1, 3], [2, 4], [3, 4], [3, 5], [4, 6], [5, 6], [2, 7], [4, 7], [8, 3], [8, 1], [6, 9], [4, 9]];
    $s = '<div class="jar" aria-hidden="true"><svg viewBox="0 0 600 400" preserveAspectRatio="xMidYMid slice">';
    foreach ($garis as [$a, $b]) {
        $s .= sprintf('<line x1="%d" y1="%d" x2="%d" y2="%d"/>', $titik[$a][0], $titik[$a][1], $titik[$b][0], $titik[$b][1]);
    }
    foreach ($titik as $t) {
        $nyala = isset($t[3]);
        $s .= ($nyala ? sprintf('<circle class="pendar" cx="%d" cy="%d" r="%.1F"/>', $t[0], $t[1], $t[2] * 2.2) : '') . sprintf('<circle%s cx="%d" cy="%d" r="%d"/>', $nyala ? ' class="nyala"' : '', $t[0], $t[1], $t[2]);
    }
    $jalur = implode('L', array_map(fn($k) => $titik[$k][0] . ',' . $titik[$k][1], [2, 1, 3, 4, 6, 9]));
    return $s .= '<path class="kirim" d="M' . $jalur . '"/></svg></div>';
}

/** Latar semua halaman: jaringan samar dengan titik data yang berjalan di kabelnya (gerak.css dan gerak.js). */
function latar(): string
{
    $n = ['a' => [60, 640], 'b' => [210, 470], 'c' => [330, 720], 'd' => [470, 560, 1], 'e' => [610, 780], 'f' => [700, 610], 'g' => [860, 700], 'h' => [960, 500], 'i' => [1080, 640], 'j' => [1200, 420, 1],
        'k' => [1340, 540], 'l' => [1290, 760], 'm' => [1120, 830], 'n' => [1010, 300], 'o' => [1180, 180], 'p' => [1376, 64, 1], 'q' => [880, 130], 'r' => [1370, 300], 's' => [520, 870], 'u' => [760, 860]];
    $s = '<div class="latar" aria-hidden="true"><div><svg viewBox="0 0 1400 900">';
    foreach (explode(' ', 'ab ac bd cd cs de df ef eu fg fh gh gi gu hi hn ij im il jk jn kl lm no nq op oj pr rj rk mu su') as $g) {
        $s .= sprintf('<line x1="%d" y1="%d" x2="%d" y2="%d"/>', $n[$g[0]][0], $n[$g[0]][1], $n[$g[1]][0], $n[$g[1]][1]);
    }
    foreach ($n as $t) {
        $s .= isset($t[2]) ? sprintf('<circle class="pendar" cx="%d" cy="%d" r="17"/><circle class="inti" cx="%1$d" cy="%2$d" r="7"/>', $t[0], $t[1]) : sprintf('<circle cx="%d" cy="%d" r="5"/>', $t[0], $t[1]);
    }
    $s .= '</svg>';
    foreach (['dfhnop', 'ligfe', 'qnjkl', 'prjimu'] as $i => $rute) {
        $s .= '<i' . ($i === 3 ? ' class="emas"' : '') . ' data-rute="' . implode(' ', array_map(fn($h) => $n[$h][0] . ',' . $n[$h][1], str_split($rute))) . '"></i>';
    }
    return $s . '</div></div>';
}

/** Isi kaki halaman, sama di semua halaman. */
function isi_kaki(): string
{
    return '<span>Program Hibah Pembelajaran Berdampak · Kampus Mengajar · Universitas Sebelas Maret 2026</span><span>MBKM SMKN 1 Sawit</span>';
}

/** Baris daftar: ikon atau inisial, judul, keterangan, lalu isi ujung kanan ($ujung berupa HTML). */
function baris(string $depan, string $judul, string $ket = '', string $ujung = '', ?string $href = null): string
{
    $tanda = preg_match('/^[a-z]+$/', $depan) ? petak_ikon($depan) : ($depan !== '' ? muka($depan) : '');
    [$buka, $tutup] = $href !== null ? ['<a href="' . e(url($href)) . '">', '</a>'] : ['<div>', '</div>'];
    return '<li>' . $buka . $tanda . '<span><b>' . e($judul) . '</b>' . ($ket !== '' ? '<small>' . e($ket) . '</small>' : '') . '</span><em>' . $ujung . '</em>' . $tutup . '</li>';
}

/** Sakelar nyala/mati berupa tombol kirim formulir. $teks = [saat nyala, saat mati]. */
function saklar(string $nama, bool $nyala, array $teks = ['Dibuka', 'Ditutup'], string $atribut = ''): string
{
    return '<button class="saklar" role="switch" aria-checked="' . ($nyala ? 'true' : 'false') . '" aria-label="' . e($nama) . '" data-teks="' . e(implode('|', $teks)) . '"' . ($atribut ? ' ' . $atribut : '') . '><i></i><span>' . e($teks[$nyala ? 0 : 1]) . '</span></button>';
}

/** Kotak "belum ada apa-apa". */
function sepi(string $ikon, string $teks, string $kelas = ''): string
{
    return '<div class="sepi' . ($kelas ? ' ' . $kelas : '') . '">' . icon($ikon, 26) . '<b>' . e($teks) . '</b></div>';
}

/** Warna chip untuk status nilai modul (kunci Nilai::STATUS). */
function chip_status_nilai(string $status): string
{
    $peta = ['belum' => ['Belum lengkap', 'abu'], 'tuntas' => ['Tuntas', 'hijau'], 'tuntas_remidi' => ['Tuntas remidi', 'hijau'], 'remidi' => ['Perlu remidi', 'merah'], 'menunggu' => ['Remidi menunggu', 'kuning'], 'belum_tuntas' => ['Belum tuntas', 'merah']];
    [$teks, $warna] = $peta[$status] ?? [$status, 'abu'];
    return chip($teks, $warna);
}

/** Nomor halaman untuk daftar yang dipotong di server. $alamat menerima nomor halaman dan mengembalikan alamatnya. */
function nomor_halaman(int $hal, int $total, int $per, callable $alamat): string
{
    $banyak = (int) ceil($total / $per);
    if ($banyak < 2) {
        return '';
    }
    $hal = max(1, min($hal, $banyak));
    $tombol = fn(int $ke, string $isi, string $nama, bool $mati = false, bool $kini = false) => $mati
        ? '<span class="mati" aria-hidden="true">' . $isi . '</span>'
        : '<a href="' . e(url($alamat($ke))) . '" aria-label="' . $nama . '"' . ($kini ? ' aria-current="page"' : '') . '>' . $isi . '</a>';
    $isi = $tombol($hal - 1, '‹', 'Halaman sebelumnya', $hal === 1);
    $lalu = 0;
    for ($i = 1; $i <= $banyak; $i++) {
        if ($banyak > 5 && $i > 1 && $i < $banyak && abs($i - $hal) > 1) {
            continue;
        }
        $isi .= ($i - $lalu > 1 ? '<i>…</i>' : '') . $tombol($i, (string) $i, 'Halaman ' . $i, false, $i === $hal);
        $lalu = $i;
    }
    $isi .= $tombol($hal + 1, '›', 'Halaman berikutnya', $hal === $banyak);
    return '<nav class="hal" aria-label="Halaman"><p>' . (($hal - 1) * $per + 1) . '–' . min($hal * $per, $total) . ' dari ' . $total . '</p><div>' . $isi . '</div></nav>';
}

/** Kartu angka berwarna. Tiap kartu: [label, nilai, ikon, bawah, kelas, alamat]. Label, nilai, dan bawah berupa HTML. */
function kartu_angka(array $kartu): string
{
    $s = '<ul class="angka">';
    foreach ($kartu as $k) {
        [$label, $nilai, $ikon, $bawah, $kelas, $href] = $k + [3 => '', 4 => '', 5 => ''];
        $s .= '<li' . ($kelas !== '' ? ' class="' . $kelas . '"' : '') . '>' . icon($ikon, 132) . '<small>' . $label . '</small><b>' . $nilai . '</b>' . $bawah
            . ($href !== '' ? '<a href="' . e(url($href)) . '" aria-label="' . e(trim(strip_tags($label))) . '"></a>' : '') . '</li>';
    }
    return $s . '</ul>';
}

/** Bilah tab di satu halaman. $tab: [nama, ikon, jumlah]. Panelnya dibuka dengan buka_panel() memakai $id yang sama. */
function bilah_tab(string $id, array $tab, int $buka = 0, string $label = ''): string
{
    $s = '<div class="pilah" role="tablist"' . ($label !== '' ? ' aria-label="' . e($label) . '"' : '') . '>';
    foreach ($tab as $i => $t) {
        [$nama, $ikon, $jumlah] = $t + [1 => '', 2 => null];
        $s .= '<button type="button" role="tab" id="' . $id . 't' . $i . '" aria-controls="' . $id . $i . '" aria-selected="' . ($i === $buka ? 'true' : 'false') . '"' . ($i === $buka ? '' : ' tabindex="-1"') . '>'
            . ($ikon !== '' ? icon($ikon, 18) : '') . '<span>' . e($nama) . '</span>' . ($jumlah !== null ? '<em>' . e((string) $jumlah) . '</em>' : '') . '</button>';
    }
    return $s . '</div>';
}

function buka_panel(string $id, int $i, int $buka = 0, string $kelas = ''): string
{
    return '<section role="tabpanel" id="' . $id . $i . '" aria-labelledby="' . $id . 't' . $i . '"' . ($kelas !== '' ? ' class="' . $kelas . '"' : '') . ($i === $buka ? '' : ' hidden') . '>';
}

/** Tombol penyaring daftar di halaman. $opsi: jenis => [nama, ikon, jumlah]; jenis '' berarti semua. */
function pilah_jenis(string $target, array $opsi): string
{
    $s = '<div class="pilah" role="group" aria-label="Saring" data-pilah="' . e($target) . '">';
    $i = 0;
    foreach ($opsi as $jenis => $o) {
        [$nama, $ikon, $jumlah] = $o + [1 => '', 2 => null];
        $s .= '<button type="button" data-saring="' . e((string) $jenis) . '" aria-pressed="' . ($i++ ? 'false' : 'true') . '">' . ($ikon !== '' ? icon($ikon, 18) : '') . '<span>' . e($nama) . '</span>' . ($jumlah !== null ? '<em>' . (int) $jumlah . '</em>' : '') . '</button>';
    }
    return $s . '</div>';
}

/** Kotak cari untuk daftar di halaman yang sama. */
function cari_daftar(string $target, string $teks = 'Cari nama'): string
{
    return '<label class="cari">' . icon('cari', 18) . '<input type="search" placeholder="' . e($teks) . '" aria-label="' . e($teks) . '" autocomplete="off" data-cari="' . e($target) . '"></label>';
}

/** Kotak pilihan. $opsi: nilai => teks. */
function kotak_pilih(string $nama, string $label, array $opsi, string|int|null $kini = null, string $atribut = ''): string
{
    $s = '<select class="pilih" name="' . e($nama) . '" aria-label="' . e($label) . '"' . ($atribut !== '' ? ' ' . $atribut : '') . '>';
    foreach ($opsi as $nilai => $teks) {
        $s .= '<option value="' . e((string) $nilai) . '"' . ((string) $nilai === (string) $kini ? ' selected' : '') . '>' . e((string) $teks) . '</option>';
    }
    return $s . '</select>';
}

/** Sakelar yang langsung menyimpan: satu formulir kecil berisi $isian tersembunyi. Tanpa JavaScript tetap jalan sebagai tombol kirim biasa. */
function saklar_form(string $aksi, array $isian, string $nama, bool $nyala, array $teks = ['Dibuka', 'Ditutup']): string
{
    $s = '<form method="post" action="' . e(url($aksi)) . '" data-saklar="' . e($aksi . '|' . $nama) . '">' . csrf_field();
    foreach ($isian as $k => $v) {
        $s .= '<input type="hidden" name="' . e($k) . '" value="' . e((string) $v) . '">';
    }
    return $s . saklar($nama, $nyala, $teks) . '</form>';
}

/** Batang capaian: merah di bawah 60%, kuning sampai 79%, hijau mulai 80%. */
function batang_capaian(int|float $persen, string $warna = ''): string
{
    $n = (int) round($persen);
    return '<span class="bar bar--' . ($warna !== '' ? $warna : ($n < 60 ? 'merah' : ($n < 80 ? 'kuning' : 'hijau'))) . '" role="img" aria-label="' . $n . '%"><i style="width:' . max(0, min(100, $n)) . '%"></i></span>';
}
