<?php
// Unduhan aplikasi Android MIKRONET. Berkas APK ditaruh di storage/apk/ (di luar folder publik
// dan tidak ikut git karena besar), dengan nama MIKRONET-<versi>.apk. Versi terbaru dipilih otomatis.
final class AplikasiController extends Kontroler
{
    /** APK terbaru: ['jalan', 'versi', 'mb'] atau null bila belum diunggah ke server. */
    public static function apk(): ?array
    {
        $daftar = glob(ROOT . '/storage/apk/MIKRONET-*.apk') ?: [];
        if (!$daftar) {
            return null;
        }
        usort($daftar, fn($a, $b) => version_compare(self::versi($b), self::versi($a)));
        $jalan = $daftar[0];
        return ['jalan' => $jalan, 'versi' => self::versi($jalan), 'mb' => max(1, (int) round(filesize($jalan) / 1048576))];
    }

    private static function versi(string $jalan): string
    {
        return preg_match('/MIKRONET-([0-9][0-9.]*)\.apk$/', $jalan, $m) ? $m[1] : '0';
    }

    /** GET /unduh/android — unduh APK terbaru. */
    public function android(array $p): void
    {
        $apk = self::apk();
        if (!$apk) {
            Respon::galat(404);
        }
        Respon::berkas($apk['jalan'], 'MIKRONET-' . $apk['versi'] . '.apk', 'application/vnd.android.package-archive', true);
    }
}
