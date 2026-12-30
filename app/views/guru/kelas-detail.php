<?php meta('judul', $k['nama']); meta('aktif', 'kelas'); meta('balik', [$pengguna['peran'] === 'admin' ? '/admin/kelas' : '/guru/kelas', 'Kelas']);
$ke = '/guru/kelas/' . $k['id'];
$n = count($baris);
$pendek = ['materi' => ['Materi', 'book'], 'simulasi' => ['Simulasi', 'game'], 'praktikum' => ['Praktikum', 'wrench'], 'lkpd' => ['Pengumpulan', 'upload'], 'lembar' => ['LKPD', 'clip'], 'refleksi' => ['Refleksi', 'edit']];
// Angka di kotak: skor simulasi, nilai praktik, nilai LKPD.
$skor = fn(array $r, string $l) => match ($l) {
    'simulasi' => $r['progres']['game_skor'] !== null ? min(100, (int) round((int) $r['progres']['game_skor'] / max(1, (int) ($r['progres']['game_skor_maks'] ?: 100)) * 100)) : null,
    'lkpd' => $r['lkpd']['nilai'] ?? null, 'lembar' => $r['lembar']['nilai'] ?? null, default => null,
};
usort($baris, fn($x, $y) => $x['persen'] <=> $y['persen'] ?: strcmp($x['siswa']['nama'], $y['siswa']['nama']));
$saya = (int) $pengguna['id'];
$bolehHapus = (int) $k['guru_id'] === $saya || $pengguna['peran'] === 'admin';
$sudahAda = array_map('intval', array_column($guruKelas, 'id'));
$calon = array_filter($guruSemua, fn($g) => !in_array((int) $g['id'], $sudahAda, true)); ?>
<?= bilah_tab('kl', [['Kemajuan', 'chart'], ['Siswa', 'users', count($anggota)], ['Guru dan kode', 'salin']], 0, $k['nama']) ?>
<?= buka_panel('kl', 0) ?>
  <?php if (!$m): ?><section class="kartu"><?= sepi('book', 'Belum ada modul yang dibuka', 'sepi--besar') ?></section><?php else: ?>
  <div class="saring saring--alat">
    <form method="get" action="<?= e(url($ke)) ?>" data-kunci data-langsung><?php $ops = []; foreach (array_reverse($modul) as $x) { $ops[$x['id']] = 'Modul ' . $x['nomor']; } ?><?= kotak_pilih('m', 'Modul', $ops, $m['id']) ?><?= info('kemajuan') ?></form>
    <?= cari_daftar('#maju tbody tr') ?>
    <?php if ($adaLembar): ?><div class="lkpd-buka"><b>LKPD<?= info('lkpd-kelas') ?></b><?= saklar_form('/guru/lkpd-akses', ['kelas_id' => $k['id'], 'modul_id' => $m['id'], 'buka' => $lkpdBuka ? '0' : '1', 'kembali' => $ke . '?m=' . $m['id']], 'LKPD Modul ' . $m['nomor'] . ' ' . $k['nama'], $lkpdBuka) ?></div><?php endif; ?>
  </div>
  <ol class="tangga"><?php foreach ($pendek as $l => [$nama, $ik]): $s = count(array_filter($baris, fn($r) => ($r['langkah'][$l] ?? '') === 'selesai')); ?><li><?= icon($ik, 22) ?><small><?= $nama ?></small><b><?= $s ?><span>/<?= $n ?></span></b><?= ukur($n ? $s / $n * 100 : 0) ?></li><?php endforeach; ?></ol>
  <section class="kartu kartu--tabel"><?php if (!$baris): ?><?= sepi('users', 'Belum ada siswa. Bagikan kode ' . $k['kode'], 'sepi--besar') ?><?php else: ?><table class="tabel tabel--maju" id="maju"><thead><tr><th scope="col">Nama</th><?php foreach ($pendek as [$nama]): ?><th scope="col"><?= $nama ?></th><?php endforeach; ?><th scope="col">Selesai</th></tr></thead><tbody data-hal="10">
    <?php foreach ($baris as $r): ?><tr><td><span><?= muka($r['siswa']['nama']) ?><b><?= e($r['siswa']['nama']) ?></b></span></td>
      <?php foreach ($pendek as $l => [$nama]): $st = $r['langkah'][$l] ?? 'belum'; $x = $st === 'selesai' ? $skor($r, $l) : null; ?><td><?php if ($x !== null): ?><i class="kotak kotak--skor" title="<?= $nama ?> <?= (int) $x ?>"><?= (int) $x ?></i><?php else: ?><i class="kotak<?= $st === 'selesai' ? ' kotak--ok' : ($st === 'berjalan' ? ' kotak--kini' : '') ?>" role="img" aria-label="<?= $nama ?> <?= $st === 'selesai' ? 'selesai' : ($st === 'berjalan' ? 'dikerjakan' : 'belum') ?>"></i><?php endif; ?></td><?php endforeach; ?>
      <td><?= (int) $r['persen'] ?>%</td></tr><?php endforeach; ?></tbody></table><?php endif; ?></section>
  <?php endif; ?>
