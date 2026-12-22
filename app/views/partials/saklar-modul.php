<?php /* Sakelar buka/tutup modul. Variabel: $m. */
$buka = $m['status'] === 'terbit'; ?>
<?= saklar_form('/kelola/modul/' . $m['id'] . '/status', ['status' => $buka ? 'terkunci' : 'terbit'], 'Modul ' . $m['nomor'], $buka, ['Dibuka', $m['status'] === 'segera' ? 'Segera' : 'Ditutup']) ?>
