<?php $nama = Konten::JENIS[$jenis]['nama']; $ke = '/kelola/modul/' . $m['id'] . '/isi/' . $jenis;
meta('judul', $nama . ' Modul ' . $m['nomor']); meta('h1', $nama); meta('balik', ['/kelola/modul/' . $m['id'], 'Modul ' . $m['nomor']]); meta('aktif', 'modul'); meta('skrip', ['js/editor-konten.js']);
meta('aksi', '<small id="editor-status" aria-live="polite"></small><button type="button" class="tb" id="btn-simpan-isi">Simpan</button>');
$terkunci = !empty($kunci['terkumpul']);
$awal = $jenis !== 'refleksi';
$kapan = fn(?string $t): string => e(tgl_pendek((string) $t) . ', ' . str_replace(':', '.', substr((string) $t, 11, 5))); ?>
<div class="pesan pesan--galat" id="editor-galat" role="alert" hidden></div>
<?php if ($terkunci): ?><p class="pesan pesan--info">Sudah dikerjakan siswa, jadi kunci jawaban dan skor yang lama tidak bisa diubah.</p><?php endif; ?>
<?= bilah_tab('i', [['Isi', 'daftar'], ...($awal ? [['Pengantar', 'book']] : []), ['Riwayat', 'clock']], 0, $nama) ?>
<?= buka_panel('i', 0) ?><div id="editor" class="tumpuk" data-jenis="<?= e($jenis) ?>" data-simpan="<?= e(url($ke)) ?>" data-unggah="<?= e(url('/kelola/modul/' . $m['id'] . '/gambar')) ?>" data-folder="<?= e(url('/assets/praktikum/p' . (int) $m['nomor'])) ?>" data-csrf="<?= e(Csrf::token()) ?>"></div></section>
<?php if ($awal): ?><?= buka_panel('i', 1) ?><div id="pengantar" class="tumpuk"></div></section><?php endif; ?>
<?= buka_panel('i', $awal ? 2 : 1) ?><section class="kartu"><ul class="daftar" data-hal="10">
  <?php if ($info['sumber'] === 'db'): ?><li><div><?= petak_ikon('edit') ?><span><b><?= e($info['oleh'] ?? 'Akun terhapus') ?></b><small><?= $kapan($info['pada']) ?></small></span><?= chip('Dipakai sekarang', 'hijau') ?></div></li><?php endif; ?>
  <?php foreach ($riwayat as $r): ?><li><div><?= petak_ikon('clock') ?><span><b><?= $r['nama'] === null ? 'Isi bawaan' : e($r['nama']) ?></b><?php if ($r['nama'] !== null): ?><small><?= $kapan($r['diubah_pada']) ?></small><?php endif; ?></span>
    <form method="post" action="<?= e(url($ke . '/pulihkan/' . $r['id'])) ?>" data-konfirmasi="Pulihkan versi ini? Isi sekarang tetap tersimpan di riwayat." data-ya="Pulihkan"><?= csrf_field() ?><button class="tb tb--garis tb--kecil">Pulihkan</button></form></div></li><?php endforeach; ?>
  <?php if (!$riwayat && $info['sumber'] !== 'db'): ?><li><div><?= petak_ikon('clock') ?><span><b>Belum ada versi lama</b></span></div></li><?php endif; ?>
  <?php if (!$terkunci && !$info['kosong']): ?><li><div><?= petak_ikon('x') ?><span><b>Kosongkan isi</b></span><form method="post" action="<?= e(url($ke . '/kosongkan')) ?>" data-konfirmasi="Kosongkan <?= e($nama) ?> Modul <?= (int) $m['nomor'] ?>? Siswa tidak melihat bagian ini sampai diisi lagi." data-ya="Kosongkan"><?= csrf_field() ?><button class="tb tb--garis tb--kecil">Kosongkan</button></form></div></li><?php endif; ?></ul></section></section>
<template id="ikon"><?php foreach (['arrow' => 18, 'edit' => 17, 'tambah' => 18, 'camera' => 17, 'lock' => 16, 'x' => 17, 'clock' => 19, 'target' => 19, 'wrench' => 19, 'book' => 19, 'network' => 19, 'balas' => 19, 'star' => 19, 'file' => 19] as $ik => $u): ?><i data-i="<?= $ik ?>"><?= icon($ik, $u) ?></i><?php endforeach; ?></template>
<script type="application/json" id="data-isi"><?= json_encode($dataIsi, JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP) ?></script>
<script type="application/json" id="data-kunci"><?= json_encode(['kunci' => (object) $kunci, 'asli' => $dataIsi, 'gambar' => $gambar], JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP) ?></script>
