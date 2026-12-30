<?php
// Dipakai untuk LKPD (langkah 5) dan untuk soal remidi/pengayaan ($mode = 'remidi' | 'pengayaan', $dasar = alamat dasar, $info = teks penjelasan).
$mode ??= 'lembar'; $label = ['lembar' => 'LKPD', 'remidi' => 'Remidi', 'pengayaan' => 'Pengayaan'][$mode];
$modulHref = '/modul/' . $m['id']; $dasar ??= $modulHref . '/lembar'; $langkahan = $mode === 'lembar';
meta('judul', $label);
$jaw = $lb['jawaban_arr'];
$poin = Lembar::poinPg($def); $pg = $def['pg'] ?? []; $uraian = $def['uraian'] ?? []; $jPg = count($pg);
$catatan = trim((string) $lb['catatan']);
$dasarRuang = ['balik' => $langkahan ? [$modulHref, 'Modul ' . $m['nomor']] : ['/nilai/' . $m['id'], 'Nilai'], 'nama' => $langkahan ? $m['judul'] : $label, 'ket' => $m['judul'], 'judul' => $langkahan ? 'LKPD' : ($def['judul'] ?? $label)]
    + ($langkahan ? ['langkah' => $langkah, 'aktif' => 'lembar'] : []);

if ($terkunci):
    $benar = Lembar::jumlahBenar($def, $jaw);
    $jPg = count(array_filter($pg, fn($s) => array_key_exists($s['id'], $jaw))); // soal yang ditambah setelah siswa mengumpulkan tidak dihitung
    ob_start(); ?>
    <section class="layar kirim"><div class="dua dua--rata"><ul class="skor">
        <?php if ($jPg): ?><li><span><b>Pilihan ganda</b><small><?= $benar ?> dari <?= $jPg ?> benar</small></span><strong><?= (int) $lb['skor_pg'] ?> / <?= $jPg * $poin ?></strong><?= batang((int) $lb['skor_pg'], max(1, $jPg * $poin)) ?></li><?php endif; ?>
        <?php if ($uraian): $maksU = Lembar::maksUntuk($def, $jaw) - $jPg * $poin; $skorU = (int) array_sum($lb['skor_uraian_arr']); ?><li><span><b>Uraian</b><small><?= $lb['nilai'] !== null ? 'Sudah dinilai guru' : 'Menunggu dinilai guru' ?></small></span><strong><?= $lb['nilai'] !== null ? $skorU . ' / ' . $maksU : '–' ?></strong><?= batang($lb['nilai'] !== null ? $skorU : 0, max(1, $maksU)) ?></li><?php endif; ?></ul>
      <div class="akhir"><p>Nilai <?= e($label) ?></p><b><?= $lb['nilai'] !== null ? (int) $lb['nilai'] : '–' ?></b><?= $lb['nilai'] !== null ? chip(kategori_nilai((int) $lb['nilai']), 'hijau') : chip('Menunggu', 'kuning') ?></div></div>
      <?php if ($catatan !== ''): ?><div class="catatan"><?= muka($guru ?: 'Guru') ?><p><b><?= e($guru ?: 'Guru') ?></b><?= nl2br(e($catatan)) ?></p></div><?php endif; ?></section>
    <?php if ($jPg): ?><section class="layar"><h2>Pembahasan</h2><?= View::bagian('partials/pembahasan', ['pg' => $pg, 'jaw' => $jaw]) ?></section><?php endif; ?>
    <?php foreach ($uraian as $i => $s): ?><section class="layar uraian"><h2><?= nl2br(e($s['soal'])) ?></h2>
      <blockquote><?= array_key_exists($s['id'], $jaw) ? nl2br(e($jaw[$s['id']])) : 'Soal ini tidak dinilai karena ditambahkan setelah jawaban dikumpulkan.' ?></blockquote>
      <?php if ($lb['nilai'] !== null): ?><p>Skor <b><?= (int) ($lb['skor_uraian_arr'][$i] ?? 0) ?></b> dari <?= (int) ($s['maks'] ?? 10) ?></p><?php endif; ?>
      <details><summary>Lihat contoh jawaban<?= icon('arrow', 17) ?></summary><p><?= nl2br(e($s['kunci'] ?? '')) ?></p></details></section><?php endforeach; ?>
    <?php echo View::bagian('partials/ruang', $dasarRuang + ['kls' => 'ruang--baca', 'isi' => ob_get_clean(), 'navigasi' => false,
        'bawah' => $langkahan ? View::bagian('partials/lanjut', ['langkah' => $langkah, 'dari' => 'lembar', 'tampil' => true, 'modulHref' => $modulHref]) : '<a class="tb tb--kuning" href="' . e(url('/nilai/' . $m['id'])) . '">Lihat nilai</a>']);
    return;
endif;

if (!empty($ditutup)):
    echo View::bagian('partials/ruang', $dasarRuang + ['isi' => '<section class="layar">' . sepi('lock', 'LKPD sedang ditutup oleh guru', 'sepi--besar') . '</section>', 'navigasi' => false, 'bawah' => '<a class="tb tb--garis" href="' . e(url($modulHref)) . '">Kembali ke modul</a>']);
    return;
endif;

meta('skrip', ['js/ruang.js', 'js/lkpd.js']);
$soal = array_merge($pg, $uraian);
// Lanjut dari soal pertama yang belum dijawab.
$mulai = 0;
foreach ($soal as $i => $s) { if (trim((string) ($jaw[$s['id']] ?? '')) === '') { $mulai = $i; break; } }
ob_start(); ?>
<?php if (!empty($info)): ?><p class="pesan pesan--info"><?= e($info) ?></p><?php endif; ?>
<?php if ($catatan !== ''): ?><p class="pesan pesan--info"><span><b>Catatan guru:</b> <?= e($catatan) ?></span></p><?php endif; ?>
<?php foreach ($soal as $i => $s): ?><section class="layar"<?= $i === $mulai ? ' data-awal' : '' ?>><?= View::bagian('partials/soal', ['s' => $s, 'nama' => 'j[' . $s['id'] . ']', 'isi' => (string) ($jaw[$s['id']] ?? '')]) ?></section><?php endforeach; ?>
<?php $isi = ob_get_clean();
$nomor = '<ul class="nomor">' . implode('', array_map(fn($i) => '<li><button type="button" data-layar="' . $i . '" aria-label="Soal ' . ($i + 1) . '">' . ($i + 1) . '</button></li>', array_keys($soal))) . '</ul>';
$form = 'method="post" action="' . e(url($dasar . '/kumpul')) . '" id="form-lkpd" data-simpan="' . e(url($dasar . '/simpan')) . '" data-lengkap="soal belum dijawab"'; ?>
<?= View::bagian('partials/ruang', $dasarRuang + [$langkahan ? 'sub' : 'nomor' => $nomor, 'form' => $form, 'isi' => $isi, 'tengah' => '<span class="status-simpan" id="status-simpan" aria-live="polite"></span>',
    'akhir' => '<button type="submit" class="tb tb--kuning" data-konfirmasi="Kumpulkan ' . e($label) . ' sekarang? Setelah dikumpulkan, jawaban tidak dapat diubah." data-ya="Kumpulkan">Kumpulkan</button>']) ?>
