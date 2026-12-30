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

    // ---------- Beranda guru ----------
    public function beranda(array $p): void
    {
        $daftar = $this->kelasSaya();
        $m = Modul::aktif(Modul::terbit());
        $ringkas = [];
        foreach ($m ? $daftar : [] as $k) {
            $ringkas[(int) $k['id']] = Ringkas::kelas($k, $m);
        }
        $this->tampil('guru/beranda', ['daftar' => $daftar, 'm' => $m, 'ringkas' => $ringkas, 'antre' => Antrean::untuk(array_column($daftar, 'id'))]);
    }

    /** Alamat lama halaman kemajuan; sekarang ada di halaman kelasnya. */
    public function kemajuan(array $p): void
    {
        [, , $kelas, $m] = $this->pilihan();
        Respon::alihkan($kelas ? '/guru/kelas/' . $kelas['id'] . ($m ? '?m=' . $m['id'] : '') : '/guru/kelas');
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

    /** Balas pertanyaan yang ditulis siswa di refleksinya. Siswa diberi tahu lewat Kabar. */
    public function jawabRefleksi(array $p): void
    {
        $siswa = Pengguna::byId((int) ($_POST['siswa_id'] ?? 0));
        $m = Modul::byId((int) ($_POST['modul_id'] ?? 0));
        if (!$siswa || !$m || !self::bolehLihatSiswa(Auth::pengguna(), (int) $siswa['id']) || !Modul::refleksi(Modul::progres((int) $m['id'], (int) $siswa['id']))) {
            Respon::galat(404, 'Refleksi tidak ditemukan.');
        }
        $isi = $this->teks('isi', 1000);
        if (mb_strlen($isi) < 2) {
            flash('galat', 'Masukkan jawaban terlebih dahulu.');
            Respon::alihkan('/guru/refleksi');
        }
        $guru = Auth::pengguna()['nama'];
        Modul::jawabRefleksi((int) $m['id'], (int) $siswa['id'], $isi, $guru);
        Notifikasi::kirim([(int) $siswa['id']], 'balasan', $guru . ' menjawab refleksi Modul ' . $m['nomor'], $isi, 'modul', (int) $m['id']);
        flash('sukses', 'Jawaban terkirim ke ' . $siswa['nama']);
        Respon::alihkan('/guru/refleksi');
    }

    /** Rekap kuis awal satu kelas untuk satu modul: siapa perlu dibantu, siapa siap tantangan. */
    public function diagnostik(array $p): void
    {
        [$daftar, $modul, $kelas, $m] = $this->pilihan();
        $def = $m ? Diagnostik::definisi((int) $m['nomor']) : null;
        $baris = [];
        $topik = [];
        if ($kelas && $m && $def) {
            foreach (Kelas::anggota((int) $kelas['id']) as $s) {
                $h = Diagnostik::ambil((int) $m['id'], (int) $s['id']);
                $salah = $h ? Diagnostik::topikSalah($def, $h['jawaban_arr']) : [];
                foreach ($salah as $t) {
                    $topik[$t] = ($topik[$t] ?? 0) + 1;
                }
                $baris[] = ['siswa' => $s, 'hasil' => $h, 'salah' => $salah,
                    'kategori' => $h ? Diagnostik::kategori((int) $h['benar'], (int) $h['jumlah_soal']) : null];
            }
            arsort($topik);
        }
        $this->tampil('guru/diagnostik', ['daftar' => $daftar, 'modul' => $modul, 'kelas' => $kelas, 'm' => $m, 'def' => $def, 'baris' => $baris, 'topik' => $topik]);
    }

    /** Hapus jawaban diagnostik seorang siswa supaya ia bisa mengerjakan ulang. */
    public function ulangDiagnostik(array $p): void
    {
        $h = Diagnostik::byId($this->id($p));
        if (!$h) {
            Respon::galat(404, 'Jawaban tidak ditemukan.');
        }
        $kelasId = (int) DB::nilai('SELECT kelas_id FROM kelas_anggota WHERE siswa_id = ?', [$h['siswa_id']]);
        $this->kelasBoleh($kelasId);
        Diagnostik::hapus((int) $h['id']);
        flash('sukses', 'Siswa dapat mengerjakan ulang kuis awal.');
        Respon::alihkan('/guru/diagnostik');
    }

    /** Buka/tutup LKPD satu modul untuk satu kelas. */
    public function aturLembar(array $p): void
    {
        $k = $this->kelasBoleh((int) ($_POST['kelas_id'] ?? 0));
        $m = Modul::byId((int) ($_POST['modul_id'] ?? 0));
        $kembali = (string) ($_POST['kembali'] ?? '/guru');
        if (!preg_match('#^/guru(/[a-z]+(/\d+)?)?(\?[a-z0-9=&]*)?$#', $kembali)) {
            $kembali = '/guru';
        }
        if (!$m) {
            Respon::galat(404, 'Modul tidak ditemukan.');
        }
        $buka = ($_POST['buka'] ?? '') === '1';
        // Notifikasi hanya saat guru benar-benar membuka (sebelumnya ditutup atau belum pernah diatur).
        $tadiBuka = (int) DB::nilai('SELECT buka FROM lembar_akses WHERE kelas_id = ? AND modul_id = ?', [$k['id'], $m['id']]) === 1;
        Lembar::aturAkses((int) $k['id'], (int) $m['id'], $buka, Auth::id());
        if ($buka && !$tadiBuka) {
            Notifikasi::tugasDibuka($m, $k);
        }
        flash('sukses', 'LKPD Modul ' . $m['nomor'] . ' untuk ' . $k['nama'] . ($buka ? ' dibuka' : ' ditutup'));
        Respon::alihkan($kembali);
    }

    // ---------- Kelas ----------
    public function kelas(array $p): void
    {
        // Alamat lama /guru/kelas?k=1 mengarah ke halaman kelasnya.
        if (isset($_GET['k'])) {
            Respon::alihkan('/guru/kelas/' . (int) $_GET['k']);
        }
        $this->tampil('guru/kelas', $this->dataKelas());
    }

    public function kelasBaru(array $p): void
    {
        $this->tampil('guru/kelas-baru');
    }

    /** Satu kelas: kemajuan per modul, daftar siswa, guru pengajar, dan kode kelas. */
    public function lihatKelas(array $p): void
    {
        $k = $this->kelasBoleh($this->id($p));
        $_GET['k'] = $k['id'];
        [, $modul, , $m] = $this->pilihan();
        $this->tampil('guru/kelas-detail', [
            'k' => $k, 'modul' => $modul, 'm' => $m, 'anggota' => Kelas::anggota((int) $k['id']), 'baris' => $m ? Ringkas::kemajuan($k, $m) : [],
            'adaLembar' => $m && Lembar::definisi((int) $m['nomor']) !== null, 'lkpdBuka' => $m ? Lembar::terbuka((int) $m['id'], (int) $k['id']) : true,
            'guruKelas' => Kelas::guru((int) $k['id']), 'guruSemua' => Pengguna::guruAktif(),
        ]);
    }

    public function buatKelas(array $p): void
    {
        $nama = $this->teks('nama', 60);
        if (mb_strlen($nama) < 2) {
            flash('galat', 'Nama kelas minimal 2 karakter.');
            Respon::alihkan('/guru/kelas/baru');
        }
        $k = Kelas::buat($nama, Auth::id());
        flash('sukses', 'Kelas dibuat. Kodenya ' . $k['kode'] . '.');
        Respon::alihkan('/guru/kelas/' . $k['id'] . '#kl2');
    }

    public function kodeBaru(array $p): void
    {
        $k = $this->kelasBoleh($this->id($p));
        $kode = Kelas::kodeBaru((int) $k['id']);
        flash('sukses', 'Kode baru: ' . $kode);
        Respon::alihkan('/guru/kelas/' . $k['id'] . '#kl2');
    }

    public function tambahGuru(array $p): void
    {
        $k = $this->kelasBoleh($this->id($p));
        $g = Pengguna::byId((int) ($_POST['guru_id'] ?? 0));
        if (!$g || $g['peran'] !== 'guru' || (int) $g['aktif'] !== 1) {
            flash('galat', 'Pilih guru yang akan ditambahkan.');
            Respon::alihkan('/guru/kelas/' . $k['id'] . '#kl2');
        }
        Kelas::tambahGuru((int) $k['id'], (int) $g['id']);
        flash('sukses', $g['nama'] . ' sekarang ikut mengajar ' . $k['nama'] . '.');
        Respon::alihkan('/guru/kelas/' . $k['id'] . '#kl2');
    }

    public function hapusGuru(array $p): void
    {
        $k = $this->kelasBoleh($this->id($p));
        $u = Auth::pengguna();
        $gid = (int) ($_POST['guru_id'] ?? 0);
        $pembuat = (int) $k['guru_id'] === (int) $u['id'];
        $diriSendiri = $gid === (int) $u['id'];
        if ($gid === (int) $k['guru_id'] || !($u['peran'] === 'admin' || $pembuat || $diriSendiri)) {
            flash('galat', $gid === (int) $k['guru_id'] ? 'Guru pembuat kelas tidak dapat dihapus dari kelasnya.' : 'Hanya pembuat kelas yang bisa menghapus guru lain.');
            Respon::alihkan('/guru/kelas/' . $k['id'] . '#kl2');
        }
        Kelas::hapusGuru((int) $k['id'], $gid);
        flash('sukses', $diriSendiri ? 'Anda tidak lagi mengajar ' . $k['nama'] . '.' : 'Guru dihapus dari ' . $k['nama'] . '.');
        Respon::alihkan($diriSendiri ? '/guru/kelas' : '/guru/kelas/' . $k['id'] . '#kl2');
    }

    public function keluarkan(array $p): void
    {
        $k = $this->kelasBoleh($this->id($p));
        Kelas::keluarkan((int) $k['id'], (int) ($_POST['siswa_id'] ?? 0));
        flash('sukses', 'Siswa dikeluarkan dari kelas.');
        Respon::alihkan('/guru/kelas/' . $k['id'] . '#kl1');
    }

    // ---------- Penilaian ----------
    public function penilaian(array $p): void
    {
        $semua = isset($_GET['k']) || isset($_GET['m']);
        [$daftar, $modul, $kelas, $m] = $this->pilihan();
        $this->tampil('guru/penilaian', [
            'daftar' => $daftar, 'modul' => $modul, 'kelas' => $kelas, 'm' => $m, 'semua' => $semua, 'antre' => Antrean::untuk(array_column($daftar, 'id')),
            'rekap' => $kelas && $m ? Lkpd::rekapKelas((int) $kelas['id'], (int) $m['id']) : [],
            'adaLembar' => $m && Lembar::definisi((int) $m['nomor']) !== null, 'lkpdBuka' => $kelas && $m ? Lembar::terbuka((int) $m['id'], (int) $kelas['id']) : true,
        ]);
    }

    private function pengumpulan(array $p): array
    {
        $pg = Lkpd::byId($this->id($p));
        if (!$pg || !self::bolehLihatSiswa(Auth::pengguna(), (int) $pg['siswa_id'])) {
            Respon::galat(404, 'Pengumpulan tidak ditemukan.');
        }
        return $pg;
    }

    public function detailPenilaian(array $p): void
    {
        $pg = $this->pengumpulan($p);
        $m = Modul::byId((int) $pg['modul_id']);
        $def = Lkpd::definisi((int) $m['nomor']) ?? ['bagian' => []];
        $siswa = Pengguna::byId((int) $pg['siswa_id']);
        $berkas = [];
        foreach (Lkpd::berkas((int) $pg['id']) as $b) {
            $berkas[$b['butir_id']][] = $b;
        }
        $this->tampil('guru/penilaian-detail', [
            'pg' => $pg, 'm' => $m, 'def' => $def, 'siswa' => $siswa, 'berkas' => $berkas,
            'rubrikSkor' => $pg['rubrik_skor'] ? json_decode($pg['rubrik_skor'], true) : [],
            'kelas' => Kelas::dariSiswa((int) $siswa['id']),
            'refleksi' => Modul::refleksi(Modul::progres((int) $m['id'], (int) $siswa['id'])), 'tujuan' => Modul::tujuanDaftar($m),
        ]);
    }

    public function simpanNilai(array $p): void
    {
        $pg = $this->pengumpulan($p);
        $m = Modul::byId((int) $pg['modul_id']);
        $def = Lkpd::definisi((int) $m['nomor']);
        $rubrik = $def['rubrik'] ?? [];
        if ($pg['status'] !== 'dikumpulkan') {
            flash('galat', 'Belum dikumpulkan siswa.');
            Respon::alihkan('/guru/penilaian/' . $pg['id']);
        }
        // Rubrik skala 1-4 (default) atau berbobot: 'maks' per kriteria, skor 0..maks.
        $skor = [];
        $maksTotal = 0;
        foreach ($rubrik as $i => $r) {
            $maks = isset($r['maks']) ? max(1, (int) $r['maks']) : 4;
            $mentah = $_POST['r'][$i] ?? '';
            $v = is_string($mentah) && preg_match('/^\d{1,3}$/', $mentah) ? (int) $mentah : -1;
            $min = isset($r['maks']) ? 0 : 1;
            if ($v < $min || $v > $maks) {
                flash('galat', isset($r['maks']) ? 'Isi skor tiap kriteria sesuai skor maksimumnya (0 sampai maksimum).' : 'Pilih skor 1–4 untuk semua kriteria rubrik.');
                Respon::alihkan('/guru/penilaian/' . $pg['id']);
            }
            $skor[] = $v;
            $maksTotal += $maks;
        }
        if (!$skor) {
            flash('galat', 'Rubrik untuk modul ini belum ada.');
            Respon::alihkan('/guru/penilaian/' . $pg['id']);
        }
        $nilai = Lkpd::nilai((int) $pg['id'], $skor, $maksTotal, $this->teks('catatan', 1000));
        Notifikasi::nilaiKeluar((int) $pg['siswa_id'], $m, 'Pengumpulan', $nilai);
        flash('sukses', 'Nilai praktik tersimpan: ' . $nilai);
        Respon::alihkan('/guru/penilaian');
    }

    public function kembalikan(array $p): void
    {
        $pg = $this->pengumpulan($p);
        Lkpd::kembalikan((int) $pg['id']);
        flash('sukses', 'Dikembalikan ke siswa');
        Respon::alihkan('/guru/penilaian');
    }

    /** Alamat lama; bukti praktik dari aplikasi Android masuk ke Penilaian bersama yang dari web. */
    public function praktikum(array $p): void
    {
        Respon::alihkan('/guru/penilaian');
    }

    // ---------- LKPD (lembar kerja) ----------
    private function lembarKonteks(array $p): array
    {
        $lb = Lembar::byId($this->id($p));
        if (!$lb || !self::bolehLihatSiswa(Auth::pengguna(), (int) $lb['siswa_id'])) {
            Respon::galat(404, 'LKPD tidak ditemukan.');
        }
        $m = Modul::byId((int) $lb['modul_id']);
        $def = Lembar::definisi((int) $m['nomor']);
        if (!$def) {
            Respon::galat(404, 'Soal LKPD untuk modul ini tidak ada.');
        }
        return [$lb, $m, $def];
    }

    public function lembar(array $p): void
    {
        [$lb, $m, $def] = $this->lembarKonteks($p);
        $siswa = Pengguna::byId((int) $lb['siswa_id']);
        $this->tampil('guru/lembar', ['lb' => $lb, 'm' => $m, 'def' => $def, 'siswa' => $siswa, 'kelas' => Kelas::dariSiswa((int) $siswa['id'])]);
    }

    public function nilaiLembar(array $p): void
    {
        [$lb, $m, $def] = $this->lembarKonteks($p);
        $ke = '/guru/lkpd/' . $lb['id'];
        if ($lb['status'] !== 'dikumpulkan') {
            flash('galat', 'LKPD ini belum dikumpulkan siswa.');
            Respon::alihkan($ke);
        }
        $skor = Lembar::skorUraian($def, $lb['jawaban_arr'], is_array($_POST['u'] ?? null) ? $_POST['u'] : []);
        if ($skor === null) {
            flash('galat', 'Isi skor setiap soal uraian (0 sampai skor maksimalnya).');
            Respon::alihkan($ke);
        }
        $nilai = Lembar::nilaiUraian($lb, $def, $skor, $this->teks('catatan', 1000));
        Notifikasi::nilaiKeluar((int) $lb['siswa_id'], $m, 'LKPD', $nilai);
        flash('sukses', 'Nilai LKPD tersimpan: ' . $nilai);
        Respon::alihkan('/guru/penilaian');
    }

    public function kembalikanLembar(array $p): void
    {
        [$lb] = $this->lembarKonteks($p);
        Lembar::kembalikan((int) $lb['id']);
        flash('sukses', 'Dikembalikan ke siswa');
        Respon::alihkan('/guru/penilaian');
    }

    // ---------- Analisis nilai, ketuntasan, remidi & pengayaan ----------
    public function analisis(array $p): void
    {
        [$daftar, $modul, $kelas, $m] = $this->pilihan();
        $this->tampil('guru/analisis', [
            'daftar' => $daftar, 'modul' => $modul, 'kelas' => $kelas, 'm' => $m,
            'a' => $kelas && $m ? Nilai::analisisKelas($kelas, $m) : null,
        ]);
    }

    /** Topik dan soal yang belum dikuasai kelas. */
    public function topik(array $p): void
    {
        [$daftar, $modul, $kelas, $m] = $this->pilihan();
        $this->tampil('guru/topik', ['daftar' => $daftar, 'modul' => $modul, 'kelas' => $kelas, 'm' => $m, 'a' => $kelas && $m ? Nilai::analisisKelas($kelas, $m) : null]);
    }

    /** Porsi nilai dan KKM satu kelas. */
    public function aturan(array $p): void
    {
        [$daftar, , $kelas] = $this->pilihan();
        $this->tampil('guru/aturan', ['daftar' => $daftar, 'kelas' => $kelas, 'a' => Nilai::aturan($kelas)]);
    }

    public function analisisCsv(array $p): void
    {
        [, , $kelas, $m] = $this->pilihan();
        if (!$kelas || !$m) {
            Respon::galat(404, 'Pilih kelas dan modul terlebih dahulu.');
        }
        $a = Nilai::analisisKelas($kelas, $m);
        $aman = fn($v) => is_string($v) && $v !== '' && strpbrk($v[0], '=+-@') !== false ? "'" . $v : $v;
        header('Content-Type: text/csv; charset=utf-8');
        header('Content-Disposition: attachment; filename="nilai-modul-' . (int) $m['nomor'] . '-' . preg_replace('/[^a-z0-9]+/i', '-', $kelas['nama']) . '.csv"');
        header('X-Content-Type-Options: nosniff');
        $o = fopen('php://output', 'w');
        fwrite($o, "\xEF\xBB\xBF");
        fputcsv($o, ['Nama', 'NIS', 'Praktik', 'LKPD', 'Simulasi', 'Nilai awal', 'Nilai remidi', 'Nilai akhir', 'KKM', 'Status', 'Tindak lanjut', 'Nilai pengayaan', 'Perlu diperkuat']);
        foreach ($a['baris'] as $b) {
            $n = $b['nilai'];
            $k = $n['komponen'];
            fputcsv($o, [$aman($b['siswa']['nama']), $aman((string) $b['siswa']['nis']),
                $k['praktik']['nilai'] ?? '', $k['lkpd']['nilai'] ?? '', $k['simulasi']['nilai'] ?? '',
                $n['awal'] ?? '', $n['remidi']['nilai'] ?? '', $n['akhir'] ?? '', $n['kkm'], Nilai::STATUS[$n['status']][0],
                $n['rekomendasi'] === 'remidi' ? 'Perbaikan (remidi)' : ($n['rekomendasi'] === 'pengayaan' ? 'Pengayaan' : ''),
                $n['pengayaan']['nilai'] ?? '', $aman(implode('; ', array_map(fn($x) => $x['label'] . ' (' . $x['persen'] . '%)', $b['kelemahan']['lemah'])))]);
        }
        fclose($o);
        exit;
    }

    /** Simpan KKM dan bobot nilai satu kelas. Bobot harus berjumlah 100. */
    public function aturNilai(array $p): void
    {
        $k = $this->kelasBoleh($this->id($p));
        $ke = '/guru/aturan?k=' . $k['id'];
        $ambil = function (string $n, int $min, int $maks): ?int {
            $v = (string) ($_POST[$n] ?? '');
            return preg_match('/^\d{1,3}$/', $v) && (int) $v >= $min && (int) $v <= $maks ? (int) $v : null;
        };
        $a = ['kkm' => $ambil('kkm', 1, 100), 'praktik' => $ambil('bobot_praktik', 0, 100), 'lkpd' => $ambil('bobot_lkpd', 0, 100), 'simulasi' => $ambil('bobot_simulasi', 0, 100)];
        if (in_array(null, $a, true)) {
            flash('galat', 'Isi KKM 1–100 dan setiap bobot 0–100.');
            Respon::alihkan($ke);
        }
        if ($a['praktik'] + $a['lkpd'] + $a['simulasi'] !== 100) {
            flash('galat', 'Jumlah bobot harus 100% (sekarang ' . ($a['praktik'] + $a['lkpd'] + $a['simulasi']) . '%).');
            Respon::alihkan($ke);
        }
        Nilai::simpanAturan((int) $k['id'], $a);
        flash('sukses', 'Aturan nilai ' . $k['nama'] . ' tersimpan');
        Respon::alihkan('/guru/analisis?k=' . $k['id']);
    }

    private function tindakKonteks(array $p): array
    {
        $t = Tindak::byId($this->id($p));
        if (!$t || !self::bolehLihatSiswa(Auth::pengguna(), (int) $t['siswa_id'])) {
            Respon::galat(404, 'Jawaban tidak ditemukan.');
        }
        $m = Modul::byId((int) $t['modul_id']);
        $def = Tindak::definisi((int) $m['nomor'], (string) $t['jenis']);
        if (!$def) {
            Respon::galat(404, 'Soal untuk jawaban ini tidak ada.');
        }
        return [$t, $m, $def];
    }

    public function tindak(array $p): void
    {
        [$t, $m, $def] = $this->tindakKonteks($p);
        $siswa = Pengguna::byId((int) $t['siswa_id']);
        $kelas = Kelas::dariSiswa((int) $siswa['id']);
        $this->tampil('guru/lembar', ['lb' => $t, 'm' => $m, 'def' => $def, 'siswa' => $siswa, 'kelas' => $kelas,
            'label' => Tindak::JENIS[$t['jenis']], 'dasar' => '/guru/tindak/' . $t['id']]);
    }

    public function nilaiTindak(array $p): void
    {
        [$t, $m, $def] = $this->tindakKonteks($p);
        $ke = '/guru/tindak/' . $t['id'];
        if ($t['status'] !== 'dikumpulkan') {
            flash('galat', 'Belum dikumpulkan siswa.');
            Respon::alihkan($ke);
        }
        $skor = Lembar::skorUraian($def, $t['jawaban_arr'], is_array($_POST['u'] ?? null) ? $_POST['u'] : []);
        if ($skor === null) {
            flash('galat', 'Isi skor setiap soal uraian (0 sampai skor maksimalnya).');
            Respon::alihkan($ke);
        }
        $nilai = Tindak::nilaiUraian($t, $def, $skor, $this->teks('catatan', 1000));
        Notifikasi::nilaiKeluar((int) $t['siswa_id'], $m, ucfirst($t['jenis']), $nilai);
        $ket = '';
        if ($t['jenis'] === 'remidi') {
            $aturan = Nilai::aturanSiswa((int) $t['siswa_id']);
            $n = Nilai::modul($m, (int) $t['siswa_id'], $aturan);
            $ket = '. Nilai akhir modul: ' . $n['akhir'];
        }
        flash('sukses', Tindak::JENIS[$t['jenis']] . ' dinilai: ' . $nilai . $ket);
        Respon::alihkan('/guru/penilaian');
    }

    public function kembalikanTindak(array $p): void
    {
        [$t] = $this->tindakKonteks($p);
        Tindak::kembalikan((int) $t['id']);
        flash('sukses', 'Dikembalikan ke siswa');
        Respon::alihkan('/guru/penilaian');
    }
}
