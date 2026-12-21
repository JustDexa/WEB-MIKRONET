<?php
// REST API v1: ruang diskusi (semua peran) dan notifikasi untuk aplikasi mobile.
// Aturan sama dengan halaman /diskusi di web: ruang 'umum' = semua kelas, selain itu id kelas.
final class ApiDiskusiController extends ApiKontroler
{
    /** Ruang yang boleh dipakai menulis: 'umum' + kelas sendiri (siswa) / kelas yang diajar (guru) / semua (admin). */
    private function ruangBoleh(array $u): array
    {
        $kelas = match ($u['peran']) {
            'siswa' => array_filter([Kelas::dariSiswa((int) $u['id'])]),
            'guru' => Kelas::milikGuru((int) $u['id']),
            default => Kelas::semua(),
        };
        $r = [['id' => 'umum', 'nama' => 'Semua kelas']];
        foreach ($kelas as $k) {
            $r[] = ['id' => (string) $k['id'], 'nama' => $k['nama']];
        }
        return $r;
    }

    private function topikJson(array $t, int $uid): array
    {
        return [
            'id' => (int) $t['id'],
            'judul' => $t['judul'],
            'isi' => $t['isi'],
            'penulis' => ['id' => (int) $t['penulis_id'], 'nama' => $t['penulis_nama'], 'peran' => $t['penulis_peran']],
            'ruang' => $t['kelas_id'] === null ? null : ['id' => (int) $t['kelas_id'], 'nama' => $t['kelas_nama']],
            'modul' => $t['modul_id'] === null ? null : ['id' => (int) $t['modul_id'], 'nomor' => (int) $t['modul_nomor'], 'judul' => $t['modul_judul']],
            'jumlah_balasan' => (int) $t['jumlah_balasan'],
            'jumlah_ikut' => (int) $t['jumlah_ikut'],
            'dijawab_guru' => (int) $t['balasan_guru'] > 0,
            'disematkan' => (int) $t['disematkan'] === 1,
            'selesai' => (int) $t['selesai'] === 1,
            'saya_ikut' => (int) $t['saya_ikut'] > 0,
            'milik_saya' => (int) $t['penulis_id'] === $uid,
            'dibuat_pada' => $t['dibuat_pada'],
            'aktivitas_pada' => $t['aktivitas_pada'],
        ];
    }

    private function topikBoleh(array $p): array
    {
        $u = Auth::pengguna();
        $t = Diskusi::topik($this->id($p), (int) $u['id']);
        if (!$t || !Diskusi::bolehLihat($t, $u)) {
            $this->galat(404, 'Diskusi tidak ditemukan.');
        }
        return [$t, $u];
    }

    /** GET /api/v1/diskusi?modul=&status=&q=&hal= — daftar topik yang boleh dilihat, 30 per halaman. */
    public function daftar(array $p): void
    {
        $u = Auth::pengguna();
        $f = [];
        foreach (['ruang' => 12, 'modul' => 12, 'status' => 10, 'q' => 60] as $k => $maks) {
            $v = trim((string) ($_GET[$k] ?? ''));
            if ($v !== '') {
                $f[$k] = mb_substr($v, 0, $maks);
            }
        }
        if (isset($f['status']) && !in_array($f['status'], ['belum', 'selesai', 'saya'], true)) {
            $this->galat(422, 'Saringan status tidak dikenal.', ['status' => 'belum | selesai | saya']);
        }
        $hal = max(1, (int) ($_GET['hal'] ?? 1));
        $hasil = Diskusi::daftar($u, $f, $hal, Diskusi::PER_HALAMAN_API);
        $this->kirim(array_map(fn($t) => $this->topikJson($t, (int) $u['id']), $hasil['baris']), 200, [
            'halaman' => $hal, 'per_halaman' => Diskusi::PER_HALAMAN_API, 'total' => $hasil['total'], 'ruang' => $this->ruangBoleh($u),
        ]);
    }

