<!doctype html>
<html lang="id">
<head><?= View::bagian('partials/head', ['gaya' => 'dalam']) ?><title><?= e(meta('judul') ?? 'MIKRO-NET') ?> | MIKRO-NET</title></head>
<body class="umum"><?= latar() ?><?= $isi ?><footer class="kaki"><?= isi_kaki() ?></footer></body>
</html>
