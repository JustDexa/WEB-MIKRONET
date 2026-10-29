<?php
// Model kuis diagnostik: 5 soal pilihan ganda singkat di awal pertemuan untuk memetakan kesiapan siswa.
// Soal dibaca dari database/content/diagnostik-p{nomor}.json (bisa diubah guru lewat editor isi modul).
// Jawaban disimpan di tabel diagnostik_jawaban, satu baris per siswa per modul, dan langsung dinilai.
final class Diagnostik
{
    /** Batas kategori sesuai modul ajar: di bawah 3 benar dapat kartu bantuan, semua benar dapat tantangan. */
    public const KATEGORI = [
        'bantuan' => ['Perlu kartu bantuan', 'bahaya', 'Baca lagi bagian yang salah di bawah dan minta Kartu Panduan A ke gurumu. Kamu akan dibimbing lebih dulu saat praktik.'],
        'siap' => ['Siap belajar', 'info', 'Bekal awalmu sudah cukup. Perhatikan pembahasan soal yang masih salah sebelum mulai materi.'],
        'tantangan' => ['Siap tantangan', 'sukses', 'Semua benar. Kamu bisa membantu teman sekelompok dan mencoba tantangan pengayaan setelah praktik.'],
    ];

    public static function definisi(int $nomor): ?array
    {
        $d = Konten::ambil($nomor, 'diagnostik');
        return is_array($d) && !empty($d['pg']) ? $d : null;
    }

    private static function buka(?array $r): ?array
    {
        if ($r) {
            $r['jawaban_arr'] = json_decode((string) $r['jawaban'], true) ?: [];
        }
        return $r;
    }

    public static function ambil(int $modulId, int $siswaId): ?array
    {
        return self::buka(DB::satu('SELECT * FROM diagnostik_jawaban WHERE modul_id = ? AND siswa_id = ?', [$modulId, $siswaId]));
    }

    /** Ambil jawaban PG yang sah saja: id soal yang ada dan indeks pilihan di dalam batas. */
    public static function saring(array $def, array $masukan): array
    {
        $hasil = [];
        foreach ($def['pg'] as $s) {
            $v = $masukan[$s['id']] ?? '';
            if (is_string($v) && ctype_digit($v) && (int) $v < count($s['opsi'])) {
                $hasil[$s['id']] = $v;
            }
        }
        return $hasil;
    }

    public static function jumlahBenar(array $def, array $jaw): int
    {
        return Lembar::jumlahBenar($def, $jaw);
    }

    /** Kategori dari jumlah benar. Skala ikut jumlah soal agar guru bebas menambah/mengurangi soal. */
    public static function kategori(int $benar, int $jumlah): string
    {
        if ($jumlah > 0 && $benar >= $jumlah) {
            return 'tantangan';
        }
        return $benar < (int) ceil($jumlah * 0.6) ? 'bantuan' : 'siap';
    }

    /** Topik dari soal yang dijawab salah, untuk saran belajar siswa dan rekap guru. */
    public static function topikSalah(array $def, array $jaw): array
    {
        $topik = [];
        foreach ($def['pg'] as $s) {
            if ((string) ($jaw[$s['id']] ?? '') === '' || (int) $jaw[$s['id']] !== (int) $s['kunci']) {
                $topik[] = (string) ($s['topik'] ?? 'Umum');
            }
        }
        return array_values(array_unique($topik));
    }

    /** Simpan dan nilai sekaligus. Diagnostik hanya sekali; bila sudah ada jawaban, tidak menimpa. */
    public static function kumpulkan(int $modulId, int $siswaId, array $def, array $jaw): bool
    {
        if (self::ambil($modulId, $siswaId)) {
            return false;
        }
        $benar = self::jumlahBenar($def, $jaw);
        DB::jalankan(
            'INSERT INTO diagnostik_jawaban (modul_id, siswa_id, jawaban, benar, jumlah_soal, dibuat_pada) VALUES (?, ?, ?, ?, ?, ?)',
            [$modulId, $siswaId, json_encode($jaw, JSON_UNESCAPED_UNICODE), $benar, count($def['pg']), sekarang()]
        );
        return true;
    }

    /** Guru mengizinkan siswa mengulang (misalnya salah pencet atau tertinggal pertemuan). */
    public static function hapus(int $id): void
    {
        DB::jalankan('DELETE FROM diagnostik_jawaban WHERE id = ?', [$id]);
    }

    public static function byId(int $id): ?array
    {
        return self::buka(DB::satu('SELECT * FROM diagnostik_jawaban WHERE id = ?', [$id]));
    }

    /** Ada jawaban siswa untuk modul ini? Dipakai editor untuk mengunci kunci jawaban. */
    public static function adaJawaban(int $modulId): bool
    {
        return (int) DB::nilai('SELECT COUNT(*) FROM diagnostik_jawaban WHERE modul_id = ?', [$modulId]) > 0;
    }
}
