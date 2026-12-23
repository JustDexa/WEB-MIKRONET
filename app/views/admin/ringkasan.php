<?php meta('judul', 'Beranda'); meta('aktif', 'beranda');
$buka = count(array_filter($modul, fn($x) => $x['status'] === 'terbit'));
$remidi = (int) array_sum(array_column($ringkas, 'remidi')); ?>
<?= kartu_angka([
    ['Siswa', (string) $jumlah['siswa'], 'users', '', '', '/admin/pengguna?peran=siswa'],
    ['Guru', (string) $jumlah['guru'], 'award', '', '', '/admin/pengguna?peran=guru'],
    ['Kelas', (string) count($daftar), 'grid', '', '', '/admin/kelas'],
    ['Modul dibuka', $buka . '<span>/' . count($modul) . '</span>', 'layers', ruas_angka($buka, count($modul)), '', '/kelola/modul'],
]) ?>
<div class="dua dua--rata">
  <section class="kartu"><header><h2><?= $m ? 'Kemajuan Modul ' . (int) $m['nomor'] : 'Kelas' ?></h2></header><?php if (!$daftar): ?><?= sepi('users', 'Belum ada kelas. Guru yang membuatnya.', 'sepi--besar') ?><?php else: ?><ul class="skor" data-hal="5">
    <?php foreach ($daftar as $k): $r = $ringkas[(int) $k['id']]; ?><li><a href="<?= e(url('/guru/kelas/' . $k['id'] . ($m ? '?m=' . $m['id'] : ''))) ?>"><span><b><?= e($k['nama']) ?></b><small><?= $r['siswa'] ? (int) $r['selesai'] . ' dari ' . (int) $r['siswa'] . ' siswa selesai' : 'Belum ada siswa' ?></small></span><strong><?= $r['siswa'] ? (int) round($r['selesai'] / $r['siswa'] * 100) : 0 ?>%</strong><?= batang($r['selesai'], max(1, $r['siswa'])) ?></a></li><?php endforeach; ?></ul><?php endif; ?></section>
  <section class="kartu"><header><h2>Perlu perhatian</h2></header><ul class="daftar"><?= baris('clip', 'Perlu dinilai', '', '<strong>' . (int) ($hitungan['penilaian'] ?? 0) . '</strong>', '/guru/penilaian') . baris('edit', 'Perlu remidi', '', '<strong>' . $remidi . '</strong>', '/guru/analisis') . baris('chat', 'Diskusi belum dijawab', '', '<strong>' . (int) ($hitungan['diskusi'] ?? 0) . '</strong>', '/diskusi') ?></ul></section>
</div>
