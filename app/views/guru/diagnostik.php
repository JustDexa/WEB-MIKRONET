<?php meta('judul', 'Kuis diagnostik');
$sudah = array_values(array_filter($baris, fn($r) => $r['hasil'] !== null));
$belum = array_values(array_filter($baris, fn($r) => $r['hasil'] === null));
$hitung = fn(string $k) => count(array_filter($sudah, fn($r) => $r['kategori'] === $k)); ?>
<?= View::bagian('partials/kepala', ['konteks' => 'Ruang guru', 'judul' => 'Kuis diagnostik', 'sub' => 'Bekal awal siswa sebelum materi: siapa yang perlu kartu bantuan dan siapa yang siap tantangan. Tidak masuk nilai modul.', 'naik' => true]) ?>
<div class="isi isi--naik">
  <section class="card" style="margin-bottom:22px"><?= View::bagian('partials/pemilih-guru', ['aksi' => '/guru/diagnostik', 'daftar' => $daftar, 'modul' => $modul, 'kelas' => $kelas, 'm' => $m]) ?></section>
  <?php if ($kelas && $m && !$def): ?>
    <section class="card"><p style="margin:0">Modul ini belum punya soal diagnostik. <a href="<?= e(url('/kelola/modul/' . $m['id'] . '/isi/diagnostik')) ?>">Buat soal</a>.</p></section>
  <?php elseif ($kelas && $m): ?>
    <div class="statistik statistik--4">
      <div class="stat"><span class="ikon-kotak ikon-kotak--hijau"><?= icon('check', 24) ?></span><div><b><?= count($sudah) ?><small style="display:inline;font-size:16px">/<?= count($baris) ?></small></b><small>siswa sudah mengerjakan</small></div></div>
      <div class="stat<?= $hitung('bantuan') ? ' stat--bahaya' : '' ?>"><span class="ikon-kotak ikon-kotak--merah"><?= icon('edit', 24) ?></span><div><b><?= $hitung('bantuan') ?></b><small>perlu kartu bantuan</small></div></div>
      <div class="stat"><span class="ikon-kotak"><?= icon('users', 24) ?></span><div><b><?= $hitung('siap') ?></b><small>siap belajar</small></div></div>
      <div class="stat"><span class="ikon-kotak ikon-kotak--kuning"><?= icon('star', 24) ?></span><div><b><?= $hitung('tantangan') ?></b><small>siap tantangan</small></div></div>
    </div>
    <?php if ($topik): ?><section class="card" style="margin-bottom:16px"><h2>Topik yang paling banyak salah</h2>
      <div class="diag-ringkas"><?php foreach ($topik as $t => $n): ?><span class="lencana lencana--warn"><?= e($t) ?> · <?= (int) $n ?> siswa</span><?php endforeach; ?></div></section><?php endif; ?>
    <?php if ($sudah): ?>
    <div class="judul-bagian"><h2>Hasil per siswa</h2></div>
      <div class="tabel-bungkus" data-muncul><table class="tabel tabel--tumpuk">
        <thead><tr><th scope="col">Siswa</th><th scope="col">Benar</th><th scope="col">Kategori</th><th scope="col">Perlu diulang</th><th scope="col"><span class="sr">Aksi</span></th></tr></thead>
        <tbody><?php foreach ($sudah as $r): $k = Diagnostik::KATEGORI[$r['kategori']]; ?>
          <tr><td class="utama-sel"><b><?= e($r['siswa']['nama']) ?></b> <span class="mini mono"><?= e($r['siswa']['nis']) ?></span></td>
            <td data-label="Benar" class="mono"><?= (int) $r['hasil']['benar'] ?>/<?= (int) $r['hasil']['jumlah_soal'] ?></td>
            <td data-label="Kategori"><span class="lencana lencana--<?= $r['kategori'] === 'bantuan' ? 'bahaya' : ($r['kategori'] === 'tantangan' ? 'ok' : 'blue') ?>"><?= e($k[0]) ?></span></td>
            <td data-label="Perlu diulang" class="mini"><?= e(implode(', ', $r['salah']) ?: '-') ?></td>
            <td class="aksi-sel"><form method="post" action="<?= e(url('/guru/diagnostik/' . $r['hasil']['id'] . '/ulang')) ?>" data-konfirmasi="Hapus jawaban <?= e($r['siswa']['nama']) ?> agar bisa mengerjakan ulang?" data-ya="Buka lagi"><?= csrf_field() ?><button class="btn btn--garis btn--kecil" type="submit">Ulang</button></form></td></tr>
        <?php endforeach; ?></tbody>
      </table></div>
    <?php endif; ?>
    <?php if ($belum): ?><section class="card"><h2>Belum mengerjakan (<?= count($belum) ?>)</h2><p class="mini" style="margin:0"><?= e(implode(', ', array_map(fn($r) => $r['siswa']['nama'], $belum))) ?></p></section><?php endif; ?>
    <?php if (!$baris): ?><section class="card"><p style="margin:0">Belum ada siswa di kelas ini.</p></section><?php endif; ?>
  <?php endif; ?>
</div>
