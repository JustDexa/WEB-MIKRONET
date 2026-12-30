<?php
// Halaman admin: ringkasan, pengguna, modul (termasuk unggah PDF materi), dan daftar kelas.
final class AdminController extends Kontroler
{
    public function ringkasan(array $p): void
    {
        $this->tampil('admin/ringkasan', [
            'jumlah' => ['siswa' => Pengguna::hitung('siswa'), 'guru' => Pengguna::hitung('guru')],
            'modul' => Modul::semua(),
        ] + $this->dataKelas());
    }

    public function pengguna(array $p): void
    {
        $peran = (string) ($_GET['peran'] ?? '');
        $cari = trim((string) ($_GET['q'] ?? ''));
        $this->tampil('admin/pengguna', ['daftar' => Pengguna::daftar($peran, $cari), 'peran' => $peran, 'cari' => $cari]);
    }

    /** Satu akun: ubah data, aktif atau nonaktif, dan reset password. */
    public function akun(array $p): void
    {
        $u = Pengguna::byId($this->id($p));
        if (!$u) {
            Respon::galat(404, 'Akun tidak ditemukan.');
        }
        $kelas = $u['peran'] === 'siswa' ? array_filter([Kelas::dariSiswa((int) $u['id'])]) : ($u['peran'] === 'guru' ? Kelas::milikGuru((int) $u['id']) : []);
        $this->tampil('admin/akun', ['u' => $u, 'kelas' => array_column($kelas, 'nama')]);
    }

    public function formGuru(array $p): void
    {
        $this->tampil('admin/guru-baru');
        hapus_lama();
    }

    public function tambahGuru(array $p): void
    {
        $nama = $this->teks('nama', 100);
        $email = strtolower($this->teks('email', 190));
        if (mb_strlen($nama) < 3 || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
            simpan_lama($_POST);
            flash('galat', 'Isi nama (minimal 3 huruf) dan email yang benar.');
            Respon::alihkan('/admin/guru/baru');
        }
        if (Pengguna::emailAda($email)) {
            simpan_lama($_POST);
            flash('galat', 'Email itu sudah terdaftar.');
            Respon::alihkan('/admin/guru/baru');
        }
        $sandi = sandi_acak(10);
        $id = Pengguna::buatGuru($nama, $email, $sandi);
        flash('sukses', "Akun guru dibuat.\nEmail: $email\nKata sandi sementara: $sandi\nSimpan kata sandi ini karena hanya ditampilkan sekali.");
        Respon::alihkan('/admin/pengguna/' . $id);
    }

    public function resetSandi(array $p): void
    {
        $u = Pengguna::byId($this->id($p));
        if (!$u) {
            Respon::galat(404);
        }
        $sandi = sandi_acak(10);
        Pengguna::setSandi((int) $u['id'], $sandi, true);
        Token::hapusMilik((int) $u['id']);
        flash('sukses', "Kata sandi untuk {$u['nama']} telah diatur ulang.\nKata sandi sementara: $sandi\nSimpan kata sandi ini karena hanya ditampilkan sekali.");
        Respon::alihkan('/admin/pengguna/' . $u['id']);
    }

    /** Ubah nama, dan NIS/nomor absen untuk siswa. NIS cukup unik di dalam kelasnya. */
    public function ubahData(array $p): void
    {
        $u = Pengguna::byId($this->id($p));
        if (!$u) {
            Respon::galat(404);
        }
        $nama = preg_replace('/\s+/', ' ', $this->teks('nama', 100));
        $nis = $u['peran'] === 'siswa' ? $this->teks('nis', 30) : null;
        $kelas = $nis !== null ? Kelas::dariSiswa((int) $u['id']) : null;
        if (mb_strlen($nama) < 3) {
            flash('galat', 'Nama minimal 3 huruf.');
        } elseif ($nis !== null && !Pengguna::nisValid($nis)) {
            flash('galat', 'NIS/nomor absen harus huruf/angka, maksimal 30 karakter.');
        } elseif ($kelas && Kelas::nisDipakai((int) $kelas['id'], $nis, (int) $u['id'])) {
            flash('galat', 'NIS ' . $nis . ' sudah dipakai siswa lain di ' . $kelas['nama'] . '.');
        } else {
            Pengguna::ubahData((int) $u['id'], $nama, $nis);
            flash('sukses', 'Data ' . $nama . ' disimpan');
        }
        Respon::alihkan('/admin/pengguna/' . $u['id']);
    }

