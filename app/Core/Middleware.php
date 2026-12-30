<?php
// Penjaga rute. Contoh pemakaian di rute: ['login', 'peran:siswa']
// Otorisasi dilakukan di SERVER, bukan hanya dengan menyembunyikan menu.
final class Middleware
{
    public static function cek(string $aturan): void
    {
        [$nama, $arg] = array_pad(explode(':', $aturan, 2), 2, '');
        $u = Auth::pengguna();

        switch ($nama) {
            case 'tamu': // hanya untuk yang belum login
                if ($u) {
                    Respon::alihkan(Auth::beranda($u));
                }
                break;

            case 'login':
                if (!$u) {
                    if (self::adalahAjax()) {
                        Respon::json(['ok' => false, 'pesan' => 'Silakan masuk kembali.'], 401);
                    }
                    Respon::alihkan('/masuk');
                }
                // Akun dengan sandi sementara wajib menggantinya dulu.
                $jalan = Kernel::jalan();
                if ((int) $u['harus_ganti_password'] === 1 && !str_starts_with($jalan, '/akun/password') && $jalan !== '/keluar') {
                    Respon::alihkan('/akun/password');
                }
                break;

            case 'token': // REST API: "Authorization: Bearer <token>" dari POST /api/v1/token
                $ut = Token::pengguna(Token::dariHeader());
                if (!$ut) {
                    header('WWW-Authenticate: Bearer realm="mikronet"');
                    Respon::galat(401, 'Token tidak ada, salah, atau kedaluwarsa. Minta token baru lewat POST /api/v1/token.');
                }
                if ((int) $ut['harus_ganti_password'] === 1) {
                    Respon::galat(403, 'Akun ini masih menggunakan kata sandi sementara. Ubah kata sandi melalui situs MIKRO-NET sebelum melanjutkan.');
                }
                Auth::pakaiToken($ut);
                break;

            case 'peran':
                $boleh = explode(',', $arg);
                if (!$u || !in_array($u['peran'], $boleh, true)) {
                    Respon::galat(403, 'Anda tidak memiliki akses ke halaman ini.');
                }
                break;

            case 'csrf':
                if (!Csrf::valid()) {
                    Respon::galat(419, 'Sesi kedaluwarsa. Muat ulang halaman lalu coba lagi.');
                }
                break;
        }
    }

    private static function adalahAjax(): bool
    {
        return ($_SERVER['HTTP_X_REQUESTED_WITH'] ?? '') === 'fetch'
            || str_contains($_SERVER['HTTP_ACCEPT'] ?? '', 'application/json');
    }
}
