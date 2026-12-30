<?php meta('judul', 'Refleksi'); meta('skrip', ['js/ruang.js']);
$dasar = '/modul/' . $m['id'];
$v = fn(string $k) => (string) ($jawab[$k] ?? '');
$bisa = array_map('intval', (array) ($jawab['bisa'] ?? []));
$pendek = [1 => 'Belum', 2 => 'Sedikit', 3 => 'Lumayan', 4 => 'Paham', 5 => 'Dapat menjelaskan kepada teman'];
$tulis = fn(string $nama, string $tanya, string $isi, string $contoh, int $maks, bool $bebas = false, string $bawah = '') => '<section class="layar"><fieldset><legend>' . e($tanya) . '</legend><textarea rows="6" name="' . $nama . '" maxlength="' . $maks . '" aria-label="' . e($tanya) . '" placeholder="' . e($contoh) . '"' . ($bebas ? ' data-bebas' : '') . '>' . e($isi) . '</textarea></fieldset>' . $bawah . '</section>';
$balasan = is_array($jawab['jawab'] ?? null) ? '<div class="catatan">' . muka((string) $jawab['jawab']['guru'], 'muka--guru') . '<p><b>' . e((string) $jawab['jawab']['guru']) . '</b>' . nl2br(e((string) $jawab['jawab']['isi'])) . '</p></div>' : '';
ob_start(); ?>
<section class="layar"><fieldset data-wajib><legend>Bagaimana tingkat pemahaman Anda saat ini?</legend><div class="paham">
  <?php foreach (Modul::SKALA_PAHAM as $n => $teks): ?><label title="<?= e($teks) ?>"><input type="radio" name="paham" value="<?= $n ?>"<?= (int) $v('paham') === $n ? ' checked' : '' ?>><span><i style="--n:<?= $n ?>"></i><?= e($pendek[$n]) ?></span></label><?php endforeach; ?></div></fieldset></section>
<?php if ($tujuan): ?><section class="layar"><fieldset><legend>Pilih keterampilan yang sudah dikuasai</legend>
  <?php foreach ($tujuan as $i => $t): ?><label class="cek"><input type="checkbox" name="bisa[]" value="<?= (int) $i ?>"<?= in_array($i, $bisa, true) ? ' checked' : '' ?>><span><?= e($t) ?></span></label><?php endforeach; ?></fieldset></section><?php endif; ?>
<?php foreach ($khusus as $i => $q): ?><?= $tulis('khusus[' . (int) $i . ']', (string) $q, (string) ($jawab['khusus'][$i] ?? ''), 'Gunakan bahasa sendiri', 2000) ?><?php endforeach; ?>
<?= $tulis('penting', 'Hal terpenting yang dipelajari', $v('penting'), 'Contoh: Saya mempelajari cara menguji koneksi dua komputer dengan ping.', 2000) ?>
<?= $tulis('bingung', 'Bagian yang masih membingungkan', $v('bingung'), 'Jika tidak ada, tulis "tidak ada"', 2000) ?>
<?= $tulis('tanya', 'Pertanyaan untuk guru', $v('tanya'), 'Boleh dikosongkan', 1000, true, $balasan) ?>
<?php $isi = ob_get_clean(); ?>
<?= View::bagian('partials/ruang', ['balik' => [$dasar, 'Modul ' . $m['nomor']], 'nama' => $m['judul'], 'langkah' => $langkah, 'aktif' => 'refleksi', 'judul' => 'Refleksi',
    'form' => 'method="post" action="' . e(url($dasar . '/refleksi')) . '" data-lengkap="belum dijawab"', 'isi' => $isi, 'akhir' => '<button type="submit" class="tb tb--kuning">' . ($sudah ? 'Simpan perubahan' : 'Selesaikan modul') . '</button>']) ?>
