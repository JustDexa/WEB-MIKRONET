<?php meta('judul', 'Kuis diagnostik · Modul ' . $m['nomor']);
$huruf = 'abcde';
$jumlah = count($def['pg']);
$lama = is_array($_SESSION['lama'] ?? null) ? $_SESSION['lama'] : [];
hapus_lama(); ?>
<?= View::bagian('partials/kepala', ['konteks' => 'Modul ' . $m['nomor'] . ' · Sebelum mulai', 'judul' => $def['judul'] ?? 'Kuis diagnostik', 'sub' => $def['petunjuk'] ?? 'Lima soal singkat untuk mengecek bekal awalmu. Tidak masuk nilai, jawab jujur tanpa membuka catatan.', 'kembali' => ['/modul/' . $m['id'], 'Modul ' . $m['nomor']]]) ?>
<div class="isi isi--sempit">
<?php if ($hasil): $k = Diagnostik::KATEGORI[$kategori]; $jaw = $hasil['jawaban_arr']; ?>
  <section class="card diagnostik-hasil" style="margin-bottom:16px">
    <h2>Hasil kuis diagnostik</h2>
    <p style="margin:0 0 10px"><span class="nilai-angka<?= $kategori === 'bantuan' ? ' nilai-angka--kurang' : '' ?>"><?= $benar ?>/<?= (int) $hasil['jumlah_soal'] ?></span> benar
      <span class="lencana lencana--<?= e($k[1] === 'bahaya' ? 'bahaya' : ($k[1] === 'sukses' ? 'ok' : 'blue')) ?>"><?= e($k[0]) ?></span></p>
    <p style="margin:0"><?= e($k[2]) ?></p>
    <?php if ($topikSalah): ?><p class="mini" style="margin:10px 0 0">Bagian yang perlu kamu ulang: <b><?= e(implode(', ', $topikSalah)) ?></b>.</p><?php endif; ?>
    <div class="tombol-baris" style="margin-top:14px">
      <a class="btn btn--kuning btn--kecil" href="<?= e(url('/modul/' . $m['id'] . '/materi')) ?>">Lanjut ke Materi</a>
      <?php if ($bacaan && $kategori === 'bantuan'): ?><a class="btn btn--garis btn--kecil" href="<?= e(url('/modul/' . $m['id'] . '/bacaan')) ?>" target="_blank" rel="noopener">Buka bahan bacaan</a><?php endif; ?>
    </div>
  </section>
  <section class="card lkpd-bagian">
    <h2>Pembahasan</h2>
    <?php foreach ($def['pg'] as $s): $pilih = (string) ($jaw[$s['id']] ?? ''); $ok = $pilih !== '' && (int) $pilih === (int) $s['kunci']; ?>
      <div class="butir">
        <span class="label"><?= e($s['soal']) ?></span>
        <ul class="pg-hasil">
          <?php foreach ($s['opsi'] as $j => $o): $kelas = $j === (int) $s['kunci'] ? 'benar' : ($pilih !== '' && (int) $pilih === $j ? 'salah' : ''); ?>
            <li class="<?= $kelas ?>"><b><?= $huruf[$j] ?>.</b> <?= e($o) ?><?= $pilih !== '' && (int) $pilih === $j ? ' <span class="mini">(jawabanmu)</span>' : '' ?></li>
          <?php endforeach; ?>
        </ul>
        <p class="bahas <?= $ok ? 'ok' : 'tidak' ?>"><?= $ok ? '✔ Benar.' : '✘ Kunci: ' . $huruf[(int) $s['kunci']] . '.' ?> <?= e($s['bahas'] ?? '') ?></p>
      </div>
    <?php endforeach; ?>
  </section>
<?php else: ?>
  <form method="post" action="<?= e(url('/modul/' . $m['id'] . '/diagnostik')) ?>" data-konfirmasi="Kirim jawaban? Kuis diagnostik hanya bisa dikerjakan sekali." data-ya="Kirim">
    <?= csrf_field() ?>
    <section class="card lkpd-bagian">
      <h2><?= $jumlah ?> soal · sekitar <?= max(3, $jumlah) ?> menit</h2>
      <p class="mini">Pilih satu jawaban. Hasilnya langsung keluar dan membantu gurumu membagi peran dan bantuan di kelompok.</p>
      <?php foreach ($def['pg'] as $i => $s): $id = $s['id']; $pilih = (string) ($lama[$id] ?? ''); ?>
        <div class="butir">
          <span class="label" id="lbl-<?= e($id) ?>"><?= $i + 1 ?>. <?= e($s['soal']) ?> <span class="wajib" aria-label="wajib">*</span></span>
          <div class="pilihan pilihan--pg" role="radiogroup" aria-labelledby="lbl-<?= e($id) ?>"><?php foreach ($s['opsi'] as $j => $o): ?><label><input type="radio" name="jawab[<?= e($id) ?>]" value="<?= $j ?>" <?= $pilih === (string) $j ? 'checked' : '' ?> required><b><?= $huruf[$j] ?>.</b> <?= e($o) ?></label><?php endforeach; ?></div>
        </div>
      <?php endforeach; ?>
    </section>
    <div class="tombol-baris" style="margin-top:16px"><button class="btn btn--utama" type="submit">Kirim jawaban</button>
      <a class="btn btn--garis" href="<?= e(url('/modul/' . $m['id'])) ?>">Nanti saja</a></div>
  </form>
<?php endif; ?>
</div>
