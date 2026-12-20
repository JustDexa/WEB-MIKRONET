<?php meta('judul', $wajib ? 'Buat password baru' : 'Ganti password'); if (!$wajib) { meta('balik', ['/akun', 'Akun']); } meta('aktif', '-'); ?>
<?php if ($wajib): ?><p class="pesan pesan--info">Password dari admin hanya sementara. Buat password sendiri dulu.</p><?php endif; ?>
<section class="kartu kartu--sempit"><form method="post" action="<?= e(url('/akun/password')) ?>">
  <?= csrf_field() ?>
  <div class="isian"><label for="lama"><?= $wajib ? 'Password sementara' : 'Password lama' ?></label><input id="lama" name="lama" type="password" autocomplete="current-password" required></div>
  <div class="isian"><label for="baru">Password baru</label><input id="baru" name="baru" type="password" autocomplete="new-password" minlength="8" placeholder="Minimal 8 karakter" required></div>
  <div class="isian"><label for="baru2">Ulangi password baru</label><input id="baru2" name="baru2" type="password" autocomplete="new-password" minlength="8" required></div>
  <button class="tb" type="submit">Simpan</button>
</form></section>
