<?php meta('judul', $s ? 'Edit soal' : 'Soal baru');
$v = fn($k, $bawaan = '') => (string) ($lama[$k] ?? $bawaan); // nilai mentah; e() dipasang saat dicetak
$opsiAda = $s ? $s['opsi_arr'] : [];
$kunciAda = $s ? chr(65 + (int) $s['kunci']) : 'A';
$aksi = $s ? '/kelola/kuis/soal/' . $s['id'] : '/kelola/kuis/soal'; ?>
<?= View::bagian('partials/kepala', ['konteks' => 'Guru & Admin · Kuis', 'judul' => $s ? 'Edit soal' : 'Soal baru', 'kembali' => ['/kelola/kuis#bank-soal', 'Bank soal']]) ?>
<div class="isi"><div class="card" style="max-width:760px">
  <?php if ($terkunci): ?><p class="flash flash--info" role="note" style="position:static;margin-bottom:18px">Soal ini dipakai kuis yang sudah dikerjakan siswa, jadi hanya bisa dibaca. Reset percobaan siswa di halaman Hasil bila memang perlu mengubahnya.</p><?php endif; ?>
  <form method="post" action="<?= e(url($aksi)) ?>"><?= csrf_field() ?>
    <fieldset <?= $terkunci ? 'disabled' : '' ?> style="border:0;padding:0;margin:0;min-width:0">
      <div class="baris2">
        <div class="field"><label for="modul_nomor">Menguji modul</label><select class="input" id="modul_nomor" name="modul_nomor" required><?php foreach ($nomor as $n): ?><option value="<?= (int) $n ?>" <?= (int) $v('modul_nomor', (string) ($s['modul_nomor'] ?? '')) === (int) $n ? 'selected' : '' ?>><?= $n === 0 ? 'Umum (materi umum jaringan)' : 'Modul ' . (int) $n ?></option><?php endforeach; ?></select></div>
        <div class="field"><label for="untuk">Dipakai di</label><select class="input" id="untuk" name="untuk"><?php foreach (['semua' => 'Pretest dan post-test (disarankan)', 'pre' => 'Pretest saja', 'post' => 'Post-test saja'] as $k => $t): ?><option value="<?= e($k) ?>" <?= $v('untuk', $s['untuk'] ?? 'semua') === $k ? 'selected' : '' ?>><?= e($t) ?></option><?php endforeach; ?></select></div>
      </div>
      <div class="field"><label for="teks">Pertanyaan</label><textarea class="input" id="teks" name="teks" maxlength="1000" required><?= e($v('teks', $s['teks'] ?? '')) ?></textarea></div>
      <fieldset class="field" style="border:0;padding:0;margin:0 0 18px"><legend class="label">Pilihan jawaban dan kunci</legend>
        <?php $lamaOpsi = $lama['opsi'] ?? null; $kunciLama = strtoupper((string) $v('kunci', $kunciAda));
        for ($i = 0; $i < 5; $i++): $h = chr(65 + $i); $isi = is_array($lamaOpsi) ? ($lamaOpsi[$i] ?? '') : ($opsiAda[$i] ?? ''); ?>
          <div class="opsi-isian"><label class="centang centang--radio"><input type="radio" name="kunci" value="<?= $h ?>" <?= $kunciLama === $h ? 'checked' : '' ?> aria-label="Jadikan <?= $h ?> jawaban benar"><span class="huruf" aria-hidden="true"><?= $h ?></span></label>
            <input class="input" name="opsi[]" maxlength="300" value="<?= e($isi) ?>" aria-label="Pilihan <?= $h ?>" <?= $i < 2 ? 'required' : '' ?> placeholder="<?= $i < 2 ? 'Wajib diisi' : 'Opsional' ?>"></div>
        <?php endfor; ?>
        <div class="hint">Isi minimal dua pilihan. Pilih lingkaran di kiri untuk menandai jawaban yang benar. Urutan tampil diacak per siswa, jadi huruf di sini hanya untuk kamu.</div>
      </fieldset>
      <div class="tombol-baris"><button class="btn btn--utama" type="submit">Simpan soal</button><a class="btn btn--garis" href="<?= e(url('/kelola/kuis#bank-soal')) ?>">Batal</a></div>
    </fieldset>
  </form>
  <?php if ($s && !$terkunci): ?>
    <hr style="border:0;border-top:1px solid var(--line);margin:24px 0">
    <form method="post" action="<?= e(url('/kelola/kuis/soal/' . $s['id'] . '/hapus')) ?>" data-konfirmasi="Hapus soal ini? Tindakan ini tidak bisa dibatalkan." data-ya="Hapus soal"><?= csrf_field() ?><button class="btn btn--bahaya btn--kecil" type="submit">Hapus soal ini</button></form>
  <?php endif; ?>
</div></div>
