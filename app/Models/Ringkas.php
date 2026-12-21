<?php
// Ringkasan satu kelas untuk satu modul: kemajuan langkah tiap siswa, dan angka singkat di beranda guru serta kartu kelas.
final class Ringkas
{
    /** Status 6 langkah tiap siswa di kelas untuk satu modul. */
    public static function kemajuan(array $kelas, array $m): array
    {
        $baris = [];
        foreach (Kelas::anggota((int) $kelas['id']) as $s) {
            $langkah = [];
            foreach (Modul::langkah($m, (int) $s['id']) as $l) {
                $langkah[$l['kunci']] = $l['status'];
            }
            $baris[] = [
                'siswa' => $s, 'langkah' => $langkah,
                'persen' => (int) round(count(array_filter($langkah, fn($x) => $x === 'selesai')) / max(1, count(array_filter($langkah, fn($x) => $x !== 'segera'))) * 100),
                'progres' => Modul::progres((int) $m['id'], (int) $s['id']), 'lembar' => Lembar::ambil((int) $m['id'], (int) $s['id']), 'lkpd' => Lkpd::ambil((int) $m['id'], (int) $s['id']),
            ];
        }
        return $baris;
    }

    /**
     * Angka singkat kelas: siswa, selesai (semua langkah), remidi (perlu remidi), tanya (pertanyaan refleksi yang belum dijawab), lemah [topik, persen].
     * Disimpan satu menit di sesi karena menghitungnya membaca data semua siswa. Dihapus begitu ada yang dikirim (lihat Kontroler).
     */
    public static function kelas(array $kelas, array $m): array
    {
        $kunci = $kelas['id'] . '-' . $m['id'];
        $s = $_SESSION['ringkas'][$kunci] ?? null;
        if (is_array($s) && $s['pada'] > time() - 60) {
            return $s['isi'];
        }
        $aturan = Nilai::aturan($kelas);
        $siswa = Kelas::anggota((int) $kelas['id']);
        $isi = ['siswa' => count($siswa), 'selesai' => 0, 'remidi' => 0, 'tanya' => 0, 'lemah' => null];
        $topik = [];
        foreach ($siswa as $x) {
            $uid = (int) $x['id'];
            $langkah = array_filter(Modul::langkah($m, $uid), fn($l) => $l['status'] !== 'segera');
            $isi['selesai'] += $langkah && !array_filter($langkah, fn($l) => $l['status'] !== 'selesai') ? 1 : 0;
            $isi['remidi'] += in_array(Nilai::modul($m, $uid, $aturan)['status'], ['remidi', 'belum_tuntas'], true) ? 1 : 0;
            $r = Modul::refleksi(Modul::progres((int) $m['id'], $uid));
            $isi['tanya'] += self::bertanya($r) && empty($r['jawab']) ? 1 : 0;
            foreach (Nilai::kelemahan($m, $uid)['topik'] as $t => $v) {
                $topik[$t] = [($topik[$t][0] ?? 0) + $v['dapat'], ($topik[$t][1] ?? 0) + $v['maks']];
            }
        }
        foreach ($topik as $t => [$dapat, $maks]) {
            $persen = (int) round($dapat / max(1, $maks) * 100);
            if ($isi['lemah'] === null || $persen < $isi['lemah'][1]) {
                $isi['lemah'] = [(string) $t, $persen];
            }
        }
        $_SESSION['ringkas'][$kunci] = ['pada' => time(), 'isi' => $isi];
        return $isi;
    }

    /** Siswa menulis pertanyaan sungguhan di refleksinya? ("tidak ada", "-", dan sejenisnya bukan pertanyaan.) */
    public static function bertanya(?array $refleksi): bool
    {
        $t = mb_strtolower(trim((string) ($refleksi['tanya'] ?? ''), " \t\n\r.,-!"));
        return $t !== '' && !in_array($t, ['tidak', 'tidak ada', 'tdk ada', 'gak ada', 'ga ada', 'nggak ada', 'belum ada', 'kosong', 'nihil'], true);
    }
}
