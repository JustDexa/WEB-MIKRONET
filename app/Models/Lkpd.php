<?php
// Model LKPD: definisi soal (dari berkas JSON), jawaban siswa, unggahan, dan penilaian.
final class Lkpd
{
    /** Definisi LKPD dibaca dari database/content/lkpd-p{nomor}.json. Null = belum ada. */
    public static function definisi(int $nomor): ?array
    {
        $d = Konten::ambil($nomor, 'lkpd');
        return is_array($d) && !empty($d['bagian']) ? $d : null;
    }

    /** Semua butir soal dalam satu daftar datar: id => butir. */
    public static function butir(array $def): array
    {
        $hasil = [];
        foreach ($def['bagian'] ?? [] as $b) {
            foreach ($b['butir'] ?? [] as $x) {
                $hasil[$x['id']] = $x;
            }
        }
        return $hasil;
    }

    public static function ambil(int $modulId, int $siswaId): ?array
    {
        $r = DB::satu('SELECT * FROM lkpd_pengumpulan WHERE modul_id = ? AND siswa_id = ?', [$modulId, $siswaId]);
        if ($r) {
            $r['jawaban_arr'] = json_decode((string) $r['jawaban'], true) ?: [];
        }
        return $r;
    }

    public static function byId(int $id): ?array
    {
        $r = DB::satu('SELECT * FROM lkpd_pengumpulan WHERE id = ?', [$id]);
        if ($r) {
            $r['jawaban_arr'] = json_decode((string) $r['jawaban'], true) ?: [];
        }
        return $r;
    }

    public static function pastikan(int $modulId, int $siswaId): array
    {
        $r = self::ambil($modulId, $siswaId);
        if (!$r) {
            DB::jalankan(
                'INSERT INTO lkpd_pengumpulan (modul_id, siswa_id, jawaban, status, dibuat_pada, diperbarui_pada) VALUES (?, ?, ?, ?, ?, ?)',
                [$modulId, $siswaId, '{}', 'draf', sekarang(), sekarang()]
            );
            $r = self::ambil($modulId, $siswaId);
        }
        return $r;
    }

    /** Simpan jawaban. Hanya id butir yang ada di definisi yang diterima (daftar putih). */
    public static function simpanJawaban(int $pengumpulanId, array $def, array $jawaban): void
    {
        $butir = self::butir($def);
        $lama = self::byId($pengumpulanId)['jawaban_arr'] ?? [];
        foreach ($jawaban as $id => $nilai) {
            if (!isset($butir[$id]) || $butir[$id]['jenis'] === 'berkas' || !is_string($nilai)) {
                continue;
            }
            $nilai = mb_substr($nilai, 0, 5000);
            if ($butir[$id]['jenis'] === 'pilihan' && $nilai !== '' && !in_array($nilai, $butir[$id]['opsi'] ?? [], true)) {
                continue;
            }
            $lama[$id] = $nilai;
        }
        DB::jalankan(
            'UPDATE lkpd_pengumpulan SET jawaban = ?, diperbarui_pada = ? WHERE id = ?',
            [json_encode($lama, JSON_UNESCAPED_UNICODE), sekarang(), $pengumpulanId]
        );
    }

    public static function kumpulkan(int $pengumpulanId): void
    {
        DB::jalankan(
            "UPDATE lkpd_pengumpulan SET status = 'dikumpulkan', dikumpulkan_pada = ?, diperbarui_pada = ? WHERE id = ?",
            [sekarang(), sekarang(), $pengumpulanId]
        );
    }

    public static function kembalikan(int $pengumpulanId): void
    {
        DB::jalankan(
            "UPDATE lkpd_pengumpulan SET status = 'draf', dikumpulkan_pada = NULL, rubrik_skor = NULL, skor = NULL, skor_maks = NULL, nilai = NULL, dinilai_pada = NULL, diperbarui_pada = ? WHERE id = ?",
            [sekarang(), $pengumpulanId]
        );
    }

    public static function berkas(int $pengumpulanId): array
    {
        return DB::semua('SELECT * FROM lkpd_berkas WHERE pengumpulan_id = ? ORDER BY id', [$pengumpulanId]);
    }

    public static function berkasById(int $id): ?array
    {
        return DB::satu('SELECT b.*, p.siswa_id, p.modul_id FROM lkpd_berkas b JOIN lkpd_pengumpulan p ON p.id = b.pengumpulan_id WHERE b.id = ?', [$id]);
    }

    public static function nilai(int $pengumpulanId, array $skorRubrik, int $skorMaks, string $catatan): int
    {
        $skor = array_sum($skorRubrik);
        $nilai = $skorMaks > 0 ? (int) round($skor / $skorMaks * 100) : 0;
        DB::jalankan(
            'UPDATE lkpd_pengumpulan SET rubrik_skor = ?, skor = ?, skor_maks = ?, nilai = ?, catatan = ?, dinilai_pada = ?, diperbarui_pada = ? WHERE id = ?',
            [json_encode(array_values($skorRubrik)), $skor, $skorMaks, $nilai, $catatan, sekarang(), sekarang(), $pengumpulanId]
        );
        return $nilai;
    }

    /** Status pengumpulan semua siswa dalam satu kelas untuk satu modul. */
    public static function rekapKelas(int $kelasId, int $modulId): array
    {
        return DB::semua(
            'SELECT u.id AS siswa_id, u.nama, u.nis, p.id AS pengumpulan_id, p.status, p.dikumpulkan_pada, p.nilai,
                    l.id AS lembar_id, l.status AS lembar_status, l.skor_pg AS lembar_skor_pg, l.nilai AS lembar_nilai
             FROM kelas_anggota a
             JOIN users u ON u.id = a.siswa_id
             LEFT JOIN lkpd_pengumpulan p ON p.siswa_id = u.id AND p.modul_id = ?
             LEFT JOIN lembar_kerja l ON l.siswa_id = u.id AND l.modul_id = ?
             WHERE a.kelas_id = ? ORDER BY u.nama',
            [$modulId, $modulId, $kelasId]
        );
    }

