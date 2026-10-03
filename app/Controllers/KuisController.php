<?php
// Pretest dan post-test untuk siswa: lihat status, mulai, kerjakan (simpan otomatis), kumpulkan, lihat hasil.
final class KuisController extends Kontroler
{
    /** Ambil kuis dari alamat (/kuis/pretest atau /kuis/posttest). Jenis lain 404. */
    private function kuis(array $p): array
    {
        $jenis = (string) ($p['jenis'] ?? '');
        $k = Kuis::jenisSah($jenis) ? Kuis::byJenis($jenis) : null;
        if (!$k) {
            Respon::galat(404, 'Kuis tidak ditemukan.');
        }
        return $k;
    }

    /** Percobaan siswa ini; bila waktunya sudah lewat, otomatis ditutup dan dinilai. */
    private function percobaanSaya(array $k): ?array
    {
        $p = Kuis::percobaan((int) $k['id'], Auth::id());
        if ($p && $p['selesai_pada'] === null && Kuis::kedaluwarsa($p)) {
            $p = Kuis::selesaikan($p);
        }
        return $p;
    }

    public function daftar(array $p): void
    {
        $this->tampil('kuis/daftar', ['ringkas' => Kuis::ringkasanSiswa(Auth::id()), 'modul' => Modul::semua()]);
    }

    public function intro(array $p): void
    {
        $k = $this->kuis($p);
        $percobaan = $this->percobaanSaya($k);
        $this->tampil('kuis/intro', [
            'k' => $k, 'p' => $percobaan, 'jumlah' => Kuis::jumlahSoal($k['jenis']), 'modul' => Modul::semua(),
        ]);
    }

    public function mulai(array $p): void
    {
        $k = $this->kuis($p);
        $ada = $this->percobaanSaya($k);
        if (!$ada) {
            if ($k['status'] !== 'dibuka') {
                flash('info', $k['status'] === 'ditutup' ? 'Kuis ini sudah ditutup gurumu.' : 'Kuis ini belum dibuka gurumu.');
                Respon::alihkan('/kuis/' . $k['jenis']);
            }
            if (Kuis::jumlahSoal($k['jenis']) < 1) {
                flash('info', 'Belum ada soal untuk kuis ini.');
                Respon::alihkan('/kuis/' . $k['jenis']);
            }
            Kuis::mulai($k, Auth::id());
        }
        Respon::alihkan('/kuis/' . $k['jenis'] . '/kerjakan');
    }

    public function kerjakan(array $p): void
    {
        $k = $this->kuis($p);
        $percobaan = $this->percobaanSaya($k);
        if (!$percobaan) {
            Respon::alihkan('/kuis/' . $k['jenis']);
        }
        if ($percobaan['selesai_pada'] !== null) {
            Respon::alihkan('/kuis/' . $k['jenis'] . '/hasil');
        }
        // Susun soal sesuai urutan acak milik siswa ini. Kunci jawaban tidak pernah dikirim ke halaman.
        $ids = array_map(fn($it) => (int) $it['id'], $percobaan['susunan_arr']);
        $soal = [];
        if ($ids) {
            $in = implode(',', array_fill(0, count($ids), '?'));
            foreach (DB::semua("SELECT id, modul_nomor, teks, opsi FROM kuis_soal WHERE id IN ($in)", $ids) as $r) {
                $soal[(int) $r['id']] = $r;
            }
        }
        $daftar = [];
        foreach ($percobaan['susunan_arr'] as $it) {
            $r = $soal[(int) $it['id']] ?? null;
            if (!$r) {
                continue;
            }
            $opsi = json_decode((string) $r['opsi'], true) ?: [];
            $tampil = [];
            foreach ($it['o'] as $asli) {
                if (isset($opsi[$asli])) {
                    $tampil[] = ['nilai' => (int) $asli, 'teks' => $opsi[$asli]];
                }
            }
            $daftar[] = ['id' => (int) $r['id'], 'modul' => (int) $r['modul_nomor'], 'teks' => $r['teks'], 'opsi' => $tampil];
        }
        $this->tampil('kuis/kerjakan', [
            'k' => $k, 'p' => $percobaan, 'soal' => $daftar, 'sisa' => Kuis::sisaDetik($percobaan),
        ]);
    }

