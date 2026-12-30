<?php meta('judul', 'Selamat datang'); ?>
<a class="lompat" href="#isi">Langsung ke isi halaman</a>
<div class="land">
  <div class="jar"><?= jaringan() ?></div>
  <header class="land-nav">
    <a class="merek" href="<?= e(url('/')) ?>"><img src="<?= e(asset('img/logo.png')) ?>" alt=""><span><b>MIKRO-NET</b><small>TKJ SMKN 1 Sawit</small></span></a>
    <nav aria-label="Menu halaman">
      <a href="#tentang">Tentang</a>
      <a href="#guru">Daftar</a>
      <?= tombol_tema() ?>
      <a class="btn btn--kuning btn--kecil" href="<?= e(url('/masuk')) ?>">Masuk</a>
    </nav>
  </header>
  <main class="land-hero" id="isi">
    <div>
      <h1>Pembelajaran <em>jaringan komputer</em></h1>
      <p class="lead">Akses materi, simulasi, dan panduan praktikum untuk siswa TKJ SMK Negeri 1 Sawit.</p>
      <div class="tombol-baris">
        <a class="btn btn--kuning" href="<?= e(url('/daftar')) ?>">Daftar dengan kode kelas</a>
        <a class="btn btn--kaca" href="<?= e(url('/masuk')) ?>">Masuk ke akun</a>
        <?php if ($apk): ?><a class="btn btn--kaca" href="#aplikasi"><?= icon('phone', 18) ?> Aplikasi Android</a><?php endif; ?>
      </div>
    </div>
    <div class="logo-besar">
      <div class="lingkar"><img src="<?= e(asset('img/logo.png')) ?>" alt="Logo MIKRO-NET"></div>
    </div>
  </main>
</div>

<section class="land-bagian tentang" id="tentang" aria-labelledby="tentang-judul">
  <div class="tentang-ikon" data-muncul><?= icon('network', 112) ?></div>
  <div data-muncul>
    <h2 id="tentang-judul">Apa itu MIKRO-NET?</h2>
    <p class="lead">MIKRO-NET adalah platform pembelajaran jaringan komputer. Siswa dapat berlatih mengatur alamat IP, menguji koneksi melalui simulasi, dan mengumpulkan hasil praktikum untuk dinilai oleh guru.</p>
  </div>
</section>

<section class="land-bagian dua-peran" id="guru">
  <div data-muncul>
    <h3>Untuk siswa</h3>
    <ul>
      <li>Minta kode kelas kepada guru, lalu daftar dengan email dan NIS atau nomor absen.</li>
      <li>Lihat hasil penilaian dan catatan guru di halaman Nilai.</li>
      <li>Gunakan kalkulator IP untuk memeriksa hasil perhitungan subnet.</li>
    </ul>
    <a class="btn btn--kuning" href="<?= e(url('/daftar')) ?>">Daftar dengan kode kelas</a>
  </div>
  <div class="peran-guru" data-muncul>
    <div class="jar"><?= jaringan() ?></div>
    <h3>Untuk guru</h3>
    <ul>
      <li>Buat kelas dan bagikan kode pendaftaran kepada siswa.</li>
      <li>Pantau pengumpulan LKPD dan nilai jawaban siswa sesuai rubrik.</li>
      <li>Kembalikan LKPD kepada siswa jika diperlukan perbaikan.</li>
    </ul>
    <a class="btn btn--kaca" href="<?= e(url('/masuk')) ?>">Masuk sebagai guru</a>
  </div>
</section>
<?php if ($apk): ?>
<section class="aplikasi" id="aplikasi" aria-labelledby="aplikasi-judul"><div>
  <div class="aplikasi-teks">
    <h2 id="aplikasi-judul">Aplikasi Android</h2>
    <ul>
      <li><?= icon('check') ?>Baca materi secara luring</li>
      <li><?= icon('check') ?>Kirim foto praktikum</li>
      <li><?= icon('check') ?>Terima notifikasi nilai</li>
    </ul>
    <a class="btn btn--kuning" href="<?= e(url('/unduh/android')) ?>" download><?= icon('down', 18) ?> Unduh APK</a>
    <small>Versi <?= e($apk['versi']) ?> · <?= (int) $apk['mb'] ?> MB · Android 7 atau lebih baru</small>
  </div>
  <div class="aplikasi-hp">
    <?php foreach (['alat' => ['Layar Alat TKJ di aplikasi', ' hp--belakang'], 'beranda' => ['Layar beranda aplikasi MIKRO-NET', '']] as $f => [$alt, $kelas]): ?><div class="hp<?= $kelas ?>" data-muncul><div><img src="<?= e(asset('img/hp/' . $f . '.webp')) ?>" alt="<?= $alt ?>" width="780" height="1690" loading="lazy"><i></i></div></div><?php endforeach; ?>
  </div>
</div></section>
<?php endif; ?>
<footer class="land-kaki"><?= isi_kaki() ?></footer>
