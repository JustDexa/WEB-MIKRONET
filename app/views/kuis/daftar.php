<?php meta('judul', 'Kuis');
$nomor = array_map(fn($m) => (int) $m['nomor'], array_filter($modul, fn($m) => (int) $m['nomor'] <= 4));
$cakupan = 'Modul 1 sampai 4 dan materi umum jaringan'; ?>
<?= View::bagian('partials/kepala', ['konteks' => 'Pretest dan post-test', 'judul' => 'Kuis', 'sub' => 'Dua kuis yang sama-sama menguji ' . $cakupan . '. Selisih nilainya menunjukkan seberapa jauh kamu berkembang.', 'naik' => true]) ?>
<div class="isi isi--naik">
  <div class="kuis-daftar">
    <?php foreach ($ringkas as $jenis => $x): $k = $x['kuis'];
        $teksAksi = match ($x['status']) { 'selesai' => 'Lihat hasil', 'berjalan' => 'Lanjutkan', 'siap' => 'Buka kuis', default => 'Lihat info' }; ?>
      <section class="card kuis-kartu" data-muncul aria-labelledby="k-<?= e($jenis) ?>">
        <div class="kuis-kartu-atas">
          <span class="ikon-kotak <?= $jenis === 'pretest' ? '' : 'ikon-kotak--kuning' ?>"><?= icon('edit', 24) ?></span>
          <?= $x['status'] === 'selesai' ? lencana('selesai') : lencana($x['status']) ?>
        </div>
        <h2 id="k-<?= e($jenis) ?>"><?= e($k['judul']) ?></h2>
        <p class="mini"><?= $jenis === 'pretest' ? 'Cek pengetahuan awalmu sebelum belajar. Tidak apa-apa kalau belum tahu.' : 'Dikerjakan setelah semua modul selesai, lalu dibandingkan dengan pretest.' ?></p>
        <?php if ($x['status'] === 'selesai'): ?><p class="skor-mini"><b class="mono"><?= (int) $x['skor'] ?></b><span class="mini"> dari 100</span></p><?php endif; ?>
        <dl class="kuis-meta"><div><dt>Waktu</dt><dd><?= (int) $k['durasi_menit'] ?> menit</dd></div><div><dt>Soal</dt><dd><?= Kuis::jumlahSoal($jenis) ?></dd></div></dl>
        <a class="btn <?= $x['status'] === 'siap' || $x['status'] === 'berjalan' ? 'btn--kuning' : 'btn--garis' ?>" href="<?= e(url('/kuis/' . $jenis)) ?>"><?= e($teksAksi) ?><span class="sr">: <?= e($k['judul']) ?></span></a>
      </section>
    <?php endforeach; ?>
    <?php if (!$ringkas): ?><section class="card"><h2>Kuis belum disiapkan</h2><p style="margin:0">Gurumu belum membuat pretest dan post-test.</p></section><?php endif; ?>
  </div>
</div>
