<?php meta('judul', 'Pengumpulan');
$dasar = '/modul/' . $m['id'];
$jaw = $pg['jawaban_arr'];
$bersih = fn(string $t) => preg_replace('/^[A-Z]\. /', '', $t);
$bagian = array_values(array_filter($def['bagian'] ?? [], fn($b) => !empty($b['butir'])));
$nBukti = 0; $adaBukti = 0;
foreach (Lkpd::butir($def) as $b) { if ($b['jenis'] === 'berkas') { $nBukti++; $adaBukti += !empty($berkas[$b['id']]) ? 1 : 0; } }
$catatan = trim((string) $pg['catatan']);
$keterangan = fn(array $f) => '<a href="' . e(url('/lkpd/berkas/' . $f['id'])) . '" target="_blank" rel="noopener">' . e($f['nama_asli']) . '</a><small>' . e(ukuran_berkas((int) $f['ukuran'])) . '</small>';
$gambarPertama = function (array $daftar): string {
    foreach ($daftar as $f) { if (str_starts_with($f['mime'], 'image/')) { return ' style="background-image:url(\'' . e(url('/lkpd/berkas/' . $f['id'])) . '\')"'; } }
    return '';
};

if ($terkunci):
    // Sudah dikumpulkan: satu halaman ringkas berisi nilai dan semua jawaban.
    ob_start(); ?>
    <section class="layar kirim"><div class="dua dua--rata"><div><span class="centang"><?= icon('check', 24) ?></span><h2>Hasil praktikum sudah dikumpulkan</h2><p><?= $pg['dikumpulkan_pada'] ? e(hari_id($pg['dikumpulkan_pada'], true)) . ', ' . date('H.i', strtotime($pg['dikumpulkan_pada'])) : '' ?></p></div>
      <div class="akhir"><?php if ($pg['nilai'] !== null): ?><p>Nilai</p><b><?= (int) $pg['nilai'] ?></b><?= chip(kategori_nilai((int) $pg['nilai']), 'hijau') ?><?php else: ?><p>Nilai</p><b>–</b><?= chip('Menunggu dinilai guru', 'kuning') ?><?php endif; ?></div></div>
      <?php if ($catatan !== ''): ?><div class="catatan"><?= muka($guru ?: 'Guru') ?><p><b><?= e($guru ?: 'Guru') ?></b><?= nl2br(e($catatan)) ?></p></div><?php endif; ?></section>
    <?php foreach ($bagian as $b): ?><section class="layar"><h2><?= e($bersih($b['judul'] ?? '')) ?></h2><dl class="jawab-refleksi">
      <?php foreach ($b['butir'] as $x): ?><div><dt><?= e($x['label']) ?></dt><dd><?php if ($x['jenis'] === 'berkas'): ?><?php if (empty($berkas[$x['id']])): ?>–<?php else: ?><ul class="berkasku"><?php foreach ($berkas[$x['id']] as $f): ?><li data-berkas="<?= (int) $f['id'] ?>"><?= $keterangan($f) ?></li><?php endforeach; ?></ul><?php endif; ?><?php else: ?><?= nl2br(e(trim((string) ($jaw[$x['id']] ?? '')) ?: '–')) ?><?php endif; ?></dd></div><?php endforeach; ?></dl></section><?php endforeach; ?>
    <?php echo View::bagian('partials/ruang', ['kls' => 'ruang--baca', 'balik' => [$dasar, 'Modul ' . $m['nomor']], 'nama' => $m['judul'], 'langkah' => $langkah, 'aktif' => 'lkpd', 'judul' => 'Pengumpulan', 'isi' => ob_get_clean(),
        'navigasi' => false, 'bawah' => View::bagian('partials/lanjut', ['langkah' => $langkah, 'dari' => 'lkpd', 'tampil' => true, 'modulHref' => $dasar])]);
    return;
endif;

