<?php meta('judul', 'Aturan nilai'); meta('info', 'aturan'); meta('aktif', 'analisis'); meta('balik', ['/guru/analisis', 'Analisis']); meta('skrip', ['js/guru.js']);
if ($kelas) { meta('aksi', View::bagian('partials/pilih-kelas', ['aksi' => '/guru/aturan', 'daftar' => $daftar, 'kelas' => $kelas])); }
$bobot = ['praktik' => 'Praktik', 'lkpd' => 'LKPD', 'simulasi' => 'Simulasi']; ?>
<?php if (!$kelas): ?><?= View::bagian('partials/belum-ada-kelas') ?><?php else: ?>
<section class="kartu kartu--sempit"><form class="bobot" id="bobot" method="post" action="<?= e(url('/guru/kelas/' . $kelas['id'] . '/nilai')) ?>"><?= csrf_field() ?>
  <div class="bobot-batang" aria-hidden="true"><?php foreach ($bobot as $k => $t): ?><span style="flex:<?= (int) $a[$k] ?>"<?= $a[$k] ? '' : ' hidden' ?>><b><?= (int) $a[$k] ?>%</b><?= $t ?></span><?php endforeach; ?></div>
  <?php foreach ($bobot as $k => $t): ?><div><label for="b-<?= $k ?>"><?= $t ?></label><output for="b-<?= $k ?>"><?= (int) $a[$k] ?>%</output><input id="b-<?= $k ?>" name="bobot_<?= $k ?>" type="range" min="0" max="100" step="5" value="<?= (int) $a[$k] ?>"></div><?php endforeach; ?>
  <div class="bobot-kkm"><label for="kkm">KKM</label><?= info('kkm') ?><input id="kkm" name="kkm" type="number" min="1" max="100" inputmode="numeric" value="<?= (int) $a['kkm'] ?>" required></div>
  <section><output class="galat" aria-live="polite"></output><button class="tb">Simpan</button></section></form></section>
<?php endif; ?>
