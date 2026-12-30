<?php
// REST API v1: token akses, profil, modul, materi, dan kemajuan praktikum. Dokumentasi: docs/API.md
final class ApiController extends ApiKontroler
{
    /** GET /api/v1 — keterangan singkat API dan daftar alamatnya. */
    public function info(array $p): void
    {
        $this->kirim([
            'nama' => 'MIKRO-NET REST API', 'versi' => '1',
            'otentikasi' => 'POST /api/v1/token dengan email dan password, lalu kirim header "Authorization: Bearer <token>".',
            'dokumentasi' => 'docs/API.md',
            'alamat' => [
                'POST /api/v1/token', 'DELETE /api/v1/token', 'GET /api/v1/saya',
                'GET /api/v1/modul', 'GET /api/v1/modul/{id}', 'GET /api/v1/modul/{id}/materi', 'GET /api/v1/modul/{id}/bacaan',
                'GET /api/v1/modul/{id}/praktikum', 'PATCH /api/v1/modul/{id}/praktikum',
                'GET /api/v1/modul/{id}/pengumpulan', 'PUT /api/v1/modul/{id}/pengumpulan', 'POST /api/v1/modul/{id}/pengumpulan/kirim',
                'POST /api/v1/modul/{id}/pengumpulan/berkas', 'DELETE /api/v1/modul/{id}/pengumpulan/berkas/{berkas}', 'GET /api/v1/berkas/{id}',
                'GET /api/v1/kelas', 'GET /api/v1/kelas/{id}/pengumpulan?modul={id}',
                'GET /api/v1/soal', 'POST /api/v1/soal', 'GET /api/v1/soal/{id}', 'PUT /api/v1/soal/{id}', 'DELETE /api/v1/soal/{id}',
                'GET /api/v1/diskusi', 'POST /api/v1/diskusi', 'GET /api/v1/diskusi/{id}', 'POST /api/v1/diskusi/{id}/balas', 'POST /api/v1/diskusi/{id}/ikut',
                'GET /api/v1/notifikasi?sejak={id}', 'PATCH /api/v1/notifikasi/{id}', 'POST /api/v1/notifikasi/baca', 'POST /api/v1/tautan-web', 'PATCH /api/v1/modul/{id}/materi',
            ],
        ]);
    }

    // ---------- Token ----------

    /** POST /api/v1/token {email, password, perangkat?} → 201 {token, kedaluwarsa_pada, pengguna} */
    public function buatToken(array $p): void
    {
        $in = $this->masukan();
        $email = mb_substr(trim((string) ($in['email'] ?? '')), 0, 190);
        $sandi = (string) ($in['password'] ?? '');
        if ($email === '' || $sandi === '') {
            $this->galat(422, 'Email dan kata sandi wajib diisi.', array_filter(['email' => $email === '' ? 'wajib' : null, 'password' => $sandi === '' ? 'wajib' : null]));
        }
        $terbatas = false;
        [$u, $pesan] = AuthController::periksaMasuk($email, $sandi, $_SERVER['REMOTE_ADDR'] ?? '0', $terbatas);
        if (!$u) {
            if ($terbatas) {
                header('Retry-After: ' . (AuthController::JENDELA_MENIT * 60));
                $this->galat(429, $pesan);
            }
            $this->galat(401, $pesan);
        }
        if ((int) $u['harus_ganti_password'] === 1) {
            $this->galat(403, 'Akun ini masih menggunakan kata sandi sementara. Ubah kata sandi melalui situs MIKRO-NET, lalu masuk kembali ke aplikasi.');
        }
        [$token, $habis] = Token::buat((int) $u['id'], (string) ($in['perangkat'] ?? 'Aplikasi'));
        $this->kirim(['token' => $token, 'jenis' => 'Bearer', 'kedaluwarsa_pada' => $habis, 'pengguna' => $this->profil($u)], 201);
    }

    /** DELETE /api/v1/token — keluar: cabut token yang sedang dipakai. */
    public function hapusToken(array $p): void
    {
        Token::hapus((int) Auth::pengguna()['token_id']);
        Respon::kosong();
    }