    public function ubahAktif(array $p): void
    {
        $u = Pengguna::byId($this->id($p));
        if (!$u) {
            Respon::galat(404);
        }
        if ((int) $u['id'] === Auth::id()) {
            flash('galat', 'Anda tidak dapat menonaktifkan akun sendiri.');
            Respon::alihkan('/admin/pengguna/' . $u['id']);
        }
        $aktif = (int) $u['aktif'] !== 1;
        Pengguna::setAktif((int) $u['id'], $aktif);
        flash('sukses', $u['nama'] . ($aktif ? ' diaktifkan' : ' dinonaktifkan'));
        Respon::alihkan('/admin/pengguna/' . $u['id']);
    }

    public function tambahModul(array $p): void
    {
        $judul = $this->teks('judul', 200);
        if (mb_strlen($judul) < 3) {
            flash('galat', 'Judul modul minimal 3 huruf.');
            Respon::alihkan('/kelola/modul/baru');
        }
        $id = Modul::tambah($judul);
        flash('sukses', 'Modul dibuat, masih ditutup untuk siswa');
        Respon::alihkan('/kelola/modul/' . $id);
    }

    public function modul(array $p): void
    {
        $this->tampil('admin/modul', ['daftar' => Modul::semua()]);
    }

    public function modulBaru(array $p): void
    {
        $this->tampil('admin/modul-baru');
    }

    public function formModul(array $p): void
    {
        $m = Modul::byId($this->id($p));
        if (!$m) {
            Respon::galat(404);
        }
        $this->tampil('admin/modul-form', ['m' => $m]);
    }

    /** Buka atau tutup modul untuk siswa lewat sakelar. */
    public function bukaModul(array $p): void
    {
        $m = Modul::byId($this->id($p));
        if (!$m) {
            Respon::galat(404);
        }
        $status = $this->teks('status', 10) === 'terbit' ? 'terbit' : 'terkunci';
        Modul::simpan((int) $m['id'], ['status' => $status] + $m);
        if ($status === 'terbit' && $m['status'] !== 'terbit') {
            Notifikasi::modulTerbit($m);
        }
        flash('sukses', 'Modul ' . $m['nomor'] . ($status === 'terbit' ? ' dibuka' : ' ditutup'));
        Respon::alihkan('/kelola/modul');
    }

    /** Simpan info modul. Isian yang tidak ikut dikirim tidak berubah, jadi info, video, dan simulasi bisa disimpan terpisah. */
    public function simpanModul(array $p): void
    {
        $m = Modul::byId($this->id($p));
        if (!$m) {
            Respon::galat(404);
        }
        $balik = '/kelola/modul/' . $m['id'];
        $kirim = fn(string $k): bool => array_key_exists($k, $_POST);
        $baru = $m;
        if ($kirim('judul')) {
            $baru['judul'] = $this->teks('judul', 200);
        }
        if ($kirim('ringkasan')) {
            $baru['ringkasan'] = $this->teks('ringkasan', 300) ?: null;
        }
        if ($kirim('tujuan')) {
            $baru['tujuan'] = mb_substr(trim((string) $_POST['tujuan']), 0, 2000) ?: null;
        }
        if ($kirim('tanggal')) {
            $tgl = $this->teks('tanggal', 10);
            $baru['tanggal'] = preg_match('/^\d{4}-\d{2}-\d{2}$/', $tgl) ? $tgl : null;
        }
        if ($kirim('status')) {
            $status = $this->teks('status', 10);
            $baru['status'] = in_array($status, ['terbit', 'segera', 'terkunci'], true) ? $status : 'segera';
        }
        if ($kirim('game_folder')) {
            $game = $this->teks('game_folder', 100);
            $baru['game_folder'] = preg_match('/^[a-z0-9_-]+$/i', $game) ? $game : null;
        }
        if ($kirim('video_url')) {
            $baru['video_url'] = trim((string) $_POST['video_url']) ?: null;
            if (!Modul::videoUrlValid((string) $baru['video_url'])) {
                flash('galat', 'Link video harus diawali https:// (misalnya link YouTube).');
                Respon::alihkan($balik . '#m1');
            }
        }
        if ($baru['judul'] === '') {
            flash('galat', 'Judul modul tidak boleh kosong.');
            Respon::alihkan($balik . '#m2');
        }
        Modul::simpan((int) $m['id'], $baru);
        if ($baru['status'] === 'terbit' && $m['status'] !== 'terbit') {
            Notifikasi::modulTerbit($baru);
        }
        flash('sukses', 'Modul ' . $m['nomor'] . ' tersimpan');
        Respon::alihkan($balik . ($kirim('judul') ? '#m2' : ($kirim('video_url') ? '#m1' : '')));
    }

