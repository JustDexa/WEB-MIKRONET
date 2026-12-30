<?php meta('judul', 'Beranda'); meta('h1', 'Halo, ' . (preg_split('/\s+/u', trim($pengguna['nama']))[0] ?? ''));
$kini = $tugas['kini'];
$langkahKini = $kini ? array_values(array_filter($kini['langkah'], fn($l) => $l['tanda'] === 'kini'))[0] ?? null : null; ?>
<div class="dua dua--sama">
  <?php if ($kini): $m = $kini['m']; ?>
  <a class="lanjut" href="<?= e(url($langkahKini['href'] ?? '/modul/' . $m['id'])) ?>"><?= gambar_jaringan() ?><?= sampul((int) $m['nomor'], 'fetchpriority="high"') ?><div><small>Lanjut belajar</small><h2><?= e($m['judul']) ?></h2>
    <p><?= $langkahKini ? e($langkahKini['judul'] . ', ' . lcfirst($langkahKini['singkat'])) : $kini['selesai'] . ' dari ' . $kini['total'] . ' langkah' ?></p>
    <ol class="ruas" aria-hidden="true"><?php foreach ($kini['langkah'] as $l): ?><li data-s="<?= e($l['tanda']) ?>"></li><?php endforeach; ?></ol>
    <span class="tb tb--kuning"><?= $kini['selesai'] || ($langkahKini['status'] ?? '') === 'berjalan' ? 'Lanjutkan' : 'Mulai belajar' ?></span></div></a>
  <?php else: ?>
  <a class="lanjut" href="<?= e(url($adaModul ? '/nilai' : '/modul')) ?>"><?= gambar_jaringan() ?><img src="<?= e(asset($adaModul ? 'img/bimo-hebat.svg' : 'img/bimo-kaget.svg')) ?>" alt="" width="976" height="552" class="bimo"><div><small>Modul</small><h2><?= $adaModul ? 'Semua modul selesai' : 'Belum ada modul yang dibuka' ?></h2><p><?= $adaModul ? 'Rincian hasil belajar tersedia di halaman Nilai.' : 'Modul akan tersedia setelah dibuka oleh guru.' ?></p><span class="tb tb--kuning"><?= $adaModul ? 'Lihat nilai' : 'Lihat daftar modul' ?></span></div></a>
  <?php endif; ?>
  <section class="kartu"><header><h2>Tugas</h2><a href="<?= e(url('/tugas')) ?>">Semua</a></header>
    <?php if ($tugas['jumlah']): ?>
    <ul class="daftar">
      <?php foreach (array_slice($tugas['khusus'], 0, 3) as $t): ?><?= baris($t['ikon'], $t['judul'], $t['ket'], chip($t['aksi'], 'kuning'), $t['href']) ?><?php endforeach; ?>
      <?php foreach (array_slice($tugas['tugas'], 0, 4 - min(3, count($tugas['khusus']))) as $l): $kunci = $l['tanda'] === 'kunci'; ?>
        <li data-s="<?= e($l['tanda']) ?>"><a <?= $kunci ? 'aria-disabled="true" tabindex="0"' : 'href="' . e(url($l['href'])) . '"' ?>><?= petak_ikon($l['ikon']) ?><span><b><?= e($l['judul']) ?></b><small>Modul <?= (int) $kini['m']['nomor'] ?>, <?= e(lcfirst($l['singkat'])) ?></small></span><em><?= icon($kunci ? 'lock' : 'arrow', 18) ?></em></a></li>
      <?php endforeach; ?>
    </ul>
    <?php else: ?><?= sepi('check', 'Semua tugas beres') ?><?php endif; ?>
  </section>
</div>
<section class="terbaru">
  <div><h2>Diskusi terbaru</h2><?php if ($diskusi): ?><a href="<?= e(url('/diskusi')) ?>">Semua</a><?php endif; ?></div>
  <?php if (!$diskusi): ?>
  <section class="kartu ajakan-diskusi">
    <?= petak_ikon('chat', 'petak-ikon--emas') ?>
    <div>
      <h3>Belum ada diskusi</h3>
      <p>Ajukan pertanyaan tentang materi atau langkah praktikum kepada guru dan teman sekelas.</p>
    </div>
    <a class="tb" href="<?= e(url('/diskusi?tulis=1#tulis')) ?>"><?= icon('edit', 18) ?>Tulis pertanyaan</a>
  </section>
  <?php else: ?>
  <ul>
    <?php foreach ($diskusi as $t): $b = $cuplikan[$t['id']] ?? null; ?>
      <li><a class="obrolan" href="<?= e(url('/diskusi/' . $t['id'])) ?>"><span class="poster"><?= $t['modul_nomor'] ? sampul((int) $t['modul_nomor'], 'loading="lazy"') : gambar_jaringan() ?><span class="poster-isi"><small><?= $t['modul_nomor'] ? 'Modul ' . (int) $t['modul_nomor'] : 'Umum' ?></small><b><?= e($t['judul']) ?></b></span></span>
        <?php if ($b): ?><span class="obrolan-balas obrolan-balas--<?= $b['peran'] === 'siswa' ? 'teman' : 'guru' ?>"><?= muka($b['nama'], 'muka--kecil') ?><span><b><?= e($b['nama']) ?></b><?= e(mb_strimwidth($b['isi'], 0, 140, '…')) ?></span></span>
        <?php else: ?><span class="obrolan-balas obrolan-balas--kosong"><span><b>Belum dijawab</b><?= (int) $t['jumlah_ikut'] ? (int) $t['jumlah_ikut'] . ' orang mengikuti pertanyaan ini' : 'Tulis tanggapan untuk pertanyaan ini.' ?></span><em>Jawab<?= icon('arrow', 18) ?></em></span><?php endif; ?></a></li>
    <?php endforeach; ?>
  </ul>
  <?php endif; ?>
</section>
