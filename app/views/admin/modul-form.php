<?php meta('judul', 'Modul ' . $m['nomor']); meta('h1', $m['judul']); meta('balik', ['/kelola/modul', 'Modul']); meta('aktif', 'modul'); meta('aksi', View::bagian('partials/saklar-modul', ['m' => $m]));
$n = (int) $m['nomor'];
$ke = '/kelola/modul/' . $m['id'];
$tombol = fn(bool $ada): string => '<span class="ubah">' . icon($ada ? 'edit' : 'tambah', 17) . ($ada ? 'Ubah' : 'Isi') . '</span>';
// Baris satu jenis isi: banyaknya isi, dan kapan terakhir diubah bila bukan lagi isi bawaan.
$isi = function (string $jenis, string $nama, string $ikon) use ($m, $n, $ke, $tombol): string {
    $st = Konten::info($m, $jenis);
    $ket = $st['kosong'] ? ($st['sumber'] === 'db' ? 'Dikosongkan' : 'Belum ada') : Konten::jumlah($jenis, (array) Konten::ambil($n, $jenis)) . ($st['sumber'] === 'db' ? ', diubah ' . tgl_pendek((string) $st['pada']) : '');
    return baris($ikon, $nama, $ket, $tombol(!$st['kosong']), $ke . '/isi/' . $jenis);
};
$slide = Modul::berkasMateri($m);
$adaSlide = $slide['jalan'] !== '' && !$slide['contoh'];
$ppt = is_file(ROOT . '/database/content/materi-p' . $n . '.pptx');
$adaVideo = is_file(ROOT . '/public/assets/video/materi-p' . $n . '.mp4');
// Baris satu berkas PDF: lihat, hapus unggahan, dan ganti. Memilih berkas langsung mengunggahnya.
$berkas = function (string $ikon, string $nama, string $ket, string $lihat, string $unggah, string $kolom, string $hapus = '', string $lain = ''): void { ?>
  <li><div><?= petak_ikon($ikon) ?><span><b><?= e($nama) ?></b><small><?= e($ket) ?></small></span>
    <?php if ($hapus !== ''): ?><form method="post" action="<?= e(url($hapus)) ?>" data-konfirmasi="Hapus <?= e(mb_strtolower($nama)) ?> yang diunggah?" data-ya="Hapus"><?= csrf_field() ?><button class="tb tb--garis tb--kecil">Hapus</button></form><?php endif; ?>
    <?= $lain ?><?php if ($lihat !== ''): ?><a class="tb tb--garis tb--kecil" href="<?= e(url($lihat)) ?>" target="_blank" rel="noopener">Lihat<span class="sr"> <?= e($nama) ?>, tab baru</span></a><?php endif; ?>
    <form method="post" action="<?= e(url($unggah)) ?>" enctype="multipart/form-data" data-langsung><?= csrf_field() ?><label class="tb tb--garis tb--kecil unggah-kecil"><?= icon('upload', 16) ?><span><?= $lihat !== '' ? 'Ganti' : 'Unggah' ?></span><input type="file" name="<?= $kolom ?>" accept="application/pdf,.pdf" required aria-label="Berkas PDF <?= e($nama) ?>"></label><noscript><button class="tb tb--kecil">Kirim</button></noscript></form></div></li>
<?php };
$asal = ['unggah' => 'PDF yang diunggah', 'bawaan' => 'PDF bawaan', '' => 'Belum ada']; ?>
<?= bilah_tab('m', [['Isi', 'layers'], ['Berkas', 'file'], ['Info', 'edit']], 0, 'Modul ' . $n) ?>
<?= buka_panel('m', 0) ?><div class="dua dua--rata">
  <section class="kartu"><header><h2>Langkah belajar</h2></header><ul class="daftar">
    <?= baris('book', 'Materi', $adaSlide ? 'Slide PDF' : 'Belum ada', $tombol($adaSlide), $ke . '#m1') ?>
    <?= baris('game', 'Simulasi', (string) ($m['game_folder'] ?: 'Belum ada'), $tombol((bool) $m['game_folder']), $ke . '/simulasi') ?>
    <?= $isi('praktikum', 'Praktikum', 'wrench') . $isi('lkpd', 'Pengumpulan', 'upload') . $isi('lembar', 'LKPD', 'clip') . $isi('refleksi', 'Refleksi', 'edit') ?></ul></section>
  <section class="kartu"><header><h2>Sebelum dan sesudah<?= info('sebelum-sesudah') ?></h2></header><ul class="daftar"><?= $isi('diagnostik', 'Kuis awal', 'cari') . $isi('remidi', 'Remidi', 'balas') . $isi('pengayaan', 'Pengayaan', 'star') ?></ul></section>
