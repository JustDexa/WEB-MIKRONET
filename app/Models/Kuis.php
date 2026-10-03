<?php
// Model Kuis: satu pretest dan satu post-test yang menguji Modul 1-4, bank soal bersama,
// percobaan tiap siswa (pengatur waktu di server), penilaian otomatis, dan N-gain.
final class Kuis
{
    /** Tambahan waktu (detik) setelah batas habis, supaya jawaban terakhir yang sedang dikirim tetap diterima. */
    public const TOLERANSI = 30;

    public static function jenisSah(string $jenis): bool
    {
        return in_array($jenis, ['pretest', 'posttest'], true);
    }

    public static function byJenis(string $jenis): ?array
    {
        return DB::satu('SELECT * FROM kuis WHERE jenis = ?', [$jenis]);
    }

    public static function byId(int $id): ?array
    {
        return DB::satu('SELECT * FROM kuis WHERE id = ?', [$id]);
    }

    /** Kunci "untuk" pada soal: 'pre' untuk pretest, 'post' untuk post-test, 'semua' untuk keduanya. */
    private static function untukJenis(string $jenis): array
    {
        return $jenis === 'pretest' ? ['semua', 'pre'] : ['semua', 'post'];
    }

    public static function soalUntuk(string $jenis): array
    {
        [$a, $b] = self::untukJenis($jenis);
        return array_map([self::class, 'buka'], DB::semua(
            'SELECT * FROM kuis_soal WHERE untuk IN (?, ?) ORDER BY modul_nomor, urutan, id', [$a, $b]
        ));
    }

    public static function semuaSoal(): array
    {
        return array_map([self::class, 'buka'], DB::semua('SELECT * FROM kuis_soal ORDER BY modul_nomor, urutan, id'));
    }

    public static function soalById(int $id): ?array
    {
        $r = DB::satu('SELECT * FROM kuis_soal WHERE id = ?', [$id]);
        return $r ? self::buka($r) : null;
    }

    private static function buka(array $s): array
    {
        $s['opsi_arr'] = json_decode((string) $s['opsi'], true) ?: [];
        return $s;
    }

    public static function jumlahSoal(string $jenis): int
    {
        [$a, $b] = self::untukJenis($jenis);
        return (int) DB::nilai('SELECT COUNT(*) FROM kuis_soal WHERE untuk IN (?, ?)', [$a, $b]);
    }

    /** Sudah ada siswa yang memulai jenis kuis ini? Bila ya, soal untuknya dikunci agar nilai tetap adil. */
    public static function terkunci(string $jenis): bool
    {
        return (bool) DB::nilai(
            'SELECT p.id FROM kuis_percobaan p JOIN kuis k ON k.id = p.kuis_id WHERE k.jenis = ? LIMIT 1', [$jenis]
        );
    }

    /** Apakah soal dengan nilai "untuk" ini menyentuh kuis yang sudah dikunci? */
    public static function untukTerkunci(string $untuk): bool
    {
        return match ($untuk) {
            'pre' => self::terkunci('pretest'),
            'post' => self::terkunci('posttest'),
            default => self::terkunci('pretest') || self::terkunci('posttest'),
        };
    }

    public static function jumlahPercobaan(int $kuisId, bool $selesai): int
    {
        return (int) DB::nilai(
            'SELECT COUNT(*) FROM kuis_percobaan WHERE kuis_id = ? AND selesai_pada ' . ($selesai ? 'IS NOT NULL' : 'IS NULL'), [$kuisId]
        );
    }

    // ---------- Pengaturan ----------
    public static function atur(int $id, string $status, int $durasi, bool $acak): void
    {
        DB::jalankan(
            'UPDATE kuis SET status = ?, durasi_menit = ?, acak = ?, diperbarui_pada = ? WHERE id = ?',
            [$status, $durasi, $acak ? 1 : 0, sekarang(), $id]
        );
    }