meta('skrip', ['js/ruang.js', 'js/lkpd.js']);
ob_start(); ?>
<?php if ($catatan !== ''): ?><p class="pesan pesan--info"><span><b>Catatan guru:</b> <?= e($catatan) ?></span></p><?php endif; ?>
<?php foreach ($bagian as $b): ?>
<section class="layar"><h2><?= e($bersih($b['judul'] ?? '')) ?></h2><?php if (!empty($b['petunjuk'])): ?><p class="nota"><?= e($b['petunjuk']) ?></p><?php endif; ?>
  <ul class="bukti">
  <?php foreach ($b['butir'] as $x): $id = $x['id']; $isiB = (string) ($jaw[$id] ?? ''); $wajib = ($x['wajib'] ?? true) !== false; $bebas = $wajib ? '' : ' data-bebas'; $ket = $wajib ? (string) ($x['petunjuk'] ?? '') : 'Boleh dikosongkan'; ?>
    <?php if ($x['jenis'] === 'berkas'): $maks = (int) ($x['maks_berkas'] ?? 3); $punya = $berkas[$id] ?? []; $n = count($punya); $rsc = preg_match('/\.rsc|export/i', (string) $x['label']); $foto = preg_match('/^(foto|screenshot|tangkapan|bukti)/i', (string) $x['label']); ?>
      <li class="butir-berkas<?= $n ? ' ada' : '' ?>"<?= $wajib ? ' data-wajib-berkas' : '' ?>><label data-maks="<?= $maks ?>"><input type="file" data-unggah-butir="<?= e($id) ?>" accept=".jpg,.jpeg,.png,.webp,.pdf,.pkt,.zip,.rsc"<?= $n >= $maks ? ' disabled' : '' ?>><i<?= $gambarPertama($punya) ?>><?= icon($foto ? 'camera' : ($rsc ? 'file' : 'upload'), 24) ?></i><b><?= e($x['label']) ?><small><?= e($ket !== '' ? $ket : ($foto ? 'Foto atau PDF' : 'Foto, PDF, .pkt, .zip, atau .rsc') . ', maks. 20 MB') ?></small></b><span><?= $n === 0 ? 'Pilih berkas' : ($n >= $maks ? 'Sudah' : 'Tambah') ?></span></label>
        <ul class="berkasku" data-daftar="<?= e($id) ?>"><?php foreach ($punya as $f): ?><li data-berkas="<?= (int) $f['id'] ?>"><?= $keterangan($f) ?><button type="button" data-hapus-berkas="<?= (int) $f['id'] ?>" aria-label="Hapus <?= e($f['nama_asli']) ?>">×</button></li><?php endforeach; ?></ul></li>
    <?php elseif ($x['jenis'] === 'pilihan'): ?>
      <li><fieldset<?= $wajib ? ' data-wajib' : '' ?>><legend><?= e($x['label']) ?></legend><?php if ($ket !== ''): ?><small><?= e($ket) ?></small><?php endif; ?>
        <?php foreach ($x['opsi'] as $j => $o): ?><label class="opsi"><input type="radio" name="j[<?= e($id) ?>]" value="<?= e($o) ?>"<?= $isiB === $o ? ' checked' : '' ?>><i><?= chr(65 + $j) ?></i><span><?= e($o) ?></span></label><?php endforeach; ?></fieldset></li>
    <?php else: ?>
      <li class="isian"><label for="b-<?= e($id) ?>"><?= e($x['label']) ?></label><?php if ($ket !== ''): ?><small id="k-<?= e($id) ?>"><?= e($ket) ?></small><?php endif; ?>
        <?php if ($x['jenis'] === 'paragraf'): ?><textarea rows="4" id="b-<?= e($id) ?>" name="j[<?= e($id) ?>]" maxlength="5000"<?= $bebas ?>><?= e($isiB) ?></textarea>
        <?php else: ?><input type="text" id="b-<?= e($id) ?>" name="j[<?= e($id) ?>]" value="<?= e($isiB) ?>" maxlength="500" autocomplete="off"<?= $x['jenis'] === 'angka' ? ' inputmode="decimal"' : '' ?><?= $bebas ?>><?php endif; ?></li>
    <?php endif; ?>
  <?php endforeach; ?></ul></section>
<?php endforeach; ?>
<?php $isi = ob_get_clean();
$sub = '<ul class="sub">' . implode('', array_map(fn($b, $i) => '<li><button type="button" data-layar="' . $i . '">' . e($bersih($b['judul'] ?? '')) . '</button></li>', $bagian, array_keys($bagian))) . '</ul>';
$form = 'method="post" action="' . e(url($dasar . '/lkpd/kumpul')) . '" id="form-lkpd" data-simpan="' . e(url($dasar . '/lkpd/simpan')) . '" data-unggah="' . e(url($dasar . '/lkpd/berkas')) . '" data-hapus="' . e(url('/lkpd/berkas/')) . '" data-lengkap="bagian belum lengkap"'; ?>
<?= View::bagian('partials/ruang', ['balik' => [$dasar, 'Modul ' . $m['nomor']], 'nama' => $m['judul'], 'langkah' => $langkah, 'aktif' => 'lkpd', 'sub' => $sub, 'judul' => 'Pengumpulan', 'form' => $form,
    'alat' => $nBukti ? '<span class="chip" data-bukti><b>' . $adaBukti . '</b>&nbsp;dari ' . $nBukti . ' bukti</span>' : '', 'isi' => $isi, 'tengah' => '<span class="status-simpan" id="status-simpan" aria-live="polite"></span>',
    'akhir' => '<button type="submit" class="tb tb--kuning" data-konfirmasi="Kumpulkan sekarang? Setelah dikumpulkan, jawaban dan berkas tidak dapat diubah." data-ya="Kumpulkan">Kumpulkan</button>']) ?>
