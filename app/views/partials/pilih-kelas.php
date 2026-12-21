<?php /* Pilihan kelas dan modul yang langsung berlaku. Variabel: $aksi, $daftar, $kelas; $modul dan $m opsional (tanpa itu hanya kelas). */ ?>
<form method="get" action="<?= e(url($aksi)) ?>" data-kunci data-langsung>
  <?= kotak_pilih('k', 'Kelas', array_column($daftar, 'nama', 'id'), $kelas['id'] ?? null) ?>
  <?php if (!empty($modul)): $ops = []; foreach (array_reverse($modul) as $x) { $ops[$x['id']] = 'Modul ' . $x['nomor']; } ?><?= kotak_pilih('m', 'Modul', $ops, $m['id'] ?? null) ?><?php endif; ?>
  <noscript><button class="tb">Pilih</button></noscript>
</form>
