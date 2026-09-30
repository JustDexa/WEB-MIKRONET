<?php
// Titik awal aplikasi: memuat pengaturan, menentukan path permintaan, menangani galat, lalu menjalankan router.
final class Kernel
{
    private static string $base = '';
    private static string $jalan = '/';

    public static function base(): string
    {
        return self::$base;
    }

    public static function jalan(): string
    {
        return self::$jalan;
    }

    public static function jalankan(): void
    {
        Env::muat(ROOT . '/.env');
        // Zona waktu: semua jam yang disimpan dan ditampilkan memakai WIB, apa pun pengaturan server hosting.
        $tz = Env::get('APP_TZ', 'Asia/Jakarta');
        date_default_timezone_set(in_array($tz, timezone_identifiers_list(), true) ? $tz : 'Asia/Jakarta');
        self::pasangPenanganGalat();

        // Header keamanan dasar untuk semua halaman.
        header('X-Content-Type-Options: nosniff');
        header('X-Frame-Options: SAMEORIGIN');
        header('Referrer-Policy: same-origin');

        // Situs boleh ada di subfolder (mis. http://localhost/mikronet/). Cari "base"-nya.
        $skrip = rtrim(str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'] ?? '')), '/');
        self::$base = preg_replace('#/public$#', '', $skrip);

        $path = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
        foreach ([$skrip, self::$base] as $awalan) {
            if ($awalan !== '' && str_starts_with($path, $awalan . '/') || $path === $awalan) {
                $path = substr($path, strlen($awalan)) ?: '/';
                break;
            }
        }
        self::$jalan = '/' . trim($path, '/');
        if (self::$jalan === '/index.php') {
            self::$jalan = '/';
        }

        Auth::mulaiSesi();

        $router = new Router();
        require ROOT . '/app/rute.php';
        $router->jalankan($_SERVER['REQUEST_METHOD'] ?? 'GET', self::$jalan);
    }

    private static function pasangPenanganGalat(): void
    {
        $lokal = Env::get('APP_ENV', 'production') === 'local';
        ini_set('display_errors', '0');
        set_exception_handler(function (Throwable $e) use ($lokal) {
            $baris = date('c') . ' ' . get_class($e) . ': ' . $e->getMessage() . ' @ ' . $e->getFile() . ':' . $e->getLine() . "\n";
            @file_put_contents(ROOT . '/storage/logs/app.log', $baris, FILE_APPEND);
            if (!headers_sent()) {
                http_response_code(500);
            }
            // Detail teknis hanya tampil di lokal. Di produksi pengguna cukup melihat pesan ramah.
            Respon::galat(500, $lokal ? $e->getMessage() : '');
        });
        set_error_handler(function (int $no, string $msg, string $file, int $line) {
            if (!(error_reporting() & $no)) {
                return false;
            }
            throw new ErrorException($msg, 0, $no, $file, $line);
        });
    }
}
