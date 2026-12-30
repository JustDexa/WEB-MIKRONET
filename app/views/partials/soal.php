<?php
/* Satu soal di ruang belajar. Variabel: $s (soal, opsi, ...), $nama (nama isian), $isi (jawaban tersimpan). */
$pg = !empty($s['opsi']); ?>
<fieldset<?= $pg ? ' data-wajib' : '' ?>>
  <legend><?= nl2br(e($s['soal'])) ?></legend>
  <?php if ($pg): foreach ($s['opsi'] as $j => $o): ?>
    <label class="opsi"><input type="radio" name="<?= e($nama) ?>" value="<?= (int) $j ?>"<?= (string) $isi !== '' && (string) $isi === (string) $j ? ' checked' : '' ?>><i><?= chr(65 + $j) ?></i><span><?= e($o) ?></span></label>
  <?php endforeach; else: ?>
    <textarea rows="7" name="<?= e($nama) ?>" maxlength="5000" aria-label="Jawaban" placeholder="Tulis jawaban Anda"><?= e($isi) ?></textarea>
  <?php endif; ?>
</fieldset>
