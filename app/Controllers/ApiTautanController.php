<?php
// Tautan masuk web sekali pakai untuk aplikasi mobile: siswa yang sudah masuk di aplikasi
// bisa membuka halaman web (simulasi, LKPD, refleksi) tanpa mengetik email dan sandi lagi.
// Kodenya disimpan di api_token (hanya hash-nya), berlaku 2 menit, dan langsung dihapus begitu dipakai.
final class ApiTautanController extends ApiKontroler
{
    private const PENANDA = 'tautan-web';
    private const MASA_DETIK = 120;

    /** POST /api/v1/tautan-web {ke} → {url, kedaluwarsa_pada}. "ke" harus alamat di dalam situs, mis. /modul/3/simulasi. */
    public function buat(array $p): void
    {
        $ke = (string) ($this->masukan()['ke'] ?? '');
        if (!self::alamatAman($ke)) {
            $this->galat(422, 'ke harus alamat halaman di situs ini, mis. /modul/1/simulasi.', ['ke' => 'tidak valid']);
        }
        $kode = bin2hex(random_bytes(32));
        $habis = date('Y-m-d H:i:s', time() + self::MASA_DETIK);
        DB::sisip(
            'INSERT INTO api_token (user_id, token_hash, perangkat, dibuat_pada, dipakai_pada, kedaluwarsa_pada) VALUES (?, ?, ?, ?, ?, ?)',
            [Auth::id(), hash('sha256', $kode), self::PENANDA, sekarang(), sekarang(), $habis]
        );
        $this->kirim(['url' => $this->urlPenuh('masuk/tautan?' . http_build_query(['kode' => $kode, 'ke' => $ke])), 'kedaluwarsa_pada' => $habis], 201);
    }

    /** GET /masuk/tautan?kode=..&ke=.. — tukar kode jadi sesi login web, lalu buka halaman tujuan. */
    public function pakai(array $p): void
    {
        $kode = strtolower((string) ($_GET['kode'] ?? ''));
        $ke = (string) ($_GET['ke'] ?? '/');
        header('Referrer-Policy: no-referrer');
        $baris = preg_match('/^[a-f0-9]{64}$/', $kode) ? DB::satu(
            'SELECT t.id, t.user_id FROM api_token t JOIN users u ON u.id = t.user_id
             WHERE t.token_hash = ? AND t.perangkat = ? AND t.kedaluwarsa_pada > ? AND u.aktif = 1',
            [hash('sha256', $kode), self::PENANDA, sekarang()]
        ) : null;
        // Sekali pakai: hapus dulu, baru masuk. Jika dua permintaan datang bersamaan, hanya satu yang berhasil menghapus.
        if (!$baris || DB::jalankan('DELETE FROM api_token WHERE id = ?', [$baris['id']]) < 1) {
            flash('galat', 'Tautan dari aplikasi sudah kedaluwarsa atau sudah dipakai. Buka kembali tautan dari aplikasi atau masuk dengan email dan kata sandi.');
            Respon::alihkan('/masuk');
        }
        Auth::masuk((int) $baris['user_id']);
        Respon::alihkan(self::alamatAman($ke) ? $ke : '/');
    }

    /** Hanya jalur di dalam situs ini (bukan "//situs-lain" atau "https://..."), supaya tautan tidak bisa dipakai untuk mengalihkan ke situs lain. */
    private static function alamatAman(string $ke): bool
    {
        return strlen($ke) <= 200 && preg_match('#^/(?!/)[a-z0-9/_-]*$#i', $ke) === 1;
    }
}
