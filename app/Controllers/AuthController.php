<?php
// Landing, masuk, daftar dengan kode kelas, keluar, dan ganti password.
final class AuthController extends Kontroler
{
    private const BATAS_GAGAL = 5;      // percobaan gagal
    private const JENDELA_MENIT = 15;   // dalam rentang waktu ini

    public function landing(array $p): void
    {
        if ($u = Auth::pengguna()) {
            Respon::alihkan(Auth::beranda($u));
        }
        $this->tampil('landing', ['modul' => array_slice(Modul::semua(), 0, 4)], 'kosong');
    }

    public function health(array $p): void
    {
        // Cek cepat untuk memastikan database tersambung dan tabel sudah diimpor.
        try {
            $modul = (int) DB::nilai('SELECT COUNT(*) FROM modul');
            $users = (int) DB::nilai('SELECT COUNT(*) FROM users');
            Respon::json(['ok' => true, 'modul' => $modul, 'akun_ada' => $users > 0, 'storage_bisa_ditulis' => is_writable(ROOT . '/storage/uploads')]);
        } catch (Throwable $e) {
            Respon::json(['ok' => false, 'pesan' => 'Database belum siap. Cek .env dan impor schema.sql.'], 500);
        }
    }

    // ---------- Masuk ----------
    public function formMasuk(array $p): void
    {
        $this->tampil('auth/masuk', [], 'auth');
    }

    public function masuk(array $p): void
    {
        $email = strtolower($this->teks('email', 190));
        $sandi = (string) ($_POST['password'] ?? '');
        $ip = $_SERVER['REMOTE_ADDR'] ?? '0';
        simpan_lama(['email' => $email]);

        $batas = date('Y-m-d H:i:s', time() - self::JENDELA_MENIT * 60);
        $gagal = (int) DB::nilai('SELECT COUNT(*) FROM login_percobaan WHERE (email = ? OR ip = ?) AND dibuat_pada > ?', [$email, $ip, $batas]);
        if ($gagal >= self::BATAS_GAGAL * 3 || (int) DB::nilai('SELECT COUNT(*) FROM login_percobaan WHERE email = ? AND dibuat_pada > ?', [$email, $batas]) >= self::BATAS_GAGAL) {
            flash('galat', 'Terlalu banyak percobaan gagal. Coba lagi dalam ' . self::JENDELA_MENIT . ' menit.');
            Respon::alihkan('/masuk');
        }

        $u = Pengguna::byEmail($email);
        // password_verify selalu dijalankan supaya waktu respons tidak membocorkan apakah email terdaftar.
        $hash = $u['password_hash'] ?? password_hash('tidak-dipakai', PASSWORD_DEFAULT);
        $benar = password_verify($sandi, $hash) && $u && (int) $u['aktif'] === 1;
        if (!$benar) {
            DB::jalankan('INSERT INTO login_percobaan (email, ip, dibuat_pada) VALUES (?, ?, ?)', [$email, $ip, sekarang()]);
            flash('galat', 'Email atau password salah.');
            Respon::alihkan('/masuk');
        }
        DB::jalankan('DELETE FROM login_percobaan WHERE email = ?', [$email]);
        DB::jalankan('DELETE FROM login_percobaan WHERE dibuat_pada < ?', [$batas]);
        if (password_needs_rehash($u['password_hash'], PASSWORD_DEFAULT)) {
            Pengguna::setSandi((int) $u['id'], $sandi, (int) $u['harus_ganti_password'] === 1);
        }
        hapus_lama();
        Auth::masuk((int) $u['id']);
        Respon::alihkan(Auth::beranda($u));
    }

    public function keluar(array $p): void
    {
        Auth::keluar();
        Auth::mulaiSesi();
        Respon::alihkan('/');
    }
}
