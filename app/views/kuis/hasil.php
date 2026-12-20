<?php meta('judul', $k['judul']); meta('balik', ['/nilai', 'Nilai']);
$skor = (int) $p['skor']; $post = $k['jenis'] === 'posttest'; ?>
<div class="dua">
  <section class="kartu"><header><h2>Per modul</h2></header>
    <ul class="skor skor--rapat">
      <?php foreach ($p['per_modul_arr'] as $m => [$bn, $tt]): $r = $tt ? $bn / $tt : 0; ?>
        <li><span><b><?= e(label_modul((int) $m)) ?></b></span><strong><?= (int) $bn ?>/<?= (int) $tt ?></strong><?= batang((int) $bn, (int) $tt, $r < 0.6 ? 'bar--merah' : ($r < 0.8 ? 'bar--kuning' : 'bar--hijau')) ?></li>
      <?php endforeach; ?>
    </ul></section>
  <section class="kartu akhir"><p><?= $post ? 'Post-test' : 'Pretest' ?></p><b><?= $skor ?></b><?= chip((int) $p['benar'] . ' benar dari ' . (int) $p['total']) ?>
    <?php if ($pre !== null && $post): ?><p class="ulang">Pretest <?= (int) $pre ?><?= $g !== null ? ', peningkatan ' . number_format($g, 2, ',', '') . ' (' . e(Kuis::kategoriNgain($g)) . ')' : '' ?></p><?php endif; ?>
    <a class="tb tb--garis" href="<?= e(url('/siswa')) ?>">Ke beranda</a></section>
</div>
