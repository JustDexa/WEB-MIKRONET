<?php
/*
 * Ruang belajar: daftar langkah atau nomor soal di kiri, satu hal di tengah, tombol di bawah (lihat js/ruang.js).
 * Wajib: $balik [alamat, teks], $nama (judul di kiri), $judul (judul di tengah), $isi (HTML di tengah).
 * Pilihan: $langkah (dari Modul::langkahTampil) + $aktif (kunci langkah ini) + $sub (HTML di bawah langkah ini);
 *   $ket (teks kecil di kiri), $nomor (HTML nomor soal), $alat (HTML tombol di atas), $form (atribut <form> bila isinya formulir),
 *   $tengah (HTML di antara tombol bawah), $akhir (HTML tombol di layar terakhir), $navigasi (false bila tombolnya ditulis sendiri di $bawah),
 *   $bawah (HTML baris tombol), $kls (kelas tambahan), $laci (HTML panel bantuan).
 */
$langkah ??= []; $aktif ??= ''; $sub ??= ''; $ket ??= ''; $nomor ??= ''; $alat ??= ''; $form ??= null;
$tengah ??= ''; $akhir ??= ''; $navigasi ??= true; $bawah ??= ''; $kls ??= ''; $laci ??= '';
$arti = ['selesai' => 'Selesai', 'kini' => 'Sedang dikerjakan', 'nanti' => 'Belum dikerjakan', 'kunci' => 'Terkunci'];
$ke = array_search($aktif, array_column($langkah, 'kunci'), true);
?>
<div class="ruang<?= $kls ? ' ' . e($kls) : '' ?>">
  <aside class="garis-besar">
    <div class="gb-atas"><a class="balik" href="<?= e(url($balik[0])) ?>"><?= icon('back', 17) ?><?= e($balik[1]) ?></a><h2><?= e($nama) ?></h2>
      <?php if ($langkah): ?><ol class="ruas" aria-hidden="true"><?php foreach ($langkah as $l): ?><li data-s="<?= e($l['tanda']) ?>"></li><?php endforeach; ?></ol><?php elseif ($ket !== ''): ?><p><?= e($ket) ?></p><?php endif; ?></div>
    <?php if ($langkah): ?>
    <ol aria-label="Langkah belajar">
      <?php foreach ($langkah as $l): $ini = $l['kunci'] === $aktif; $buka = $l['tanda'] !== 'kunci'; ?>
        <li data-s="<?= e($l['tanda']) ?>"<?= $l['status'] === 'segera' ? ' data-alasan="' . e($l['judul']) . ' belum tersedia"' : '' ?>><a<?= $buka ? ' href="' . e(url($l['href'])) . '"' : ' aria-disabled="true" tabindex="0"' ?><?= $ini ? ' aria-current="page"' : '' ?>><i role="img" aria-label="<?= e($arti[$l['tanda']]) ?>"></i><span><?= e($l['judul']) ?></span><small><?= e($l['singkat']) ?></small></a><?= $ini ? $sub : '' ?></li>
      <?php endforeach; ?>
    </ol>
    <?php endif; ?>
    <?= $nomor ?>
  </aside>
  <<?= $form !== null ? 'form ' . $form . ' class="meja"' : 'div class="meja"' ?>>
    <?= $form !== null ? csrf_field() : '' ?>
    <header><h1><?= e($judul) ?><?= $ke !== false ? '<span class="sr">, langkah ' . ($ke + 1) . ' dari ' . count($langkah) . '</span>' : '' ?></h1><?= $alat ?><output data-hitung></output></header>
    <main id="isi" class="isi-dalam"><?= View::bagian('partials/flash') ?><?= $isi ?></main>
    <div class="meja-bawah">
      <?php if ($navigasi): ?><button type="button" class="tb tb--garis" data-mundur hidden>Sebelumnya</button><?= $tengah ?><button type="button" class="tb tb--kuning" data-maju hidden>Berikutnya</button><span data-akhir><?= $akhir ?></span><?php else: ?><?= $bawah ?><?php endif; ?>
    </div>
  </<?= $form !== null ? 'form' : 'div' ?>>
</div>
<?= $laci ?>
