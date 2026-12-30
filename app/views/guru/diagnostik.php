<?php meta('judul', 'Kuis awal'); ?>
<?= View::bagian('partials/analisis', ['bagian' => 'diagnostik', 'daftar' => $daftar, 'kelas' => $kelas, 'modul' => $modul, 'm' => $m]) ?>
<?php if ($kelas && $m && !$def): ?>
  <section class="kartu"><div class="sepi sepi--besar"><?= icon('cari', 28) ?><b>Modul <?= (int) $m['nomor'] ?> belum memiliki kuis awal</b><a class="tb" href="<?= e(url('/kelola/modul/' . $m['id'] . '/isi/diagnostik')) ?>">Buat soal</a></div></section>
<?php elseif ($kelas && $m):
$n = count($baris);
$sudah = count(array_filter($baris, fn($b) => $b['hasil']));
$banyak = fn(string $j): int => count(array_filter($baris, fn($b) => $b['kategori'] === $j));
$soal = count($def['pg'] ?? []);
// Batas tiap kelompok dihitung dari jumlah soal, mengikuti Diagnostik::kategori.
$rentang = ['bantuan' => [], 'siap' => [], 'tantangan' => []];
for ($i = 0; $i <= $soal; $i++) { $rentang[Diagnostik::kategori($i, $soal)][] = $i; }
$teks = fn(string $j): string => !$rentang[$j] ? '' : '<em>' . (count($rentang[$j]) === 1 ? ($j === 'tantangan' ? 'Benar semua' : $rentang[$j][0] . ' benar') : min($rentang[$j]) . ' sampai ' . max($rentang[$j]) . ' benar') . '</em>';
usort($baris, fn($x, $y) => ($x['hasil']['benar'] ?? 99) <=> ($y['hasil']['benar'] ?? 99) ?: strcmp($x['siswa']['nama'], $y['siswa']['nama'])); ?>
<?= kartu_angka([
    ['Mengerjakan', $sudah . '<span>/' . $n . '</span>', 'users', ukur($n ? $sudah / $n * 100 : 0)],
    ['Siap tantangan', (string) $banyak('tantangan'), 'star', $teks('tantangan')],
    ['Siap belajar', (string) $banyak('siap'), 'check', $teks('siap')],
    ['Perlu bantuan' . info('perlu-bantuan'), (string) $banyak('bantuan'), 'book', $teks('bantuan'), 'emas'],
]) ?>
<div class="saring saring--alat"><?= cari_daftar('#tes > li') ?><?= pilah_jenis('#tes > li', ['' => ['Semua'], 'bantuan' => ['Perlu bantuan'], 'siap' => ['Siap belajar'], 'tantangan' => ['Siap tantangan'], 'belum' => ['Belum']]) ?></div>
<div class="dua">
  <section class="kartu"><?php if (!$baris): ?><?= sepi('users', 'Belum ada siswa di kelas ini', 'sepi--besar') ?><?php else: ?><ul class="daftar tes" id="tes" data-hal="10">
    <?php foreach ($baris as $b): $h = $b['hasil']; $nama = $b['siswa']['nama']; ?>
      <li data-jenis="<?= e($b['kategori'] ?? 'belum') ?>"><div><?= muka($nama) ?><span><b><?= e($nama) ?></b><?= $b['salah'] ? '<small>' . e(implode(', ', $b['salah'])) . '</small>' : '' ?></span>
        <?php if ($h): ?><i class="noktah" role="img" aria-label="<?= (int) $h['benar'] ?> dari <?= (int) $h['jumlah_soal'] ?> benar"><?php for ($i = 0; $i < (int) $h['jumlah_soal']; $i++): ?><i<?= $i < (int) $h['benar'] ? ' class="isi"' : '' ?>></i><?php endfor; ?></i><?= chip(['bantuan' => 'Perlu bantuan', 'siap' => 'Siap belajar', 'tantangan' => 'Siap tantangan'][$b['kategori']], ['bantuan' => 'merah', 'siap' => '', 'tantangan' => 'hijau'][$b['kategori']]) ?>
          <form method="post" action="<?= e(url('/guru/diagnostik/' . $h['id'] . '/ulang')) ?>" data-konfirmasi="Beri <?= e($nama) ?> kesempatan mengerjakan ulang? Jawaban lamanya dihapus." data-ya="Beri kesempatan"><?= csrf_field() ?><button class="ikon-tb" aria-label="Beri <?= e($nama) ?> kesempatan ulang" title="Beri kesempatan ulang"><?= icon('balas', 18) ?></button></form>
        <?php else: ?><?= chip('Belum', 'abu') ?><?php endif; ?></div></li>
    <?php endforeach; ?></ul><?php endif; ?></section>
  <section class="kartu"><header><h2>Paling banyak salah</h2></header><?php if ($topik): ?><ul class="skor skor--rapat"><?php foreach ($topik as $t => $v): ?><li><span><b><?= e((string) $t) ?></b></span><strong><?= (int) $v ?> <small>siswa</small></strong><?= batang_capaian($v / max(1, $sudah) * 100, 'merah') ?></li><?php endforeach; ?></ul><?php else: ?><?= sepi('check', $sudah ? 'Tidak ada yang salah' : 'Belum ada siswa yang mengerjakan', 'sepi--besar') ?><?php endif; ?></section>
</div>
<?php endif; ?>
