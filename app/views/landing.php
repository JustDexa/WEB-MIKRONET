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
      <h1>Belajar jaringan dengan cara yang lebih <em>PRAKTIS</em>.</h1>
      <p class="lead">Media belajar untuk siswa TKJ SMK Negeri 1 Sawit. Baca materi, ikuti praktikum, dan main simulasi jaringan, semuanya dalam satu akun MIKRO-NET.</p>
      <div class="tombol-baris">
        <a class="btn btn--kuning" href="<?= e(url('/daftar')) ?>">Daftar dengan kode kelas</a>
        <a class="btn btn--kaca" href="<?= e(url('/masuk')) ?>">Sudah punya akun</a>
        <?php if ($apk): ?><a class="btn btn--kaca" href="#aplikasi"><?= icon('phone', 18) ?> Aplikasi Android</a><?php endif; ?>
      </div>
    </div>
    <div class="logo-besar">
      <div class="lingkar"><img src="<?= e(asset('img/logo.png')) ?>" alt="Logo MIKRO-NET"></div>
    </div>
  </main>
</div>

<section class="land-bagian tentang" id="tentang" aria-labelledby="tentang-judul">
  <div class="tentang-kepala" data-muncul>
    <div>
      <p class="alis">Tentang MIKRO-NET</p>
      <h2 id="tentang-judul">Belajar jaringan, lalu coba sendiri.</h2>
    </div>
    <p class="lead">MIKRO-NET adalah media pembelajaran jaringan untuk siswa TKJ SMK Negeri 1 Sawit. Materi pembelajaran dipadukan dengan simulasi, tugas praktik, dan aktivitas yang dapat dikerjakan langsung melalui web.</p>
  </div>
  <ol class="tentang-poin" data-muncul>
    <li><span class="angka" aria-hidden="true">01</span><h3>Materi jaringan</h3><p>IP addressing, subnetting, topologi, MikroTik, hingga jaringan nirkabel.</p></li>
    <li><span class="angka" aria-hidden="true">02</span><h3>Belajar sambil praktik</h3><p>Gunakan simulasi dan tugas untuk mencoba konsep yang dipelajari.</p></li>
    <li><span class="angka" aria-hidden="true">03</span><h3>Terhubung dengan pembelajaran kelas</h3><p>Materi, tugas, pengumpulan, dan penilaian berada dalam satu platform.</p></li>
  </ol>
</section>

<section class="land-bagian dua-peran" id="guru">
  <div data-muncul>
    <h3>Untuk siswa</h3>
    <ul>
      <li>Minta kode kelas ke gurumu, lalu daftar dengan email dan NIS.</li>
      <li>Nilai pengumpulan dan catatan guru muncul di halaman Nilai.</li>
      <li>Kalkulator IP dan subnetting tersedia untuk memeriksa hitunganmu.</li>
    </ul>
    <a class="btn btn--kuning" href="<?= e(url('/daftar')) ?>">Daftar dengan kode kelas</a>
  </div>
  <div class="peran-guru" data-muncul>
    <div class="jar"><?= jaringan() ?></div>
    <h3>Untuk guru</h3>
    <ul>
      <li>Buat kelas dan bagikan kodenya. Siswa masuk ke kelas.</li>
      <li>Lihat siapa yang sudah mengumpulkan LKPD, baca jawabannya, lalu nilai dengan rubrik.</li>
      <li>Kembalikan LKPD ke siswa bila perlu diperbaiki.</li>
    </ul>
    <a class="btn btn--kaca" href="<?= e(url('/masuk')) ?>">Masuk sebagai guru</a>
  </div>
</section>
<?php if ($apk): ?>
<section class="aplikasi" id="aplikasi" aria-labelledby="aplikasi-judul"><div>
  <div class="aplikasi-teks">
    <h2 id="aplikasi-judul">Bawa ke HP</h2>
    <ul>
      <li><?= icon('check') ?>Baca materi tanpa internet</li>
      <li><?= icon('check') ?>Kirim foto praktikum</li>
      <li><?= icon('check') ?>Notifikasi nilai</li>
    </ul>
    <a class="btn btn--kuning" href="<?= e(url('/unduh/android')) ?>" download><?= icon('down', 18) ?> Unduh APK</a>
    <small>Versi <?= e($apk['versi']) ?> · <?= (int) $apk['mb'] ?> MB · Android 7 ke atas</small>
  </div>
  <div class="aplikasi-hp">
    <?php foreach (['alat' => ['Layar Alat TKJ di aplikasi', ' hp--belakang'], 'beranda' => ['Layar beranda aplikasi MIKRO-NET', '']] as $f => [$alt, $kelas]): ?><div class="hp<?= $kelas ?>" data-muncul><div><img src="<?= e(asset('img/hp/' . $f . '.webp')) ?>" alt="<?= $alt ?>" width="780" height="1690" loading="lazy"><i></i></div></div><?php endforeach; ?>
  </div>
</div></section>
<?php endif; ?>
<footer class="land-kaki"><?= isi_kaki() ?></footer>
