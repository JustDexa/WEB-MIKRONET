<?php
// Kelola pretest dan post-test (guru dan admin): pengaturan, bank soal, impor massal, dan hasil kelas.
final class KelolaKuisController extends Kontroler
{
    private const PESAN_KUNCI = 'Soal ini dipakai kuis yang sudah dikerjakan siswa, jadi dikunci supaya nilai tetap adil.';

    /** Isian formulir yang gagal disimpan tadi (sekali pakai), lalu dibersihkan agar tidak muncul di formulir lain. */
    private function isianLama(): array
    {
        $l = $_SESSION['lama'] ?? [];
        hapus_lama();
        return is_array($l) ? $l : [];
    }

    private function nomorModul(): array
    {
        // 0 = materi umum jaringan (di luar Modul 1-4).
        return array_merge([0], array_map(fn($m) => (int) $m['nomor'], Modul::semua()));
    }

    private function soal(array $p): array
    {
        $s = Kuis::soalById($this->id($p));
        if (!$s) {
            Respon::galat(404, 'Soal tidak ditemukan.');
        }
        return $s;
    }

    // ---------- Halaman utama ----------
    public function indeks(array $p): void
    {
        $kuis = [];
        foreach (['pretest', 'posttest'] as $j) {
            $k = Kuis::byJenis($j);
            if ($k) {
                $kuis[$j] = $k + [
                    'jumlah_soal' => Kuis::jumlahSoal($j),
                    'berjalan' => Kuis::jumlahPercobaan((int) $k['id'], false),
                    'selesai' => Kuis::jumlahPercobaan((int) $k['id'], true),
                    'terkunci' => Kuis::terkunci($j),
                ];
            }
        }
        $soal = Kuis::semuaSoal();
        $adaContoh = (bool) array_filter($soal, fn($s) => (int) $s['contoh'] === 1);
        $this->tampil('kuis/kelola', ['kuis' => $kuis, 'soal' => $soal, 'adaContoh' => $adaContoh]);
    }

    public function atur(array $p): void
    {
        $k = Kuis::byId($this->id($p));
        if (!$k) {
            Respon::galat(404, 'Kuis tidak ditemukan.');
        }
        // Isian yang tidak ikut dikirim tidak berubah, jadi sakelar dan durasi bisa disimpan sendiri-sendiri.
        $status = isset($_POST['status']) ? $this->teks('status', 10) : $k['status'];
        $durasi = (int) ($_POST['durasi'] ?? $k['durasi_menit']);
        $acak = isset($_POST['acak']) ? !empty($_POST['acak']) : (bool) $k['acak'];
        if (!in_array($status, ['draf', 'dibuka', 'ditutup'], true) || $durasi < 5 || $durasi > 180) {
            flash('galat', 'Durasi harus 5 sampai 180 menit.');
            Respon::alihkan('/kelola/kuis');
        }
        if ($status === 'dibuka' && Kuis::jumlahSoal($k['jenis']) < 1) {
            flash('galat', 'Belum ada soal. Tambah soal dulu sebelum dibuka.');
            Respon::alihkan('/kelola/kuis');
        }
        Kuis::atur((int) $k['id'], $status, $durasi, $acak);
        $nama = $k['jenis'] === 'pretest' ? 'Pretest' : 'Post-test';
        flash('sukses', $nama . ($status !== $k['status'] ? ($status === 'dibuka' ? ' dibuka' : ' ditutup') : ' tersimpan'));
        Respon::alihkan('/kelola/kuis');
    }

    // ---------- Soal ----------
    public function soalBaru(array $p): void
    {
        $this->tampil('kuis/soal-form', ['s' => null, 'nomor' => $this->nomorModul(), 'terkunci' => false, 'lama' => $this->isianLama()]);
    }

    /** Ambil isian formulir soal lalu validasi. Mengembalikan [data, galat]. */
    private function bacaForm(): array
    {
        $opsi = [];
        foreach ((array) ($_POST['opsi'] ?? []) as $o) {
            $opsi[] = is_string($o) ? $o : '';
        }
        return Kuis::periksaSoal([
            'teks' => (string) ($_POST['teks'] ?? ''), 'modul_nomor' => $_POST['modul_nomor'] ?? 0,
            'opsi' => array_slice($opsi, 0, 5), 'kunci' => $_POST['kunci'] ?? '', 'untuk' => (string) ($_POST['untuk'] ?? 'semua'),
        ], $this->nomorModul());
    }

    public function soalSimpan(array $p): void
    {
        [$d, $galat] = $this->bacaForm();
        if (!$galat && Kuis::untukTerkunci($d['untuk'])) {
            $galat[] = 'Kuis yang dituju sudah dikerjakan siswa, jadi soal baru tidak bisa ditambahkan. Pilih "hanya post-test" bila pretest sudah berjalan.';
        }
        if ($galat) {
            flash('galat', implode(' ', $galat));
            simpan_lama($_POST);
            Respon::alihkan('/kelola/kuis/soal/baru');
        }
        Kuis::tambahSoal($d);
        flash('sukses', 'Soal ditambahkan');
        Respon::alihkan('/kelola/kuis#bank-soal');
    }

    public function soalForm(array $p): void
    {
        $s = $this->soal($p);
        $this->tampil('kuis/soal-form', ['s' => $s, 'nomor' => $this->nomorModul(), 'terkunci' => Kuis::untukTerkunci($s['untuk']), 'lama' => $this->isianLama()]);
    }

