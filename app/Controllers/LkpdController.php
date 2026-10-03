<?php
// LKPD siswa: tampil, simpan otomatis, unggah berkas, kumpulkan. Berkas disimpan di luar folder publik.
final class LkpdController extends Kontroler
{
    private const EKSTENSI = [
        'jpg' => 'image/jpeg', 'jpeg' => 'image/jpeg', 'png' => 'image/png', 'webp' => 'image/webp',
        'pdf' => 'application/pdf', 'pkt' => 'application/octet-stream', 'zip' => 'application/zip',
    ];
    private const MAKS_BYTE = 20 * 1024 * 1024;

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
        if ($pg['status'] === 'dikumpulkan') {
            Respon::json(['ok' => false, 'pesan' => 'LKPD sudah dikumpulkan dan dikunci.'], 409);
        }
        $butirId = (string) ($_POST['butir_id'] ?? '');
        $butir = Lkpd::butir($def)[$butirId] ?? null;
        if (!$butir || $butir['jenis'] !== 'berkas') {
            Respon::json(['ok' => false, 'pesan' => 'Butir tidak valid.'], 422);
        }
        $f = $_FILES['berkas'] ?? null;
        if (!$f || $f['error'] !== UPLOAD_ERR_OK || !is_uploaded_file($f['tmp_name'])) {
            $pesan = ($f['error'] ?? 0) === UPLOAD_ERR_INI_SIZE || ($f['error'] ?? 0) === UPLOAD_ERR_FORM_SIZE
                ? 'Berkas terlalu besar (maks. 20 MB).' : 'Unggahan gagal. Coba lagi.';
            Respon::json(['ok' => false, 'pesan' => $pesan], 422);
        }
        if ($f['size'] > self::MAKS_BYTE) {
            Respon::json(['ok' => false, 'pesan' => 'Berkas terlalu besar (maks. 20 MB).'], 422);
        }
        $ext = strtolower(pathinfo($f['name'], PATHINFO_EXTENSION));
        if (!isset(self::EKSTENSI[$ext])) {
            Respon::json(['ok' => false, 'pesan' => 'Jenis berkas tidak diizinkan. Boleh: ' . implode(', ', array_keys(self::EKSTENSI)) . '.'], 422);
        }
        // Untuk gambar dan PDF, isi berkas harus benar-benar cocok dengan ekstensinya.
        $mime = self::EKSTENSI[$ext];
        if (in_array($ext, ['jpg', 'jpeg', 'png', 'webp', 'pdf'], true)) {
            $asli = (new finfo(FILEINFO_MIME_TYPE))->file($f['tmp_name']);
            $cocok = ($ext === 'pdf' && $asli === 'application/pdf') || ($ext !== 'pdf' && $asli === $mime);
            if (!$cocok) {
                Respon::json(['ok' => false, 'pesan' => 'Isi berkas tidak sesuai dengan jenisnya.'], 422);
            }
        }
        $maksFile = (int) ($butir['maks_berkas'] ?? 3);
        $sudah = array_filter(Lkpd::berkas((int) $pg['id']), fn($b) => $b['butir_id'] === $butirId);
        if (count($sudah) >= $maksFile) {
            Respon::json(['ok' => false, 'pesan' => 'Maksimal ' . $maksFile . ' berkas untuk butir ini. Hapus dulu yang lama.'], 422);
        }
        $dir = ROOT . '/storage/uploads/lkpd';
        if (!is_dir($dir)) {
            mkdir($dir, 0775, true);
        }
        $nama = bin2hex(random_bytes(16)) . '.' . $ext;
        if (!move_uploaded_file($f['tmp_name'], $dir . '/' . $nama)) {
            Respon::json(['ok' => false, 'pesan' => 'Berkas tidak bisa disimpan di server.'], 500);
        }
        $asliNama = mb_substr(preg_replace('/[^\p{L}\p{N}._\- ()]/u', '_', basename($f['name'])), 0, 200);
        $id = DB::sisip(
            'INSERT INTO lkpd_berkas (pengumpulan_id, butir_id, nama_asli, jalan, mime, ukuran, dibuat_pada) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [$pg['id'], $butirId, $asliNama, $nama, $mime, (int) $f['size'], sekarang()]
        );
        Respon::json(['ok' => true, 'berkas' => ['id' => $id, 'nama' => $asliNama, 'ukuran' => ukuran_berkas((int) $f['size']), 'url' => url('lkpd/berkas/' . $id), 'gambar' => str_starts_with($mime, 'image/')]]);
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
        @unlink(ROOT . '/storage/uploads/lkpd/' . basename($b['jalan']));
        DB::jalankan('DELETE FROM lkpd_berkas WHERE id = ?', [$b['id']]);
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
        $pg = Lkpd::byId((int) $pg['id']);
        $berkas = [];
        foreach (Lkpd::berkas((int) $pg['id']) as $b) {
            $berkas[$b['butir_id']] = ($berkas[$b['butir_id']] ?? 0) + 1;
        }
        $kurang = [];
        foreach (Lkpd::butir($def) as $id => $b) {
            if (($b['wajib'] ?? true) === false) {
                continue;
            }
            $terisi = $b['jenis'] === 'berkas' ? !empty($berkas[$id]) : trim((string) ($pg['jawaban_arr'][$id] ?? '')) !== '';
            if (!$terisi) {
                $kurang[] = $b['label'] ?? $id;
            }
        }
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
