<?php meta('judul', 'Masuk'); ?>
<h2>Masuk</h2>
<p>Pakai email dan password akun MIKRO-NET-mu.</p>
<form method="post" action="<?= e(url('/masuk')) ?>" novalidate>
  <?= csrf_field() ?>
  <div class="field"><label for="email">Email</label><input class="input" id="email" name="email" type="email" autocomplete="username" placeholder="nama@email.com" value="<?= lama('email') ?>" required autofocus></div>
  <div class="field"><label for="password">Password</label><input class="input" id="password" name="password" type="password" autocomplete="current-password" required></div>
  <button class="btn btn--utama btn--penuh" type="submit">Masuk</button>
</form>
<p class="hint">Lupa password? Minta guru atau admin untuk mengatur ulang.</p>
<div class="kotak-tautan"><span>Belum punya akun?</span><a href="<?= e(url('/daftar')) ?>">Daftar dengan kode kelas</a></div>
