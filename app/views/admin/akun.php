<?php meta('judul', $u['nama']); meta('balik', ['/admin/pengguna', 'Pengguna']); meta('aktif', 'pengguna');
$ke = '/admin/pengguna/' . $u['id'];
$diri = (int) $u['id'] === (int) $pengguna['id']; ?>
<div class="dua dua--rata">
  <section class="kartu"><form method="post" action="<?= e(url($ke . '/ubah')) ?>"><?= csrf_field() ?>
    <div class="isian"><label for="nama">Nama</label><input id="nama" name="nama" value="<?= e($u['nama']) ?>" required minlength="3" maxlength="100"></div>
    <?php if ($u['peran'] === 'siswa'): ?><div class="isian"><label for="nis">NIS atau nomor absen</label><input class="mono" id="nis" name="nis" value="<?= e((string) $u['nis']) ?>" required maxlength="30"></div><?php endif; ?>
    <button class="tb">Simpan</button></form></section>
  <section class="kartu"><ul class="daftar">
    <?= baris('users', 'Peran', '', e(ucfirst($u['peran']))) ?><?= $u['peran'] !== 'admin' ? baris('grid', 'Kelas', '', e($kelas ? implode(', ', $kelas) : 'Belum ada')) : '' ?><?= baris('chat', 'Email', '', '<span class="surel">' . e($u['email']) . '</span>') ?>
    <?php if (!$diri): ?><li><div><?= petak_ikon('check') ?><span><b>Akun</b></span><em><?= saklar_form($ke . '/aktif', [], 'Akun aktif', (bool) (int) $u['aktif'], ['Aktif', 'Nonaktif']) ?></em></div></li><?php endif; ?></ul>
    <form method="post" action="<?= e(url($ke . '/reset')) ?>" data-konfirmasi="Atur ulang kata sandi <?= e($u['nama']) ?>? Kata sandi lama akan langsung dinonaktifkan." data-ya="Reset"><?= csrf_field() ?><button class="tb tb--garis">Atur ulang kata sandi</button></form></section>
</div>
