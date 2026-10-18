<?php
// Editor isi modul untuk guru dan admin: praktikum, pengumpulan, LKPD, refleksi, soal remidi, dan soal pengayaan.
// Juga unggah gambar praktikum, hapus modul, dan kelola folder simulasi (unggah ZIP khusus admin).
final class KontenController extends Kontroler
{
    private function modul(array $p): array
    {
        $m = Modul::byId($this->id($p));
        if (!$m) {
            Respon::galat(404, 'Modul tidak ditemukan.');
        }
        return $m;
    }

    private function jenis(array $p): string
    {
        $j = (string) ($p['jenis'] ?? '');
        if (!isset(Konten::JENIS[$j])) {
            Respon::galat(404, 'Jenis isi tidak dikenal.');
        }
        return $j;
    }

    /** Status kunci isi: apakah sudah ada jawaban siswa yang membuat sebagian isi tidak boleh diubah. */
    public static function kunci(array $m, string $jenis): array
    {
        $id = (int) $m['id'];
        return match ($jenis) {
            'lkpd' => [
                'terkumpul' => (int) DB::nilai("SELECT COUNT(*) FROM lkpd_pengumpulan WHERE modul_id = ? AND (status = 'dikumpulkan' OR jawaban <> '{}')", [$id]) > 0,
                'dinilai' => (int) DB::nilai('SELECT COUNT(*) FROM lkpd_pengumpulan WHERE modul_id = ? AND rubrik_skor IS NOT NULL', [$id]) > 0,
            ],
            'lembar' => ['terkumpul' => (int) DB::nilai("SELECT COUNT(*) FROM lembar_kerja WHERE modul_id = ? AND status = 'dikumpulkan'", [$id]) > 0],
            'remidi', 'pengayaan' => ['terkumpul' => Tindak::adaJawaban($id, $jenis)],
            default => [],
        };
    }

    public function editor(array $p): void
    {
        $m = $this->modul($p);
        $jenis = $this->jenis($p);
        $this->tampil('kelola/konten', [
            'm' => $m, 'jenis' => $jenis, 'dataIsi' => Konten::ambil((int) $m['nomor'], $jenis), 'info' => Konten::info($m, $jenis),
            'kunci' => self::kunci($m, $jenis), 'riwayat' => Konten::riwayat((int) $m['id'], $jenis),
            'gambar' => self::daftarGambar((int) $m['nomor']),
        ]);
    }

    public function simpan(array $p): void
    {
        $m = $this->modul($p);
        $jenis = $this->jenis($p);
        $j = input_json();
        if (!is_array($j['isi'] ?? null)) {
            Respon::json(['ok' => false, 'galat' => ['Data tidak terbaca. Muat ulang halaman lalu coba lagi.']], 422);
        }
        $lama = Konten::ambil((int) $m['nomor'], $jenis);
        [$isi, $galat] = KontenValidasi::periksa($jenis, $j['isi'], (int) $m['nomor'], $lama, self::kunci($m, $jenis));
        if ($galat) {
            Respon::json(['ok' => false, 'galat' => array_values(array_unique($galat))], 422);
        }
        Konten::simpan((int) $m['id'], $jenis, $isi, Auth::id());
        Respon::json(['ok' => true, 'pesan' => Konten::JENIS[$jenis]['nama'] . ' Modul ' . $m['nomor'] . ' disimpan.', 'isi' => $isi, 'waktu' => date('H:i')]);
    }

    public function kosongkan(array $p): void
    {
        $m = $this->modul($p);
        $jenis = $this->jenis($p);
        $k = self::kunci($m, $jenis);
        if (!empty($k['terkumpul'])) {
            flash('galat', 'Isi ini sudah dipakai siswa, jadi tidak bisa dikosongkan.');
        } else {
            Konten::simpan((int) $m['id'], $jenis, null, Auth::id());
            flash('sukses', Konten::JENIS[$jenis]['nama'] . ' Modul ' . $m['nomor'] . ' dikosongkan. Langkah ini tidak tampil untuk siswa sampai diisi lagi.');
        }
        Respon::alihkan('/kelola/modul/' . $m['id'] . '/isi/' . $jenis);
    }

