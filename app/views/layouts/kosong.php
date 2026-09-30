<!doctype html>
<html lang="id">
<head><?= View::bagian('partials/head') ?><title><?= e(meta('judul') ?? 'MIKRO-NET') ?> · MIKRO-NET</title></head>
<body><?= $isi ?><script src="<?= e(asset('js/app.js')) ?>" defer></script></body>
</html>
