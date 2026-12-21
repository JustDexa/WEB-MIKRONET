<?php meta('judul', 'Beranda'); meta('h1', 'Halo, ' . explode(' ', trim($pengguna['nama']))[0]);
$jumlah = fn(string $k): int => (int) array_sum(array_column($ringkas, $k));
// Kelas dengan topik paling lemah, supaya kartunya membuka analisis kelas itu.
$lemah = null;
foreach ($ringkas as $kid => $r) {
    if ($r['lemah'] && ($lemah === null || $r['lemah'][1] < $lemah[1])) {
        $lemah = [$r['lemah'][0], $r['lemah'][1], $kid];
    }
} ?>
<?php if (!$daftar): ?><?= View::bagian('partials/belum-ada-kelas') ?>
<?php else: $mq = $m ? '&m=' . $m['id'] : ''; $k1 = (int) $daftar[0]['id'];
$kelasDengan = function (string $kunci) use ($ringkas, $k1): int { foreach ($ringkas as $kid => $r) { if ($r[$kunci]) { return (int) $kid; } } return $k1; }; ?>
<?= kartu_angka([
    ['Perlu dinilai', (string) count($antre), 'clip', '', $antre ? 'emas' : '', '/guru/penilaian'],
    ['Perlu remidi', (string) $jumlah('remidi'), 'edit', '', '', '/guru/analisis?k=' . $kelasDengan('remidi') . $mq],
    ['Pertanyaan refleksi', (string) $jumlah('tanya'), 'chat', '', '', '/guru/refleksi?k=' . $kelasDengan('tanya') . $mq],
    $lemah ? ['Topik terlemah', e($lemah[0]), 'target', ukur($lemah[1]), 'teks', '/guru/topik?k=' . $lemah[2] . $mq] : ['Topik terlemah', 'Belum ada', 'target', '', 'pucat'],
]) ?>
<div class="dua">
  <section class="kartu"><header><h2>Tugas perlu dinilai</h2><?php if ($antre): ?><a href="<?= e(url('/guru/penilaian')) ?>">Semua</a><?php endif; ?></header>
    <?php if ($antre): ?><ul class="daftar"><?php foreach (array_slice($antre, 0, 5) as $a): ?><?= View::bagian('partials/baris-antre', ['a' => $a]) ?><?php endforeach; ?></ul><?php else: ?><?= sepi('check', 'Semua tugas sudah dinilai', 'sepi--besar') ?><?php endif; ?></section>
  <section class="kartu"><header><h2><?= $m ? 'Modul ' . (int) $m['nomor'] : 'Kelas' ?></h2></header><ul class="skor">
    <?php foreach ($daftar as $k): $r = $ringkas[(int) $k['id']] ?? ['siswa' => 0, 'selesai' => 0]; ?><li><a href="<?= e(url('/guru/kelas/' . $k['id'] . ($m ? '?m=' . $m['id'] : ''))) ?>"><span><b><?= e($k['nama']) ?></b><small><?= $r['siswa'] ? (int) $r['selesai'] . ' dari ' . (int) $r['siswa'] . ' siswa selesai' : 'Belum ada siswa' ?></small></span><strong><?= $r['siswa'] ? (int) round($r['selesai'] / $r['siswa'] * 100) : 0 ?>%</strong><?= batang($r['selesai'], max(1, $r['siswa'])) ?></a></li><?php endforeach; ?></ul></section>
</div>
<?php endif; ?>
