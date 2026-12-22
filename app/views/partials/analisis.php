<?php
/* Kepala halaman analisis: lima bagian, pilihan kelas dan modul. Variabel: $bagian, $daftar, $kelas, $modul, $m. Mengembalikan pesan kosong bila kelas belum ada. */
meta('h1', 'Analisis');
meta('info', $bagian);
meta('aktif', 'analisis');
$tab = ['analisis' => ['/guru/analisis', 'Nilai', 'award'], 'topik' => ['/guru/topik', 'Topik', 'target'], 'diagnostik' => ['/guru/diagnostik', 'Kuis awal', 'cari'], 'refleksi' => ['/guru/refleksi', 'Refleksi', 'edit'], 'pretest' => ['/kelola/kuis/hasil', 'Pretest', 'clip']]; ?>
<div class="saring saring--analisis">
  <nav class="pilah" aria-label="Bagian analisis"><?php foreach ($tab as $k => [$href, $nama, $ik]): ?><a href="<?= e(url($href)) ?>"<?= $k === $bagian ? ' aria-current="page"' : '' ?>><?= icon($ik, 18) ?><span><?= e($nama) ?></span></a><?php endforeach; ?></nav>
  <?php if ($kelas): ?><?= View::bagian('partials/pilih-kelas', ['aksi' => $tab[$bagian][0], 'daftar' => $daftar, 'kelas' => $kelas, 'modul' => $modul ?? null, 'm' => $m ?? null]) ?><?php endif; ?>
</div>
<?php if (!$kelas): ?><?= View::bagian('partials/belum-ada-kelas') ?><?php elseif (isset($modul) && !$m): ?><section class="kartu"><?= sepi('book', 'Belum ada modul yang dibuka', 'sepi--besar') ?></section><?php endif; ?>
