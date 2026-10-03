<?php meta('judul', 'Modul');
$terbuka = count(array_filter($baris, fn($b) => $b['m']['status'] === 'terbit')); ?>
<?= View::bagian('partials/kepala', ['konteks' => 'Belajar', 'judul' => 'Modul', 'sub' => count($baris) . ' modul, ' . $terbuka . ' sudah dibuka. Modul lain dibuka gurumu sesuai jadwal pertemuan.']) ?>
<div class="isi">
  <div class="grid-modul">
  <?php foreach ($baris as $b): $m = $b['m']; $buka = $m['status'] === 'terbit'; $tag = $buka ? 'a' : 'div'; ?>
    <<?= $tag ?> class="mcard mcard--<?= e($m['status']) ?><?= $m['status'] === 'terkunci' ? ' mcard--kunci' : '' ?>"<?= $buka ? ' href="' . e(url('/modul/' . $m['id'])) . '"' : '' ?> data-muncul>
      <?php if ($buka): ?><div class="jar"><?= jaringan() ?></div><?php endif; ?>
      <div class="atas">
        <span class="ikon-kotak"><?= icon($m['status'] === 'terkunci' ? 'lock' : ($m['ikon'] ?: 'book'), 24) ?></span>
        <?= $m['tanggal'] && $m['status'] !== 'terkunci' ? '<span class="lencana ' . ($buka ? 'lencana--ok' : 'lencana--blue') . '">' . e(hari_id($m['tanggal'])) . '</span>' : lencana($m['status']) ?>
      </div>
      <div><span class="nomor">Modul <?= (int) $m['nomor'] ?></span><h3><?= e($m['judul']) ?></h3></div>
      <?php if ($m['ringkasan']): ?><p><?= e($m['ringkasan']) ?></p><?php endif; ?>
      <div class="bawah">
        <?php if ($buka): ?>
          <div class="bar" aria-hidden="true"><i style="width:<?= (int) $b['persen'] ?>%"></i></div>
          <span class="mini"><?= (int) $b['persen'] ?>% selesai · <span class="lanjut-teks"><?= (int) $b['persen'] >= 100 ? 'Buka lagi' : ((int) $b['persen'] > 0 ? 'Lanjutkan' : 'Mulai') ?></span></span>
        <?php elseif ($m['status'] === 'segera'): ?><span class="mini">Dibuka sesuai jadwal pertemuan</span>
        <?php else: ?><span class="mini">Belum dibuka guru</span><?php endif; ?>
      </div>
    </<?= $tag ?>>
  <?php endforeach; ?>
  </div>
  <?php if (!$baris): ?><div class="card"><h2>Belum ada modul</h2><p style="margin:0">Guru atau admin menambahkannya dari menu Modul.</p></div><?php endif; ?>
</div>