    public function soalUbah(array $p): void
    {
        $s = $this->soal($p);
        $tujuan = '/kelola/kuis/soal/' . $s['id'];
        if (Kuis::untukTerkunci($s['untuk'])) {
            flash('galat', self::PESAN_KUNCI);
            Respon::alihkan($tujuan);
        }
        [$d, $galat] = $this->bacaForm();
        if (!$galat && Kuis::untukTerkunci($d['untuk'])) {
            $galat[] = 'Kuis yang dituju sudah dikerjakan siswa, jadi soal ini tidak bisa dipindahkan ke sana.';
        }
        if ($galat) {
            flash('galat', implode(' ', $galat));
            simpan_lama($_POST);
            Respon::alihkan($tujuan);
        }
        Kuis::ubahSoal((int) $s['id'], $d);
        flash('sukses', 'Soal tersimpan');
        Respon::alihkan('/kelola/kuis#bank-soal');
    }

    public function soalHapus(array $p): void
    {
        $s = $this->soal($p);
        if (Kuis::untukTerkunci($s['untuk'])) {
            flash('galat', self::PESAN_KUNCI);
            Respon::alihkan('/kelola/kuis/soal/' . $s['id']);
        }
        Kuis::hapusSoal((int) $s['id']);
        flash('sukses', 'Soal dihapus');
        Respon::alihkan('/kelola/kuis#bank-soal');
    }

    public function hapusContoh(array $p): void
    {
        $n = Kuis::hapusContoh();
        flash($n > 0 ? 'sukses' : 'info', $n > 0 ? "$n soal contoh dihapus" : 'Tidak ada soal contoh yang bisa dihapus (soal yang dikunci tetap ada).');
        Respon::alihkan('/kelola/kuis#bank-soal');
    }

    // ---------- Impor massal ----------
    public function impor(array $p): void
    {
        $this->tampil('kuis/impor', ['nomor' => $this->nomorModul(), 'lama' => $this->isianLama()]);
    }

    public function imporSimpan(array $p): void
    {
        $teks = mb_substr((string) ($_POST['data'] ?? ''), 0, 200000);
        [$soal, $galat] = Kuis::uraiImpor($teks, $this->nomorModul());
        if (!$galat) {
            foreach ($soal as $d) {
                if (Kuis::untukTerkunci($d['untuk'])) {
                    $galat[] = 'Ada soal yang dituju ke kuis yang sudah dikerjakan siswa. Tidak ada yang disimpan.';
                    break;
                }
            }
        }
        if ($galat) {
            flash('galat', 'Tidak ada soal yang disimpan. ' . implode(' ', array_slice($galat, 0, 8)) . (count($galat) > 8 ? ' (dan ' . (count($galat) - 8) . ' galat lain)' : ''));
            simpan_lama(['data' => $teks]);
            Respon::alihkan('/kelola/kuis/impor');
        }
        DB::transaksi(function () use ($soal) {
            foreach ($soal as $d) {
                Kuis::tambahSoal($d);
            }
        });
        flash('sukses', count($soal) . ' soal diimpor');
        Respon::alihkan('/kelola/kuis#bank-soal');
    }

    // ---------- Hasil ----------
    private function pilihKelas(): array
    {
        // Kelas yang terakhir dipilih di halaman guru ikut dipakai di sini.
        $daftar = $this->kelasSaya();
        $id = (int) ($_GET['k'] ?? $_POST['k'] ?? $_SESSION['guru_k'] ?? 0);
        $cocok = array_values(array_filter($daftar, fn($k) => (int) $k['id'] === $id));
        $pilih = $cocok[0] ?? (isset($_GET['k']) ? null : ($daftar[0] ?? null));
        if ($pilih) {
            $_SESSION['guru_k'] = (int) $pilih['id'];
        }
        return [$daftar, $pilih];
    }

    public function hasil(array $p): void
    {
        [$daftar, $pilih] = $this->pilihKelas();
        $this->tampil('kuis/hasil-kelas', [
            'daftar' => $daftar, 'pilih' => $pilih, 'rekap' => $pilih ? Kuis::rekapKelas((int) $pilih['id']) : null,
        ]);
    }

    public function csv(array $p): void
    {
        [, $pilih] = $this->pilihKelas();
        if (!$pilih) {
            Respon::galat(404, 'Kelas tidak ditemukan.');
        }
        $r = Kuis::rekapKelas((int) $pilih['id']);
        $aman = fn($v) => is_string($v) && $v !== '' && strpbrk($v[0], '=+-@') !== false ? "'" . $v : $v; // cegah rumus di Excel
        header('Content-Type: text/csv; charset=utf-8');
        header('Content-Disposition: attachment; filename="hasil-kuis-' . preg_replace('/[^a-z0-9]+/i', '-', $pilih['nama']) . '.csv"');
        header('X-Content-Type-Options: nosniff');
        $o = fopen('php://output', 'w');
        fwrite($o, "\xEF\xBB\xBF");
        fputcsv($o, ['Nama', 'NIS', 'Pretest', 'Post-test', 'N-gain', 'Kategori']);
        foreach ($r['baris'] as $b) {
            fputcsv($o, [$aman($b['nama']), $aman((string) $b['nis']), $b['pre'] ?? '', $b['post'] ?? '',
                $b['ngain'] !== null ? number_format($b['ngain'], 2, '.', '') : '', $b['ngain'] !== null ? Kuis::kategoriNgain($b['ngain']) : '']);
        }
        fclose($o);
        exit;
    }

    public function reset(array $p): void
    {
        $per = Kuis::percobaanById($this->id($p));
        if (!$per || !GuruController::bolehLihatSiswa(Auth::pengguna(), (int) $per['siswa_id'])) {
            Respon::galat(404, 'Percobaan tidak ditemukan.');
        }
        Kuis::hapusPercobaan((int) $per['id']);
        flash('sukses', 'Siswa bisa mengerjakan dari awal');
        Respon::alihkan('/kelola/kuis/hasil?k=' . (int) ($_POST['k'] ?? 0));
    }
}
