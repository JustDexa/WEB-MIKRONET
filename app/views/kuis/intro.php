<?php meta('judul', $k['judul']); meta('h1', ''); meta('balik', ['/nilai', 'Nilai']);
$selesai = $p && $p['selesai_pada'] !== null;
$siap = !$p && $k['status'] === 'dibuka' && $jumlah > 0;
$alamat = '/kuis/' . $k['jenis']; ?>
<section class="gerbang<?= $p || $siap ? '' : ' mati' ?>"><?= gambar_jaringan() ?><h1><?= e($k['judul']) ?></h1>
  <dl><div><dt>Soal</dt><dd><?= (int) $jumlah ?></dd></div><div><dt>Menit</dt><dd><?= (int) $k['durasi_menit'] ?></dd></div><?php if ($selesai): ?><div><dt>Nilai</dt><dd><?= (int) $p['skor'] ?></dd></div><?php endif; ?></dl>
  <?php if ($selesai): ?><a class="tb tb--kuning" href="<?= e(url($alamat . '/hasil')) ?>">Lihat hasil</a>
  <?php elseif ($p): ?><p><?= icon('clock', 18) ?>Sisa <?= (int) ceil(Kuis::sisaDetik($p) / 60) ?> menit, waktu tetap berjalan</p><a class="tb tb--kuning" href="<?= e(url($alamat . '/kerjakan')) ?>">Lanjutkan</a>
  <?php elseif ($siap): ?><p>Kuis hanya dapat dikerjakan sekali. Waktu tetap berjalan meskipun halaman ditutup.</p>
    <form method="post" action="<?= e(url($alamat . '/mulai')) ?>" data-konfirmasi="Waktu <?= (int) $k['durasi_menit'] ?> menit dihitung sejak kuis dimulai. Mulai kuis sekarang?" data-ya="Mulai"><?= csrf_field() ?><button class="tb tb--kuning" type="submit">Mulai kuis</button></form>
  <?php elseif ($k['status'] === 'ditutup'): ?><p><?= icon('lock', 18) ?>Ditutup guru</p>
  <?php else: ?><p><?= icon('lock', 18) ?>Belum dibuka guru</p><?php endif; ?></section>
