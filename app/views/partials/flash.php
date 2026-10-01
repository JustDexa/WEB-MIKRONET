<?php $pesan = ambil_flash(); if ($pesan): ?>
<div class="<?= !empty($toast) ? 'toast' : '' ?>" role="status">
  <?php foreach ($pesan as $f): ?><div class="flash flash--<?= e($f['jenis']) ?>"><?= e($f['pesan']) ?></div><?php endforeach; ?>
</div>
<?php endif; ?>
