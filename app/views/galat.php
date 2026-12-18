<?php meta('judul', $judul); ?>
<main id="isi" class="tengah"><img src="<?= e(asset('img/bimo-kaget.svg')) ?>" alt="" width="976" height="552"><h1><?= e($judul) ?></h1><?php if ($pesan && rtrim($pesan, '.') !== $judul): ?><p><?= e($pesan) ?></p><?php endif; ?><a class="tb" href="<?= e(url('/')) ?>">Ke beranda</a></main>
