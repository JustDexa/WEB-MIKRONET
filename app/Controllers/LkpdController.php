<?php
// LKPD siswa: tampil, simpan otomatis, unggah berkas, kumpulkan. Berkas disimpan di luar folder publik.
final class LkpdController extends Kontroler
{
    private function konteks(array $p): array
    {
        $m = $this->modulTerbuka($p);
        $this->langkahBuka($m, 'lkpd', !str_contains((string) ($_SERVER['HTTP_ACCEPT'] ?? ''), 'text/html') && ($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'GET');
        $def = Lkpd::definisi((int) $m['nomor']);
        if (!$def) {
            flash('info', 'LKPD untuk modul ini belum tersedia.');
            Respon::alihkan('/modul/' . $m['id']);
        }
        return [$m, $def, Lkpd::pastikan((int) $m['id'], Auth::id())];
    }

    public function halaman(array $p): void
    {
        [$m, $def, $pg] = $this->konteks($p);
        $berkas = [];
        foreach (Lkpd::berkas((int) $pg['id']) as $b) {
            $berkas[$b['butir_id']][] = $b;
        }
        $this->tampil('siswa/lkpd', [
            'm' => $m, 'def' => $def, 'pg' => $pg, 'berkas' => $berkas, 'langkah' => Modul::langkah($m, Auth::id()),
            'terkunci' => $pg['status'] === 'dikumpulkan',
            'rubrikSkor' => $pg['rubrik_skor'] ? json_decode($pg['rubrik_skor'], true) : null,
        ]);
    }

    /** Simpan otomatis (dipanggil JavaScript setelah pengguna berhenti mengetik). */
    public function simpan(array $p): void
    {
        [$m, $def, $pg] = $this->konteks($p);
        if ($pg['status'] === 'dikumpulkan') {
            Respon::json(['ok' => false, 'pesan' => 'LKPD sudah dikumpulkan dan dikunci.'], 409);
        }
        $j = input_json();
        Lkpd::simpanJawaban((int) $pg['id'], $def, is_array($j['jawaban'] ?? null) ? $j['jawaban'] : []);
        Respon::json(['ok' => true, 'waktu' => date('H:i')]);
    }

    public function unggah(array $p): void
    {
        [$m, $def, $pg] = $this->konteks($p);
        [$kode, $galat, $b] = Lkpd::simpanBerkas($pg, $def, (string) ($_POST['butir_id'] ?? ''), $_FILES['berkas'] ?? null);
        if ($galat) {
            Respon::json(['ok' => false, 'pesan' => $galat], $kode);
        }
        Respon::json(['ok' => true, 'berkas' => ['id' => (int) $b['id'], 'nama' => $b['nama_asli'], 'ukuran' => ukuran_berkas((int) $b['ukuran']), 'url' => url('lkpd/berkas/' . $b['id']), 'gambar' => str_starts_with($b['mime'], 'image/')]]);
    }

    public function hapusBerkas(array $p): void
    {
        $b = Lkpd::berkasById($this->id($p));
        if (!$b || (int) $b['siswa_id'] !== Auth::id()) {
            Respon::galat(404);
        }
        $pg = Lkpd::byId((int) $b['pengumpulan_id']);
        if ($pg['status'] === 'dikumpulkan') {
            Respon::json(['ok' => false, 'pesan' => 'LKPD sudah dikumpulkan dan dikunci.'], 409);
        }
        Lkpd::hapusBerkas($b);
        Respon::json(['ok' => true]);
    }

    public function kumpul(array $p): void
    {
        [$m, $def, $pg] = $this->konteks($p);
        if ($pg['status'] === 'dikumpulkan') {
            Respon::alihkan('/modul/' . $m['id'] . '/lkpd');
        }
        // Simpan isian terakhir yang ikut terkirim bersama tombol Kumpulkan.
        if (isset($_POST['j']) && is_array($_POST['j'])) {
            Lkpd::simpanJawaban((int) $pg['id'], $def, $_POST['j']);
        }
        $kurang = Lkpd::kekurangan($def, Lkpd::byId((int) $pg['id']));
        if ($kurang) {
            flash('galat', "Masih ada yang belum diisi:\n• " . implode("\n• ", array_slice($kurang, 0, 6)) . (count($kurang) > 6 ? "\n• dan " . (count($kurang) - 6) . " lainnya" : ''));
            Respon::alihkan('/modul/' . $m['id'] . '/lkpd');
        }
        Lkpd::kumpulkan((int) $pg['id']);
        $sel = Modul::berikut(Modul::langkah($m, Auth::id()), 'lkpd');
        flash('sukses', 'Hasil praktikum berhasil dikumpulkan.' . ($sel ? ' Lanjut ke ' . ($sel['kunci'] === 'lembar' ? 'LKPD' : $sel['judul']) . '.' : ''));
        Respon::alihkan($sel ? $sel['href'] : '/modul/' . $m['id']);
    }

    /** Kirim berkas unggahan hanya kepada: pemiliknya, guru yang mengampu kelasnya, atau admin. */
    public function berkas(array $p): void
    {
        $b = Lkpd::berkasById($this->id($p));
        $u = Auth::pengguna();
        if (!$b || !GuruController::bolehLihatSiswa($u, (int) $b['siswa_id'])) {
            Respon::galat(404);
        }
        $gambarPdf = str_starts_with($b['mime'], 'image/') || $b['mime'] === 'application/pdf';
        Respon::berkas(ROOT . '/storage/uploads/lkpd/' . basename($b['jalan']), $b['nama_asli'], $b['mime'], !$gambarPdf);
    }
}