    public function pulihkan(array $p): void
    {
        $m = $this->modul($p);
        $jenis = $this->jenis($p);
        $v = Konten::versi($this->id($p, 'rid'), (int) $m['id'], $jenis);
        $balik = '/kelola/modul/' . $m['id'] . '/isi/' . $jenis;
        if (!$v) {
            flash('galat', 'Versi tidak ditemukan.');
            Respon::alihkan($balik);
        }
        if ($v['isi'] === null) {
            if (!empty(self::kunci($m, $jenis)['terkumpul'])) {
                flash('galat', 'Versi itu kosong, sedangkan isi ini sudah dipakai siswa.');
                Respon::alihkan($balik);
            }
            Konten::simpan((int) $m['id'], $jenis, null, Auth::id());
        } else {
            [$isi, $galat] = KontenValidasi::periksa($jenis, $v['isi'], (int) $m['nomor'], Konten::ambil((int) $m['nomor'], $jenis), self::kunci($m, $jenis));
            if ($galat) {
                flash('galat', "Versi itu tidak bisa dipulihkan:\n• " . implode("\n• ", array_slice($galat, 0, 5)));
                Respon::alihkan($balik);
            }
            Konten::simpan((int) $m['id'], $jenis, $isi, Auth::id());
        }
        flash('sukses', 'Versi lama dipulihkan.');
        Respon::alihkan($balik);
    }

    // ---------- gambar praktikum ----------
    public static function daftarGambar(int $nomor): array
    {
        $dir = ROOT . '/public/assets/praktikum/p' . $nomor;
        $g = is_dir($dir) ? array_values(array_filter(scandir($dir), fn($f) => preg_match('/\.(png|jpe?g|webp|gif)$/i', $f))) : [];
        sort($g);
        return $g;
    }

    public function unggahGambar(array $p): void
    {
        $m = $this->modul($p);
        $f = $_FILES['gambar'] ?? null;
        if (!$f || $f['error'] !== UPLOAD_ERR_OK || !is_uploaded_file($f['tmp_name'])) {
            Respon::json(['ok' => false, 'pesan' => 'Unggahan gagal (maks. 5 MB).'], 422);
        }
        $mime = (new finfo(FILEINFO_MIME_TYPE))->file($f['tmp_name']);
        $ext = ['image/png' => 'png', 'image/jpeg' => 'jpg', 'image/webp' => 'webp', 'image/gif' => 'gif'][$mime] ?? null;
        if (!$ext || $f['size'] > 5 * 1024 * 1024 || @getimagesize($f['tmp_name']) === false) {
            Respon::json(['ok' => false, 'pesan' => 'Berkas harus gambar PNG, JPG, WEBP, atau GIF, maksimal 5 MB.'], 422);
        }
        $dir = ROOT . '/public/assets/praktikum/p' . (int) $m['nomor'];
        if (!is_dir($dir) && !@mkdir($dir, 0755, true)) {
            Respon::json(['ok' => false, 'pesan' => 'Folder gambar tidak bisa dibuat di server.'], 500);
        }
        $nama = 'u-' . date('ymd') . '-' . bin2hex(random_bytes(4)) . '.' . $ext;
        if (!move_uploaded_file($f['tmp_name'], $dir . '/' . $nama)) {
            Respon::json(['ok' => false, 'pesan' => 'Gambar tidak bisa disimpan di server.'], 500);
        }
        @chmod($dir . '/' . $nama, 0644);
        Respon::json(['ok' => true, 'nama' => $nama, 'url' => asset('praktikum/p' . (int) $m['nomor'] . '/' . $nama)]);
    }

    // ---------- hapus modul ----------
    public static function adaDataSiswa(int $modulId): bool
    {
        foreach (['modul_siswa', 'lkpd_pengumpulan', 'lembar_kerja'] as $t) {
            if ((int) DB::nilai("SELECT COUNT(*) FROM $t WHERE modul_id = ?", [$modulId]) > 0) {
                return true;
            }
        }
        return Tindak::adaJawaban($modulId, null);
    }

    public function hapusModul(array $p): void
    {
        $m = $this->modul($p);
        if (self::adaDataSiswa((int) $m['id'])) {
            flash('galat', 'Modul ' . $m['nomor'] . ' sudah punya data siswa, jadi tidak bisa dihapus. Ubah statusnya menjadi Terkunci bila tidak dipakai lagi.');
            Respon::alihkan('/kelola/modul/' . $m['id']);
        }
        if ((string) ($_POST['konfirmasi'] ?? '') !== (string) $m['nomor']) {
            flash('galat', 'Ketik nomor modul (' . $m['nomor'] . ') untuk mengonfirmasi penghapusan.');
            Respon::alihkan('/kelola/modul/' . $m['id']);
        }
        if ($m['materi_berkas']) {
            @unlink(ROOT . '/storage/uploads/materi/' . basename($m['materi_berkas']));
        }
        foreach (Modul::DOKUMEN as $d) {
            if (!empty($m[$d['kolom']])) {
                @unlink(ROOT . '/storage/uploads/dokumen/' . basename($m[$d['kolom']]));
            }
        }
        DB::jalankan('DELETE FROM lembar_akses WHERE modul_id = ?', [$m['id']]);
        DB::jalankan('DELETE FROM modul WHERE id = ?', [$m['id']]);
        flash('sukses', 'Modul ' . $m['nomor'] . ' (' . $m['judul'] . ') dihapus.');
        Respon::alihkan('/kelola/modul');
    }
}
