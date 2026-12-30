<?= View::bagian('partials/bagian-modul', ['bagian' => 'kuis']) ?>
<?php $nama = ['pretest' => 'Pretest', 'posttest' => 'Post-test'];
$perModul = array_count_values(array_map(fn($s) => (int) $s['modul_nomor'], $soal));
uksort($perModul, fn($a, $b) => ($a ?: 999) <=> ($b ?: 999)); // Umum paling akhir
$saring = ['' => ['Semua', '', count($soal)]];
foreach ($perModul as $n => $j) { $saring['m' . $n] = [label_modul($n), '', $j]; } ?>
<ul class="ujian"><?php foreach ($kuis as $jenis => $k): $ke = '/kelola/kuis/' . $k['id'] . '/atur'; $t = $nama[$jenis]; $buka = $k['status'] === 'dibuka'; ?>
  <li><?= gambar_jaringan() ?><header><h2><?= $t ?></h2><?= saklar_form($ke, ['status' => $buka ? 'ditutup' : 'dibuka'], $t, $buka) ?></header>
    <dl><div><dt>Soal</dt><dd><?= (int) $k['jumlah_soal'] ?></dd></div>
      <div><dt>Menit</dt><dd><form method="post" action="<?= e(url($ke)) ?>" data-diam><?= csrf_field() ?><input type="number" name="durasi" min="5" max="180" required value="<?= (int) $k['durasi_menit'] ?>" aria-label="Durasi <?= $t ?> dalam menit"></form></dd></div>
      <div><dt>Selesai</dt><dd><?= (int) $k['selesai'] ?><?= $k['berjalan'] ? '<span> +' . (int) $k['berjalan'] . ' berjalan</span>' : '' ?></dd></div>
      <div><dt>Soal diacak</dt><dd><?= saklar_form($ke, ['acak' => (int) $k['acak'] ? '0' : '1'], 'Acak soal ' . $t, (bool) (int) $k['acak'], ['Ya', 'Tidak']) ?></dd></div></dl>
    <a class="tb tb--kuning" href="<?= e(url('/kelola/kuis/hasil')) ?>">Lihat nilai</a></li><?php endforeach; ?></ul>
<section class="blok" id="bank-soal"><header><h2>Bank soal<?= info('bank-soal') ?></h2><p><a class="tb tb--garis" href="<?= e(url('/kelola/kuis/impor')) ?>">Impor</a><a class="tb" href="<?= e(url('/kelola/kuis/soal/baru')) ?>"><?= icon('tambah', 18) ?>Tambah soal</a></p></header>
  <?php if ($adaContoh): ?><div class="pesan pesan--info pesan--aksi"><span>Sebagian soal masih contoh bawaan.</span><form method="post" action="<?= e(url('/kelola/kuis/hapus-contoh')) ?>" data-konfirmasi="Hapus semua soal contoh? Soal yang Anda buat tetap tersimpan." data-ya="Hapus contoh"><?= csrf_field() ?><button class="tb tb--garis tb--kecil">Hapus soal contoh</button></form></div><?php endif; ?>
  <?php if (!$soal): ?><section class="kartu"><?= sepi('daftar', 'Belum ada soal', 'sepi--besar') ?></section><?php else: ?>
  <?= pilah_jenis('#bank > li', $saring) ?>
  <section class="kartu"><ol class="daftar bank" id="bank" data-hal="10"><?php foreach ($soal as $i => $s): ?><li data-jenis="m<?= (int) $s['modul_nomor'] ?>"><a href="<?= e(url('/kelola/kuis/soal/' . $s['id'])) ?>"><i class="nomor-soal"><?= $i + 1 ?></i><span><b><?= e(mb_strimwidth($s['teks'], 0, 140, '…')) ?></b><small><?= e((string) ($s['opsi_arr'][(int) $s['kunci']] ?? '')) ?></small></span><?= ['pre' => chip('Pretest saja', 'kuning'), 'post' => chip('Post-test saja', 'kuning')][$s['untuk']] ?? '' ?><?= chip(label_modul((int) $s['modul_nomor']), (int) $s['modul_nomor'] ? '' : 'abu') ?><em><?= icon('edit', 17) ?></em></a></li><?php endforeach; ?></ol></section><?php endif; ?></section>