    /** GET /api/v1/saya — profil pengguna pemilik token (siswa: beserta kelasnya). */
    public function saya(array $p): void
    {
        $u = Auth::pengguna();
        $d = $this->profil($u);
        if ($u['peran'] === 'siswa') {
            $k = DB::satu('SELECT k.id, k.nama FROM kelas_anggota a JOIN kelas k ON k.id = a.kelas_id WHERE a.siswa_id = ?', [$u['id']]);
            $d['kelas'] = $k ? ['id' => (int) $k['id'], 'nama' => $k['nama']] : null;
        }
        $this->kirim($d);
    }

    // ---------- Modul (siswa) ----------

    private function ringkasModul(array $m, ?array $langkah): array
    {
        return [
            'id' => (int) $m['id'], 'nomor' => (int) $m['nomor'], 'judul' => $m['judul'], 'ringkasan' => $m['ringkasan'],
            'tanggal' => $m['tanggal'], 'status' => $m['status'], 'ikon' => $m['ikon'],
            'persen' => $langkah !== null ? Modul::persen($langkah) : null,
        ];
    }

    /** GET /api/v1/modul — semua modul; kemajuan hanya untuk modul yang sudah terbit. */
    public function daftarModul(array $p): void
    {
        $data = [];
        foreach (Modul::semua() as $m) {
            $data[] = $this->ringkasModul($m, $m['status'] === 'terbit' ? Modul::langkah($m, Auth::id()) : null);
        }
        $this->kirim($data);
    }

    /** GET /api/v1/modul/{id} — detail modul, tujuan pembelajaran, dan status enam langkahnya. */
    public function detailModul(array $p): void
    {
        $m = $this->modulTerbit($p);
        $langkah = Modul::langkah($m, Auth::id());
        $d = $this->ringkasModul($m, $langkah) + [
            'tujuan' => Modul::tujuanDaftar($m),
            'langkah' => array_map(fn($l) => ['kunci' => $l['kunci'], 'judul' => $l['judul'], 'keterangan' => $l['ket'], 'status' => $l['status']], $langkah),
            'materi_url' => $this->urlPenuh('api/v1/modul/' . $m['id'] . '/materi'),
            'bacaan_url' => Modul::dokumen($m, 'bacaan')['jalan'] !== '' ? $this->urlPenuh('api/v1/modul/' . $m['id'] . '/bacaan') : null,
        ];
        $this->kirim($d);
    }

    /** GET /api/v1/modul/{id}/materi — slide materi (PDF). */
    public function materi(array $p): void
    {
        $m = $this->modulTerbit($p);
        $b = Modul::berkasMateri($m);
        if ($b['jalan'] === '') {
            $this->galat(404, 'Materi belum diunggah.');
        }
        Respon::berkas($b['jalan'], 'materi-' . $m['nomor'] . '.pdf', 'application/pdf');
    }

    /** GET /api/v1/modul/{id}/bacaan — bahan bacaan siswa (PDF). */
    public function bacaan(array $p): void
    {
        $m = $this->modulTerbit($p);
        $d = Modul::dokumen($m, 'bacaan');
        if ($d['jalan'] === '') {
            $this->galat(404, 'Bahan bacaan untuk modul ini belum tersedia.');
        }
        Respon::berkas($d['jalan'], 'Bahan-Bacaan-Pertemuan-' . $m['nomor'] . '.pdf', 'application/pdf');
    }

    // ---------- Praktikum ----------

    private function defPraktikum(array $m): array
    {
        $this->langkahBoleh($m, 'praktikum');
        $def = Modul::praktikum((int) $m['nomor']);
        if (!$def) {
            $this->galat(404, 'Panduan praktikum untuk modul ini belum tersedia.');
        }
        return $def;
    }