    /** Jenis berkas yang boleh diunggah ke Pengumpulan (ekstensi => MIME yang disimpan). */
    public const EKSTENSI = [
        'jpg' => 'image/jpeg', 'jpeg' => 'image/jpeg', 'png' => 'image/png', 'webp' => 'image/webp',
        'pdf' => 'application/pdf', 'pkt' => 'application/octet-stream', 'zip' => 'application/zip',
        'rsc' => 'text/plain', // hasil /export konfigurasi MikroTik (teks), selalu diunduh, tidak ditampilkan
    ];
    public const MAKS_BYTE = 20 * 1024 * 1024;

    /**
     * Periksa lalu simpan satu berkas unggahan ($_FILES['...']) untuk butir $butirId (dipakai web dan REST API).
     * Mengembalikan [kode HTTP, pesan galat atau null, baris berkas baru atau null].
     */
    public static function simpanBerkas(array $pg, array $def, string $butirId, ?array $f): array
    {
        if ($pg['status'] === 'dikumpulkan') {
            return [409, 'LKPD sudah dikumpulkan dan dikunci.', null];
        }
        $butir = self::butir($def)[$butirId] ?? null;
        if (!$butir || $butir['jenis'] !== 'berkas') {
            return [422, 'Butir tidak valid.', null];
        }
        if (!$f || ($f['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK || !is_uploaded_file($f['tmp_name'])) {
            $err = $f['error'] ?? 0;
            return [422, $err === UPLOAD_ERR_INI_SIZE || $err === UPLOAD_ERR_FORM_SIZE ? 'Berkas terlalu besar (maks. 20 MB).' : 'Unggahan gagal. Coba lagi.', null];
        }
        if ($f['size'] > self::MAKS_BYTE) {
            return [422, 'Berkas terlalu besar (maks. 20 MB).', null];
        }
        $ext = strtolower(pathinfo($f['name'], PATHINFO_EXTENSION));
        if (!isset(self::EKSTENSI[$ext])) {
            return [422, 'Jenis berkas tidak diizinkan. Boleh: ' . implode(', ', array_keys(self::EKSTENSI)) . '.', null];
        }
        // Untuk gambar dan PDF, isi berkas harus benar-benar cocok dengan ekstensinya.
        $mime = self::EKSTENSI[$ext];
        if (in_array($ext, ['jpg', 'jpeg', 'png', 'webp', 'pdf'], true)) {
            $asli = (new finfo(FILEINFO_MIME_TYPE))->file($f['tmp_name']);
            $cocok = ($ext === 'pdf' && $asli === 'application/pdf') || ($ext !== 'pdf' && $asli === $mime);
            if (!$cocok) {
                return [422, 'Isi berkas tidak sesuai dengan jenisnya.', null];
            }
        } elseif ($ext === 'rsc' && (new finfo(FILEINFO_MIME_TYPE))->file($f['tmp_name']) !== 'text/plain') {
            return [422, 'Berkas .rsc harus berupa teks hasil /export dari MikroTik.', null];
        }
        $maksFile = (int) ($butir['maks_berkas'] ?? 3);
        $sudah = array_filter(self::berkas((int) $pg['id']), fn($b) => $b['butir_id'] === $butirId);
        if (count($sudah) >= $maksFile) {
            return [422, 'Maksimal ' . $maksFile . ' berkas untuk butir ini. Hapus berkas lama terlebih dahulu.', null];
        }
        $dir = ROOT . '/storage/uploads/lkpd';
        if (!is_dir($dir)) {
            mkdir($dir, 0775, true);
        }
        $nama = bin2hex(random_bytes(16)) . '.' . $ext;
        if (!move_uploaded_file($f['tmp_name'], $dir . '/' . $nama)) {
            return [500, 'Berkas tidak dapat disimpan di server.', null];
        }
        $asliNama = mb_substr(preg_replace('/[^\p{L}\p{N}._\- ()]/u', '_', basename($f['name'])), 0, 200);
        $id = DB::sisip(
            'INSERT INTO lkpd_berkas (pengumpulan_id, butir_id, nama_asli, jalan, mime, ukuran, dibuat_pada) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [$pg['id'], $butirId, $asliNama, $nama, $mime, (int) $f['size'], sekarang()]
        );
        return [201, null, self::berkasById($id)];
    }

    /** Hapus satu berkas unggahan beserta berkas fisiknya. */
    public static function hapusBerkas(array $b): void
    {
        @unlink(ROOT . '/storage/uploads/lkpd/' . basename($b['jalan']));
        DB::jalankan('DELETE FROM lkpd_berkas WHERE id = ?', [$b['id']]);
    }

    /** Label butir wajib yang belum diisi/diunggah (kosong = siap dikumpulkan). */
    public static function kekurangan(array $def, array $pg): array
    {
        $berkas = [];
        foreach (self::berkas((int) $pg['id']) as $b) {
            $berkas[$b['butir_id']] = ($berkas[$b['butir_id']] ?? 0) + 1;
        }
        $kurang = [];
        foreach (self::butir($def) as $id => $b) {
            if (($b['wajib'] ?? true) === false) {
                continue;
            }
            $terisi = $b['jenis'] === 'berkas' ? !empty($berkas[$id]) : trim((string) ($pg['jawaban_arr'][$id] ?? '')) !== '';
            if (!$terisi) {
                $kurang[] = $b['label'] ?? $id;
            }
        }
        return $kurang;
    }
}
