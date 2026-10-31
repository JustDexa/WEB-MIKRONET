<?php
// Kuis diagnostik siswa: 5 soal di awal pertemuan, dikerjakan sekali, langsung dinilai dan diberi saran.
// Tidak termasuk langkah modul dan tidak masuk nilai modul, jadi tidak pernah mengunci langkah lain.
final class DiagnostikController extends Kontroler
{
    private function konteks(array $p): array
    {
        $m = $this->modulTerbuka($p);
        $def = Diagnostik::definisi((int) $m['nomor']);
        if (!$def) {
            flash('info', 'Kuis diagnostik untuk modul ini belum tersedia.');
            Respon::alihkan('/modul/' . $m['id']);
        }
        return [$m, $def];
    }

    public function halaman(array $p): void
    {
        [$m, $def] = $this->konteks($p);
        $hasil = Diagnostik::ambil((int) $m['id'], Auth::id());
        $data = ['m' => $m, 'def' => $def, 'hasil' => $hasil];
        if ($hasil) {
            $benar = (int) $hasil['benar'];
            $data += [
                'benar' => $benar,
                'kategori' => Diagnostik::kategori($benar, (int) $hasil['jumlah_soal']),
                'topikSalah' => Diagnostik::topikSalah($def, $hasil['jawaban_arr']),
                'bacaan' => Modul::dokumen($m, 'bacaan')['jalan'] !== '',
            ];
        }
        $this->tampil('siswa/diagnostik', $data);
    }

    public function kumpul(array $p): void
    {
        [$m, $def] = $this->konteks($p);
        $jaw = Diagnostik::saring($def, (array) ($_POST['jawab'] ?? []));
        if (count($jaw) < count($def['pg'])) {
            flash('galat', 'Jawab semua ' . count($def['pg']) . ' soal dulu. Kalau ragu, pilih yang paling mendekati.');
            $_SESSION['lama'] = $jaw;
            Respon::alihkan('/modul/' . $m['id'] . '/diagnostik');
        }
        hapus_lama();
        if (!Diagnostik::kumpulkan((int) $m['id'], Auth::id(), $def, $jaw)) {
            flash('info', 'Kuis diagnostik modul ini sudah kamu kerjakan.');
        }
        Respon::alihkan('/modul/' . $m['id'] . '/diagnostik');
    }
}
