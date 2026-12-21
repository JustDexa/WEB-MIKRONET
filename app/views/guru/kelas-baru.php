<?php meta('judul', 'Buat kelas'); meta('balik', ['/guru/kelas', 'Kelas']); meta('aktif', 'kelas'); ?>
<section class="kartu kartu--sempit"><form method="post" action="<?= e(url('/guru/kelas')) ?>"><?= csrf_field() ?>
  <div class="isian"><label for="nama">Nama kelas</label><input id="nama" name="nama" minlength="2" maxlength="60" required autofocus autocomplete="off" placeholder="XI TKJ 2"></div>
  <button class="tb">Buat kelas</button></form></section>