</div></section>
<?= buka_panel('m', 1) ?><section class="kartu"><ul class="daftar berkas">
  <?php $berkas('book', 'Slide materi', $asal[$m['materi_berkas'] && $adaSlide ? 'unggah' : ($adaSlide ? 'bawaan' : '')], $adaSlide ? $ke . '/slide/pdf' : '', $ke . '/materi', 'materi', '', $ppt ? '<a class="tb tb--garis tb--kecil" href="' . e(url($ke . '/slide/pptx')) . '">' . icon('down', 16) . 'PPT</a>' : '');
  foreach (['ajar' => ['lock', 'Modul ajar'], 'bacaan' => ['file', 'Bahan bacaan']] as $j => [$ik, $nama]) {
      $d = Modul::dokumen($m, $j);
      $berkas($ik, $nama, $asal[(string) $d['sumber']] . ($j === 'ajar' ? ', khusus guru' : ''), $d['sumber'] ? $ke . '/dokumen/' . $j : '', $ke . '/dokumen/' . $j, 'berkas', $d['sumber'] === 'unggah' ? $ke . '/dokumen/' . $j . '/hapus' : '');
  } ?>
  <li><div><?= petak_ikon('play') ?><span><b>Video penjelasan</b><small><?= $adaVideo ? 'Video bawaan, bisa ditambah link YouTube' : 'Link YouTube' ?></small></span><form class="sebaris" method="post" action="<?= e(url($ke)) ?>" data-diam><?= csrf_field() ?><input class="masukan" type="url" name="video_url" maxlength="500" placeholder="https://youtu.be/…" aria-label="Link video" value="<?= e((string) ($m['video_url'] ?? '')) ?>"><button class="tb tb--garis tb--kecil">Simpan</button></form></div></li></ul></section></section>
<?= buka_panel('m', 2) ?><div class="tumpuk">
  <section class="kartu"><form method="post" action="<?= e(url($ke)) ?>"><?= csrf_field() ?>
    <div class="isian"><label for="judul">Judul</label><input id="judul" name="judul" value="<?= e($m['judul']) ?>" required maxlength="200"></div>
    <div class="isian"><label for="ringkasan">Ringkasan</label><textarea id="ringkasan" name="ringkasan" rows="2" maxlength="300"><?= e((string) $m['ringkasan']) ?></textarea></div>
    <div class="dua-isian"><div class="isian"><label for="tanggal">Tanggal</label><input id="tanggal" name="tanggal" type="date" value="<?= e((string) $m['tanggal']) ?>"></div>
      <div class="isian"><label for="status">Status</label><?= kotak_pilih('status', 'Status', ['terbit' => 'Dibuka', 'segera' => 'Segera', 'terkunci' => 'Ditutup'], $m['status'], 'id="status"') ?></div></div>
    <div class="isian"><label for="tujuan">Tujuan, satu per baris</label><textarea id="tujuan" name="tujuan" rows="6" maxlength="2000"><?= e((string) $m['tujuan']) ?></textarea></div>
    <button class="tb">Simpan</button></form></section>
  <section class="kartu kartu--sempit"><?php if (KontenController::adaDataSiswa((int) $m['id'])): ?><p class="kunci-hapus"><?= icon('lock', 18) ?>Modul tidak dapat dihapus karena sudah berisi data siswa</p><?php else: ?><form class="sebaris" method="post" action="<?= e(url($ke . '/hapus')) ?>"><?= csrf_field() ?><input class="masukan" name="konfirmasi" inputmode="numeric" autocomplete="off" required pattern="<?= $n ?>" title="Ketik <?= $n ?>" aria-label="Ketik <?= $n ?> untuk menghapus" placeholder="Ketik <?= $n ?> untuk menghapus"><button class="tb tb--bahaya">Hapus modul</button></form><?php endif; ?></section>
</div></section>
