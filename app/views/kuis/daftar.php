<?php meta('judul', 'Pretest dan post-test'); meta('balik', ['/nilai', 'Nilai']);
$arti = ['belum' => 'Belum dibuka', 'siap' => 'Sudah dibuka', 'berjalan' => 'Sedang dikerjakan', 'selesai' => 'Selesai', 'ditutup' => 'Ditutup']; ?>
<?php if (!$ringkas): ?><section class="kartu"><?= sepi('edit', 'Kuis belum disiapkan', 'sepi--besar') ?></section>
<?php else: ?>
<ul class="ujian">
  <?php foreach ($ringkas as $jenis => $x): $s = $x['status']; $aktif = in_array($s, ['siap', 'berjalan'], true); ?>
    <li<?= $aktif || $s === 'selesai' ? '' : ' class="mati"' ?>><?= gambar_jaringan() ?><header><h2><?= e($x['kuis']['judul']) ?></h2><?= chip($arti[$s], $s === 'selesai' ? 'hijau' : ($aktif ? 'kuning' : 'abu')) ?></header>
      <dl><div><dt>Soal</dt><dd><?= Kuis::jumlahSoal($jenis) ?></dd></div><div><dt>Menit</dt><dd><?= (int) $x['kuis']['durasi_menit'] ?></dd></div><?php if ($s === 'selesai'): ?><div><dt>Nilai</dt><dd><?= (int) $x['skor'] ?></dd></div><?php endif; ?></dl>
      <a class="tb <?= $aktif ? 'tb--kuning' : 'tb--kaca' ?>" href="<?= e(url('/kuis/' . $jenis . ($s === 'selesai' ? '/hasil' : ''))) ?>"><?= ['selesai' => 'Lihat hasil', 'berjalan' => 'Lanjutkan', 'siap' => 'Kerjakan'][$s] ?? 'Lihat' ?></a></li>
  <?php endforeach; ?>
</ul>
<?php endif; ?>
