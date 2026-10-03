<?php meta('judul', 'Ringkasan');
$terbit = count(array_filter($modul, fn($m) => $m['status'] === 'terbit')); ?>
<?= View::bagian('partials/kepala', ['konteks' => 'Pusat kendali', 'judul' => 'Ringkasan MIKRO-NET', 'sub' => 'Jumlah akun, kelas, pengumpulan LKPD, dan status modul saat ini.', 'naik' => true]) ?>
<div class="isi isi--naik">
  <div class="statistik">
    <div class="stat" data-muncul><span class="ikon-kotak ikon-kotak--navy"><?= icon('users', 24) ?></span><div><b data-hitung="<?= (int) $jumlah['siswa'] ?>"><?= (int) $jumlah['siswa'] ?></b><small>siswa</small></div></div>
    <div class="stat" data-muncul><span class="ikon-kotak ikon-kotak--kuning"><?= icon('book', 24) ?></span><div><b data-hitung="<?= (int) $jumlah['guru'] ?>"><?= (int) $jumlah['guru'] ?></b><small>guru</small></div></div>
    <div class="stat" data-muncul><span class="ikon-kotak"><?= icon('grid', 24) ?></span><div><b data-hitung="<?= (int) $jumlah['kelas'] ?>"><?= (int) $jumlah['kelas'] ?></b><small>kelas</small></div></div>
    <div class="stat" data-muncul><span class="ikon-kotak ikon-kotak--hijau"><?= icon('clip', 24) ?></span><div><b data-hitung="<?= (int) $jumlah['lkpd'] ?>"><?= (int) $jumlah['lkpd'] ?></b><small>LKPD dikumpulkan</small></div></div>
  </div>
  <div class="kolom">
    <section class="card" data-muncul>
      <div class="judul-bagian"><h2>Status modul <span class="mini">(<?= $terbit ?> dari <?= count($modul) ?> terbuka)</span></h2><a href="<?= e(url('/kelola/modul')) ?>">Kelola modul</a></div>
      <ul class="jadwal">
        <?php foreach ($modul as $m): ?>
          <li><span class="titik <?= $m['status'] === 'terbit' ? 'titik--aktif' : '' ?>" aria-hidden="true"></span><div><b>Modul <?= (int) $m['nomor'] ?> · <?= e($m['judul']) ?></b><small><?= $m['tanggal'] ? e(hari_id($m['tanggal'], true)) : 'Belum dijadwalkan' ?></small></div><?= lencana($m['status']) ?></li>
        <?php endforeach; ?>
        <?php if (!$modul): ?><li><span></span><div>Belum ada modul. Tambahkan dari Kelola modul.</div></li><?php endif; ?>
      </ul>
    </section>
    <div>
      <section class="card" data-muncul><h2>Kelola</h2>
        <div class="pintasan">
          <a href="<?= e(url('/admin/pengguna')) ?>"><span class="ikon-kotak ikon-kotak--navy"><?= icon('users', 20) ?></span><span>Pengguna<small>Akun guru, reset password</small></span></a>
          <a href="<?= e(url('/admin/kelas')) ?>"><span class="ikon-kotak"><?= icon('grid', 20) ?></span><span>Kelas<small>Kode kelas dan jumlah siswa</small></span></a>
          <a href="<?= e(url('/kelola/modul')) ?>"><span class="ikon-kotak ikon-kotak--kuning"><?= icon('layers', 20) ?></span><span>Modul<small>Jadwal, PDF, game</small></span></a>
          <a href="<?= e(url('/guru/penilaian')) ?>"><span class="ikon-kotak ikon-kotak--hijau"><?= icon('clip', 20) ?></span><span>Penilaian<small>Rekap LKPD per kelas</small></span></a>
        </div>
      </section>
      <section class="card" data-muncul><h2>Akun terbaru</h2>
        <ul class="tugas">
          <?php foreach ($terbaru as $t): ?><li><b><?= e($t['nama']) ?></b><p><?= e(ucfirst($t['peran'])) ?> · dibuat <?= e(hari_id($t['dibuat_pada'], true)) ?></p></li><?php endforeach; ?>
          <?php if (!$terbaru): ?><li><p>Belum ada akun.</p></li><?php endif; ?>
        </ul>
      </section>
    </div>
  </div>
</div>
