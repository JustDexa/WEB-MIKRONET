<?php meta('judul', 'Akun');
$ket = match ($pengguna['peran']) { 'siswa' => trim(($kelas['nama'] ?? '') . ($pengguna['nis'] ? ' · NIS ' . $pengguna['nis'] : ''), ' ·'), 'guru' => 'Guru', default => 'Admin' }; ?>
<section class="kartu"><div class="profil"><?= muka($pengguna['nama'], 'muka--besar') ?><span><b><?= e($pengguna['nama']) ?></b><small><?= e($ket) ?><br><?= e($pengguna['email']) ?></small></span></div>
  <ul class="daftar">
    <li><div><?= petak_ikon('moon') ?><span><b>Tampilan gelap</b></span><em><?= str_replace('<button ', '<button type="button" data-tema ', saklar('Tampilan gelap', false, ['Nyala', 'Mati'])) ?></em></div></li>
    <?= baris('lock', 'Ubah kata sandi', '', icon('arrow', 18), '/akun/password') ?>
    <li><form method="post" action="<?= e(url('/keluar')) ?>" class="baris-keluar"><?= csrf_field() ?><button type="submit"><?= petak_ikon('back') ?><span><b>Keluar</b></span></button></form></li>
  </ul></section>
