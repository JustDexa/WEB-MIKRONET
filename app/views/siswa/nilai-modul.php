<?php meta('judul', 'Nilai modul ' . $m['nomor']); meta('h1', $m['judul']); meta('balik', ['/nilai', 'Nilai']);
$ke = ['praktik' => '/lkpd', 'lkpd' => '/lembar', 'simulasi' => '/simulasi'];
$ket = fn(string $k, array $x) => $x['nilai'] === null && $k === 'lkpd' && $lembar && $lembar['status'] === 'dikumpulkan' ? 'PG ' . (int) $lembar['skor_pg'] . ', uraian menunggu guru' : lcfirst((string) $x['ket']);
$catatan = array_filter(['Praktik' => trim((string) ($lkpd['catatan'] ?? '')), 'LKPD' => trim((string) ($lembar['catatan'] ?? ''))]);
$tindak = array_filter(['Remidi' => $n['remidi'], 'Pengayaan' => $n['pengayaan']]); ?>
<div class="dua">
  <section class="kartu"><ul class="skor">
    <?php foreach ($n['komponen'] as $k => $x): $kete = $ket($k, $x); ?>
      <li><a href="<?= e(url('/modul/' . $m['id'] . $ke[$k])) ?>"><span><b><?= e($x['label']) ?></b><small><?= (int) $x['bobot'] ?>%, <?= e($kete !== '' ? $kete : kategori_nilai((int) $x['nilai'])) ?></small></span><strong><?= $x['nilai'] ?? '–' ?></strong><?= batang((int) $x['nilai'], 100) ?></a></li>
    <?php endforeach; ?>
    <?php foreach ($tindak as $nama => $t): ?>
      <li><a href="<?= e(url('/modul/' . $m['id'] . '/' . strtolower($nama))) ?>"><span><b><?= $nama ?></b><small><?= $t['status'] !== 'dikumpulkan' ? 'Belum dikumpulkan' : ($t['nilai'] === null ? 'Menunggu dinilai guru' : ($nama === 'Remidi' ? 'Nilai akhir paling tinggi ' . (int) $n['kkm'] : 'Tidak mengubah nilai akhir')) ?></small></span><strong><?= $t['nilai'] ?? '–' ?></strong><?= batang((int) $t['nilai'], 100) ?></a></li>
    <?php endforeach; ?></ul>
    <?php foreach ($catatan as $nama => $t): ?><div class="catatan"><?= muka($guru ?: 'Guru') ?><p><b><?= e($guru ?: 'Guru') ?>, <?= $nama ?></b><?= nl2br(e($t)) ?></p></div><?php endforeach; ?>
  </section>
  <section class="kartu akhir"><p>Nilai akhir</p><b><?= $n['akhir'] ?? '–' ?></b><?= chip_status_nilai($n['status']) ?>
    <?php if ($n['status'] === 'remidi' && $n['adaRemidi']): ?><a class="tb tb--kuning" href="<?= e(url('/modul/' . $m['id'] . '/remidi')) ?>"><?= $n['remidi'] ? 'Lanjutkan remidi' : 'Kerjakan remidi' ?></a><?php endif; ?>
    <?php if ($n['tuntas'] && $n['adaPengayaan'] && !$n['pengayaan']): ?><a class="tb tb--garis" href="<?= e(url('/modul/' . $m['id'] . '/pengayaan')) ?>">Soal pengayaan</a><?php endif; ?></section>
</div>