    // ---------- Soal ----------
    /** Validasi isian soal. Mengembalikan [data-bersih, daftar-galat]. */
    public static function periksaSoal(array $in, array $nomorModul): array
    {
        $galat = [];
        $teks = trim((string) ($in['teks'] ?? ''));
        $modul = (int) ($in['modul_nomor'] ?? 0);
        $untuk = (string) ($in['untuk'] ?? 'semua');
        $opsi = [];
        foreach (($in['opsi'] ?? []) as $o) {
            $o = trim((string) $o);
            $opsi[] = mb_substr($o, 0, 300);
        }
        $kunciHuruf = $in['kunci'] ?? '';
        $kunci = is_numeric($kunciHuruf) ? (int) $kunciHuruf : (ord(strtoupper((string) $kunciHuruf)) - 65);
        // Pilihan kosong di tengah tidak boleh; pilihan kosong di akhir dibuang.
        while ($opsi && end($opsi) === '') {
            array_pop($opsi);
        }
        if (mb_strlen($teks) < 5 || mb_strlen($teks) > 1000) {
            $galat[] = 'Teks soal 5 sampai 1000 karakter.';
        }
        if (!in_array($modul, $nomorModul, true)) {
            $galat[] = 'Pilih modul yang diuji soal ini.';
        }
        if (count($opsi) < 2 || in_array('', $opsi, true)) {
            $galat[] = 'Isi minimal dua pilihan jawaban tanpa ada yang kosong di tengah.';
        }
        if ($kunci < 0 || $kunci >= count($opsi)) {
            $galat[] = 'Pilih jawaban yang benar.';
        }
        if (count($opsi) !== count(array_unique(array_map('mb_strtolower', $opsi)))) {
            $galat[] = 'Ada dua pilihan yang sama persis.';
        }
        if (!in_array($untuk, ['semua', 'pre', 'post'], true)) {
            $galat[] = 'Pilihan "dipakai di" tidak dikenal.';
        }
        return [['teks' => $teks, 'modul_nomor' => $modul, 'opsi' => $opsi, 'kunci' => $kunci, 'untuk' => $untuk], $galat];
    }

    /**
     * Urai teks impor massal. Satu soal per baris, kolom dipisah TAB (tempel dari Excel/Sheets) atau tanda |.
     * Kolom: modul | soal | pilihan A | pilihan B | pilihan C | pilihan D | kunci (A-D) | dipakai di (opsional: semua/pre/post).
     * Semua-atau-tidak-sama-sekali: bila ada satu baris salah, tidak ada yang disimpan. Mengembalikan [daftar-soal, galat].
     */
    public static function uraiImpor(string $teks, array $nomorModul): array
    {
        $soal = [];
        $galat = [];
        $no = 0;
        foreach (preg_split('/\R/u', $teks) as $baris) {
            $no++;
            if (trim($baris) === '') {
                continue;
            }
            $kol = str_contains($baris, "\t") ? explode("\t", $baris) : explode('|', $baris);
            $kol = array_map('trim', $kol);
            if (count($kol) < 7) {
                $galat[] = "Baris $no: kolomnya kurang (perlu modul, soal, minimal dua pilihan, dan kunci).";
                continue;
            }
            // Kunci ada di kolom terakhir, atau kolom terakhir kedua bila kolom terakhir berisi semua/pre/post.
            $untuk = 'semua';
            if (in_array(strtolower(end($kol)), ['semua', 'pre', 'post'], true)) {
                $untuk = strtolower(array_pop($kol));
            }
            $kunci = array_pop($kol);
            $modul = array_shift($kol);
            $tanya = array_shift($kol);
            [$d, $g] = self::periksaSoal(['teks' => $tanya, 'modul_nomor' => $modul, 'opsi' => $kol, 'kunci' => $kunci, 'untuk' => $untuk], $nomorModul);
            if ($g) {
                $galat[] = "Baris $no: " . implode(' ', $g);
            } else {
                $soal[] = $d;
            }
        }
        if (!$soal && !$galat) {
            $galat[] = 'Tidak ada baris yang terbaca. Tempel minimal satu soal.';
        }
        return [$soal, $galat];
    }

