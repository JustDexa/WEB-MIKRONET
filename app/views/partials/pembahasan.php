<?php /* Soal pilihan ganda yang sudah dijawab: benar atau salah, jawaban siswa, kunci, dan pembahasan. Variabel: $pg (soal), $jaw ([id => nomor opsi]), $guru opsional (dibaca guru, bukan siswanya), $kumpul opsional (false bila masih draf). */ ?>
<ol class="pg">
  <?php foreach ($pg as $s): $pilih = (string) ($jaw[$s['id']] ?? ''); $ok = $pilih !== '' && (int) $pilih === (int) $s['kunci'];
    $baru = ($kumpul ?? true) && !array_key_exists($s['id'], $jaw); // ditambahkan guru setelah siswa mengumpulkan ?>
    <li class="<?= $baru ? 'baru' : ($ok ? 'benar' : 'salah') ?>"><i role="img" aria-label="<?= $baru ? 'Soal baru' : ($ok ? 'Benar' : 'Salah') ?>"><?= icon($baru ? 'tambah' : ($ok ? 'check' : 'x'), 18) ?></i><span><b><?= e($s['soal']) ?></b>
      <?php if (!$ok): ?><small><?= $baru ? 'Soal baru, tidak dinilai' : ($pilih === '' ? 'Tidak dijawab' : (empty($guru) ? 'Jawaban Anda: ' : 'Jawaban siswa: ') . e($s['opsi'][(int) $pilih] ?? '')) ?></small><?php endif; ?>
      <small class="kunci"><?= e($s['opsi'][(int) $s['kunci']] ?? '') ?></small>
      <?php if (!empty($s['bahas'])): ?><small class="bahas"><?= e($s['bahas']) ?></small><?php endif; ?></span></li>
  <?php endforeach; ?>
</ol>
