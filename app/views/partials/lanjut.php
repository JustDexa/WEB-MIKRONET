<?php
/*
 * Tombol "Lanjut ke <langkah berikutnya>" di ruang belajar. Variabel: $langkah (dari Modul::langkah atau langkahTampil), $dari (kunci langkah ini),
 * $tampil (bool: langkah ini sudah selesai?), $id (id elemen untuk JavaScript). Bila tidak ada langkah berikutnya yang tersedia, tombolnya kembali ke $modulHref.
 */
$sel = Modul::berikut($langkah, $dari);
$id ??= 'lanjut';
$nama = ['materi' => 'Materi', 'simulasi' => 'Simulasi', 'praktikum' => 'Praktikum', 'lkpd' => 'Pengumpulan', 'lembar' => 'LKPD', 'refleksi' => 'Refleksi'];
?><a class="tb tb--kuning" id="<?= e($id) ?>"<?= empty($tampil) ? ' hidden' : '' ?> href="<?= e(url($sel ? $sel['href'] : $modulHref ?? '/modul')) ?>"><?= $sel ? 'Lanjut ke ' . e($nama[$sel['kunci']] ?? $sel['judul']) : 'Kembali ke modul' ?><?= icon('arrow', 18) ?></a>
