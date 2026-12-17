<?php /* Tata letak ruang belajar (materi, simulasi, praktikum, LKPD, kuis): daftar langkah di kiri, satu hal di tengah, tombol di bawah. Isinya dari partials/ruang. */ ?><!doctype html>
<html lang="id">
<head><?= View::bagian('partials/head', ['gaya' => 'dalam']) ?><title><?= e(meta('judul') ?? 'MIKRO-NET') ?> | MIKRO-NET</title></head>
<body class="hal-ruang">
<a class="lompat" href="#isi">Langsung ke isi</a>
<?= latar() ?>
<?= $isi ?>
<footer class="kaki"><?= isi_kaki() ?></footer>
<?php foreach ((array) meta('skrip') as $s): ?><script src="<?= e(str_starts_with($s, 'http') ? $s : asset($s)) ?>" defer></script><?php endforeach; ?>
</body>
</html>
