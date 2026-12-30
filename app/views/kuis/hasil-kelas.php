<?php meta('judul', 'Pretest dan post-test');
$f = fn($v): string => $v === null ? 'Belum' : number_format((float) $v, 0);
$g = fn($v): string => number_format((float) $v, 2, ',', ''); ?>
<?= View::bagian('partials/analisis', ['bagian' => 'pretest', 'daftar' => $daftar, 'kelas' => $pilih]) ?>
<?php if ($pilih):
$baris = $rekap['baris'];
usort($baris, fn($x, $y) => ($x['pre'] ?? 101) <=> ($y['pre'] ?? 101) ?: strcmp($x['nama'], $y['nama']));
$adaPost = $rekap['rata_post'] !== null;
$nama = ['pre' => 'pretest', 'post' => 'post-test'];
// Skor beserta tombol untuk memberi kesempatan mengulang tes itu.
$sel = function (array $b, string $s) use ($nama, $pilih): string {
    if (!$b[$s . '_id']) {
        return '–';
    }
    return '<span class="skor-ulang"><form method="post" action="' . e(url('/kelola/kuis/percobaan/' . $b[$s . '_id'] . '/reset')) . '" data-konfirmasi="' . e('Beri ' . $b['nama'] . ' kesempatan mengulang ' . $nama[$s] . '? Jawaban dan nilainya dihapus.') . '" data-ya="Beri kesempatan">'
        . csrf_field() . '<input type="hidden" name="k" value="' . (int) $pilih['id'] . '"><button class="ikon-tb" aria-label="' . e('Beri ' . $b['nama'] . ' kesempatan ulang ' . $nama[$s]) . '" title="Beri kesempatan ulang">' . icon('balas', 16) . '</button></form>'
        . ($b[$s] !== null ? '<strong>' . (int) $b[$s] . '</strong>' : '<i>berjalan</i>') . '</span>';
}; ?>
<?= kartu_angka([
    ['Pretest', $f($rekap['rata_pre']), 'clip', ukur((float) $rekap['rata_pre']), $rekap['rata_pre'] === null ? 'pucat' : ''],
    ['Post-test', $f($rekap['rata_post']), $adaPost ? 'check' : 'lock', ukur((float) $rekap['rata_post']), $adaPost ? '' : 'pucat'],
    ['N-gain' . info('ngain'), $rekap['rata_ngain'] === null ? 'Belum' : $g($rekap['rata_ngain']), 'chart', $rekap['rata_ngain'] === null ? ukur(0) : '<em>' . e(Kuis::kategoriNgain($rekap['rata_ngain'])) . '</em>', $rekap['rata_ngain'] === null ? 'pucat' : ''],
]) ?>
<div class="dua">
  <section class="kartu kartu--tabel"><?php if (!$baris): ?><?= sepi('users', 'Belum ada siswa di kelas ini', 'sepi--besar') ?><?php else: ?><table class="tabel tabel--kuis"><thead><tr><th scope="col">Nama</th><th scope="col">Pretest</th><th scope="col">Post-test</th><th scope="col">N-gain</th></tr></thead><tbody data-hal="10">
    <?php foreach ($baris as $b): ?><tr><td><span><?= muka($b['nama']) ?><b><?= e($b['nama']) ?></b></span></td><td><?= $sel($b, 'pre') ?></td><td><?= $sel($b, 'post') ?></td><td<?= $b['ngain'] !== null ? ' title="' . e(Kuis::kategoriNgain($b['ngain'])) . '"' : '' ?>><?= $b['ngain'] !== null ? $g($b['ngain']) : '–' ?></td></tr><?php endforeach; ?></tbody></table><?php endif; ?></section>
  <section class="kartu"><header><h2>Benar per modul<?= info('pretest-modul') ?></h2><a class="tb tb--garis" href="<?= e(url('/kelola/kuis/hasil.csv?k=' . (int) $pilih['id'])) ?>" aria-label="Unduh CSV" download><?= icon('down', 18) ?>CSV</a></header>
    <?php if (!$rekap['per_modul']): ?><?= sepi('clip', 'Belum ada siswa yang mengerjakan', 'sepi--besar') ?><?php else: ?>
    <?php if ($adaPost): ?><p class="per-legenda"><span>Pretest</span><span>Post-test</span></p><?php endif; ?>
    <ul class="skor skor--rapat"><?php foreach ($rekap['per_modul'] as $no => $x): ?><li><span><b><?= $no ? 'Modul ' . (int) $no : 'Umum' ?></b></span><strong><?= $x['pre'] === null ? '–' : round($x['pre']) . '%' ?><?= $adaPost && $x['post'] !== null ? ' <small>ke</small> ' . round($x['post']) . '%' : '' ?></strong><?php if ($adaPost): ?><?= batang_capaian((float) $x['pre'], 'pucat') ?><?= batang_capaian((float) $x['post'], 'biru') ?><?php else: ?><?= batang_capaian((float) $x['pre']) ?><?php endif; ?></li><?php endforeach; ?></ul><?php endif; ?></section>
</div>
<?php endif; ?>
