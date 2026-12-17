<?php /* Isi <head> bersama. Variabel: $gaya = 'depan' (beranda depan, masuk, daftar) atau 'dalam' (halaman sesudah masuk). */ $gaya ??= 'depan'; ?>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="csrf-token" content="<?= e(Csrf::token()) ?>">
<meta name="base-url" content="<?= e(url('')) ?>">
<meta name="color-scheme" content="light dark">
<script>(function(h){h.classList.add('js');var t=null;try{t=localStorage.getItem('mikronet-tema')}catch(e){}h.setAttribute('data-theme',t==='dark'||t==='light'?t:window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light')})(document.documentElement)</script>
<link rel="icon" href="<?= e(asset('img/logo.png')) ?>">
<link rel="preload" href="<?= e(url('assets/font/plexsans.woff2')) ?>" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="<?= e(asset($gaya === 'dalam' ? 'css/dalam.css' : 'css/app.css')) ?>">
<link rel="stylesheet" href="<?= e(asset('css/gerak.css')) ?>">
<script src="<?= e(asset('js/app.js')) ?>" defer<?= $gaya === 'dalam' ? ' blocking="render"' : '' ?>></script>
<script src="<?= e(asset('js/gerak.js')) ?>" defer<?= $gaya === 'dalam' ? ' blocking="render"' : '' ?>></script>
<?php if ($gaya === 'dalam'): ?><script src="<?= e(asset('js/dalam.js')) ?>" defer blocking="render"></script>
<?php endif; ?>
