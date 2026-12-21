<?php /* Satu tugas yang menunggu nilai. Variabel: $a (dari Antrean::untuk). */
$warna = ['Praktik' => '', 'LKPD' => 'kuning', 'Remidi' => 'merah', 'Pengayaan' => 'hijau'][$a['jenis']] ?? ''; ?>
<li data-jenis="<?= e(strtolower($a['jenis'])) ?>"><a href="<?= e(url($a['href'])) ?>"><?= muka($a['nama']) ?><span><b><?= e($a['nama']) ?></b><small><?= e($a['kelas']) ?>, Modul <?= (int) $a['nomor'] ?></small></span><?= chip($a['jenis'], $warna) ?><em><?= icon('arrow', 18) ?></em></a></li>
