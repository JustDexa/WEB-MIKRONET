<?php meta('judul', 'Analisis nilai'); ?>
<?= View::bagian('partials/analisis', ['bagian' => 'analisis', 'daftar' => $daftar, 'kelas' => $kelas, 'modul' => $modul, 'm' => $m]) ?>
<?php if ($a):
$r = $a['ringkas'];
$urut = ['menunggu' => 0, 'remidi' => 1, 'belum_tuntas' => 2, 'tuntas_remidi' => 3, 'tuntas' => 4, 'belum' => 5];
$jenis = ['menunggu' => 'remidi', 'remidi' => 'remidi', 'belum_tuntas' => 'remidi', 'tuntas_remidi' => 'tuntas', 'tuntas' => 'tuntas', 'belum' => 'belum'];
$baris = $a['baris'];
usort($baris, fn($x, $y) => $urut[$x['nilai']['status']] <=> $urut[$y['nilai']['status']] ?: ($x['nilai']['akhir'] ?? 0) <=> ($y['nilai']['akhir'] ?? 0) ?: strcmp($x['siswa']['nama'], $y['siswa']['nama']));
$sel = fn(?array $k): string => !$k ? '–' : ($k['nilai'] !== null ? (string) $k['nilai'] : (str_contains($k['ket'], 'enunggu') ? '<i>menunggu</i>' : '–'));
// Keterangan remidi atau pengayaan di bawah status.
$tindak = function (array $n): string {
    foreach (['remidi' => 'Remidi', 'pengayaan' => 'Pengayaan'] as $k => $nama) {
        $t = $n[$k];
        if ($t && $t['status'] === 'dikumpulkan') {
            return '<a href="' . e(url('/guru/tindak/' . $t['id'])) . '">' . ($t['nilai'] === null ? 'Nilai ' . strtolower($nama) . 'nya' : $nama . ' ' . (int) $t['nilai']) . '</a>';
        }
    }
    return $n['remidi'] ? '<small>Sedang remidi</small>' : '';
}; ?>
<?= kartu_angka([
    ['Tuntas', (int) $r['tuntas'] . '<span>/' . (int) $r['siswa'] . '</span>', 'award', ukur($r['siswa'] ? $r['tuntas'] / $r['siswa'] * 100 : 0)],
    ['Rata-rata', (string) ($r['rata'] ?? '–'), 'chart', ukur($r['rata'] ?? 0, (int) $a['aturan']['kkm'])],
    ['Belum lengkap' . info('belum-lengkap'), (string) $r['belum'], 'clock'],
    ['Perlu remidi' . info('perlu-remidi'), (string) $r['remidi'], 'edit', '', 'emas'],
]) ?>
<div class="saring saring--alat">
  <?= cari_daftar('#tabel-nilai tbody tr') ?>
  <?= pilah_jenis('#tabel-nilai tbody tr', ['' => ['Semua'], 'remidi' => ['Perlu remidi'], 'tuntas' => ['Tuntas'], 'belum' => ['Belum lengkap']]) ?>
  <p><a class="tb tb--garis" href="<?= e(url('/guru/aturan')) ?>">Aturan nilai</a><a class="tb" href="<?= e(url('/guru/analisis/unduh?k=' . $kelas['id'] . '&m=' . $m['id'])) ?>" aria-label="Unduh CSV" download><?= icon('down', 18) ?>CSV</a></p>
</div>
<section class="kartu kartu--tabel"><?php if (!$baris): ?><?= sepi('users', 'Belum ada siswa di kelas ini', 'sepi--besar') ?><?php else: ?>
  <table class="tabel tabel--siswa" id="tabel-nilai"><thead><tr><th scope="col">Nama</th><th scope="col">Praktik</th><th scope="col">LKPD</th><th scope="col">Simulasi</th><th scope="col">Nilai</th><th scope="col">Status</th><th scope="col">Perlu diperkuat<?= info('perlu-diperkuat') ?></th></tr></thead><tbody data-hal="10">
    <?php foreach ($baris as $b): $n = $b['nilai']; $k = $n['komponen']; $lemah = $b['kelemahan']['lemah']; ?>
      <tr data-jenis="<?= $jenis[$n['status']] ?>"><td><span><?= muka($b['siswa']['nama']) ?><b><?= e($b['siswa']['nama']) ?></b></span></td>
        <td><?= $sel($k['praktik'] ?? null) ?></td><td><?= $sel($k['lkpd'] ?? null) ?></td><td><?= $sel($k['simulasi'] ?? null) ?></td>
        <td><strong<?= $n['akhir'] === null ? '' : ' class="' . ($n['akhir'] < $n['kkm'] ? 'kurang' : 'cukup') . '"' ?>><?= $n['akhir'] ?? '–' ?></strong></td>
        <td><?= chip_status_nilai($n['status']) ?><?= $tindak($n) ?></td>
        <td><?php foreach (array_slice($lemah, 0, 2) as $x): ?><span class="lemah"><?= e($x['label']) ?> <b><?= (int) $x['persen'] ?>%</b></span><?php endforeach; ?><?php if (count($lemah) > 2): ?><small title="<?= e(implode(', ', array_map(fn($x) => $x['label'] . ' ' . $x['persen'] . '%', array_slice($lemah, 2)))) ?>">+<?= count($lemah) - 2 ?></small><?php endif; ?></td></tr>
    <?php endforeach; ?></tbody></table><?php endif; ?></section>
<?php endif; ?>
