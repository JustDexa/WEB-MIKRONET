<?php meta('judul', 'Tugas'); $kini = $tugas['kini']; ?>
<div class="pilah" role="tablist" aria-label="Tugas">
  <button type="button" role="tab" id="tg0" aria-controls="belum" aria-selected="true"><?= icon('clock', 18) ?><span>Belum</span><em><?= (int) $tugas['jumlah'] ?></em></button>
  <button type="button" role="tab" id="tg1" aria-controls="dikumpulkan" aria-selected="false" tabindex="-1"><?= icon('check', 18) ?><span>Sudah dikumpulkan</span><em><?= count($kumpul) ?></em></button>
</div>
<section role="tabpanel" id="belum" aria-labelledby="tg0" class="tumpuk">
  <?php if ($tugas['khusus']): ?><section class="kartu"><ul class="daftar"><?php foreach ($tugas['khusus'] as $t): ?><?= baris($t['ikon'], $t['judul'], $t['ket'], chip($t['aksi'], 'kuning'), $t['href']) ?><?php endforeach; ?></ul></section><?php endif; ?>
  <?php if ($tugas['tugas']): ?><section class="modul-isi"><?= View::bagian('partials/langkah', ['langkah' => $tugas['tugas'], 'awalan' => 'Modul ' . $kini['m']['nomor'] . ', ']) ?></section><?php endif; ?>
  <?php if ($tugas['lain']): ?><section class="kartu"><header><h2>Modul lain</h2></header><ul class="daftar" data-hal="10">
    <?php foreach ($tugas['lain'] as $x): ?><li><a href="<?= e(url('/modul/' . $x['m']['id'])) ?>"><?= sampul((int) $x['m']['nomor'], 'class="kecil" loading="lazy"') ?><span><b><?= e($x['m']['judul']) ?></b><small>Modul <?= (int) $x['m']['nomor'] ?>, <?= (int) $x['sisa'] ?> tugas</small></span><em><?= icon('arrow', 18) ?></em></a></li><?php endforeach; ?></ul></section><?php endif; ?>
  <?php if (!$tugas['jumlah'] && !$tugas['lain']): ?><section class="kartu"><?= sepi('check', 'Semua tugas beres', 'sepi--besar') ?></section><?php endif; ?>
</section>
<section role="tabpanel" id="dikumpulkan" aria-labelledby="tg1" hidden>
  <section class="kartu"><?php if ($kumpul): ?><ul class="daftar rapor" data-hal="10">
    <?php foreach ($kumpul as $k): ?><li><a href="<?= e(url('/nilai/' . $k['m']['id'])) ?>"><?= sampul((int) $k['m']['nomor'], 'class="kecil" loading="lazy"') ?><span><b><?= e($k['jenis']) ?></b><small>Modul <?= (int) $k['m']['nomor'] ?></small></span><?= $k['nilai'] === null ? chip('Menunggu nilai', 'kuning') : '' ?><strong><?= $k['nilai'] ?? '–' ?></strong></a></li><?php endforeach; ?></ul>
    <?php else: ?><?= sepi('upload', 'Belum ada yang dikumpulkan', 'sepi--besar') ?><?php endif; ?></section>
</section>
