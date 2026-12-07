<?php
// Bantuan untuk membalas permintaan: redirect, JSON, halaman galat, kirim berkas.
final class Respon
{
    public static function alihkan(string $path): never
    {
        header('Location: ' . url($path));
        exit;
    }

    public static function json(array $data, int $kode = 200): never
    {
        http_response_code($kode);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode($data, JSON_UNESCAPED_UNICODE);
        exit;
    }

    /** Balasan tanpa isi (204 No Content), mis. setelah DELETE berhasil. */
    public static function kosong(int $kode = 204): never
    {
        http_response_code($kode);
        exit;
    }

    /** Apakah permintaan ini menuju REST API (/api/...)? API selalu dibalas JSON. */
    public static function untukApi(): bool
    {
        return str_starts_with(Kernel::jalan(), '/api/') || Kernel::jalan() === '/api';
    }

    public static function galat(int $kode, string $pesan = ''): never
    {
        http_response_code($kode);
        $judul = [401 => 'Perlu masuk', 403 => 'Akses ditolak', 404 => 'Halaman tidak ditemukan', 405 => 'Metode tidak didukung', 409 => 'Konflik data',
            419 => 'Sesi kedaluwarsa', 422 => 'Data tidak valid', 429 => 'Terlalu banyak percobaan', 500 => 'Terjadi kesalahan'][$kode] ?? 'Galat';
        // Untuk permintaan AJAX dan REST API balas JSON supaya program pemanggil bisa menanganinya.
        if (self::untukApi() || str_contains($_SERVER['HTTP_ACCEPT'] ?? '', 'application/json') || ($_SERVER['HTTP_X_REQUESTED_WITH'] ?? '') === 'fetch') {
            self::json(['ok' => false, 'pesan' => $pesan ?: $judul], $kode);
        }
        View::tampil('galat', ['kode' => $kode, 'judul' => $judul, 'pesan' => $pesan], 'kosong');
        exit;
    }

    /** Kirim berkas dari storage/ setelah pemeriksaan hak akses oleh controller. */
    public static function berkas(string $jalan, string $nama, string $mime, bool $unduh = false): never
    {
        if (!is_file($jalan)) {
            self::galat(404);
        }
        header('Content-Type: ' . $mime);
        header('Content-Length: ' . filesize($jalan));
        header('X-Content-Type-Options: nosniff');
        header('Content-Disposition: ' . ($unduh ? 'attachment' : 'inline') . '; filename="' . rawurlencode($nama) . '"');
        header('Cache-Control: private, max-age=300');
        readfile($jalan);
        exit;
    }
}