    public static function tambahSoal(array $d, bool $contoh = false): int
    {
        $urutan = (int) DB::nilai('SELECT COALESCE(MAX(urutan), 0) FROM kuis_soal WHERE modul_nomor = ?', [$d['modul_nomor']]) + 1;
        return DB::sisip(
            'INSERT INTO kuis_soal (urutan, modul_nomor, teks, opsi, kunci, untuk, contoh, dibuat_pada) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [$urutan, $d['modul_nomor'], $d['teks'], json_encode($d['opsi'], JSON_UNESCAPED_UNICODE), $d['kunci'], $d['untuk'], $contoh ? 1 : 0, sekarang()]
        );
    }

    public static function ubahSoal(int $id, array $d): void
    {
        DB::jalankan(
            'UPDATE kuis_soal SET modul_nomor = ?, teks = ?, opsi = ?, kunci = ?, untuk = ?, contoh = 0 WHERE id = ?',
            [$d['modul_nomor'], $d['teks'], json_encode($d['opsi'], JSON_UNESCAPED_UNICODE), $d['kunci'], $d['untuk'], $id]
        );
    }

    public static function hapusSoal(int $id): void
    {
        DB::jalankan('DELETE FROM kuis_soal WHERE id = ?', [$id]);
    }

    /** Hapus soal contoh yang boleh dihapus (tidak menyentuh kuis yang sudah dikunci). Mengembalikan jumlah yang dihapus. */
    public static function hapusContoh(): int
    {
        $n = 0;
        foreach (DB::semua('SELECT id, untuk FROM kuis_soal WHERE contoh = 1') as $s) {
            if (!self::untukTerkunci($s['untuk'])) {
                self::hapusSoal((int) $s['id']);
                $n++;
            }
        }
        return $n;
    }

    // ---------- Percobaan siswa ----------
    public static function percobaan(int $kuisId, int $siswaId): ?array
    {
        $p = DB::satu('SELECT * FROM kuis_percobaan WHERE kuis_id = ? AND siswa_id = ?', [$kuisId, $siswaId]);
        return $p ? self::bukaPercobaan($p) : null;
    }

    public static function percobaanById(int $id): ?array
    {
        $p = DB::satu('SELECT * FROM kuis_percobaan WHERE id = ?', [$id]);
        return $p ? self::bukaPercobaan($p) : null;
    }

    private static function bukaPercobaan(array $p): array
    {
        $p['susunan_arr'] = json_decode((string) $p['susunan'], true) ?: [];
        $p['jawaban_arr'] = json_decode((string) $p['jawaban'], true) ?: [];
        $p['per_modul_arr'] = json_decode((string) $p['per_modul'], true) ?: [];
        return $p;
    }

    /** Mulai percobaan. Urutan soal dan pilihan diacak per siswa (bila diatur) lalu disimpan agar tetap sama saat halaman dimuat ulang. */
    public static function mulai(array $kuis, int $siswaId): array
    {
        $soal = self::soalUntuk($kuis['jenis']);
        $susunan = [];
        foreach ($soal as $s) {
            $urut = range(0, count($s['opsi_arr']) - 1);
            if ((int) $kuis['acak'] === 1) {
                shuffle($urut);
            }
            $susunan[] = ['id' => (int) $s['id'], 'o' => $urut];
        }
        if ((int) $kuis['acak'] === 1) {
            shuffle($susunan);
        }
        $batas = date('Y-m-d H:i:s', time() + (int) $kuis['durasi_menit'] * 60);
        try {
            DB::jalankan(
                'INSERT INTO kuis_percobaan (kuis_id, siswa_id, mulai_pada, batas_pada, susunan, jawaban) VALUES (?, ?, ?, ?, ?, ?)',
                [$kuis['id'], $siswaId, sekarang(), $batas, json_encode($susunan), '{}']
            );
        } catch (PDOException $e) {
            // Dua klik "Mulai" bersamaan: percobaan pertama yang menang, pakai itu.
        }
        return self::percobaan((int) $kuis['id'], $siswaId);
    }

    public static function sisaDetik(array $p): int
    {
        return max(0, strtotime($p['batas_pada']) - time());
    }

    /** Waktu (termasuk toleransi) sudah lewat sehingga percobaan harus ditutup otomatis? */
    public static function kedaluwarsa(array $p): bool
    {
        return time() > strtotime($p['batas_pada']) + self::TOLERANSI;
    }

