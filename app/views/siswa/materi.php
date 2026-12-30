<?php meta('judul', 'Materi');
// PDF.js: pakai salinan lokal bila ada (public/assets/vendor), jika tidak ambil dari CDN cdnjs.
$lokal = is_file(ROOT . '/public/assets/vendor/pdf.min.js') && is_file(ROOT . '/public/assets/vendor/pdf.worker.min.js');
$cdn = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';
$worker = $lokal ? asset('vendor/pdf.worker.min.js') : $cdn . 'pdf.worker.min.js';
meta('skrip', $ada ? [$lokal ? 'vendor/pdf.min.js' : $cdn . 'pdf.min.js', 'js/ruang.js', 'js/pdf-viewer.js'] : ['js/ruang.js']);
$dasar = '/modul/' . $m['id'];
$tuntas = (int) $p['total_halaman'] > 0 && (int) $p['halaman_terakhir'] >= (int) $p['total_halaman'];
$v = $video ?? []; $adaVideo = !empty($v['berkas']) || !empty($v['youtube']) || !empty($v['tautan']);
ob_start(); ?>
<?php if ($adaVideo): ?><button type="button" class="tb tb--garis" data-laci="video"><?= icon('play', 17) ?><span>Video</span></button><?php endif; ?>
<?php if (!empty($bacaan['jalan'])): ?><a class="tb tb--garis" href="<?= e(url($dasar . '/bacaan')) ?>" target="_blank" rel="noopener"><?= icon('book', 17) ?><span>Bahan bacaan</span></a><?php endif; ?>
<?php if ($ada): ?><button type="button" class="tb tb--garis" data-penuh><?= icon('maximize', 17) ?><span>Layar penuh</span></button><?php endif; ?>
<button type="button" class="tb tb--garis" data-laci="alat-belajar"><?= icon('wrench',17) ?><span>Alat bantu</span></button>
<?php $alat = ob_get_clean(); ob_start(); ?>
<?php if (!$ada): ?><section class="layar"><?= sepi('book', 'Materi belum diunggah', 'sepi--besar') ?></section>
<?php else: ?>
<section class="layar pv" id="pv" data-panggung data-pdf="<?= e(url($dasar . '/materi/pdf')) ?>" data-progres="<?= e(url($dasar . '/materi/progres')) ?>" data-mulai="<?= (int) $p['halaman_terakhir'] ?>" data-tuntas="<?= $tuntas ? '1' : '0' ?>" data-worker="<?= e($worker) ?>">
  <div class="pv-area memuat" id="pv-area"><canvas id="pv-kanvas" aria-label="Slide materi"></canvas></div>
  <button type="button" class="tb tb--kaca keluar-penuh" data-keluar-penuh><?= icon('x', 17) ?>Tutup</button>
</section>
<p class="pv-status" id="pv-status" aria-live="polite"></p>
<?php endif; ?>
<?php $isi = ob_get_clean(); ob_start(); ?>
<?php if ($ada): ?><button type="button" class="tb tb--garis" id="pv-prev">Sebelumnya</button><button type="button" class="tb tb--kuning" id="pv-next">Berikutnya</button><?php endif; ?>
<?= View::bagian('partials/lanjut', ['langkah' => $langkah, 'dari' => 'materi', 'tampil' => $tuntas, 'modulHref' => $dasar]) ?>
<?php $bawah = ob_get_clean(); ob_start(); ?>
<?php if ($adaVideo): ?>
<dialog class="laci laci--video" id="video" aria-labelledby="judul-video"><header><h2 id="judul-video">Video penjelasan</h2><button type="button" data-tutup aria-label="Tutup"><?= icon('x', 20) ?></button></header>
  <?php if (!empty($v['berkas'])): ?><video controls preload="none" playsinline<?= !empty($v['poster']) ? ' poster="' . e(asset($v['poster'])) . '"' : '' ?>><source src="<?= e(asset($v['berkas'])) ?>" type="video/mp4">Peramban ini tidak dapat memutar video.</video><?php endif; ?>
  <?php if (!empty($v['youtube'])): ?><iframe src="https://www.youtube-nocookie.com/embed/<?= e($v['youtube']) ?>" title="Video penjelasan" loading="lazy" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe><?php endif; ?>
  <?php if (!empty($v['tautan'])): ?><a class="tb tb--garis" href="<?= e($v['tautan']) ?>" target="_blank" rel="noopener noreferrer">Buka video dari guru</a><?php endif; ?>
</dialog>
<?php endif; ?>
<dialog class="laci" id="alat-belajar" aria-label="Alat bantu"><header><h2>Alat bantu</h2><button type="button" data-tutup aria-label="Tutup"><?= icon('x',20) ?></button></header><?php require __DIR__.'/alat-tautan.php'; ?></dialog>
<?php $laci = ob_get_clean(); ?>
<?= View::bagian('partials/ruang', ['kls' => 'ruang--slide', 'balik' => [$dasar, 'Modul ' . $m['nomor']], 'nama' => $m['judul'], 'langkah' => $langkah, 'aktif' => 'materi', 'judul' => 'Materi',
    'alat' => $alat, 'isi' => $isi, 'navigasi' => false, 'bawah' => $bawah, 'laci' => $laci]) ?>
