<?= View::bagian('partials/bagian-modul', ['bagian' => 'modul']) ?>
<?php meta('aksi', '<a class="tb" href="' . e(url('/kelola/modul/baru')) . '">Tambah modul</a>'); ?>
<?php if (!$daftar): ?><section class="kartu"><?= sepi('book', 'Belum ada modul', 'sepi--besar') ?></section><?php else: ?>
<section class="kartu kartu--atur"><ul class="daftar atur-modul" data-hal="12">
  <?php foreach ($daftar as $m): $n = (int) $m['nomor']; $gambar = sampul($n, 'class="kecil" loading="lazy"'); ?><li><div><a href="<?= e(url('/kelola/modul/' . $m['id'])) ?>"><?= str_starts_with($gambar, '<img') ? $gambar : '<span class="kecil">' . $gambar . '</span>' ?><span><b><?= e($m['judul']) ?></b><small>Modul <?= $n ?><?= $m['tanggal'] ? ', ' . e(tgl_pendek($m['tanggal'])) : '' ?></small></span><em class="tb tb--garis tb--kecil"><?= icon('edit', 16) ?><span>Ubah</span></em></a><?= View::bagian('partials/saklar-modul', ['m' => $m]) ?></div></li><?php endforeach; ?></ul></section>
<?php endif; ?>
