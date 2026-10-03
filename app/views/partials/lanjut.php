<?php
/*
 * Tombol "Lanjut ke <langkah berikutnya>". Variabel: $langkah (Modul::langkah), $dari (kunci langkah ini),
 * $tampil (bool: langkah ini sudah selesai?), $id (id elemen, opsional untuk JS).
 * Bila langkah berikutnya belum punya konten (segera), tombol tidak tampil.
 */
$sel = Modul::berikut($langkah, $dari);
$id ??= 'lanjut';
if ($sel):
    $nama = ['materi' => 'Materi', 'simulasi' => 'Simulasi', 'praktikum' => 'Praktikum', 'lkpd' => 'Pengumpulan', 'lembar' => 'LKPD', 'refleksi' => 'Refleksi'][$sel['kunci']] ?? $sel['judul'];
    ?>
<div class="lanjut" id="<?= e($id) ?>"<?= empty($tampil) ? ' hidden' : '' ?>>
  <span>Langkah ini selesai. Siap lanjut?</span>
  <a class="btn btn--kuning" href="<?= e(url($sel['href'])) ?>">Lanjut ke <?= e($nama) ?> <?= icon('arrow', 18) ?></a>
</div>
<?php endif; ?>
