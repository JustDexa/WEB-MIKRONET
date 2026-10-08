<?php
// Halaman admin: ringkasan, pengguna, modul (termasuk unggah PDF materi), dan daftar kelas.
final class AdminController extends Kontroler
{
    public function ringkasan(array $p): void
    {
        $this->tampil('admin/ringkasan', [
            'jumlah' => [
                'siswa' => Pengguna::hitung('siswa'), 'guru' => Pengguna::hitung('guru'),
                'kelas' => (int) DB::nilai('SELECT COUNT(*) FROM kelas'),
                'lkpd' => (int) DB::nilai("SELECT COUNT(*) FROM lkpd_pengumpulan WHERE status = 'dikumpulkan'"),
            ],
            'modul' => Modul::semua(),
            'terbaru' => DB::semua("SELECT u.nama, u.peran, u.dibuat_pada FROM users u ORDER BY u.id DESC LIMIT 6"),
        ]);
    }

    public function pengguna(array $p): void
    {
        $peran = (string) ($_GET['peran'] ?? '');
        $cari = trim((string) ($_GET['q'] ?? ''));
        $this->tampil('admin/pengguna', ['daftar' => Pengguna::daftar($peran, $cari), 'peran' => $peran, 'cari' => $cari]);
    }

    public function tambahGuru(array $p): void
    {
        $nama = $this->teks('nama', 100);
        $email = strtolower($this->teks('email', 190));
        if (mb_strlen($nama) < 3 || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
            flash('galat', 'Isi nama (min. 3 huruf) dan email yang valid.');
            Respon::alihkan('/admin/pengguna');
        }
        if (Pengguna::emailAda($email)) {
            flash('galat', 'Email itu sudah terdaftar.');
            Respon::alihkan('/admin/pengguna');
        }
        $sandi = sandi_acak(10);
        Pengguna::buatGuru($nama, $email, $sandi);
        flash('sukses', "Akun guru dibuat.\nEmail: $email\nPassword sementara: $sandi\n(Catat sekarang, karena tidak akan ditampilkan lagi. Guru wajib menggantinya saat pertama masuk.)");
        Respon::alihkan('/admin/pengguna');
    }

    public function resetSandi(array $p): void
    {
        $u = Pengguna::byId($this->id($p));
        if (!$u) {
            Respon::galat(404);
        }
        $sandi = sandi_acak(10);
        Pengguna::setSandi((int) $u['id'], $sandi, true);
        flash('sukses', "Password {$u['nama']} direset.\nPassword sementara: $sandi\n(Catat sekarang, karena tidak akan ditampilkan lagi.)");
        Respon::alihkan('/admin/pengguna');
    }

    /** Ubah nama dan NIS/nomor absen siswa. NIS cukup unik di dalam kelasnya. */
    public function ubahSiswa(array $p): void
    {
        $u = Pengguna::byId($this->id($p));
        if (!$u || $u['peran'] !== 'siswa') {
            Respon::galat(404);
        }
        $nama = preg_replace('/\s+/', ' ', $this->teks('nama', 100));
        $nis = $this->teks('nis', 30);
        $kembali = '/admin/pengguna?peran=siswa&q=' . rawurlencode((string) ($_POST['q'] ?? ''));
        $kelas = Kelas::dariSiswa((int) $u['id']);
        if (mb_strlen($nama) < 3) {
            flash('galat', 'Nama minimal 3 huruf.');
        } elseif (!Pengguna::nisValid($nis)) {
            flash('galat', 'NIS/nomor absen harus huruf/angka, maksimal 30 karakter.');
        } elseif ($kelas && Kelas::nisDipakai((int) $kelas['id'], $nis, (int) $u['id'])) {
            flash('galat', 'NIS ' . $nis . ' sudah dipakai siswa lain di ' . $kelas['nama'] . '.');
        } else {
            Pengguna::ubahDataSiswa((int) $u['id'], $nama, $nis);
            flash('sukses', 'Data ' . $nama . ' disimpan (NIS ' . $nis . ').');
        }
        Respon::alihkan($kembali);
    }

    public function ubahAktif(array $p): void
    {
        $u = Pengguna::byId($this->id($p));
        if (!$u) {
            Respon::galat(404);
        }
        if ((int) $u['id'] === Auth::id()) {
            flash('galat', 'Kamu tidak bisa menonaktifkan akunmu sendiri.');
            Respon::alihkan('/admin/pengguna');
        }
        $aktif = (int) $u['aktif'] !== 1;
        Pengguna::setAktif((int) $u['id'], $aktif);
        flash('sukses', $u['nama'] . ($aktif ? ' diaktifkan.' : ' dinonaktifkan.'));
        Respon::alihkan('/admin/pengguna');
    }

    public function kelas(array $p): void
    {
        $this->tampil('admin/kelas', ['daftar' => Kelas::semua()]);
    }
}
