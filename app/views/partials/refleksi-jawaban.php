<?php
/** Jawaban refleksi seorang siswa. Variabel: $refleksi (array), $tujuan (array), $khusus (pertanyaan khusus modul), $kelas opsional (kelas CSS). */
$bisa = array_map('intval', (array) ($refleksi['bisa'] ?? []));
// Pertanyaan yang tersimpan bersama jawaban dipakai lebih dulu (pertanyaan modul bisa diubah guru setelahnya).
$daftarQ = !empty($refleksi['khusus_q']) && is_array($refleksi['khusus_q']) ? $refleksi['khusus_q'] : ($khusus ?? []);
$isi = [];
foreach ($daftarQ as $i => $q) {
    $isi[] = [(string) $q, (string) ($refleksi['khusus'][$i] ?? '')];
}
foreach (['penting' => 'Hal paling penting', 'bingung' => 'Masih membingungkan', 'tanya' => 'Pertanyaan untuk guru'] as $k => $label) {
    $isi[] = [$label, (string) ($refleksi[$k] ?? '')];
}
$isi = array_filter($isi, fn($x) => trim($x[1]) !== ''); ?>
<dl class="<?= e($kls ?? 'cermin-isi') ?>">
  <?php if ($tujuan): ?><div class="cermin-bisa"><dt>Sudah bisa, <?= count($bisa) ?> dari <?= count($tujuan) ?></dt><dd><?php foreach ($tujuan as $i => $t): ?><span class="<?= in_array($i, $bisa, true) ? 'bisa' : 'belum' ?>"><?= icon(in_array($i, $bisa, true) ? 'check' : 'x', 15) ?><?= e($t) ?></span><?php endforeach; ?></dd></div><?php endif; ?>
  <?php foreach ($isi as [$label, $t]): ?><div><dt><?= e($label) ?></dt><dd><?= nl2br(e($t)) ?></dd></div><?php endforeach; ?>
</dl>
