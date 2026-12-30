<?php meta('judul', 'Refleksi siswa'); ?>
<?= View::bagian('partials/analisis', ['bagian' => 'refleksi', 'daftar' => $daftar, 'kelas' => $kelas, 'modul' => $modul, 'm' => $m]) ?>
<?php if ($kelas && $m):
$isi = array_values(array_filter($baris, fn($r) => $r['refleksi'] !== null));
$tanya = array_values(array_filter($isi, fn($r) => Ringkas::bertanya($r['refleksi'])));
usort($tanya, fn($x, $y) => (empty($x['refleksi']['jawab']) ? 0 : 1) <=> (empty($y['refleksi']['jawab']) ? 0 : 1));
$belumJawab = count(array_filter($tanya, fn($r) => empty($r['refleksi']['jawab'])));
$pendek = [1 => 'Belum', 2 => 'Sedikit', 3 => 'Lumayan', 4 => 'Paham', 5 => 'Bisa ajari'];
$warna = [1 => 'merah', 2 => 'kuning', 3 => 'abu', 4 => '', 5 => 'hijau'];
$sebar = array_fill_keys(array_keys($pendek), 0);
foreach ($isi as $r) { $p = (int) ($r['refleksi']['paham'] ?? 0); if (isset($sebar[$p])) { $sebar[$p]++; } }
$maks = max(1, ...array_values($sebar)); ?>
<div class="dua">
  <section class="kartu"><header><h2><?= $belumJawab ? $belumJawab . ' pertanyaan untuk Anda' : 'Pertanyaan untuk Anda' ?></h2></header>
    <?php if (!$tanya): ?><?= sepi('chat', 'Tidak ada pertanyaan', 'sepi--besar') ?><?php else: ?><ul class="tanya" data-hal="5">
      <?php foreach ($tanya as $r): $s = $r['siswa']; $j = $r['refleksi']['jawab'] ?? null; ?><li><?= muka($s['nama'], 'muka--tanya') ?><div><b><?= e($s['nama']) ?></b><p><?= nl2br(e((string) $r['refleksi']['tanya'])) ?></p>
        <?php if ($j): ?><p class="jawabanku"><?= nl2br(e((string) $j['isi'])) ?></p><?php else: ?><form method="post" action="<?= e(url('/guru/refleksi/jawab')) ?>"><?= csrf_field() ?><input type="hidden" name="siswa_id" value="<?= (int) $s['id'] ?>"><input type="hidden" name="modul_id" value="<?= (int) $m['id'] ?>"><input name="isi" maxlength="1000" aria-label="Jawab <?= e($s['nama']) ?>" placeholder="Jawab" required autocomplete="off"><button class="tb" aria-label="Kirim jawaban"><?= icon('arrow', 18) ?></button></form><?php endif; ?></div></li><?php endforeach; ?></ul><?php endif; ?></section>
  <section class="kartu"><header><h2>Tingkat paham<?= info('tingkat-paham') ?></h2></header><ul class="sebar"><?php foreach ($pendek as $p => $t): ?><li style="--t:<?= round($sebar[$p] / $maks, 3) ?>" class="sebar-<?= $p ?>"><b><?= $sebar[$p] ?></b><i></i><small><?= e($t) ?></small></li><?php endforeach; ?></ul><p class="sebar-kaki"><?= count($isi) ?> dari <?= count($baris) ?> siswa mengisi</p></section>
</div>
<section class="kartu"><header><h2>Semua refleksi</h2></header><?php if (!$isi): ?><?= sepi('edit', 'Belum ada yang mengisi', 'sepi--besar') ?><?php else: ?><ul class="cermin" data-hal="10">
  <?php foreach ($isi as $r): $p = (int) ($r['refleksi']['paham'] ?? 0); ?><li><details name="cermin"><summary><?= muka($r['siswa']['nama']) ?><b><?= e($r['siswa']['nama']) ?></b><?= Ringkas::bertanya($r['refleksi']) ? chip('Bertanya', 'kuning') : '' ?><?= isset($pendek[$p]) ? chip($pendek[$p], $warna[$p]) : '' ?><?= icon('arrow', 17) ?></summary><?= View::bagian('partials/refleksi-jawaban', ['refleksi' => $r['refleksi'], 'tujuan' => $tujuan, 'khusus' => $khusus]) ?></details></li><?php endforeach; ?></ul><?php endif; ?></section>
<?php endif; ?>
