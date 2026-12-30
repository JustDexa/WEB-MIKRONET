<?php meta('judul', 'Modul ' . $m['nomor']); meta('h1', ''); meta('balik', ['/modul', 'Modul']);
$selesai = count(array_filter($langkah, fn($l) => $l['tanda'] === 'selesai'));
$terisi = array_values(array_filter($nilai['komponen'], fn($k) => $k['nilai'] !== null));
$ketNilai = $nilai['akhir'] !== null ? (string) $nilai['akhir'] : ($terisi ? $terisi[0]['label'] . ' ' . $terisi[0]['nilai'] : 'Belum ada');
$perluPretest = $pre && in_array($pre['status'], ['siap', 'berjalan'], true);
[$kabar, $tombol, $ke] = match (true) {
    $nilai['status'] === 'belum' => ['', '', ''],
    $nilai['status'] === 'remidi' && $nilai['adaRemidi'] => ['Nilai Anda ' . $nilai['akhir'] . ', KKM ' . $nilai['kkm'] . '. Remidi diperlukan.', $nilai['remidi'] ? 'Lanjutkan remidi' : 'Kerjakan remidi', '/remidi'],
    $nilai['status'] === 'menunggu' => ['Jawaban remidi menunggu penilaian guru.', 'Lihat jawaban', '/remidi'],
    $nilai['tuntas'] && $nilai['adaPengayaan'] => [Nilai::STATUS[$nilai['status']][0] . ', nilai Anda ' . $nilai['akhir'] . '.', $nilai['pengayaan'] ? 'Lihat pengayaan' : 'Kerjakan pengayaan', '/pengayaan'],
    default => [Nilai::STATUS[$nilai['status']][0] . ', nilai Anda ' . $nilai['akhir'] . '.', '', ''],
}; ?>
<article class="modul">
  <header class="modul-kepala">
    <section class="lanjut"><?= gambar_jaringan() ?><?= sampul((int) $m['nomor'], 'fetchpriority="high"') ?><div><small>Modul <?= (int) $m['nomor'] ?></small><h1><?= e($m['judul']) ?></h1><p><?= $selesai ? $selesai . ' dari ' . count($langkah) . ' langkah' : 'Belum mulai' ?></p></div>
      <?php if ($guru): ?><p class="guru-nama"><?= muka($guru, 'muka--kecil') ?><?= e($guru) ?></p><?php endif; ?></section>
    <nav class="pendukung" aria-label="Pendukung">
      <?php if ($diag): ?><a href="<?= e(url('/modul/' . $m['id'] . '/diagnostik')) ?>"><i><?= icon('cari', 21) ?></i><span><b>Kuis awal</b><small><?= $diag['hasil'] ? 'Sudah dikerjakan' : $diag['jumlah'] . ' soal' ?></small></span></a><?php endif; ?>
      <?php if ($tujuan): ?><a href="<?= e(url('/modul/' . $m['id'] . '/tujuan')) ?>"><i><?= icon('target', 21) ?></i><span><b>Tujuan</b><small><?= count($tujuan) ?> kemampuan</small></span></a><?php endif; ?>
      <a href="<?= e(url('/diskusi?modul=' . $m['id'])) ?>"><i><?= icon('chat', 21) ?></i><span><b>Diskusi</b><small><?= $jumlahDiskusi ? $jumlahDiskusi . ' pertanyaan' : 'Belum ada' ?></small></span></a>
      <a href="<?= e(url('/nilai/' . $m['id'])) ?>"><i><?= icon('award', 21) ?></i><span><b>Nilai</b><small><?= e($ketNilai) ?></small></span></a>
    </nav>
  </header>
  <?php if ($perluPretest): ?><p class="pesan pesan--info">Pretest belum dikerjakan.<a class="tb tb--kuning tb--kecil" href="<?= e(url('/kuis/pretest')) ?>"><?= $pre['status'] === 'berjalan' ? 'Lanjutkan' : 'Kerjakan' ?></a></p><?php endif; ?>
  <?php if ($kabar !== ''): ?><p class="pesan pesan--<?= $nilai['tuntas'] ? 'sukses' : 'peringatan' ?>"><?= e($kabar) ?><?php if ($tombol): ?><a class="tb tb--garis tb--kecil" href="<?= e(url('/modul/' . $m['id'] . $ke)) ?>"><?= e($tombol) ?></a><?php endif; ?></p><?php endif; ?>
  <section class="modul-isi"><h2 class="sr">Langkah belajar</h2>
    <?= View::bagian('partials/langkah', ['langkah' => $langkah]) ?>
    <?php require __DIR__.'/alat-tautan.php'; ?>
  </section>
</article>