    /** Slide materi untuk guru: PDF yang dilihat siswa, atau PPT bawaan (database/content/materi-pN.pptx) untuk dibawakan di kelas. */
    public function slide(array $p): void
    {
        $m = Modul::byId($this->id($p));
        if (!$m) {
            Respon::galat(404);
        }
        if (($p['bentuk'] ?? '') === 'pptx') {
            Respon::berkas(ROOT . '/database/content/materi-p' . (int) $m['nomor'] . '.pptx', 'Slide-Pertemuan-' . $m['nomor'] . '.pptx',
                'application/vnd.openxmlformats-officedocument.presentationml.presentation', true);
        }
        $b = Modul::berkasMateri($m);
        if ($b['jalan'] === '' || $b['contoh']) {
            Respon::galat(404);
        }
        Respon::berkas($b['jalan'], 'Slide-Pertemuan-' . $m['nomor'] . '.pdf', 'application/pdf', isset($_GET['unduh']));
    }

    public function unggahMateri(array $p): void
    {
        $m = Modul::byId($this->id($p));
        if (!$m) {
            Respon::galat(404);
        }
        $f = $_FILES['materi'] ?? null;
        $balik = '/kelola/modul/' . $m['id'] . '#m1';
        if (!$f || $f['error'] !== UPLOAD_ERR_OK || !is_uploaded_file($f['tmp_name'])) {
            flash('galat', 'Unggahan gagal. Pastikan ukuran PDF tidak melebihi batas server (maks. 25 MB).');
            Respon::alihkan($balik);
        }
        if ($f['size'] > 25 * 1024 * 1024 || strtolower(pathinfo($f['name'], PATHINFO_EXTENSION)) !== 'pdf'
            || (new finfo(FILEINFO_MIME_TYPE))->file($f['tmp_name']) !== 'application/pdf') {
            flash('galat', 'Berkas harus PDF dan maksimal 25 MB.');
            Respon::alihkan($balik);
        }
        $dir = ROOT . '/storage/uploads/materi';
        if (!is_dir($dir)) {
            mkdir($dir, 0775, true);
        }
        $nama = 'modul' . $m['nomor'] . '-' . bin2hex(random_bytes(6)) . '.pdf';
        move_uploaded_file($f['tmp_name'], $dir . '/' . $nama);
        if ($m['materi_berkas']) {
            @unlink($dir . '/' . basename($m['materi_berkas']));
        }
        Modul::setMateri((int) $m['id'], $nama);
        // Jumlah halaman dihitung ulang otomatis saat siswa membuka materi.
        flash('sukses', 'Slide Modul ' . $m['nomor'] . ' diganti');
        Respon::alihkan($balik);
    }

    public function kelas(array $p): void
    {
        $this->tampil('guru/kelas', $this->dataKelas());
    }
}
