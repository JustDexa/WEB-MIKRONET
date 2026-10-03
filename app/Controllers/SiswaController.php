<?php
// Semua halaman siswa: beranda, daftar modul, isi modul (materi, simulasi, praktikum, pengumpulan), nilai, alat bantu.
final class SiswaController extends Kontroler
{
    public function beranda(array $p): void
    {
        $u = Auth::pengguna();
        $uid = (int) $u['id'];
        $kelas = Kelas::dariSiswa($uid);
        $semua = Modul::semua();

        $dimulai = 0;
        $lkpdKumpul = 0;
        $lkpdTotal = 0;
        $lanjut = null;
        $tugas = [];
        foreach ($semua as $m) {
            if ($m['status'] !== 'terbit') {
                continue;
            }
            $langkah = Modul::langkah($m, $uid);
            $selesai = count(array_filter($langkah, fn($l) => $l['status'] === 'selesai'));
            $mulai = count(array_filter($langkah, fn($l) => in_array($l['status'], ['selesai', 'berjalan'], true)));
            $lkpdTotal++;
            $l = array_values(array_filter($langkah, fn($x) => $x['kunci'] === 'lkpd'))[0];
            if ($l['status'] === 'selesai') {
                $lkpdKumpul++;
            } elseif ($l['status'] !== 'segera') {
                $tugas[] = ['judul' => 'Pengumpulan Pertemuan ' . $m['nomor'], 'ket' => 'Belum dikumpulkan', 'href' => '/modul/' . $m['id'] . '/lkpd', 'modul' => $m['nomor']];
            }
            if ($mulai > 0) {
                $dimulai++;
            }
            $aturan ??= Nilai::aturanSiswa($uid);
            $nm = Nilai::modul($m, $uid, $aturan);
            if ($nm['status'] === 'remidi' && $nm['adaRemidi'] && !($nm['remidi'] && $nm['remidi']['status'] === 'dikumpulkan')) {
                $tugas[] = ['judul' => 'Remidi Modul ' . $m['nomor'], 'ket' => 'Nilai modul ' . $nm['awal'] . ', KKM ' . $nm['kkm'] . '. Kerjakan soal perbaikan.', 'href' => '/modul/' . $m['id'] . '/remidi', 'modul' => $m['nomor'], 'aksi' => $nm['remidi'] ? 'Lanjutkan' : 'Kerjakan'];
            }
            if (!$lanjut && $selesai < count($langkah)) {
                $lanjut = ['modul' => $m, 'langkah' => $langkah, 'selesai' => $selesai];
            }
        }
        $kuis = Kuis::ringkasanSiswa($uid);
        foreach ($kuis as $jenis => $x) {
            if (in_array($x['status'], ['siap', 'berjalan'], true)) {
                $tugas[] = ['judul' => $x['kuis']['judul'], 'ket' => $x['status'] === 'berjalan' ? 'Sedang dikerjakan, waktunya berjalan' : 'Sudah dibuka gurumu', 'href' => '/kuis/' . $jenis, 'aksi' => $x['status'] === 'berjalan' ? 'Lanjutkan' : 'Mulai'];
            }
        }
        $depan = null;
        foreach ($semua as $m) {
            if ($m['tanggal'] && $m['tanggal'] >= date('Y-m-d')) {
                $depan = $m;
                break;
            }
        }
        $this->tampil('siswa/beranda', [
            'kelas' => $kelas, 'semua' => $semua, 'dimulai' => $dimulai, 'lkpdKumpul' => $lkpdKumpul, 'lkpdTotal' => $lkpdTotal,
            'lanjut' => $lanjut, 'tugas' => $tugas, 'depan' => $depan, 'kuis' => $kuis,
        ]);
    }

    public function daftarModul(array $p): void
    {
        $uid = Auth::id();
        $baris = [];
        foreach (Modul::semua() as $m) {
            $persen = null;
            if ($m['status'] === 'terbit') {
                $persen = Modul::persen(Modul::langkah($m, $uid));
            }
            $baris[] = ['m' => $m, 'persen' => $persen];
        }
        $this->tampil('siswa/modul', ['baris' => $baris]);
    }

    public function detailModul(array $p): void
    {
        $m = $this->modulTerbuka($p);
        $langkah = Modul::langkah($m, Auth::id());
        $this->tampil('siswa/modul-detail', ['m' => $m, 'langkah' => $langkah, 'pre' => Kuis::ringkasanSiswa(Auth::id())['pretest'] ?? null, 'persen' => Modul::persen($langkah), 'tujuan' => Modul::tujuanDaftar($m),
            'nilai' => Nilai::modul($m, Auth::id(), Nilai::aturanSiswa(Auth::id())), 'jumlahDiskusi' => Diskusi::jumlahModul(Auth::pengguna(), (int) $m['id'])]);
    }

    // ---------- Materi ----------
    public function materi(array $p): void
    {
        $m = $this->modulTerbuka($p);
        $b = Modul::berkasMateri($m);
        $langkah = Modul::langkah($m, Auth::id());
        $this->tampil('siswa/materi', ['m' => $m, 'langkah' => $langkah, 'berikut' => Modul::berikut($langkah, 'materi'), 'ada' => $b['jalan'] !== '', 'contoh' => $b['contoh'], 'p' => Modul::progres((int) $m['id'], Auth::id()), 'video' => Modul::video($m), 'bacaan' => Modul::dokumen($m, 'bacaan')]);
    }

    public function materiPdf(array $p): void
    {
        $m = $this->modulTerbuka($p);
        $b = Modul::berkasMateri($m);
        if ($b['jalan'] === '') {
            Respon::galat(404, 'Materi belum diunggah.');
        }
        Respon::berkas($b['jalan'], 'materi-' . $m['nomor'] . '.pdf', 'application/pdf');
    }

    public function materiProgres(array $p): void
    {
        $m = $this->modulTerbuka($p);
        $j = input_json();
        $total = max(0, min(2000, (int) ($j['total'] ?? 0)));
        $hal = max(0, min($total, (int) ($j['halaman'] ?? 0)));
        $lama = Modul::progres((int) $m['id'], Auth::id());
        if (!empty($j['tuntas'])) {
            // Cadangan bila penampil PDF tidak bisa dimuat: tandai selesai tanpa hitung halaman.
            $total = max((int) $lama['total_halaman'], 1);
            $hal = $total;
        }
        // Kemajuan hanya maju, tidak mundur (halaman terjauh yang pernah dibaca).
        Modul::catat((int) $m['id'], Auth::id(), ['halaman_terakhir' => max($hal, (int) $lama['halaman_terakhir']), 'total_halaman' => $total]);
        Respon::json(['ok' => true]);
    }
}
