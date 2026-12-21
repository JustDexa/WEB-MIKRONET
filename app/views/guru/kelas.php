<?php meta('judul', 'Kelas'); meta('aktif', 'kelas');
$admin = $pengguna['peran'] === 'admin';
if (!$admin) { meta('aksi', '<a class="tb" href="' . e(url('/guru/kelas/baru')) . '">Buat kelas</a>'); } ?>
<?php if (!$daftar): ?><?= View::bagian('partials/belum-ada-kelas') ?>
<?php else: ?><ul class="kelas">
  <?php foreach ($daftar as $k): $r = $ringkas[(int) $k['id']]; $persen = $r['siswa'] ? (int) round($r['selesai'] / $r['siswa'] * 100) : 0; $ke = '/guru/kelas/' . $k['id']; ?>
    <li class="kartu-kelas"><a href="<?= e(url($ke)) ?>"><?= gambar_jaringan() ?><h2><?= e($k['nama']) ?></h2><p><?= (int) $r['siswa'] ?> siswa<?= $admin && $k['guru_nama_semua'] !== '' ? ', ' . e($k['guru_nama_semua']) : '' ?></p><?php if ($m): ?><span><b><?= $persen ?>%</b>Modul <?= (int) $m['nomor'] ?> selesai</span><?= ukur($persen) ?><?php endif; ?></a>
      <nav aria-label="<?= e($k['nama']) ?>"><a href="<?= e(url($ke)) ?>"><?= icon('users', 18) ?>Kemajuan</a><a href="<?= e(url('/guru/analisis?k=' . $k['id'])) ?>"><?= icon('chart', 18) ?>Analisis<?= $r['remidi'] ? '<b title="Perlu remidi">' . (int) $r['remidi'] . '</b>' : '' ?></a><button type="button" data-kode="<?= e($k['kode']) ?>" aria-label="Salin kode <?= e($k['kode']) ?>"><?= icon('salin', 18) ?><span class="mono"><?= e($k['kode']) ?></span></button></nav></li>
  <?php endforeach; ?></ul>
<?php endif; ?>
