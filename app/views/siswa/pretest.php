<?php meta('judul', 'Pretest'); ?>
<?= View::bagian('partials/kepala', ['konteks' => 'Modul ' . $m['nomor'] . ' · Langkah 1 dari 5', 'judul' => 'Pretest', 'sub' => 'Isi formulir dulu sebelum membaca materi. Jawab sejujurnya, ini bukan penentu nilai.', 'kembali' => ['/modul/' . $m['id'], 'Modul ' . $m['nomor']], 'jejak' => Modul::langkah($m, Auth::id()), 'aktif' => 'pretest']) ?>
<div class="isi"><div class="card" style="max-width:640px">
  <?php if ($m['pretest_url']): ?>
    <ol style="padding-left:20px;margin-top:0;line-height:1.8"><li>Buka formulir. Formulir terbuka di tab baru.</li><li>Isi sampai selesai dan kirim.</li><li>Kembali ke sini lalu tandai selesai.</li></ol>
    <div class="tombol-baris"><a class="btn btn--utama" target="_blank" rel="noopener noreferrer" href="<?= e($m['pretest_url']) ?>">Buka formulir pretest<span class="sr"> (tab baru)</span></a>
    <?php if ((int) $p['pretest_selesai'] === 1): ?><?= lencana('selesai') ?>
    <?php else: ?><form method="post" action="<?= e(url('/modul/' . $m['id'] . '/pretest')) ?>"><?= csrf_field() ?><button class="btn btn--garis" type="submit">Sudah kuisi, tandai selesai</button></form><?php endif; ?></div>
  <?php else: ?>
    <p style="margin:0">Gurumu belum menautkan formulir pretest untuk modul ini. Coba lagi nanti atau tanyakan ke gurumu.</p>
  <?php endif; ?>
</div></div>
