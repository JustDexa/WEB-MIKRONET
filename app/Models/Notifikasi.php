<?php
// Notifikasi untuk aplikasi mobile. Diisi otomatis saat ada kejadian:
//   balasan  - ada balasan di topik diskusi yang kamu tulis, ikuti, atau pernah kamu balas
//   modul    - modul baru diterbitkan
//   tugas    - LKPD sebuah modul dibuka guru untuk kelasmu
//   nilai    - pengumpulan / LKPD / remidi / pengayaan kamu sudah dinilai
// Aplikasi mengambil yang baru lewat GET /api/v1/notifikasi?sejak=<id terakhir>.
final class Notifikasi
{
    public const JENIS = ['balasan', 'modul', 'tugas', 'nilai'];
    public const BATAS = 50;

    /** Kirim satu notifikasi ke banyak pengguna sekaligus. Id ganda dan id kosong dibuang. */
    public static function kirim(array $penggunaIds, string $jenis, string $judul, string $isi, ?string $tautanJenis = null, ?int $tautanId = null): int
    {
        $ids = array_values(array_unique(array_filter(array_map('intval', $penggunaIds))));
        if (!$ids || !in_array($jenis, self::JENIS, true)) {
            return 0;
        }
        $judul = mb_substr(trim($judul), 0, 160);
        $isi = mb_substr(trim(preg_replace('/\s+/', ' ', $isi)), 0, 300);
        DB::transaksi(function () use ($ids, $jenis, $judul, $isi, $tautanJenis, $tautanId) {
            foreach ($ids as $id) {
                DB::jalankan(
                    'INSERT INTO notifikasi (pengguna_id, jenis, judul, isi, tautan_jenis, tautan_id, dibuat_pada) VALUES (?, ?, ?, ?, ?, ?, ?)',
                    [$id, $jenis, $judul, $isi, $tautanJenis, $tautanId, sekarang()]
                );
            }
        });
        return count($ids);
    }

    /** Notifikasi milik pengguna yang id-nya lebih besar dari $sejak, terbaru dulu. */
    public static function daftar(int $uid, int $sejak = 0, int $batas = self::BATAS): array
    {
        $batas = max(1, min(self::BATAS, $batas));
        $baris = DB::semua(
            "SELECT * FROM notifikasi WHERE pengguna_id = ? AND id > ? ORDER BY id DESC LIMIT $batas",
            [$uid, $sejak]
        );
        return array_map(fn($n) => [
            'id' => (int) $n['id'],
            'jenis' => $n['jenis'],
            'judul' => $n['judul'],
            'isi' => $n['isi'],
            'tautan' => $n['tautan_jenis'] ? ['jenis' => $n['tautan_jenis'], 'id' => (int) $n['tautan_id']] : null,
            'dibaca' => $n['dibaca_pada'] !== null,
            'dibuat_pada' => $n['dibuat_pada'],
        ], $baris);
    }

    public static function belumDibaca(int $uid): int
    {
        return (int) DB::nilai('SELECT COUNT(*) FROM notifikasi WHERE pengguna_id = ? AND dibaca_pada IS NULL', [$uid]);
    }

    /** Tandai dibaca: satu id, atau semua bila $id null. Mengembalikan jumlah baris yang berubah. */
    public static function tandaiDibaca(int $uid, ?int $id = null): int
    {
        if ($id !== null) {
            return DB::jalankan('UPDATE notifikasi SET dibaca_pada = ? WHERE pengguna_id = ? AND id = ? AND dibaca_pada IS NULL', [sekarang(), $uid, $id]);
        }
        return DB::jalankan('UPDATE notifikasi SET dibaca_pada = ? WHERE pengguna_id = ? AND dibaca_pada IS NULL', [sekarang(), $uid]);
    }

    public static function milik(int $uid, int $id): bool
    {
        return (bool) DB::nilai('SELECT id FROM notifikasi WHERE id = ? AND pengguna_id = ?', [$id, $uid]);
    }

    // --- penerima ---

    /** Semua siswa yang terdaftar di kelas aktif. */
    public static function semuaSiswa(): array
    {
        return array_column(DB::semua("SELECT u.id FROM users u JOIN kelas_anggota ka ON ka.siswa_id = u.id JOIN kelas k ON k.id = ka.kelas_id WHERE u.peran = 'siswa' AND k.aktif = 1"), 'id');
    }

    public static function siswaKelas(int $kelasId): array
    {
        return array_column(DB::semua("SELECT siswa_id FROM kelas_anggota WHERE kelas_id = ?", [$kelasId]), 'siswa_id');
    }

    /** Orang yang perlu tahu ada balasan baru: penulis topik, pengikut, dan pembalas sebelumnya (kecuali si pembalas). */
    public static function pesertaTopik(int $topikId, int $kecuali): array
    {
        $ids = array_merge(
            array_column(DB::semua('SELECT penulis_id AS id FROM diskusi_topik WHERE id = ?', [$topikId]), 'id'),
            array_column(DB::semua('SELECT pengguna_id AS id FROM diskusi_ikut WHERE topik_id = ?', [$topikId]), 'id'),
            array_column(DB::semua('SELECT DISTINCT penulis_id AS id FROM diskusi_balasan WHERE topik_id = ?', [$topikId]), 'id')
        );
        return array_values(array_diff(array_map('intval', $ids), [$kecuali]));
    }

    // --- pemicu (dipanggil dari model/controller) ---

    public static function balasanBaru(int $topikId, int $penulisId, string $isi): void
    {
        $t = DB::satu('SELECT judul FROM diskusi_topik WHERE id = ?', [$topikId]);
        $nama = (string) DB::nilai('SELECT nama FROM users WHERE id = ?', [$penulisId]);
        if ($t) {
            self::kirim(self::pesertaTopik($topikId, $penulisId), 'balasan', $nama . ' membalas: ' . $t['judul'], $isi, 'diskusi', $topikId);
        }
    }

    /** Kabar modul dibuka. Tidak dikirim ulang dalam sehari, jadi sakelar yang dinyalakan lagi tidak membanjiri siswa. */
    public static function modulTerbit(array $m): void
    {
        if (DB::nilai("SELECT COUNT(*) FROM notifikasi WHERE jenis = 'modul' AND tautan_jenis = 'modul' AND tautan_id = ? AND dibuat_pada > ?", [$m['id'], date('Y-m-d H:i:s', time() - 86400)])) {
            return;
        }
        self::kirim(self::semuaSiswa(), 'modul', 'Modul ' . $m['nomor'] . ' sudah dibuka', $m['judul'], 'modul', (int) $m['id']);
    }

    public static function tugasDibuka(array $m, array $kelas): void
    {
        self::kirim(self::siswaKelas((int) $kelas['id']), 'tugas', 'LKPD Modul ' . $m['nomor'] . ' dibuka', 'Guru membuka LKPD "' . $m['judul'] . '" untuk ' . $kelas['nama'] . '. LKPD dapat dikerjakan.', 'modul', (int) $m['id']);
    }

    public static function nilaiKeluar(int $siswaId, array $m, string $apa, int $nilai): void
    {
        self::kirim([$siswaId], 'nilai', $apa . ' Modul ' . $m['nomor'] . ' sudah dinilai', 'Nilai Anda: ' . $nilai . '. Buka aplikasi untuk melihat catatan guru.', 'modul', (int) $m['id']);
    }
}