    /** POST /api/v1/diskusi {judul, isi, ruang?, modul_id?} — buat topik baru. */
    public function buat(array $p): void
    {
        $u = Auth::pengguna();
        $in = $this->masukan();
        $judul = mb_substr(trim((string) ($in['judul'] ?? '')), 0, 160);
        $isi = mb_substr(trim((string) ($in['isi'] ?? '')), 0, 3000);
        $ruang = (string) ($in['ruang'] ?? 'umum');
        $galat = [];
        if (mb_strlen($judul) < 5) {
            $galat['judul'] = 'minimal 5 huruf';
        }
        if (mb_strlen($isi) < 5) {
            $galat['isi'] = 'minimal 5 huruf';
        }
        if (!in_array($ruang, array_column($this->ruangBoleh($u), 'id'), true)) {
            $galat['ruang'] = 'ruang tidak tersedia';
        }
        $m = null;
        if (!empty($in['modul_id'])) {
            $m = Modul::byId((int) $in['modul_id']);
            if (!$m || $m['status'] !== 'terbit') {
                $galat['modul_id'] = 'modul tidak tersedia';
            }
        }
        if ($galat) {
            $this->galat(422, 'Periksa lagi isian diskusi.', $galat);
        }
        if (Diskusi::terlaluCepat((int) $u['id'])) {
            header('Retry-After: 600');
            $this->galat(429, 'Kamu mengirim terlalu banyak pesan. Tunggu beberapa menit lalu coba lagi.');
        }
        $id = Diskusi::buat($ruang === 'umum' ? null : (int) $ruang, $m ? (int) $m['id'] : null, (int) $u['id'], $judul, $isi);
        $this->dibuat($this->topikJson(Diskusi::topik($id, (int) $u['id']), (int) $u['id']), '/api/v1/diskusi/' . $id);
    }

    /** GET /api/v1/diskusi/{id} — topik beserta semua balasannya. */
    public function lihat(array $p): void
    {
        [$t, $u] = $this->topikBoleh($p);
        $data = $this->topikJson($t, (int) $u['id']);
        $data['balasan'] = array_map(fn($b) => [
            'id' => (int) $b['id'],
            'isi' => $b['isi'],
            'penulis' => ['id' => (int) $b['penulis_id'], 'nama' => $b['penulis_nama'], 'peran' => $b['penulis_peran'], 'kelas' => $b['kelas_nama'] ?? null],
            'terpilih' => (int) $b['terpilih'] === 1,
            'milik_saya' => (int) $b['penulis_id'] === (int) $u['id'],
            'dibuat_pada' => $b['dibuat_pada'],
        ], Diskusi::balasan((int) $t['id']));
        $this->kirim($data);
    }

    /** POST /api/v1/diskusi/{id}/balas {isi} — balas topik. Peserta topik lain otomatis mendapat notifikasi. */
    public function balas(array $p): void
    {
        [$t, $u] = $this->topikBoleh($p);
        $isi = mb_substr(trim((string) ($this->masukan()['isi'] ?? '')), 0, 3000);
        if (mb_strlen($isi) < 2) {
            $this->galat(422, 'Tulis balasanmu dulu.', ['isi' => 'minimal 2 huruf']);
        }
        if (Diskusi::terlaluCepat((int) $u['id'])) {
            header('Retry-After: 600');
            $this->galat(429, 'Kamu mengirim terlalu banyak pesan. Tunggu beberapa menit lalu coba lagi.');
        }
        $bid = Diskusi::balas((int) $t['id'], (int) $u['id'], $isi);
        $this->dibuat(['id' => $bid, 'topik_id' => (int) $t['id'], 'isi' => $isi, 'dibuat_pada' => sekarang()], '/api/v1/diskusi/' . $t['id']);
    }

    /** POST /api/v1/diskusi/{id}/ikut — "Saya juga ingin tahu" (tekan lagi untuk berhenti mengikuti). */
    public function ikut(array $p): void
    {
        [$t, $u] = $this->topikBoleh($p);
        if ((int) $t['penulis_id'] === (int) $u['id']) {
            $this->galat(409, 'Kamu penulis topik ini, jadi otomatis mendapat notifikasi balasan.');
        }
        $this->kirim(['ikut' => Diskusi::ikut((int) $t['id'], (int) $u['id'])]);
    }

    // ---------- Notifikasi ----------

    /** GET /api/v1/notifikasi?sejak={id} — notifikasi yang lebih baru dari id itu (maks. 50, terbaru dulu). */
    public function notifikasi(array $p): void
    {
        $sejak = (string) ($_GET['sejak'] ?? '0');
        if (!ctype_digit($sejak)) {
            $this->galat(422, 'Parameter sejak harus angka.', ['sejak' => 'angka >= 0']);
        }
        $uid = Auth::id();
        $this->kirim(Notifikasi::daftar($uid, (int) $sejak), 200, ['belum_dibaca' => Notifikasi::belumDibaca($uid)]);
    }

    /** PATCH /api/v1/notifikasi/{id} — tandai satu notifikasi sudah dibaca. */
    public function baca(array $p): void
    {
        $uid = Auth::id();
        if (!Notifikasi::milik($uid, $this->id($p))) {
            $this->galat(404, 'Notifikasi tidak ditemukan.');
        }
        Notifikasi::tandaiDibaca($uid, $this->id($p));
        Respon::kosong();
    }

    /** POST /api/v1/notifikasi/baca — tandai semua sudah dibaca. */
    public function bacaSemua(array $p): void
    {
        $this->kirim(['diubah' => Notifikasi::tandaiDibaca(Auth::id())]);
    }
}
