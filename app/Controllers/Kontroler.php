<?php
// Kelas induk semua controller: bantuan menampilkan halaman dengan menu sesuai peran.
abstract class Kontroler
{
    public function __construct()
    {
        // Sesuatu baru saja dikirim (jawaban, nilai, balasan), jadi angka di menu dihitung ulang di halaman berikutnya.
        if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'GET') {
            unset($_SESSION['hitungan'], $_SESSION['ringkas']);
        }
    }

    /** Tata letak: 'app' (menu samping), 'ruang' (ruang belajar: satu hal per layar), 'depan' (beranda depan), 'auth' (masuk dan daftar), atau 'kosong' (halaman galat). */
    protected function tampil(string $view, array $data = [], string $layout = 'app'): void
    {
        $u = Auth::pengguna();
        View::tampil($view, $data + ['pengguna' => $u, 'menu' => $u ? self::menu($u['peran']) : [], 'hitungan' => $u && $layout === 'app' ? self::hitungan($u) : []], $layout);
    }

    /** Menu samping: [alamat, label, ikon, kunci, awalan alamat lain yang termasuk menu ini]. */
    protected static function menu(string $peran): array
    {
        $analisis = ['/guru/analisis', 'Analisis', 'chart', 'analisis', ['/guru/topik', '/guru/diagnostik', '/guru/refleksi', '/guru/aturan', '/kelola/kuis/hasil']];
        $modul = ['/kelola/modul', 'Modul', 'book', 'modul', ['/kelola/kuis', '/kelola/simulasi', '/guru/praktikum']];
        $diskusi = ['/diskusi', 'Diskusi', 'chat', 'diskusi', []];
        return match ($peran) {
            'siswa' => [['/siswa', 'Beranda', 'home', 'beranda', []], ['/modul', 'Modul', 'book', 'modul', []], ['/tugas', 'Tugas', 'daftar', 'tugas', []], ['/nilai', 'Nilai', 'award', 'nilai', ['/kuis']], $diskusi, ['/alat/subnet', 'Alat bantu', 'wrench', 'alat', []]],
            'guru' => [['/guru', 'Beranda', 'home', 'beranda', []], ['/guru/penilaian', 'Penilaian', 'clip', 'penilaian', ['/guru/lkpd', '/guru/tindak']], ['/guru/kelas', 'Kelas', 'users', 'kelas', ['/guru/kemajuan']], $analisis, $modul, $diskusi],
            'admin' => [['/admin', 'Beranda', 'home', 'beranda', ['/guru/penilaian', '/guru/lkpd', '/guru/tindak']], ['/admin/pengguna', 'Pengguna', 'users', 'pengguna', []], ['/admin/kelas', 'Kelas', 'grid', 'kelas', ['/guru/kelas', '/guru/kemajuan']], $analisis, $modul, $diskusi],
            default => [],
        };
    }

    /** Angka di menu samping dan titik di lonceng. Disimpan satu menit di sesi supaya tiap halaman tidak menghitung ulang. */
    private static function hitungan(array $u): array
    {
        $h = $_SESSION['hitungan'] ?? null;
        if (is_array($h) && $h['uid'] === (int) $u['id'] && $h['pada'] > time() - 60) {
            return $h['isi'];
        }
        if ($u['peran'] === 'siswa') {
            $isi = ['tugas' => Tugas::belum((int) $u['id'])['jumlah'], 'kabar' => Notifikasi::belumDibaca((int) $u['id'])];
        } else {
            $kelas = $u['peran'] === 'admin' ? Kelas::semua() : Kelas::milikGuru((int) $u['id']);
            $isi = ['penilaian' => Antrean::jumlah(array_column($kelas, 'id')), 'diskusi' => Diskusi::belumDijawab($u)];
        }
        $_SESSION['hitungan'] = ['uid' => (int) $u['id'], 'pada' => time(), 'isi' => $isi];
        return $isi;
    }

    /** Kelas yang boleh dilihat pengguna: admin semua, guru hanya kelas miliknya. */
    protected function kelasSaya(): array
    {
        $u = Auth::pengguna();
        return $u['peran'] === 'admin' ? Kelas::semua() : Kelas::milikGuru((int) $u['id']);
    }

    /** Isi halaman daftar kelas: kelas yang boleh dilihat dan angka singkatnya untuk modul yang sedang berjalan. */
    protected function dataKelas(): array
    {
        $daftar = $this->kelasSaya();
        $m = Modul::aktif(Modul::terbit());
        $ringkas = [];
        foreach ($daftar as $k) {
            $ringkas[(int) $k['id']] = $m ? Ringkas::kelas($k, $m) : ['siswa' => count(Kelas::anggota((int) $k['id'])), 'selesai' => 0, 'remidi' => 0];
        }
        return ['daftar' => $daftar, 'm' => $m, 'ringkas' => $ringkas];
    }

    /** Nama guru pengajar pertama di kelas siswa yang sedang masuk, atau '' bila belum ada. */
    protected function namaGuru(): string
    {
        $kelas = Kelas::dariSiswa(Auth::id());
        return $kelas ? (string) (Kelas::guru((int) $kelas['id'])[0]['nama'] ?? '') : '';
    }

    protected function teks(string $kunci, int $maks = 200): string
    {
        return mb_substr(trim((string) ($_POST[$kunci] ?? '')), 0, $maks);
    }

    protected function id(array $p, string $k = 'id'): int
    {
        return (int) ($p[$k] ?? 0);
    }

    /** Ambil modul yang boleh dibuka siswa. Modul "segera"/"terkunci" ditolak dengan pesan ramah. */
    protected function modulTerbuka(array $p): array
    {
        $m = Modul::byId($this->id($p));
        if (!$m) {
            Respon::galat(404, 'Modul tidak ditemukan.');
        }
        if ($m['status'] !== 'terbit') {
            flash('info', 'Modul ' . $m['nomor'] . ' belum dibuka.');
            Respon::alihkan('/modul');
        }
        return $m;
    }

    /**
     * Pastikan langkah $kunci sudah boleh dibuka siswa (langkah sebelumnya selesai). Bila belum, kembalikan ke daftar langkah.
     * Dengan $json = true (permintaan AJAX) jawabannya JSON 403, bukan pengalihan.
     */
    protected function langkahBuka(array $m, string $kunci, bool $json = false): void
    {
        if (Modul::langkahTerbuka($m, Auth::id(), $kunci)) {
            return;
        }
        if ($json) {
            Respon::json(['ok' => false, 'pesan' => 'Selesaikan langkah sebelumnya terlebih dahulu.'], 403);
        }
        flash('info', 'Selesaikan langkah sebelumnya untuk membuka langkah ini.');
        Respon::alihkan('/modul/' . $m['id']);
    }
}
