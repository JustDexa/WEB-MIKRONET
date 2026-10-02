<?php
// Perlindungan CSRF: setiap form dan permintaan AJAX yang mengubah data membawa token rahasia sesi.
// Situs jahat tidak bisa menebak token ini, jadi tidak bisa mengirim form atas nama pengguna.
final class Csrf
{
    public static function token(): string
    {
        if (empty($_SESSION['csrf'])) {
            $_SESSION['csrf'] = bin2hex(random_bytes(32));
        }
        return $_SESSION['csrf'];
    }

    public static function valid(): bool
    {
        $kirim = $_POST['_csrf'] ?? ($_SERVER['HTTP_X_CSRF_TOKEN'] ?? '');
        return is_string($kirim) && $kirim !== '' && hash_equals(self::token(), $kirim);
    }
}
