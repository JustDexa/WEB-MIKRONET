<?php
/* Pengingat pretest. Variabel: $pre (hasil Kuis::ringkasanSiswa()['pretest'] atau null). Tampil hanya bila pretest sudah dibuka guru dan siswa belum selesai. */
if (!empty($pre) && in_array($pre['status'], ['siap', 'berjalan'], true)):
    $jalan = $pre['status'] === 'berjalan'; ?>
<aside class="ingat" role="status">
  <span class="ingat-ikon" aria-hidden="true"><?= icon('edit', 24) ?></span>
  <div>
    <b><?= $jalan ? 'Pretest-mu belum selesai' : 'Kamu belum mengerjakan pretest' ?></b>
    <p><?= $jalan ? 'Waktunya masih berjalan. Selesaikan sekarang sebelum habis.' : 'Kerjakan dulu sebelum belajar, supaya kemajuanmu bisa diukur. Santai saja, nilainya tidak memengaruhi rapor.' ?></p>
  </div>
  <a class="btn btn--kuning" href="<?= e(url('/kuis/pretest')) ?>"><?= $jalan ? 'Lanjutkan pretest' : 'Kerjakan pretest di sini' ?></a>
</aside>
<?php endif; ?>
