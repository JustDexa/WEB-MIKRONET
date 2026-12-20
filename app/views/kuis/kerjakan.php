<?php meta('judul', $k['judul']); meta('skrip', ['js/ruang.js', 'js/kuis.js']);
$total = count($soal);
$terjawab = array_intersect_key($p['jawaban_arr'], array_flip(array_column($soal, 'id')));
$alamat = '/kuis/' . $k['jenis'];
// Lanjut dari soal pertama yang belum dijawab.
$mulai = 0;
foreach ($soal as $i => $s) { if (!isset($terjawab[$s['id']])) { $mulai = $i; break; } }
ob_start(); ?>
<?php foreach ($soal as $i => $s): ?><section class="layar"<?= $i === $mulai ? ' data-awal' : '' ?>><fieldset data-wajib><legend><?= nl2br(e($s['teks'])) ?></legend>
  <?php foreach ($s['opsi'] as $n => $o): ?><label class="opsi"><input type="radio" name="j[<?= (int) $s['id'] ?>]" value="<?= (int) $o['nilai'] ?>" data-soal="<?= (int) $s['id'] ?>"<?= isset($terjawab[$s['id']]) && (int) $terjawab[$s['id']] === (int) $o['nilai'] ? ' checked' : '' ?>><i><?= chr(65 + $n) ?></i><span><?= e($o['teks']) ?></span></label><?php endforeach; ?></fieldset></section><?php endforeach; ?>
<span class="sr" id="pengumuman" role="status" aria-live="polite"></span>
<?php $isi = ob_get_clean();
$nomor = '<ul class="nomor">' . implode('', array_map(fn($i) => '<li><button type="button" data-layar="' . $i . '" aria-label="Soal ' . ($i + 1) . '">' . ($i + 1) . '</button></li>', array_keys($soal))) . '</ul>'; ?>
<?= View::bagian('partials/ruang', ['balik' => [$alamat, 'Keluar'], 'nama' => $k['judul'], 'ket' => $total . ' soal', 'nomor' => $nomor, 'judul' => $k['judul'], 'isi' => $isi,
    'form' => 'id="kuis" method="post" action="' . e(url($alamat . '/selesai')) . '" data-jawab="' . e(url($alamat . '/jawab')) . '" data-selesai="' . e(url($alamat . '/selesai')) . '" data-sisa="' . (int) $sisa . '" data-total="' . $total . '"',
    'alat' => '<span class="chip chip--kuning waktu">' . icon('clock', 17) . '<b class="mono" id="waktu" role="timer" aria-live="off">' . sprintf('%02d:%02d', intdiv($sisa, 60), $sisa % 60) . '</b></span>',
    'tengah' => '<span class="status-simpan" id="simpan-status" aria-live="polite"></span>', 'akhir' => '<button type="submit" class="tb tb--kuning" id="kumpul">Kumpulkan</button>']) ?>