    /** Gabungkan jawaban baru (id_soal => indeks pilihan asli) ke percobaan. Hanya soal milik percobaan ini yang diterima. */
    public static function simpanJawaban(array $p, array $baru): array
    {
        $jawab = $p['jawaban_arr'];
        $panjang = [];
        foreach ($p['susunan_arr'] as $it) {
            $panjang[(int) $it['id']] = count($it['o']);
        }
        foreach ($baru as $id => $pilihan) {
            $id = (int) $id;
            if (!isset($panjang[$id]) || !is_int($pilihan) && !(is_string($pilihan) && ctype_digit($pilihan))) {
                continue;
            }
            $pilihan = (int) $pilihan;
            if ($pilihan >= 0 && $pilihan < $panjang[$id]) {
                $jawab[$id] = $pilihan;
            }
        }
        DB::jalankan(
            'UPDATE kuis_percobaan SET jawaban = ? WHERE id = ? AND selesai_pada IS NULL',
            [json_encode($jawab), $p['id']]
        );
        $p['jawaban_arr'] = $jawab;
        return $p;
    }

    /** Hitung skor lalu tutup percobaan. Aman dipanggil berulang (yang kedua tidak mengubah apa pun). */
    public static function selesaikan(array $p): array
    {
        if ($p['selesai_pada'] !== null) {
            return $p;
        }
        $ids = array_map(fn($it) => (int) $it['id'], $p['susunan_arr']);
        $soal = [];
        if ($ids) {
            $in = implode(',', array_fill(0, count($ids), '?'));
            foreach (DB::semua("SELECT id, modul_nomor, kunci FROM kuis_soal WHERE id IN ($in)", $ids) as $s) {
                $soal[(int) $s['id']] = $s;
            }
        }
        $benar = 0;
        $perModul = [];
        foreach ($ids as $id) {
            if (!isset($soal[$id])) {
                continue; // soal dihapus setelah tes dimulai: dilewati, bukan dihitung salah
            }
            $m = (string) $soal[$id]['modul_nomor'];
            $perModul[$m] ??= [0, 0];
            $perModul[$m][1]++;
            if (isset($p['jawaban_arr'][$id]) && (int) $p['jawaban_arr'][$id] === (int) $soal[$id]['kunci']) {
                $benar++;
                $perModul[$m][0]++;
            }
        }
        ksort($perModul, SORT_NUMERIC);
        $total = array_sum(array_column($perModul, 1));
        $skor = $total > 0 ? (int) round($benar / $total * 100) : 0;
        DB::jalankan(
            'UPDATE kuis_percobaan SET selesai_pada = ?, skor = ?, benar = ?, total = ?, per_modul = ? WHERE id = ? AND selesai_pada IS NULL',
            [sekarang(), $skor, $benar, $total, json_encode($perModul), $p['id']]
        );
        return self::percobaanById((int) $p['id']);
    }

    public static function hapusPercobaan(int $id): void
    {
        DB::jalankan('DELETE FROM kuis_percobaan WHERE id = ?', [$id]);
    }

    // ---------- Ringkasan & N-gain ----------
    /** Percobaan selesai milik satu siswa, dipetakan per jenis: ['pretest' => baris|null, 'posttest' => baris|null]. */
    public static function hasilSiswa(int $siswaId): array
    {
        $hasil = ['pretest' => null, 'posttest' => null];
        $rows = DB::semua(
            'SELECT p.*, k.jenis FROM kuis_percobaan p JOIN kuis k ON k.id = p.kuis_id WHERE p.siswa_id = ? AND p.selesai_pada IS NOT NULL', [$siswaId]
        );
        foreach ($rows as $r) {
            $hasil[$r['jenis']] = self::bukaPercobaan($r);
        }
        return $hasil;
    }

    /** N-gain Hake: (post - pre) / (100 - pre). Null bila pre sudah 100 (tidak bisa naik lagi). */
    public static function ngain(?int $pre, ?int $post): ?float
    {
        if ($pre === null || $post === null || $pre >= 100) {
            return null;
        }
        return ($post - $pre) / (100 - $pre);
    }

