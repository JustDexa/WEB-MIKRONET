<?php
// Menampilkan berkas tampilan (views/*.php) di dalam tata letak (layouts/*.php).
final class View
{
    public static function tampil(string $nama, array $data = [], string $layout = 'app'): void
    {
        echo self::ambil($nama, $data, $layout);
    }

    public static function ambil(string $nama, array $data = [], string $layout = 'app'): string
    {
        $isi = self::bagian($nama, $data);
        if ($layout === '') {
            return $isi;
        }
        return self::bagian('layouts/' . $layout, $data + ['isi' => $isi]);
    }

    /** Muat satu berkas view dan kembalikan hasilnya sebagai teks. */
    public static function bagian(string $nama, array $data = []): string
    {
        // Variabel lokal sengaja diberi awalan __ supaya tidak menimpa/terlewati oleh extract().
        // (Dulu bernama $berkas, sehingga data 'berkas' untuk halaman pengumpulan ikut terlewati.)
        $__jalan = ROOT . '/app/views/' . $nama . '.php';
        if (!is_file($__jalan)) {
            throw new RuntimeException('View tidak ada: ' . $nama);
        }
        return (static function (string $__jalan, array $__data): string {
            extract($__data, EXTR_SKIP);
            ob_start();
            include $__jalan;
            return (string) ob_get_clean();
        })($__jalan, $data);
    }
}
