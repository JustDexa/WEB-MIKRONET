<?php meta('judul', 'Tujuan'); meta('balik', ['/modul/' . $m['id'], 'Modul ' . $m['nomor']]); ?>
<section class="kartu"><ol class="tujuan"><?php foreach ($tujuan as $t): ?><li><?= e($t) ?></li><?php endforeach; ?></ol></section>
