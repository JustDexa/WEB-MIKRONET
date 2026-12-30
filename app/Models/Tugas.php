<?php
// Yang harus dikerjakan siswa: langkah modul yang sedang berjalan, pretest atau post-test yang dibuka, dan remidi.
// Dipakai halaman Beranda dan Tugas, serta angka di menu samping.
final class Tugas
{
    private const WAJIB = ['praktikum', 'lkpd', 'lembar', 'refleksi'];
    private static array $cache = [];

    /** Semua modul yang dibuka guru beserta langkah siswa ini. tuntas = semua langkah yang tersedia sudah selesai. */
    public static function modul(int $uid): array
    {
        return self::$cache[$uid] ??= array_map(function ($m) use ($uid) {
            $l = Modul::langkahTampil($m, $uid);
            return ['m' => $m, 'langkah' => $l, 'total' => count($l), 'selesai' => count(array_filter($l, fn($x) => $x['tanda'] === 'selesai')),
                'tuntas' => !array_filter($l, fn($x) => !in_array($x['status'], ['selesai', 'segera'], true))];
        }, Modul::terbit());
    }

    /** Modul pertama yang belum selesai: itulah yang ditawarkan di "Lanjut belajar". */
    public static function kini(int $uid): ?array
    {
        foreach (self::modul($uid) as $x) {
            if (!$x['tuntas']) {
                return $x;
            }
        }
        return null;
    }

    /**
     * Daftar tugas yang belum selesai.
     * - khusus: pretest/post-test yang dibuka dan remidi [judul, ket, href, ikon, aksi]
     * - kini: modul yang sedang dikerjakan + tugas-tugasnya; lain: modul lain yang juga belum selesai [m, sisa]
     */
    public static function belum(int $uid): array
    {
        $khusus = [];
        foreach (Kuis::ringkasanSiswa($uid) as $jenis => $x) {
            if (in_array($x['status'], ['siap', 'berjalan'], true)) {
                $jalan = $x['status'] === 'berjalan';
                $khusus[] = ['judul' => $x['kuis']['judul'], 'ket' => $jalan ? 'Waktunya sedang berjalan' : 'Sudah dibuka oleh guru', 'href' => '/kuis/' . $jenis, 'ikon' => 'edit', 'aksi' => $jalan ? 'Lanjutkan' : 'Mulai'];
            }
        }
        $aturan = Nilai::aturanSiswa($uid);
        $sisa = fn(array $x) => array_values(array_filter($x['langkah'], fn($l) => in_array($l['kunci'], self::WAJIB, true) && !in_array($l['status'], ['selesai', 'segera'], true)));
        $kini = self::kini($uid);
        $lain = [];
        foreach (self::modul($uid) as $x) {
            $n = Nilai::modul($x['m'], $uid, $aturan);
            if ($n['status'] === 'remidi' && $n['adaRemidi']) {
                $khusus[] = ['judul' => 'Remidi Modul ' . $x['m']['nomor'], 'ket' => 'Nilai ' . $n['awal'] . ', KKM ' . $n['kkm'], 'href' => '/modul/' . $x['m']['id'] . '/remidi', 'ikon' => 'award', 'aksi' => $n['remidi'] ? 'Lanjutkan' : 'Kerjakan'];
            }
            if (!$x['tuntas'] && (!$kini || $x['m']['id'] !== $kini['m']['id']) && ($s = count($sisa($x)))) {
                $lain[] = ['m' => $x['m'], 'sisa' => $s];
            }
        }
        $tugas = $kini ? $sisa($kini) : [];
        return ['khusus' => $khusus, 'kini' => $kini, 'tugas' => $tugas, 'lain' => $lain, 'jumlah' => count($khusus) + count($tugas)];
    }

    /** Praktik dan LKPD yang sudah dikumpulkan, terbaru di atas: [m, jenis, nilai|null]. */
    public static function terkumpul(int $uid): array
    {
        $baris = array_merge(
            DB::semua("SELECT modul_id, nilai, dikumpulkan_pada AS pada, 'Pengumpulan' AS jenis FROM lkpd_pengumpulan WHERE siswa_id = ? AND status = 'dikumpulkan'", [$uid]),
            DB::semua("SELECT modul_id, nilai, dikumpulkan_pada AS pada, 'LKPD' AS jenis FROM lembar_kerja WHERE siswa_id = ? AND status = 'dikumpulkan'", [$uid])
        );
        usort($baris, fn($a, $b) => strcmp((string) $b['pada'], (string) $a['pada']));
        $modul = array_column(Modul::semua(), null, 'id');
        return array_values(array_map(fn($b) => ['m' => $modul[$b['modul_id']], 'jenis' => $b['jenis'], 'nilai' => $b['nilai'] === null ? null : (int) $b['nilai']], array_filter($baris, fn($b) => isset($modul[$b['modul_id']]))));
    }
}
