<?php
// REST API v1 untuk guru dan admin: kelas, rekap pengumpulan (foto praktikum), dan CRUD bank soal pretest/post-test.
final class ApiGuruController extends ApiKontroler
{
    private const PESAN_KUNCI = 'Soal ini dipakai kuis yang sudah dikerjakan siswa, jadi dikunci supaya nilai tetap adil.';

    // ---------- Kelas ----------

    private function kelasSaya(): array
    {
        $u = Auth::pengguna();
        return $u['peran'] === 'admin' ? Kelas::semua() : Kelas::milikGuru((int) $u['id']);
    }

    /** GET /api/v1/kelas — kelas yang diajar (admin: semua kelas). */
    public function kelas(array $p): void
    {
        $this->kirim(array_map(fn($k) => [
            'id' => (int) $k['id'], 'nama' => $k['nama'], 'kode' => $k['kode'] ?? null, 'aktif' => (int) ($k['aktif'] ?? 1) === 1,
            'guru' => $k['guru_nama_semua'] ?? null,
            'jumlah_siswa' => (int) DB::nilai('SELECT COUNT(*) FROM kelas_anggota WHERE kelas_id = ?', [$k['id']]),
        ], $this->kelasSaya()));
    }

    /** GET /api/v1/kelas/{id}/pengumpulan?modul={id} — status pengumpulan tiap siswa beserta daftar berkasnya. */
    public function pengumpulan(array $p): void
    {
        $kelasId = $this->id($p);
        if (!in_array($kelasId, array_map(fn($k) => (int) $k['id'], $this->kelasSaya()), true)) {
            $this->galat(404, 'Kelas tidak ditemukan.');
        }
        $m = Modul::byId((int) ($_GET['modul'] ?? 0));
        if (!$m) {
            $this->galat(422, 'Sertakan parameter ?modul= berisi id modul.', ['modul' => 'wajib']);
        }
        $data = [];
        foreach (Lkpd::rekapKelas($kelasId, (int) $m['id']) as $r) {
            $berkas = $r['pengumpulan_id'] ? Lkpd::berkas((int) $r['pengumpulan_id']) : [];
            $data[] = [
                'siswa' => ['id' => (int) $r['siswa_id'], 'nama' => $r['nama'], 'nis' => $r['nis'] ?: null],
                'status' => $r['status'] ?? 'belum', 'dikumpulkan_pada' => $r['dikumpulkan_pada'], 'nilai' => $r['nilai'] !== null ? (int) $r['nilai'] : null,
                'berkas' => array_map(fn($b) => ['id' => (int) $b['id'], 'butir' => $b['butir_id'], 'nama' => $b['nama_asli'], 'mime' => $b['mime'],
                    'url' => $this->urlPenuh('api/v1/berkas/' . $b['id'])], $berkas),
            ];
        }
        $this->kirim(['modul' => ['id' => (int) $m['id'], 'nomor' => (int) $m['nomor'], 'judul' => $m['judul']], 'siswa' => $data]);
    }

    // ---------- Bank soal pretest/post-test (CRUD) ----------

    private function nomorModul(): array
    {
        return array_merge([0], array_map(fn($m) => (int) $m['nomor'], Modul::semua()));
    }

    private function soalJson(array $s): array
    {
        return [
            'id' => (int) $s['id'], 'modul_nomor' => (int) $s['modul_nomor'], 'teks' => $s['teks'], 'opsi' => $s['opsi_arr'],
            'kunci' => (int) $s['kunci'], 'untuk' => $s['untuk'], 'contoh' => (int) $s['contoh'] === 1, 'terkunci' => Kuis::untukTerkunci($s['untuk']),
        ];
    }

    private function soal(array $p): array
    {
        $s = Kuis::soalById($this->id($p));
        if (!$s) {
            $this->galat(404, 'Soal tidak ditemukan.');
        }
        return $s;
    }

    /** Validasi isi soal dari JSON {teks, modul_nomor, opsi[], kunci (0-based atau huruf), untuk: semua|pre|post}. */
    private function bacaSoal(): array
    {
        $in = $this->masukan();
        [$d, $galat] = Kuis::periksaSoal([
            'teks' => (string) ($in['teks'] ?? ''), 'modul_nomor' => $in['modul_nomor'] ?? 0,
            'opsi' => array_slice(array_map(fn($o) => is_string($o) ? $o : '', (array) ($in['opsi'] ?? [])), 0, 5),
            'kunci' => $in['kunci'] ?? '', 'untuk' => (string) ($in['untuk'] ?? 'semua'),
        ], $this->nomorModul());
        if ($galat) {
            $this->galat(422, implode(' ', $galat), ['soal' => $galat]);
        }
        return $d;
    }

    /** GET /api/v1/soal?modul=N — bank soal, bisa disaring per modul (0 = materi umum). */
    public function soalDaftar(array $p): void
    {
        $soal = Kuis::semuaSoal();
        if (isset($_GET['modul']) && $_GET['modul'] !== '') {
            $soal = array_values(array_filter($soal, fn($s) => (int) $s['modul_nomor'] === (int) $_GET['modul']));
        }
        $this->kirim(array_map([$this, 'soalJson'], $soal), 200, ['jumlah' => count($soal)]);
    }

    /** GET /api/v1/soal/{id} */
    public function soalLihat(array $p): void
    {
        $this->kirim($this->soalJson($this->soal($p)));
    }

    /** POST /api/v1/soal → 201 + Location */
    public function soalTambah(array $p): void
    {
        $d = $this->bacaSoal();
        if (Kuis::untukTerkunci($d['untuk'])) {
            $this->galat(409, 'Kuis yang dituju sudah dikerjakan siswa, jadi soal baru tidak bisa ditambahkan ke sana.');
        }
        $id = Kuis::tambahSoal($d);
        $this->dibuat($this->soalJson(Kuis::soalById($id)), 'api/v1/soal/' . $id);
    }

    /** PUT /api/v1/soal/{id} — ganti seluruh isi soal. */
    public function soalUbah(array $p): void
    {
        $s = $this->soal($p);
        if (Kuis::untukTerkunci($s['untuk'])) {
            $this->galat(409, self::PESAN_KUNCI);
        }
        $d = $this->bacaSoal();
        if (Kuis::untukTerkunci($d['untuk'])) {
            $this->galat(409, 'Kuis yang dituju sudah dikerjakan siswa, jadi soal ini tidak bisa dipindahkan ke sana.');
        }
        Kuis::ubahSoal((int) $s['id'], $d);
        $this->kirim($this->soalJson(Kuis::soalById((int) $s['id'])));
    }

    /** DELETE /api/v1/soal/{id} → 204 */
    public function soalHapus(array $p): void
    {
        $s = $this->soal($p);
        if (Kuis::untukTerkunci($s['untuk'])) {
            $this->galat(409, self::PESAN_KUNCI);
        }
        Kuis::hapusSoal((int) $s['id']);
        Respon::kosong();
    }
}
