<?php meta('judul', 'Modul ' . $m['nomor'] . ' selesai'); ?>
<section class="kartu selamat"><img src="<?= e(asset('img/bimo-hebat.svg')) ?>" alt="" width="976" height="552"><h2><?= (int) $jumlah ?> langkah beres</h2><p>Nilai keluar setelah diperiksa guru.</p><a class="tb tb--kuning" href="<?= e(url('/siswa')) ?>">Ke beranda</a></section>
