<?php /* Tiga bagian halaman Modul untuk guru dan admin. Variabel: $bagian (modul, kuis, atau simulasi). */
meta('judul', ['modul' => 'Modul', 'kuis' => 'Pretest dan post-test', 'simulasi' => 'Simulasi'][$bagian]);
meta('h1', 'Modul');
meta('info', $bagian);
meta('aktif', 'modul'); ?>
<nav class="pilah" aria-label="Bagian modul"><?php foreach (['modul' => ['Modul', 'layers'], 'kuis' => ['Pretest dan post-test', 'clip'], 'simulasi' => ['Simulasi', 'game']] as $k => [$nama, $ik]): ?><a href="<?= e(url('/kelola/' . $k)) ?>"<?= $k === $bagian ? ' aria-current="page"' : '' ?>><?= icon($ik, 18) ?><span><?= $nama ?></span></a><?php endforeach; ?></nav>