</section>
<?= buka_panel('kl', 1) ?>
  <?php if (!$anggota): ?><section class="kartu"><?= sepi('users', 'Belum ada siswa. Bagikan kode ' . $k['kode'], 'sepi--besar') ?></section><?php else: ?>
  <div class="saring saring--alat"><?= cari_daftar('#anggota > li', 'Cari nama atau NIS') ?></div>
  <section class="kartu"><ul class="daftar" id="anggota" data-hal="10"><?php foreach ($anggota as $a): ?><li><div><?= muka($a['nama']) ?><span><b><?= e($a['nama']) ?></b><small class="mono"><?= e((string) $a['nis']) ?></small></span>
    <form method="post" action="<?= e(url($ke . '/keluarkan')) ?>" data-konfirmasi="Keluarkan <?= e($a['nama']) ?> dari kelas ini?" data-ya="Keluarkan"><?= csrf_field() ?><input type="hidden" name="siswa_id" value="<?= (int) $a['id'] ?>"><button class="tb tb--garis tb--kecil">Keluarkan<span class="sr"> <?= e($a['nama']) ?></span></button></form></div></li><?php endforeach; ?></ul></section>
  <?php endif; ?>
</section>
<?= buka_panel('kl', 2) ?>
  <div class="dua dua--rata">
    <section class="kode-kelas"><?= gambar_jaringan() ?><small>Kode kelas<?= info('kode-kelas') ?></small><b class="mono" id="kode-kelas"><?= e($k['kode']) ?></b>
      <div><button type="button" class="tb tb--kuning" data-kode="<?= e($k['kode']) ?>"><?= icon('salin', 18) ?>Salin</button><form method="post" action="<?= e(url($ke . '/kode')) ?>" data-konfirmasi="Buat kode baru? Kode lama tidak dapat dipakai mendaftar lagi." data-ya="Buat kode baru"><?= csrf_field() ?><button class="tb tb--kaca">Buat kode baru</button></form></div></section>
    <section class="kartu"><header><h2>Guru pengajar</h2></header><ul class="daftar"><?php foreach ($guruKelas as $g): $diri = (int) $g['id'] === $saya; ?><li><div><?= muka($g['nama']) ?><span><b><?= e($g['nama']) ?></b><small><?= (int) $g['pembuat'] ? 'Pembuat kelas' : 'Guru pengajar' ?></small></span>
        <?php if (!(int) $g['pembuat'] && ($bolehHapus || $diri)): ?><form method="post" action="<?= e(url($ke . '/guru/hapus')) ?>" data-konfirmasi="<?= $diri ? 'Berhenti mengajar ' . e($k['nama']) . '?' : 'Hapus ' . e($g['nama']) . ' dari kelas ini?' ?>" data-ya="<?= $diri ? 'Berhenti' : 'Hapus' ?>"><?= csrf_field() ?><input type="hidden" name="guru_id" value="<?= (int) $g['id'] ?>"><button class="tb tb--garis tb--kecil"><?= $diri ? 'Berhenti mengajar' : 'Hapus' ?></button></form><?php endif; ?></div></li><?php endforeach; ?></ul>
      <?php if ($calon): ?><form class="sebaris" method="post" action="<?= e(url($ke . '/guru')) ?>"><?= csrf_field() ?><select class="pilih" name="guru_id" aria-label="Tambah guru" required><option value="">Pilih guru</option><?php foreach ($calon as $g): ?><option value="<?= (int) $g['id'] ?>"><?= e($g['nama']) ?> (<?= e($g['email']) ?>)</option><?php endforeach; ?></select><button class="tb">Tambah</button></form><?php endif; ?></section>
  </div>
</section>
