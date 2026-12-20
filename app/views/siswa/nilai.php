<?php meta('judul', 'Nilai');
$akhir = array_values(array_filter(array_map(fn($b) => $b['nilai']['akhir'], $baris), fn($x) => $x !== null));
$rata = $akhir ? (int) round(array_sum($akhir) / count($akhir)) : null;
$tuntas = count(array_filter($baris, fn($b) => $b['nilai']['tuntas']));
$artiKuis = ['berjalan' => 'Sedang dikerjakan', 'siap' => 'Sudah dibuka', 'ditutup' => 'Ditutup', 'belum' => 'Belum dibuka']; ?>
<ul class="angka">
  <li><?= icon('chart', 132) ?><small>Rata-rata modul</small><b><?= $rata ?? '–' ?></b><?= ukur($rata ?? 0, $kkm) ?></li>
  <li><?= icon('award', 132) ?><small>Modul tuntas</small><b><?= $tuntas ?><span>/<?= count($baris) ?></span></b><?= ruas_angka($tuntas, count($baris)) ?></li>
  <?php foreach (['pretest' => ['Pretest', 'clip'], 'posttest' => ['Post-test', 'check']] as $jenis => [$nama, $ik]): $x = $kuis[$jenis] ?? null; if (!$x) { continue; } $ada = $x['skor'] !== null; ?>
    <li<?= $ada ? '' : ' class="belum"' ?>><?= icon($ada ? $ik : 'lock', 132) ?><small><?= $nama ?></small><b><?= $ada ? (int) $x['skor'] : e($artiKuis[$x['status']] ?? 'Belum') ?></b><?= ukur((int) $x['skor']) ?><a href="<?= e(url('/kuis/' . $jenis . ($ada ? '/hasil' : ''))) ?>" aria-label="<?= $nama ?>"></a></li>
  <?php endforeach; ?>
</ul>
<?php if ($ngain !== null): ?><p class="pesan pesan--<?= $ngain >= 0.3 ? 'sukses' : 'info' ?>">Pretest ke post-test: peningkatan <?= number_format($ngain, 2, ',', '') ?>, <?= e(strtolower(Kuis::kategoriNgain($ngain))) ?>.</p><?php endif; ?>
<?php if (!$baris): ?><section class="kartu"><?= sepi('award', 'Belum ada modul yang dibuka', 'sepi--besar') ?></section>
<?php else: ?>
<section class="kartu"><h2 class="sr">Grafik nilai modul</h2><ul class="grafik" style="--kkm:<?= (int) $kkm ?>">
  <?php foreach ($baris as $b): $a = $b['nilai']['akhir']; $no = (int) $b['m']['nomor']; ?><li><?php if ($a === null): ?><i></i><?php else: ?><a href="<?= e(url('/nilai/' . $b['m']['id'])) ?>" style="--n:<?= (int) $a ?>" aria-label="Modul <?= $no ?>, nilai <?= (int) $a ?>" data-ket="<?= e($b['m']['judul']) ?>"><i><b><?= (int) $a ?></b></i></a><?php endif; ?><small>M<?= $no ?></small></li><?php endforeach; ?>
  <li class="batas"><small>KKM <?= (int) $kkm ?></small></li></ul></section>
<section class="kartu"><ul class="daftar rapor" data-hal="10">
  <?php foreach ($baris as $b): $n = $b['nilai']; $mulai = array_filter($n['komponen'], fn($k) => $k['nilai'] !== null) || ($b['lkpd'] && $b['lkpd']['status'] === 'dikumpulkan'); ?>
    <li><a href="<?= e(url('/nilai/' . $b['m']['id'])) ?>"><?= sampul((int) $b['m']['nomor'], 'class="kecil" loading="lazy"') ?><span><b><?= e($b['m']['judul']) ?></b><small>Modul <?= (int) $b['m']['nomor'] ?></small></span><?= $n['status'] !== 'belum' ? chip_status_nilai($n['status']) : ($mulai ? chip('Berjalan') : chip('Belum mulai', 'abu')) ?><strong><?= $n['akhir'] ?? '–' ?></strong></a></li>
  <?php endforeach; ?></ul></section>
<?php endif; ?>