    /** GET /api/v1/modul/{id}/praktikum — panduan langkah demi langkah (gambar sebagai URL lengkap) dan kemajuan siswa. */
    public function praktikum(array $p): void
    {
        $m = $this->modulTerbit($p);
        $def = $this->defPraktikum($m);
        $gb = fn(string $f) => $this->urlPenuh('assets/praktikum/p' . (int) $m['nomor'] . '/' . basename($f));
        $no = 0;
        $tahap = [];
        foreach ($def['tahap'] as $t) {
            $langkah = [];
            foreach ($t['langkah'] ?? [] as $s) {
                $s['gambar'] = array_map($gb, (array) ($s['gambar'] ?? []));
                $langkah[] = ['no' => ++$no] + $s;
            }
            $tahap[] = ['judul' => $t['judul'] ?? '', 'langkah' => $langkah];
        }
        $topologi = $def['topologi'] ?? null;
        if (is_array($topologi) && !empty($topologi['gambar'])) {
            $topologi['gambar'] = $gb((string) $topologi['gambar']);
        }
        $pr = Modul::progres((int) $m['id'], Auth::id());
        $this->kirim([
            'judul' => $def['judul'] ?? 'Praktikum', 'sub' => $def['sub'] ?? null, 'durasi' => $def['durasi'] ?? null,
            'tujuan' => $def['tujuan'] ?? [], 'alat' => $def['alat'] ?? [], 'topologi' => $topologi, 'tahap' => $tahap,
            'tantangan' => $def['tantangan'] ?? null, 'masalah' => $def['masalah'] ?? null,
            'kemajuan' => ['langkah' => (int) $pr['praktikum_langkah'], 'total' => $no, 'selesai' => (int) $pr['praktikum_selesai'] === 1],
        ]);
    }

    /** PATCH /api/v1/modul/{id}/praktikum {langkah?, selesai?} — kemajuan hanya maju; "selesai" bila sudah sampai langkah terakhir. */
    public function praktikumProgres(array $p): void
    {
        $m = $this->modulTerbit($p);
        $def = $this->defPraktikum($m);
        $in = $this->masukan();
        $total = Modul::jumlahLangkahPraktikum($def);
        $lama = Modul::progres((int) $m['id'], Auth::id());
        if (isset($in['langkah']) && (!is_numeric($in['langkah']) || (int) $in['langkah'] < 0)) {
            $this->galat(422, 'langkah harus bilangan bulat 0 sampai ' . $total . '.', ['langkah' => 'tidak valid']);
        }
        $maju = max((int) $lama['praktikum_langkah'], min($total, (int) ($in['langkah'] ?? 0)));
        $kolom = ['praktikum_langkah' => $maju];
        if (!empty($in['selesai'])) {
            if ($maju < $total) {
                $this->galat(422, 'Baca hingga langkah terakhir (' . $total . ').', ['selesai' => 'belum sampai langkah terakhir']);
            }
            $kolom['praktikum_selesai'] = 1;
        }
        Modul::catat((int) $m['id'], Auth::id(), $kolom);
        $this->kirim(['langkah' => $maju, 'total' => $total, 'selesai' => !empty($kolom['praktikum_selesai']) || (int) $lama['praktikum_selesai'] === 1]);
    }

    /** PATCH /api/v1/modul/{id}/materi {halaman, total} — kemajuan membaca slide materi di aplikasi. Aturannya sama dengan web: hanya maju. */
    public function materiProgres(array $p): void
    {
        $m = $this->modulTerbit($p);
        $in = $this->masukan();
        $total = is_numeric($in['total'] ?? null) ? (int) $in['total'] : 0;
        $hal = is_numeric($in['halaman'] ?? null) ? (int) $in['halaman'] : -1;
        if ($total < 1 || $total > 2000 || $hal < 0 || $hal > $total) {
            $this->galat(422, 'total harus 1 sampai 2000 dan halaman 0 sampai total.', ['halaman' => 'tidak valid']);
        }
        $lama = Modul::progres((int) $m['id'], Auth::id());
        $jauh = max($hal, (int) $lama['halaman_terakhir']);
        Modul::catat((int) $m['id'], Auth::id(), ['halaman_terakhir' => $jauh, 'total_halaman' => $total]);
        $this->kirim(['halaman' => $jauh, 'total' => $total, 'selesai' => $jauh >= $total]);
    }
}
