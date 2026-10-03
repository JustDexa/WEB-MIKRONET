<?php
/*
 * Jejak: langkah-langkah modul sebagai titik yang disambung garis (motif titik-garis dari logo).
 * Variabel: $langkah (dari Modul::langkah), $aktif (kunci langkah halaman ini),
 * $berikut (kunci langkah berikutnya; bila tidak diisi, dihitung: langkah pertama yang belum selesai dan sudah tersedia).
 * Langkah tanpa 'href' atau berstatus 'segera'/'terkunci' tampil sebagai teks, bukan tautan.
 */
$pendek = ['materi' => 'Materi', 'simulasi' => 'Simulasi', 'praktikum' => 'Praktikum', 'lkpd' => 'Pengumpulan', 'lembar' => 'LKPD', 'refleksi' => 'Refleksi'];
$statusTeks = ['selesai' => 'selesai', 'berjalan' => 'sedang berjalan', 'belum' => 'belum', 'segera' => 'belum tersedia', 'terkunci' => 'terkunci, selesaikan langkah sebelumnya'];
$aktif ??= '';
if (!isset($berikut)) {
    $berikut = '';
    foreach ($langkah as $l) {
        if (!in_array($l['status'] ?? '', ['selesai', 'segera', 'terkunci'], true)) {
            $berikut = $l['kunci'] ?? '';
            break;
        }
    }
}
?>
<ol class="jejak" aria-label="Langkah modul">
  <?php foreach ($langkah as $l):
      $kunci = $l['kunci'] ?? '';
      $status = $l['status'] ?? 'belum';
      $kelas = 'jejak--' . $status . ($kunci === $berikut ? ' jejak--berikut' : '');
      $nama = $pendek[$kunci] ?? ($l['judul'] ?? '');
      $isi = '<span class="node" aria-hidden="true">' . ($status === 'selesai' ? icon('check', 14) : '') . '</span><span class="jejak-nama">' . e($nama) . '</span>'
          . '<span class="sr">: ' . e($statusTeks[$status] ?? $status) . ($kunci === $berikut ? ', langkah berikutnya' : '') . '</span>'; ?>
    <li class="<?= e($kelas) ?>"<?= $kunci !== '' && $kunci === $aktif ? ' aria-current="step"' : '' ?>>
      <?php if (!empty($l['href']) && !in_array($status, ['segera', 'terkunci'], true)): ?><a href="<?= e(url($l['href'])) ?>"><?= $isi ?></a>
      <?php else: ?><span class="jejak-isi"><?= $isi ?></span><?php endif; ?>
    </li>
  <?php endforeach; ?>
</ol>
