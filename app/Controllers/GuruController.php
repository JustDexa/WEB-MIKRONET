<?php
// Halaman guru: kelas & kode kelas, penilaian LKPD. Admin juga boleh membuka (melihat semua kelas).
final class GuruController extends Kontroler
{
    /** Apakah pengguna ini berhak melihat data seorang siswa? (pemilik, guru pengampu kelasnya, atau admin) */
    public static function bolehLihatSiswa(?array $u, int $siswaId): bool
    {
        if (!$u) {
            return false;
        }
        if ($u['peran'] === 'admin' || (int) $u['id'] === $siswaId) {
            return true;
        }
        if ($u['peran'] !== 'guru') {
            return false;
        }
        $kelas = DB::nilai('SELECT kelas_id FROM kelas_anggota WHERE siswa_id = ?', [$siswaId]);
        return $kelas && Kelas::diajar((int) $kelas, (int) $u['id']);
    }

    private function kelasBoleh(int $id): array
    {
        $k = Kelas::byId($id);
        $u = Auth::pengguna();
        if (!$k || ($u['peran'] !== 'admin' && !Kelas::diajar((int) $k['id'], (int) $u['id']))) {
            Respon::galat(404, 'Kelas tidak ditemukan.');
        }
        return $k;
    }

    /** Kelas + modul yang sedang dilihat guru (dari ?k= & ?m=, diingat di sesi supaya pindah halaman tetap sama). */
    private function pilihan(): array
    {
        $daftar = $this->kelasSaya();
        $modul = Modul::terbit();
        $k = (int) ($_GET['k'] ?? ($_SESSION['guru_k'] ?? 0));
        $kelas = null;
        foreach ($daftar as $x) {
            if ((int) $x['id'] === $k) {
                $kelas = $x;
            }
        }
        $kelas ??= $daftar[0] ?? null;
        $mId = (int) ($_GET['m'] ?? ($_SESSION['guru_m'] ?? 0));
        $m = null;
        foreach ($modul as $x) {
            if ((int) $x['id'] === $mId) {
                $m = $x;
            }
        }
        $m ??= Modul::aktif($modul);
        $_SESSION['guru_k'] = $kelas['id'] ?? 0;
        $_SESSION['guru_m'] = $m['id'] ?? 0;
        return [$daftar, $modul, $kelas, $m];
    }

    /** Status 6 langkah tiap siswa di kelas untuk satu modul. */
    private function kemajuanKelas(array $kelas, array $m): array
    {
        $baris = [];
        foreach (Kelas::anggota((int) $kelas['id']) as $s) {
            $langkah = [];
            foreach (Modul::langkah($m, (int) $s['id']) as $l) {
                $langkah[$l['kunci']] = $l['status'];
            }
            $pr = Modul::progres((int) $m['id'], (int) $s['id']);
            $baris[] = [
                'siswa' => $s, 'langkah' => $langkah,
                'persen' => (int) round(count(array_filter($langkah, fn($x) => $x === 'selesai')) / max(1, count(array_filter($langkah, fn($x) => $x !== 'segera'))) * 100),
                'progres' => $pr, 'lembar' => Lembar::ambil((int) $m['id'], (int) $s['id']), 'lkpd' => Lkpd::ambil((int) $m['id'], (int) $s['id']),
            ];
        }
        return $baris;
    }

    // ---------- Beranda guru ----------
    public function beranda(array $p): void
    {
        $daftar = $this->kelasSaya();
        $terbit = Modul::terbit();
        $aktif = Modul::aktif($terbit);
        $kartu = [];
        foreach ($daftar as $k) {
            $kid = (int) $k['id'];
            $siswa = (int) DB::nilai('SELECT COUNT(*) FROM kelas_anggota WHERE kelas_id = ?', [$kid]);
            $perluPraktik = (int) DB::nilai(
                "SELECT COUNT(*) FROM lkpd_pengumpulan p JOIN kelas_anggota a ON a.siswa_id = p.siswa_id WHERE a.kelas_id = ? AND p.status = 'dikumpulkan' AND p.nilai IS NULL", [$kid]);
            $perluLkpd = (int) DB::nilai(
                "SELECT COUNT(*) FROM lembar_kerja l JOIN kelas_anggota a ON a.siswa_id = l.siswa_id WHERE a.kelas_id = ? AND l.status = 'dikumpulkan' AND l.nilai IS NULL", [$kid]);
            $perluTindak = count(Tindak::menungguKelas($kid));
            $rata = 0;
            $selesaiModul = 0;
            if ($aktif && $siswa) {
                $kem = $this->kemajuanKelas($k, $aktif);
                $rata = (int) round(array_sum(array_column($kem, 'persen')) / count($kem));
                $selesaiModul = count(array_filter($kem, fn($r) => $r['persen'] === 100));
            }
            $kartu[] = ['k' => $k, 'siswa' => $siswa, 'perluPraktik' => $perluPraktik, 'perluLkpd' => $perluLkpd, 'perluTindak' => $perluTindak, 'rata' => $rata, 'selesai' => $selesaiModul,
                'lkpdBuka' => $aktif ? Lembar::terbuka((int) $aktif['id'], $kid) : true];
        }
        $this->tampil('guru/beranda', ['kartu' => $kartu, 'aktif' => $aktif, 'kuis' => array_filter([Kuis::byJenis('pretest'), Kuis::byJenis('posttest')]), 'adaLembar' => $aktif && Lembar::definisi((int) $aktif['nomor']) !== null, 'diskusiBelum' => Diskusi::belumDijawab(Auth::pengguna())]);
    }

    // ---------- Kemajuan siswa ----------
    public function kemajuan(array $p): void
    {
        [$daftar, $modul, $kelas, $m] = $this->pilihan();
        $baris = $kelas && $m ? $this->kemajuanKelas($kelas, $m) : [];
        $this->tampil('guru/kemajuan', [
            'daftar' => $daftar, 'modul' => $modul, 'kelas' => $kelas, 'm' => $m, 'baris' => $baris,
            'judulLangkah' => $m ? array_column(Modul::langkah($m, 0), 'judul', 'kunci') : [],
            'lkpdBuka' => $kelas && $m ? Lembar::terbuka((int) $m['id'], (int) $kelas['id']) : true,
            'adaLembar' => $m && Lembar::definisi((int) $m['nomor']) !== null,
        ]);
    }

    public function refleksi(array $p): void
    {
        [$daftar, $modul, $kelas, $m] = $this->pilihan();
        $baris = [];
        if ($kelas && $m) {
            foreach (Kelas::anggota((int) $kelas['id']) as $s) {
                $baris[] = ['siswa' => $s, 'refleksi' => Modul::refleksi(Modul::progres((int) $m['id'], (int) $s['id']))];
            }
        }
        $this->tampil('guru/refleksi', ['daftar' => $daftar, 'modul' => $modul, 'kelas' => $kelas, 'm' => $m, 'baris' => $baris,
            'tujuan' => $m ? Modul::tujuanDaftar($m) : [], 'khusus' => $m ? Modul::refleksiKhusus((int) $m['nomor']) : []]);
    }

    public function praktikum(array $p): void
    {
        $this->tampil('guru/praktikum');
    }
}