    /** Jawaban dari formulir (j[idSoal]=pilihan) atau JSON ({j: {idSoal: pilihan}}), disaring menjadi peta id => angka. */
    private function jawabanKiriman(): array
    {
        $mentah = [];
        if (isset($_POST['j']) && is_array($_POST['j'])) {
            $mentah = $_POST['j'];
        } else {
            $j = input_json();
            if (isset($j['j']) && is_array($j['j'])) {
                $mentah = $j['j'];
            }
        }
        $bersih = [];
        foreach ($mentah as $id => $v) {
            if (is_int($v) || (is_string($v) && ctype_digit($v))) {
                $bersih[(int) $id] = (int) $v;
            }
        }
        return $bersih;
    }

    /** Simpan otomatis: dipanggil skrip tiap kali siswa memilih jawaban. */
    public function jawab(array $p): void
    {
        $k = $this->kuis($p);
        $percobaan = $this->percobaanSaya($k);
        if (!$percobaan) {
            Respon::json(['ok' => false, 'pesan' => 'Kuis belum dimulai.'], 409);
        }
        if ($percobaan['selesai_pada'] !== null) {
            Respon::json(['ok' => false, 'selesai' => true, 'url' => url('/kuis/' . $k['jenis'] . '/hasil')], 409);
        }
        $percobaan = Kuis::simpanJawaban($percobaan, $this->jawabanKiriman());
        Respon::json(['ok' => true, 'sisa' => Kuis::sisaDetik($percobaan), 'terjawab' => count($percobaan['jawaban_arr'])]);
    }

    public function selesai(array $p): void
    {
        $k = $this->kuis($p);
        $percobaan = Kuis::percobaan((int) $k['id'], Auth::id());
        $json = str_contains((string) ($_SERVER['HTTP_ACCEPT'] ?? ''), 'application/json');
        if (!$percobaan) {
            $json ? Respon::json(['ok' => false, 'pesan' => 'Kuis belum dimulai.'], 409) : Respon::alihkan('/kuis/' . $k['jenis']);
        }
        if ($percobaan['selesai_pada'] === null) {
            // Jawaban terakhir diterima selama masih dalam batas waktu + toleransi; sesudahnya hanya jawaban tersimpan yang dinilai.
            if (!Kuis::kedaluwarsa($percobaan)) {
                $percobaan = Kuis::simpanJawaban($percobaan, $this->jawabanKiriman());
            }
            $terlambat = Kuis::sisaDetik($percobaan) === 0;
            Kuis::selesaikan($percobaan);
            if ($terlambat) {
                flash('info', 'Waktu habis. Jawabanmu yang sudah tersimpan langsung dinilai.');
            }
        }
        $tujuan = '/kuis/' . $k['jenis'] . '/hasil';
        $json ? Respon::json(['ok' => true, 'url' => url($tujuan)]) : Respon::alihkan($tujuan);
    }

    public function hasil(array $p): void
    {
        $k = $this->kuis($p);
        $percobaan = $this->percobaanSaya($k);
        if (!$percobaan || $percobaan['selesai_pada'] === null) {
            Respon::alihkan('/kuis/' . $k['jenis']);
        }
        $semua = Kuis::hasilSiswa(Auth::id());
        $pre = $semua['pretest']['skor'] ?? null;
        $post = $semua['posttest']['skor'] ?? null;
        $g = Kuis::ngain($pre !== null ? (int) $pre : null, $post !== null ? (int) $post : null);
        $this->tampil('kuis/hasil', ['k' => $k, 'p' => $percobaan, 'g' => $g, 'pre' => $pre, 'post' => $post]);
    }
}
