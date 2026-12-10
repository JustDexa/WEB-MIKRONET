<?php meta('judul', 'Beranda');
$nama = explode(' ', trim($pengguna['nama']))[0];
$jumlahTerbit = count(array_filter($semua, fn($m) => $m['status'] === 'terbit'));
$sisa = $lanjut ? array_values(array_filter($lanjut['langkah'], fn($l) => $l['status'] !== 'selesai' && $l['status'] !== 'segera')) : [];
$langkahBerikut = $sisa[0] ?? null; ?>
<?= View::bagian('partials/kepala', ['konteks' => $kelas ? 'Kelas ' . $kelas['nama'] : 'Siswa', 'judul' => 'Halo, ' . $nama, 'sub' => 'Ini ringkasan belajarmu. Lanjutkan dari langkah yang ditandai kuning.', 'naik' => true]) ?>
<div class="isi isi--naik">
  <?= View::bagian('partials/ingat-pretest', ['pre' => $kuis['pretest'] ?? null]) ?>
  <?php if ($lanjut): $mod = $lanjut['modul']; ?>
    <section class="berikut" aria-labelledby="judul-berikut">
      <?= cincin($lanjut['selesai'], count($lanjut['langkah']), 116) ?>
      <div>
        <span class="label-kecil">Lanjutkan belajar · Modul <?= (int) $mod['nomor'] ?></span>
        <h2 id="judul-berikut"><?= e($mod['judul']) ?></h2>
        <p class="ket"><?= $langkahBerikut ? 'Berikutnya: ' . e($langkahBerikut['judul']) . ' (' . e($langkahBerikut['ket']) . ').' : 'Langkah yang tersisa belum dibuka gurumu.' ?></p>
        <?= View::bagian('partials/jejak', ['langkah' => $lanjut['langkah'], 'berikut' => $langkahBerikut['kunci'] ?? '']) ?>
        <div class="tombol-baris">
          <?php if ($langkahBerikut): ?><a class="btn btn--kuning" href="<?= e(url($langkahBerikut['href'])) ?>">Lanjut ke <?= e($langkahBerikut['judul']) ?></a><?php endif; ?>
          <a class="btn btn--garis" href="<?= e(url('/modul/' . $mod['id'])) ?>">Buka Modul <?= (int) $mod['nomor'] ?></a>
        </div>
      </div>
    </section>
  <?php elseif ($jumlahTerbit > 0): ?>
    <section class="berikut berikut--kosong">
      <div><span class="label-kecil">Semua beres</span><h2>Semua langkah di modul yang terbuka sudah selesai</h2>
      <p class="ket">Modul berikutnya dibuka gurumu sesuai jadwal pertemuan.</p>
      <div class="tombol-baris"><a class="btn btn--utama" href="<?= e(url('/nilai')) ?>">Lihat nilai</a></div></div>
    </section>
  <?php else: ?>
    <section class="berikut berikut--kosong">
      <div><span class="label-kecil">Belum mulai</span><h2>Belum ada modul yang dibuka</h2>
      <p class="ket" style="margin:0">Gurumu membuka modul sesuai jadwal pertemuan. Jadwalnya ada di bawah.</p></div>
    </section>
  <?php endif; ?>

  <div class="statistik statistik--3">
    <div class="stat" data-muncul><span class="ikon-kotak"><?= icon('grid', 24) ?></span><div><b><span data-hitung="<?= (int) $dimulai ?>"><?= (int) $dimulai ?></span> / <?= (int) $jumlahTerbit ?></b><small>modul dimulai</small></div></div>
    <div class="stat" data-muncul><span class="ikon-kotak ikon-kotak--kuning"><?= icon('clip', 24) ?></span><div><b><span data-hitung="<?= (int) $lkpdKumpul ?>"><?= (int) $lkpdKumpul ?></span> / <?= (int) $lkpdTotal ?></b><small>praktikum dikumpulkan</small></div></div>
    <div class="stat" data-muncul><span class="ikon-kotak ikon-kotak--hijau"><?= icon('cal', 24) ?></span><div><b><?= $depan ? e(tgl_pendek($depan['tanggal'])) : '–' ?></b><small><?= $depan ? 'pertemuan berikutnya (P' . (int) $depan['nomor'] . ')' : 'belum ada pertemuan terjadwal' ?></small></div></div>
  </div>

  <div class="kolom">
    <section class="card" data-muncul aria-labelledby="judul-jadwal">
      <div class="judul-bagian"><h2 id="judul-jadwal">Jadwal pertemuan</h2><a href="<?= e(url('/modul')) ?>">Semua modul</a></div>
      <ul class="jadwal">
        <?php foreach (array_slice($semua, 0, 4) as $m): ?>
          <li><span class="titik <?= $m['status'] === 'terbit' ? 'titik--aktif' : '' ?>" aria-hidden="true"></span>
            <div><b>P<?= (int) $m['nomor'] ?> · <?= e($m['judul']) ?></b><small><?= $m['tanggal'] ? e(hari_id($m['tanggal'], true)) : 'Belum dijadwalkan' ?></small></div>
            <?= lencana($m['status'] === 'terbit' ? 'berlangsung' : ($m['status'] === 'terkunci' ? 'terkunci' : 'segera')) ?></li>
        <?php endforeach; ?>
        <?php if (!$semua): ?><li><span></span><div>Jadwal belum diisi oleh guru.</div></li><?php endif; ?>
      </ul>
    </section>
    <div>
      <section class="card" data-muncul aria-labelledby="judul-tugas">
        <h2 id="judul-tugas" style="display:flex;gap:12px;align-items:center;font-size:20px;margin-bottom:14px"><span class="ikon-kotak ikon-kotak--kuning" style="width:40px;height:40px;border-radius:12px"><?= icon('clip', 20) ?></span>Tugas untukmu</h2>
        <ul class="tugas">
          <?php foreach ($tugas as $t): ?>
            <li><b><?= e($t['judul']) ?></b><p><?= e($t['ket']) ?> · <a href="<?= e(url($t['href'])) ?>"><?= isset($t['aksi']) ? e($t['aksi']) : 'Kerjakan di Modul ' . (int) $t['modul'] ?></a></p></li>
          <?php endforeach; ?>
          <?php if (!$tugas): ?><li><b>Tidak ada tugas tertunda</b><p>Pengumpulan dan kuis yang terbuka sudah kamu kerjakan.</p></li><?php endif; ?>
        </ul>
      </section>
      <?php if ($kuis): ?>
      <section class="card" data-muncul aria-labelledby="judul-kuis">
        <div class="judul-bagian"><h2 id="judul-kuis" style="font-size:19px">Pretest dan post-test</h2><a href="<?= e(url('/kuis')) ?>">Buka</a></div>
        <ul class="tugas">
          <?php foreach ($kuis as $jenis => $x): ?>
            <li><b><?= $jenis === 'pretest' ? 'Pretest' : 'Post-test' ?></b><p><?= $x['status'] === 'selesai' ? 'Skormu ' . (int) $x['skor'] . ' dari 100' : e(['berjalan' => 'Sedang dikerjakan', 'siap' => 'Sudah dibuka gurumu', 'ditutup' => 'Ditutup', 'belum' => 'Belum dibuka'][$x['status']] ?? '') ?></p></li>
          <?php endforeach; ?>
        </ul>
      </section>
      <?php endif; ?>
      <section class="card info-biru" data-muncul>
        <b>Pertemuan 3 dan 4</b>
        <p>Dikumpulkan lewat aplikasi MIKRO-NET di HP. Foto tiap langkah praktikum langsung masuk ke gurumu.</p>
      </section>
      <section class="card" data-muncul>
        <h2 style="font-size:19px;margin-bottom:6px">Alat bantu</h2>
        <a class="alat-tautan" href="<?= e(url('/alat/subnet')) ?>"><?= icon('wrench', 20) ?>Kalkulator IP dan subnetting</a>
      </section>
      <?php if ($apk = AplikasiController::apk()): ?>
      <section class="card info-biru unduh-mini" data-muncul>
        <b><?= icon('phone', 18) ?> Pakai di HP?</b>
        <p>Aplikasi MIKRO-NET: materi offline, alat TKJ, dan kirim foto praktikum langsung dari lab.</p>
        <a class="btn btn--kuning btn--kecil" href="<?= e(url('/unduh/android')) ?>" download><?= icon('down', 16) ?> Unduh APK · <?= (int) $apk['mb'] ?> MB</a>
      </section>
      <?php endif; ?>
    </div>
  </div>
</div>
