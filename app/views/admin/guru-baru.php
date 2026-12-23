<?php meta('judul', 'Tambah guru'); meta('balik', ['/admin/pengguna', 'Pengguna']); meta('aktif', 'pengguna'); ?>
<section class="kartu kartu--sempit"><form method="post" action="<?= e(url('/admin/guru')) ?>"><?= csrf_field() ?>
  <div class="isian"><label for="gn">Nama</label><input id="gn" name="nama" required minlength="3" maxlength="100" autocomplete="off" autofocus value="<?= lama('nama') ?>"></div>
  <div class="isian"><label for="ge">Email</label><input id="ge" name="email" type="email" required maxlength="190" autocomplete="off" value="<?= lama('email') ?>"></div>
  <button class="tb">Buat akun</button></form></section>
