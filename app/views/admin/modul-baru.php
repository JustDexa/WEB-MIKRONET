<?php meta('judul', 'Tambah modul'); meta('balik', ['/kelola/modul', 'Modul']); meta('aktif', 'modul'); ?>
<section class="kartu kartu--sempit"><form method="post" action="<?= e(url('/kelola/modul')) ?>"><?= csrf_field() ?>
  <div class="isian"><label for="mj">Judul</label><input id="mj" name="judul" minlength="3" maxlength="200" required autofocus autocomplete="off"></div>
  <button class="tb">Buat</button></form></section>
