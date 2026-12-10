<?php
// Token akses REST API (aplikasi mobile). Token asli hanya diberikan sekali saat dibuat;
// database hanya menyimpan hash SHA-256-nya, jadi kebocoran database tidak membocorkan token.
final class Token
{
    public const MASA_HARI = 30;

    /** Buat token baru untuk pengguna. Mengembalikan [token, kedaluwarsa_pada]. */
    public static function buat(int $userId, string $perangkat): array
    {
        $token = bin2hex(random_bytes(32));
        $habis = date('Y-m-d H:i:s', time() + self::MASA_HARI * 86400);
        DB::sisip(
            'INSERT INTO api_token (user_id, token_hash, perangkat, dibuat_pada, dipakai_pada, kedaluwarsa_pada) VALUES (?, ?, ?, ?, ?, ?)',
            [$userId, hash('sha256', $token), mb_substr(trim($perangkat), 0, 100) ?: 'Aplikasi', sekarang(), sekarang(), $habis]
        );
        // Bersihkan token lama yang sudah kedaluwarsa.
        DB::jalankan('DELETE FROM api_token WHERE kedaluwarsa_pada < ?', [sekarang()]);
        return [$token, $habis];
    }

    /** Ambil token dari header "Authorization: Bearer <token>". */
    public static function dariHeader(): string
    {
        $h = (string) ($_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '');
        if ($h === '' && function_exists('getallheaders')) {
            foreach (getallheaders() as $k => $v) {
                if (strcasecmp($k, 'Authorization') === 0) {
                    $h = (string) $v;
                }
            }
        }
        return preg_match('/^Bearer\s+([a-f0-9]{64})$/i', trim($h), $m) ? strtolower($m[1]) : '';
    }

    /** Pengguna pemilik token yang masih berlaku dan akunnya aktif, beserta id token. */
    public static function pengguna(string $token): ?array
    {
        if ($token === '') {
            return null;
        }
        $u = DB::satu(
            'SELECT u.id, u.nama, u.email, u.peran, u.nis, u.aktif, u.harus_ganti_password, t.id AS token_id, t.dipakai_pada
             FROM api_token t JOIN users u ON u.id = t.user_id
             WHERE t.token_hash = ? AND t.perangkat <> \'tautan-web\' AND t.kedaluwarsa_pada > ? AND u.aktif = 1',
            [hash('sha256', $token), sekarang()]
        );
        if (!$u) {
            return null;
        }
        // Catat waktu pemakaian paling sering tiap 5 menit supaya tidak menulis database di setiap permintaan.
        if (strtotime((string) $u['dipakai_pada']) < time() - 300) {
            DB::jalankan('UPDATE api_token SET dipakai_pada = ? WHERE id = ?', [sekarang(), $u['token_id']]);
        }
        unset($u['dipakai_pada']);
        return $u;
    }

    public static function hapus(int $tokenId): void
    {
        DB::jalankan('DELETE FROM api_token WHERE id = ?', [$tokenId]);
    }

    /** Cabut semua token milik pengguna (mis. setelah sandi diganti). */
    public static function hapusMilik(int $userId): void
    {
        DB::jalankan('DELETE FROM api_token WHERE user_id = ?', [$userId]);
    }
}
