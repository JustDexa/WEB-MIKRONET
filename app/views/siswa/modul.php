<?php meta('judul', 'Modul');
$jenis = ['berjalan' => 0, 'selesai' => 0, 'terkunci' => 0];
foreach ($baris as $b) { $jenis[$b['jenis']]++; }
// Yang terkunci di tengah daftar atau jumlahnya ganjil membuat barisnya bolong, jadi semua kartu disamakan lebarnya.
$kunci = array_map(fn($b) => $b['jenis'] === 'terkunci', $baris);
$awal = array_search(true, $kunci, true);
$n = count($baris);
$urut = $awal === false || !in_array(false, array_slice($kunci, $awal), true);
$rak = ($urut ? '' : ' rak--selang') . (!$urut || ($awal > 0 && ($awal % 3 > 0 || ($n - $awal) % 4 > 0)) ? ' rak--rata' : ''); ?>
<?php if (!$baris): ?><section class="kartu"><?= sepi('book', 'Belum ada modul', 'sepi--besar') ?></section>
<?php else: ?>
<div class="pilah" role="group" aria-label="Saring modul" data-pilah="#rak > li">
  <?php foreach ([['', 'Semua', 'grid', $n], ['berjalan', 'Berjalan', 'play', $jenis['berjalan']], ['selesai', 'Selesai', 'check', $jenis['selesai']], ['terkunci', 'Terkunci', 'lock', $jenis['terkunci']]] as $i => [$v, $t, $ik, $j]): ?>
    <button type="button" aria-pressed="<?= $i ? 'false' : 'true' ?>" data-saring="<?= $v ?>"><?= icon($ik, 18) ?><span><?= $t ?></span><em><?= $j ?></em></button>
  <?php endforeach; ?>
</div>
<ul class="rak<?= $rak ?>" id="rak">
  <?php foreach ($baris as $b): $m = $b['m']; $no = (int) $m['nomor']; $tutup = $b['jenis'] === 'terkunci'; ?>
    <li class="mcard<?= $b['kini'] ? ' kini' : '' ?><?= $tutup ? ' kunci' : '' ?>" data-jenis="<?= $b['jenis'] ?>"<?= $tutup ? ' data-alasan="Modul ' . $no . ($m['status'] === 'segera' ? ' belum tersedia"' : ' belum dibuka guru"') : '' ?>><a class="poster" <?= $tutup ? 'aria-disabled="true" tabindex="0"' : 'href="' . e(url('/modul/' . $m['id'])) . '"' ?>><?= sampul($no, 'loading="lazy"') ?>
      <?php if ($tutup): ?><span class="pita pita--kunci"><?= icon('lock', 18) ?><span class="sr">Terkunci</span></span>
      <?php elseif ($b['kini']): ?><span class="poster-lanjut"><?= $b['selesai'] ? 'Lanjut' : 'Mulai' ?><?= icon('arrow', 16) ?></span>
      <?php elseif ($b['jenis'] === 'selesai'): ?><?= $b['nilai'] !== null ? '<span class="pita"><small>Nilai</small><strong>' . (int) $b['nilai'] . '</strong></span>' : '<span class="pita pita--tunggu">' . icon('clock', 20) . '</span>' ?><?php endif; ?>
      <div class="poster-isi"><small>Modul <?= $no ?></small><b><?= e($m['judul']) ?></b>
        <?php if ($tutup): ?><p><?= $m['status'] === 'segera' ? 'Segera' : 'Belum dibuka' ?></p>
        <?php elseif ($b['jenis'] === 'selesai'): ?><?= $b['nilai'] === null ? '<p>Menunggu nilai</p>' : '' ?>
        <?php elseif ($b['selesai'] === 0): ?><p>Belum mulai</p>
        <?php else: ?><p><?= $b['selesai'] ?> dari <?= $b['total'] ?> langkah</p><?= batang($b['selesai'], $b['total']) ?><?php endif; ?></div></a></li>
  <?php endforeach; ?>
</ul>
<p class="sepi" data-kosong hidden><?= icon('book', 24) ?><b>Belum ada</b></p>
<?php endif; ?>
