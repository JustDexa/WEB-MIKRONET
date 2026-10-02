<?php meta('judul', 'Hasil ' . $k['judul']);
$skor = (int) $p['skor'];
$pesan = $skor >= 80 ? 'Kerja bagus. Pemahamanmu sudah kuat.' : ($skor >= 60 ? 'Sudah cukup baik. Ulangi bagian yang masih terasa goyah.' : 'Masih banyak ruang untuk tumbuh. Baca lagi materinya, lalu tanyakan bagian yang membingungkan ke gurumu.');
if ($k['jenis'] === 'pretest') { $pesan = 'Ini titik awalmu. Nilai pretest bukan penentu apa pun, hanya patokan untuk melihat kemajuanmu nanti.'; } ?>
<?= View::bagian('partials/kepala', ['konteks' => 'Hasil', 'judul' => $k['judul'], 'kembali' => ['/kuis', 'Semua kuis']]) ?>
<div class="isi"><div class="kolom">
  <section class="card" data-muncul>
    <span class="label-kecil">Skormu</span>
    <p class="skor-besar"><b class="mono"><?= $skor ?></b><small>dari 100 · <?= (int) $p['benar'] ?> benar dari <?= (int) $p['total'] ?> soal</small></p>
    <p><?= e($pesan) ?></p>
    <h2 style="margin-top:22px">Per modul</h2>
    <ul class="per-modul">
      <?php foreach ($p['per_modul_arr'] as $m => [$bn, $tt]): $pc = $tt ? (int) round($bn / $tt * 100) : 0; ?>
        <li><span><?= e(label_modul((int) $m)) ?></span><div class="bar" aria-hidden="true"><i style="width:<?= $pc ?>%"></i></div><b class="mono"><?= (int) $bn ?>/<?= (int) $tt ?></b><span class="sr"> benar</span></li>
      <?php endforeach; ?>
    </ul>
    <p class="hint">Kunci jawaban tidak ditampilkan supaya soal tetap adil untuk teman sekelasmu. Tanyakan gurumu kalau ingin membahasnya.</p>
  </section>
  <div>
    <section class="card" data-muncul>
      <h2>Kemajuanmu</h2>
      <dl class="kuis-meta kuis-meta--besar">
        <div><dt>Pretest</dt><dd class="mono"><?= $pre !== null ? (int) $pre : '–' ?></dd></div>
        <div><dt>Post-test</dt><dd class="mono"><?= $post !== null ? (int) $post : '–' ?></dd></div>
      </dl>
      <?php if ($g !== null): ?><p class="mini" style="margin:12px 0 0">Peningkatanmu: <b><?= e(Kuis::kategoriNgain($g)) ?></b> <span class="mono">(N-gain <?= number_format($g, 2, ',', '') ?>)</span></p>
      <?php elseif ($pre !== null && $post !== null): ?><p class="mini" style="margin:12px 0 0">Pretestmu sudah sempurna, jadi tidak ada ruang naik untuk dihitung.</p>
      <?php else: ?><p class="mini" style="margin:12px 0 0">Peningkatan dihitung setelah pretest dan post-test selesai dua-duanya.</p><?php endif; ?>
    </section>
    <a class="btn btn--utama btn--penuh" href="<?= e(url('/siswa')) ?>">Kembali ke beranda</a>
  </div>
</div></div>
