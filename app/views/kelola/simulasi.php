<?= View::bagian('partials/bagian-modul', ['bagian' => 'simulasi']) ?>
<?php ob_start(); ?><section class="kartu"><?php if (!$daftar): ?><?= sepi('game', 'Belum ada simulasi', 'sepi--besar') ?><?php else: ?><ul class="daftar" id="simulasi" data-hal="12">
  <?php foreach ($daftar as $s): ?><li><div><?= petak_ikon('game') ?><span><b class="mono"><?= e($s['folder']) ?></b><small><?= $s['dipakai'] ? e(implode(', ', array_map(fn($m) => 'Modul ' . (int) $m['nomor'], $s['dipakai']))) : 'Belum dipakai' ?></small></span>
    <?php if ($admin && !$s['dipakai']): ?><form method="post" action="<?= e(url('/kelola/simulasi/' . $s['folder'] . '/hapus')) ?>" data-konfirmasi="Hapus simulasi <?= e($s['folder']) ?>?" data-ya="Hapus"><?= csrf_field() ?><button class="tb tb--garis tb--kecil">Hapus<span class="sr"> <?= e($s['folder']) ?></span></button></form><?php endif; ?>
    <a class="tb tb--garis tb--kecil" href="<?= e(url('/games/' . $s['folder'] . '/index.html')) ?>" target="_blank" rel="noopener">Coba<span class="sr"> <?= e($s['folder']) ?>, tab baru</span></a></div></li><?php endforeach; ?></ul><?php endif; ?></section><?php $isi = ob_get_clean(); ?>
<?php if (!$admin): ?><?= $isi ?><?php else: ?><div class="dua"><?= $isi ?>
  <section class="kartu"><header><h2>Pasang simulasi<?= info('pasang-simulasi') ?></h2></header><form method="post" action="<?= e(url('/kelola/simulasi')) ?>" enctype="multipart/form-data"><?= csrf_field() ?>
    <div class="isian"><label for="folder">Nama folder</label><input class="mono" id="folder" name="folder" required maxlength="40" pattern="[a-z0-9][a-z0-9\-]{1,40}" title="Huruf kecil, angka, dan tanda minus" placeholder="simulasi-p11" autocomplete="off"></div>
    <label class="jatuh"><input type="file" name="zip" accept=".zip,application/zip" required data-nama-berkas><?= icon('upload', 26) ?><b>Pilih berkas ZIP</b></label>
    <label class="cek"><input type="checkbox" name="timpa" value="1"><span>Ganti bila foldernya sudah ada</span></label>
    <button class="tb">Pasang</button></form></section></div><?php endif; ?>
