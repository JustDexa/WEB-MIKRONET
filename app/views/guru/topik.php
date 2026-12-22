<?php meta('judul', 'Analisis topik'); ?>
<?= View::bagian('partials/analisis', ['bagian' => 'topik', 'daftar' => $daftar, 'kelas' => $kelas, 'modul' => $modul, 'm' => $m]) ?>
<?php if ($a):
$huruf = 'ABCDE';
$capaian = function (array $u, string $kosong): string {
    if (!$u) {
        return sepi('target', $kosong, 'sepi--besar');
    }
    $s = '<ul class="skor skor--rapat">';
    foreach ($u as $nama => $x) {
        $s .= '<li><span><b>' . e((string) $nama) . '</b>' . ($x['lemah'] ? '<small>' . (int) $x['lemah'] . ' dari ' . (int) $x['siswa'] . ' siswa di bawah ' . Nilai::BATAS_LEMAH . '%</small>' : '') . '</span><strong>' . (int) $x['persen'] . '%</strong>' . batang_capaian($x['persen']) . '</li>';
    }
    return $s . '</ul>';
};
$sulit = array_slice(array_filter($a['soal'], fn($s) => $s['persen'] < 100), 0, 3); ?>
<div class="dua dua--rata">
  <section class="kartu"><header><h2>Topik LKPD<?= info('topik-lkpd') ?></h2></header><?= $capaian($a['topik'], 'Belum ada LKPD yang dikumpulkan') ?></section>
  <section class="kartu"><header><h2>Kriteria praktik<?= info('kriteria-praktik') ?></h2></header><?= $capaian($a['rubrik'], 'Belum ada praktik yang dinilai') ?></section>
</div>
<?php if ($sulit): ?><section class="blok"><header><h2>Soal paling sulit<?= info('soal-sulit') ?></h2></header><ol class="sulit">
  <?php foreach ($sulit as $q): ?><li><p class="sulit-angka"><strong><?= (int) $q['persen'] ?>%</strong>menjawab benar</p><div><small><?= e($q['topik']) ?></small><h3><?= e($q['soal']) ?></h3><ul>
    <?php foreach ($q['opsi'] as $j => $o): $n = (int) ($q['pilih'][$j] ?? 0); ?><li class="<?= $j === $q['kunci'] ? 'benar' : ($q['salah'] && $n === $q['salah']['jumlah'] ? 'salah' : '') ?>"><span style="--n:<?= round($n / max(1, $q['n']) * 100, 1) ?>%"><i><?= $huruf[$j] ?? '?' ?></i><?= e($o) ?></span><b><?= $n ?></b></li><?php endforeach; ?></ul></div></li><?php endforeach; ?></ol></section><?php endif; ?>
<?php endif; ?>
