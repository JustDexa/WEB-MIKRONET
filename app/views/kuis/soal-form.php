<?php meta('judul', $s ? 'Ubah soal' : 'Soal baru'); meta('balik', ['/kelola/kuis#bank-soal', 'Bank soal']); meta('aktif', 'modul');
$v = fn($k, $bawaan = '') => (string) ($lama[$k] ?? $bawaan); // nilai mentah; e() dipasang saat dicetak
$opsiLama = is_array($lama['opsi'] ?? null) ? $lama['opsi'] : ($s ? $s['opsi_arr'] : []);
$kunci = strtoupper($v('kunci', $s ? chr(65 + (int) $s['kunci']) : 'A'));
$pilihModul = [];
foreach ([...array_filter($nomor), 0] as $n) { $pilihModul[$n] = label_modul($n); } ?>
<?php if ($terkunci): ?><p class="pesan pesan--info">Soal hanya dapat dibaca karena sudah dikerjakan oleh siswa.</p><?php endif; ?>
<section class="kartu"><form class="form-soal" method="post" action="<?= e(url($s ? '/kelola/kuis/soal/' . $s['id'] : '/kelola/kuis/soal')) ?>"><?= csrf_field() ?>
  <div class="dua-isian"><div class="isian"><label for="modul_nomor">Modul</label><?= kotak_pilih('modul_nomor', 'Modul', $pilihModul, (int) $v('modul_nomor', (string) ($s['modul_nomor'] ?? 1)), 'id="modul_nomor"' . ($terkunci ? ' disabled' : '')) ?></div>
    <div class="isian"><label for="untuk">Dipakai di</label><?= kotak_pilih('untuk', 'Dipakai di', ['semua' => 'Pretest dan post-test', 'pre' => 'Pretest saja', 'post' => 'Post-test saja'], $v('untuk', $s['untuk'] ?? 'semua'), 'id="untuk"' . ($terkunci ? ' disabled' : '')) ?></div></div>
  <div class="isian"><label for="teks">Pertanyaan</label><textarea id="teks" name="teks" rows="3" maxlength="1000" required<?= $terkunci ? ' disabled' : '' ?>><?= e($v('teks', $s['teks'] ?? '')) ?></textarea></div>
  <fieldset class="opsi-ubah"<?= $terkunci ? ' disabled' : '' ?>><legend>Pilihan, tandai jawaban yang benar</legend><?php for ($i = 0; $i < 5; $i++): $h = chr(65 + $i); ?>
    <div><label title="Jadikan jawaban benar"><input type="radio" name="kunci" value="<?= $h ?>"<?= $kunci === $h ? ' checked' : '' ?> aria-label="<?= $h ?> jawaban benar"><i><?= $h ?></i></label><input type="text" name="opsi[]" maxlength="300" value="<?= e((string) ($opsiLama[$i] ?? '')) ?>" aria-label="Pilihan <?= $h ?>"<?= $i < 2 ? ' required' : ' placeholder="Boleh kosong"' ?>></div><?php endfor; ?></fieldset>
  <?php if (!$terkunci): ?><section class="aksi-form"><button class="tb">Simpan</button><?php if ($s): ?><button class="tb tb--garis" formaction="<?= e(url('/kelola/kuis/soal/' . $s['id'] . '/hapus')) ?>" formnovalidate data-konfirmasi="Hapus soal ini?" data-ya="Hapus">Hapus</button><?php endif; ?></section><?php endif; ?></form></section>
