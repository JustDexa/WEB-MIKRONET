<?php
/* Pesan sekali tampil. Pesan berhasil yang pendek muncul sebentar di bawah layar; galat dan pesan yang perlu dicatat (mis. password sementara) tetap di halaman. */
foreach (ambil_flash() as $f):
    $sebentar = $f['jenis'] === 'sukses' && mb_strlen($f['pesan']) <= 90 && !str_contains($f['pesan'], 'sementara:');
    ?><p class="<?= $sebentar ? 'roti' : 'pesan pesan--' . e($f['jenis']) ?>" role="<?= $f['jenis'] === 'galat' ? 'alert' : 'status' ?>"><?= nl2br(e($f['pesan'])) ?></p><?php
endforeach; ?>
