<main class="galat"><div class="kotak">
  <img src="<?= e(asset('img/logo.png')) ?>" alt="MIKRO-NET">
  <div class="kode"><?= (int) $kode ?></div>
  <h1><?= e($judul) ?></h1>
  <p><?= e($pesan ?: 'Maaf, ada yang tidak beres. Coba lagi sebentar lagi.') ?></p>
  <a class="btn btn--utama" href="<?= e(url('/')) ?>">Kembali ke beranda</a>
</div></main>
