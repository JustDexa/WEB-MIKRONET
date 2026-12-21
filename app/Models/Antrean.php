<?php
// Antrean penilaian guru: semua yang sudah dikumpulkan siswa dan belum diberi nilai, dari semua kelasnya sekaligus.
final class Antrean
{
    private const SUMBER = [
        // tabel => [jenis, alamat halaman menilai]
        'lkpd_pengumpulan' => ["'Praktik'", '/guru/penilaian/'],
        'lembar_kerja' => ["'LKPD'", '/guru/lkpd/'],
        'tindak_lanjut' => ['t.jenis', '/guru/tindak/'],
    ];

    /** Yang paling lama menunggu ada di atas. $kelasId = daftar id kelas yang boleh dilihat pengguna. */
    public static function untuk(array $kelasId): array
    {
        $kelasId = array_values(array_map('intval', $kelasId));
        if (!$kelasId) {
            return [];
        }
        $tanda = implode(',', array_fill(0, count($kelasId), '?'));
        $hasil = [];
        foreach (self::SUMBER as $tabel => [$jenis, $alamat]) {
            $baris = DB::semua(
                "SELECT t.id, $jenis AS jenis, t.siswa_id, t.dikumpulkan_pada AS pada, u.nama, k.id AS kelas_id, k.nama AS kelas, m.id AS modul_id, m.nomor, m.judul
                 FROM $tabel t JOIN kelas_anggota a ON a.siswa_id = t.siswa_id JOIN kelas k ON k.id = a.kelas_id JOIN users u ON u.id = t.siswa_id JOIN modul m ON m.id = t.modul_id
                 WHERE a.kelas_id IN ($tanda) AND t.status = 'dikumpulkan' AND t.nilai IS NULL", $kelasId);
            foreach ($baris as $b) {
                $hasil[] = ['jenis' => ucfirst($b['jenis']), 'href' => $alamat . $b['id']] + $b;
            }
        }
        usort($hasil, fn($a, $b) => strcmp((string) $a['pada'], (string) $b['pada']));
        return $hasil;
    }

    public static function jumlah(array $kelasId): int
    {
        return count(self::untuk($kelasId));
    }
}
