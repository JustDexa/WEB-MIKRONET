<?php
// Membaca berkas .env (KEY=VALUE) dan menyediakannya lewat Env::get().
// Alasan: sandi dan pengaturan server tidak boleh ditulis di dalam kode / masuk Git.
final class Env
{
    private static array $data = [];

    public static function muat(string $berkas): void
    {
        if (!is_file($berkas)) {
            return;
        }
        foreach (file($berkas, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) as $baris) {
            $baris = trim($baris);
            if ($baris === '' || $baris[0] === '#' || !str_contains($baris, '=')) {
                continue;
            }
            [$k, $v] = explode('=', $baris, 2);
            self::$data[trim($k)] = trim(trim($v), "\"'");
        }
    }

    public static function get(string $kunci, ?string $bawaan = null): ?string
    {
        // Variabel lingkungan sistem menang atas .env (berguna untuk pengujian).
        $sys = getenv($kunci);
        if ($sys !== false && $sys !== '') {
            return $sys;
        }
        return self::$data[$kunci] ?? $bawaan;
    }
}
