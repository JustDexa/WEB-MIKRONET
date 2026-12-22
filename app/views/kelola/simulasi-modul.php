<?php meta('judul', 'Simulasi'); meta('balik', ['/kelola/modul/' . $m['id'], 'Modul ' . $m['nomor']]); meta('aktif', 'modul'); ?>
<section class="kartu kartu--sempit"><form method="post" action="<?= e(url('/kelola/modul/' . $m['id'])) ?>"><?= csrf_field() ?>
  <div class="isian"><label for="game_folder">Simulasi yang dipakai</label><?= kotak_pilih('game_folder', 'Simulasi', ['' => 'Tidak ada'] + array_combine($daftar, $daftar), (string) $m['game_folder'], 'id="game_folder"') ?></div>
  <section class="aksi-form"><button class="tb">Simpan</button><a class="tb tb--garis" href="<?= e(url('/kelola/simulasi')) ?>">Lihat semua simulasi</a></section></form></section>
