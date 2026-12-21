<?php
/* Formulir nilai: satu baris per kriteria (angka dan geseran), total langsung terhitung.
   Variabel: $aksi (awalan alamat), $butir ([nama, label, maks, skor|null, min]), $dasar (poin yang sudah pasti), $maks (total poin), $nilai, $catatan, $atas, $bawah (HTML). */ ?>
<section class="kartu"><form class="rubrik" id="rubrik" method="post" action="<?= e(url($aksi . '/nilai')) ?>" data-dasar="<?= (int) $dasar ?>" data-maks="<?= (int) $maks ?>"><?= csrf_field() ?>
  <p><b data-total><?= $nilai ?? '–' ?></b><small>/ 100</small></p>
  <?= $atas ?? '' ?>
  <?php foreach ($butir as $i => [$nama, $label, $mk, $skor, $min]): $id = 'kr' . $i; ?>
    <div class="kriteria"><label for="<?= $id ?>"><?= e($label) ?></label><span><input id="<?= $id ?>" name="<?= e($nama) ?>" type="number" inputmode="numeric" min="<?= (int) $min ?>" max="<?= (int) $mk ?>" step="1" value="<?= $skor !== null ? (int) $skor : '' ?>" required> / <?= (int) $mk ?></span><input type="range" min="<?= (int) $min ?>" max="<?= (int) $mk ?>" value="<?= (int) ($skor ?? $min) ?>" tabindex="-1" aria-hidden="true"></div>
  <?php endforeach; ?>
  <?= $bawah ?? '' ?>
  <div class="isian"><label for="catatan">Catatan untuk siswa</label><textarea id="catatan" name="catatan" rows="2" maxlength="1000"><?= e((string) $catatan) ?></textarea></div>
  <section class="aksi"><button class="tb">Simpan nilai</button><button class="tb tb--garis" formaction="<?= e(url($aksi . '/kembalikan')) ?>" formnovalidate data-konfirmasi="Kembalikan ke siswa? Nilainya dihapus dan siswa bisa mengumpulkan lagi." data-ya="Kembalikan">Kembalikan</button></section></form></section>
