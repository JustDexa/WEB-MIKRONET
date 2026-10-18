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
}
