<?php meta('judul', 'Kabar'); $ikon = ['balasan' => 'chat', 'modul' => 'book', 'tugas' => 'clip', 'nilai' => 'award']; ?>
<section class="kartu"><?php if ($kabar): ?><ul class="daftar" data-hal="10">
  <?php foreach ($kabar as $k): $t = $k['tautan'];
      $isi = $k['jenis'] === 'nilai' ? preg_replace('/ Buka aplikasi.*$/', '', $k['isi']) : mb_strimwidth($k['isi'], 0, 110, '…');
      $tuju = $t ? ($t['jenis'] === 'diskusi' ? '/diskusi/' : ($k['jenis'] === 'nilai' ? '/nilai/' : '/modul/')) . $t['id'] : '/siswa'; ?>
    <?= baris($ikon[$k['jenis']] ?? 'lonceng', $k['judul'], $isi . ' · ' . waktu_lalu($k['dibuat_pada']), $k['dibaca'] ? '' : chip('Baru'), $tuju) ?>
  <?php endforeach; ?></ul>
  <?php else: ?><?= sepi('lonceng', 'Belum ada kabar', 'sepi--besar') ?><?php endif; ?></section>