    public static function kategoriNgain(?float $g): string
    {
        return match (true) {
            $g === null => '–',
            $g >= 0.7 => 'Tinggi',
            $g >= 0.3 => 'Sedang',
            default => 'Rendah',
        };
    }

    /** Rekap satu kelas: baris per siswa + rata-rata + rata-rata per modul (persen benar). */
    public static function rekapKelas(int $kelasId): array
    {
        $baris = DB::semua(
            'SELECT u.id AS siswa_id, u.nama, u.nis,
                    pre.id AS pre_id, pre.skor AS pre_skor, pre.selesai_pada AS pre_selesai, pre.per_modul AS pre_modul,
                    post.id AS post_id, post.skor AS post_skor, post.selesai_pada AS post_selesai, post.per_modul AS post_modul
             FROM kelas_anggota a
             JOIN users u ON u.id = a.siswa_id
             LEFT JOIN kuis_percobaan pre ON pre.siswa_id = u.id AND pre.kuis_id = (SELECT id FROM kuis WHERE jenis = ?)
             LEFT JOIN kuis_percobaan post ON post.siswa_id = u.id AND post.kuis_id = (SELECT id FROM kuis WHERE jenis = ?)
             WHERE a.kelas_id = ? ORDER BY u.nama',
            ['pretest', 'posttest', $kelasId]
        );
        $preS = $postS = $g = [];
        $modul = [];
        foreach ($baris as &$b) {
            $pre = $b['pre_selesai'] !== null ? (int) $b['pre_skor'] : null;
            $post = $b['post_selesai'] !== null ? (int) $b['post_skor'] : null;
            $b['pre'] = $pre;
            $b['post'] = $post;
            $b['ngain'] = self::ngain($pre, $post);
            $pre !== null && $preS[] = $pre;
            $post !== null && $postS[] = $post;
            $b['ngain'] !== null && $g[] = $b['ngain'];
            foreach (['pre' => 'pre_modul', 'post' => 'post_modul'] as $sisi => $kol) {
                if ($b[$sisi] === null) {
                    continue;
                }
                foreach (json_decode((string) $b[$kol], true) ?: [] as $m => [$bn, $tt]) {
                    $modul[$m][$sisi][0] = ($modul[$m][$sisi][0] ?? 0) + $bn;
                    $modul[$m][$sisi][1] = ($modul[$m][$sisi][1] ?? 0) + $tt;
                }
            }
        }
        unset($b);
        ksort($modul, SORT_NUMERIC);
        $rata = fn(array $a) => $a ? array_sum($a) / count($a) : null;
        $persen = fn(?array $x) => ($x && $x[1] > 0) ? $x[0] / $x[1] * 100 : null;
        $perModul = [];
        foreach ($modul as $m => $x) {
            $perModul[$m] = ['pre' => $persen($x['pre'] ?? null), 'post' => $persen($x['post'] ?? null)];
        }
        return [
            'baris' => $baris, 'rata_pre' => $rata($preS), 'rata_post' => $rata($postS), 'rata_ngain' => $rata($g),
            'n_pre' => count($preS), 'n_post' => count($postS), 'n_ngain' => count($g), 'per_modul' => $perModul,
        ];
    }

    /** Ringkasan untuk beranda siswa: status tiap kuis dari sudut pandang siswa itu. */
    public static function ringkasanSiswa(int $siswaId): array
    {
        $hasil = [];
        foreach (['pretest', 'posttest'] as $jenis) {
            $k = self::byJenis($jenis);
            if (!$k) {
                continue;
            }
            $p = self::percobaan((int) $k['id'], $siswaId);
            if ($p && $p['selesai_pada'] === null && self::kedaluwarsa($p)) {
                $p = self::selesaikan($p);
            }
            $status = match (true) {
                $p && $p['selesai_pada'] !== null => 'selesai',
                (bool) $p => 'berjalan',
                $k['status'] === 'dibuka' => 'siap',
                $k['status'] === 'ditutup' => 'ditutup',
                default => 'belum',
            };
            $hasil[$jenis] = ['kuis' => $k, 'status' => $status, 'skor' => $p['skor'] ?? null, 'percobaan' => $p];
        }
        return $hasil;
    }
}
