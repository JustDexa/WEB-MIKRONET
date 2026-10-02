<?php meta('judul', $k['judul']); meta('skrip', ['js/kuis.js']);
$total = count($soal);
$terjawab = array_intersect_key($p['jawaban_arr'], array_flip(array_column($soal, 'id')));
$urlJawab = url('/kuis/' . $k['jenis'] . '/jawab'); $urlSelesai = url('/kuis/' . $k['jenis'] . '/selesai'); ?>
<?= View::bagian('partials/kepala', ['konteks' => 'Sedang mengerjakan', 'judul' => $k['judul'], 'sub' => 'Pilih satu jawaban tiap soal. Jawabanmu tersimpan otomatis.']) ?>
<div class="isi">
  <form id="kuis" method="post" action="<?= e($urlSelesai) ?>" data-jawab="<?= e($urlJawab) ?>" data-selesai="<?= e($urlSelesai) ?>" data-sisa="<?= (int) $sisa ?>" data-total="<?= (int) $total ?>">
    <?= csrf_field() ?>
    <div class="kuis-bar" role="region" aria-label="Waktu dan kemajuan">
      <div class="kuis-waktu"><?= icon('clock', 20) ?><span class="mono" id="waktu" role="timer" aria-live="off"><?= sprintf('%02d:%02d', intdiv($sisa, 60), $sisa % 60) ?></span><small>sisa waktu</small></div>
      <div class="kuis-maju"><span id="terjawab-teks"><b><?= count($terjawab) ?></b> dari <?= (int) $total ?> terjawab</span><div class="bar" aria-hidden="true"><i id="terjawab-bar" style="width:<?= $total ? (int) round(count($terjawab) / $total * 100) : 0 ?>%;animation:none"></i></div></div>
      <span class="kuis-status mini" id="simpan-status" role="status" aria-live="polite">Tersimpan otomatis</span>
    </div>
    <div class="sr" id="pengumuman" role="status" aria-live="polite"></div>

    <nav class="navsoal" aria-label="Loncat ke soal">
      <?php foreach ($soal as $i => $s): ?><a href="#soal-<?= (int) $s['id'] ?>" data-nav="<?= (int) $s['id'] ?>"<?= isset($terjawab[$s['id']]) ? ' class="navsoal--isi"' : '' ?>><?= $i + 1 ?><span class="sr"><?= isset($terjawab[$s['id']]) ? ' sudah dijawab' : ' belum dijawab' ?></span></a><?php endforeach; ?>
    </nav>

    <ol class="daftar-soal">
      <?php foreach ($soal as $i => $s): ?>
        <li class="card soal" id="soal-<?= (int) $s['id'] ?>">
          <fieldset>
            <legend><span class="soal-no">Soal <?= $i + 1 ?> dari <?= (int) $total ?></span><span class="soal-teks"><?= nl2br(e($s['teks'])) ?></span></legend>
            <div class="opsi-daftar">
              <?php foreach ($s['opsi'] as $n => $o): $idIn = 'o-' . $s['id'] . '-' . $n; ?>
                <label class="opsi" for="<?= e($idIn) ?>"><input type="radio" id="<?= e($idIn) ?>" name="j[<?= (int) $s['id'] ?>]" value="<?= (int) $o['nilai'] ?>" data-soal="<?= (int) $s['id'] ?>"<?= isset($terjawab[$s['id']]) && (int) $terjawab[$s['id']] === (int) $o['nilai'] ? ' checked' : '' ?>><span class="huruf" aria-hidden="true"><?= chr(65 + $n) ?></span><span class="opsi-teks"><?= e($o['teks']) ?></span></label>
              <?php endforeach; ?>
            </div>
          </fieldset>
        </li>
      <?php endforeach; ?>
    </ol>
    <div class="kuis-kirim card"><div><b>Sudah selesai?</b><p class="mini" style="margin:0">Setelah dikumpulkan, jawaban tidak bisa diubah.</p></div><button class="btn btn--kuning" type="submit" id="kumpul">Kumpulkan jawaban</button></div>
  </form>
</div>
