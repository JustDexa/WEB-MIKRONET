<?php meta('judul', 'Penilaian'); meta('info', 'penilaian'); meta('aktif', $pengguna['peran'] === 'admin' ? 'beranda' : 'penilaian');
$jml = fn(string $j): int => count(array_filter($antre, fn($a) => $a['jenis'] === $j));
// Status tiap siswa: ada yang menunggu nilai, semuanya sudah dinilai, atau belum mengumpulkan.
$status = function (array $r) use ($adaLembar): string {
    $praktik = ($r['status'] ?? '') === 'dikumpulkan';
    $lembar = ($r['lembar_status'] ?? '') === 'dikumpulkan';
    if (($praktik && $r['nilai'] === null) || ($lembar && $r['lembar_nilai'] === null)) {
        return 'perlu';
    }
    return $praktik && (!$adaLembar || $lembar) ? 'selesai' : 'belum';
};
$st = [];
foreach ($rekap as $i => $r) { $st[$i] = $status($r); }
$n = fn(string $s): int => count(array_keys($st, $s, true));
$tab = $semua ? 1 : 0;
$petakPraktik = fn(array $r): string => ($r['status'] ?? '') !== 'dikumpulkan' ? '<span class="nilai-petak nilai-petak--kosong">Praktik <b>–</b></span>'
    : '<a class="nilai-petak' . ($r['nilai'] === null ? ' nilai-petak--tunggu' : '') . '" href="' . e(url('/guru/penilaian/' . $r['pengumpulan_id'])) . '">Praktik <b>' . ($r['nilai'] ?? 'nilai') . '</b></a>';
$petakLembar = fn(array $r): string => ($r['lembar_status'] ?? '') !== 'dikumpulkan' ? '<span class="nilai-petak nilai-petak--kosong">LKPD <b>–</b></span>'
    : '<a class="nilai-petak' . ($r['lembar_nilai'] === null ? ' nilai-petak--tunggu' : '') . '" href="' . e(url('/guru/lkpd/' . $r['lembar_id'])) . '">LKPD <b>' . ($r['lembar_nilai'] ?? 'nilai') . '</b></a>'; ?>
<?php if (!$daftar): ?><?= View::bagian('partials/belum-ada-kelas') ?><?php else: ?>
<?= bilah_tab('nl', [['Perlu dinilai', 'clock', count($antre)], ['Semua siswa', 'users']], $tab, 'Penilaian') ?>
<?= buka_panel('nl', 0, $tab) ?>
  <?php if (!$antre): ?><section class="kartu"><?= sepi('check', 'Semua tugas sudah dinilai', 'sepi--besar') ?></section><?php else: ?>
  <div class="saring saring--alat"><?= cari_daftar('#antre > li') ?><?= pilah_jenis('#antre > li', ['' => ['Semua', '', count($antre)], 'praktik' => ['Praktik', 'wrench', $jml('Praktik')], 'lkpd' => ['LKPD', 'clip', $jml('LKPD')]] + ($jml('Remidi') ? ['remidi' => ['Remidi', 'balas', $jml('Remidi')]] : []) + ($jml('Pengayaan') ? ['pengayaan' => ['Pengayaan', 'star', $jml('Pengayaan')]] : [])) ?></div>
  <section class="kartu"><ul class="daftar" id="antre" data-hal="10"><?php foreach ($antre as $a): ?><?= View::bagian('partials/baris-antre', ['a' => $a]) ?><?php endforeach; ?></ul></section><?php endif; ?>
</section>
<?= buka_panel('nl', 1, $tab) ?>
  <?= View::bagian('partials/pilih-kelas', ['aksi' => '/guru/penilaian', 'daftar' => $daftar, 'kelas' => $kelas, 'modul' => $modul, 'm' => $m]) ?>
  <div class="saring saring--alat"><?= cari_daftar('#semua-nilai > li') ?><?= pilah_jenis('#semua-nilai > li', ['' => ['Semua', '', count($rekap)], 'perlu' => ['Perlu dinilai', '', $n('perlu')], 'selesai' => ['Sudah dinilai', '', $n('selesai')], 'belum' => ['Belum kumpul', '', $n('belum')]]) ?></div>
  <?php if (!$lkpdBuka && $adaLembar): ?><p class="pesan pesan--info">LKPD ditutup untuk <?= e($kelas['nama']) ?>. <a href="<?= e(url('/guru/kelas/' . $kelas['id'] . '?m=' . $m['id'])) ?>">Buka di halaman kelas</a></p><?php endif; ?>
  <section class="kartu"><?php if (!$rekap): ?><?= sepi('users', 'Belum ada siswa di kelas ini', 'sepi--besar') ?><?php else: ?><ul class="daftar" id="semua-nilai" data-hal="10">
    <?php foreach ($rekap as $i => $r): ?><li data-jenis="<?= $st[$i] ?>"><div><?= muka($r['nama']) ?><span><b><?= e($r['nama']) ?></b><small class="mono"><?= e((string) $r['nis']) ?></small></span><p class="nilai-dua"><?= $petakPraktik($r) ?><?= $adaLembar ? $petakLembar($r) : '' ?></p></div></li><?php endforeach; ?></ul><?php endif; ?></section>
</section>
<?php endif; ?>
