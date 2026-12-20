<?php
$dasar = '/modul/' . $m['id']; $balik = [$dasar, 'Modul ' . $m['nomor']];
if ($hasil): $k = Diagnostik::KATEGORI[$kategori]; meta('judul', 'Hasil kuis awal'); meta('balik', $balik); meta('aktif', 'modul'); ?>
<div class="dua">
  <section class="kartu"><h2 class="sr">Pembahasan</h2><?= View::bagian('partials/pembahasan', ['pg' => $def['pg'], 'jaw' => $hasil['jawaban_arr']]) ?></section>
  <section class="kartu akhir"><p>Jawaban benar</p><b><?= $benar ?>/<?= (int) $hasil['jumlah_soal'] ?></b><?= chip($k[0], ['bahaya' => 'merah', 'sukses' => 'hijau'][$k[1]] ?? '') ?>
    <?php if ($topikSalah): ?><p class="ulang">Ulangi: <?= e(implode(', ', $topikSalah)) ?></p><?php endif; ?>
    <a class="tb tb--kuning" href="<?= e(url($dasar . '/materi')) ?>">Buka materi</a>
    <?php if ($bacaan && $kategori === 'bantuan'): ?><a class="tb tb--garis" href="<?= e(url($dasar . '/bacaan')) ?>" target="_blank" rel="noopener">Bahan bacaan</a><?php endif; ?></section>
</div>
<?php return; endif;
meta('judul', 'Kuis awal'); meta('skrip', ['js/ruang.js']);
$lama = is_array($_SESSION['lama'] ?? null) ? $_SESSION['lama'] : [];
hapus_lama();
$isi = implode('', array_map(fn($s) => '<section class="layar">' . View::bagian('partials/soal', ['s' => $s, 'nama' => 'jawab[' . $s['id'] . ']', 'isi' => (string) ($lama[$s['id']] ?? '')]) . '</section>', $def['pg']));
$nomor = '<ul class="nomor">' . implode('', array_map(fn($i) => '<li><button type="button" data-layar="' . $i . '" aria-label="Soal ' . ($i + 1) . '">' . ($i + 1) . '</button></li>', array_keys($def['pg']))) . '</ul>'; ?>
<?= View::bagian('partials/ruang', ['balik' => $balik, 'nama' => 'Kuis awal', 'ket' => $m['judul'], 'nomor' => $nomor, 'judul' => 'Kuis awal', 'isi' => $isi,
    'form' => 'method="post" action="' . e(url($dasar . '/diagnostik')) . '" data-lengkap="soal belum dijawab" data-konfirmasi="Kirim jawaban? Kuis awal hanya bisa dikerjakan sekali." data-ya="Kirim"', 'akhir' => '<button type="submit" class="tb tb--kuning">Selesai</button>']) ?>
