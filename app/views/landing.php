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
    <p class="mini">Akun guru dibuat oleh admin sekolah.</p>
    <a class="btn btn--kaca" href="<?= e(url('/masuk')) ?>">Masuk sebagai guru</a>
  </div>
</section>
<?php if ($apk): ?>
<section class="land-bagian unduh-app" id="aplikasi" aria-labelledby="aplikasi-judul">
  <div class="unduh-app__kartu" data-muncul>
    <div class="jar"><?= jaringan() ?></div>
    <div class="unduh-app__isi">
      <p class="alis">Aplikasi Android</p>
      <h2 id="aplikasi-judul">MIKRO-NET di HP, tetap jalan di lab tanpa sinyal.</h2>
      <ul>
        <li>Materi PDF bisa diunduh lalu dibaca offline.</li>
        <li>13 alat TKJ (subnet, VLSM, VLAN, NAT, bandwidth) jalan tanpa internet.</li>
        <li>Foto bukti praktikum langsung terkirim ke gurumu; kalau sinyal hilang, dikirim otomatis nanti.</li>
        <li>Notifikasi saat guru membalas diskusi atau menilai pekerjaanmu.</li>
      </ul>
      <div class="tombol-baris">
        <a class="btn btn--kuning" href="<?= e(url('/unduh/android')) ?>" download><?= icon('down', 18) ?> Unduh APK</a>
        <span class="unduh-app__ket">Versi <?= e($apk['versi']) ?> · <?= (int) $apk['mb'] ?> MB · Android 7 ke atas</span>
      </div>
      <p class="mini">Saat memasang, izinkan peramban memasang aplikasi dari luar Play Store. Masuk memakai akun MIKRO-NET yang sama dengan di web.</p>
    </div>
    <div class="unduh-app__hp" aria-hidden="true">
      <div class="hp-layar">
        <div class="hp-logo"><img src="<?= e(asset('img/logo.png')) ?>" alt=""></div>
        <b>MIKRO-NET</b>
        <span class="hp-baris"></span><span class="hp-baris hp-baris--pendek"></span>
        <span class="hp-kartu"></span><span class="hp-kartu"></span>
      </div>
    </div>
  </div>
</section>
<?php endif; ?>
<footer class="land-kaki"><span>Program Hibah Pembelajaran Berdampak · Kampus Mengajar · Universitas Sebelas Maret 2026</span><span>MBKM SMKN 1 Sawit</span></footer>
