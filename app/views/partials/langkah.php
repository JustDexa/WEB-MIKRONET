<?php
/*
 * Daftar langkah berwarna (halaman modul dan Tugas). Variabel: $langkah (dari Modul::langkahTampil), $awalan (teks sebelum keterangan, mis. "Modul 6, "),
 * $mulai (nomor warna langkah pertama, untuk daftar yang tidak mulai dari Materi).
 */
$awalan ??= '';
$nomorWarna = ['materi' => 1, 'simulasi' => 2, 'praktikum' => 3, 'lkpd' => 4, 'lembar' => 5, 'refleksi' => 6];
?>
<ol class="langkah">
  <?php foreach ($langkah as $l): $s = $l['tanda']; $mati = $l['status'] === 'segera'; ?>
    <li data-s="<?= e($s) ?>" data-n="<?= $nomorWarna[$l['kunci']] ?? 1 ?>"<?= $l['maju'] !== null ? ' class="berbar" style="--maju:' . round($l['maju'], 3) . '"' : '' ?>><a <?= $mati ? 'aria-disabled="true"' : 'href="' . e(url($l['href'])) . '"' ?>><i><?= icon($l['ikon'], 30) ?></i><b><?= e($l['judul']) ?></b><small><?= e($awalan . $l['singkat']) ?></small>
      <?php if ($s === 'selesai'): ?><em data-u="selesai"><span>Selesai</span><?= icon('check', 22) ?></em>
      <?php elseif ($s === 'kini'): ?><em data-u="kini"><?= e($l['status'] === 'berjalan' ? 'Lanjutkan' : 'Mulai') ?><?= icon('arrow', 18) ?></em><?= icon($l['ikon'], 176) ?>
      <?php elseif ($s === 'kunci'): ?><em data-u="kunci"><span class="sr"><?= $mati ? 'Belum tersedia' : 'Terkunci' ?></span><?= icon('lock', 19) ?></em>
      <?php else: ?><em data-u="kunci"><?= icon('arrow', 19) ?></em><?php endif; ?></a></li>
  <?php endforeach; ?>
</ol>
