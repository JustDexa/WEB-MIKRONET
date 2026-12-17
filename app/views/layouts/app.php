<?php
/*
 * Tata letak halaman sesudah masuk: menu samping, judul di atas, isi, kaki.
 * Tampilan (view) mengisi lewat meta():
 * - judul: judul tab dan judul halaman; h1: judul halaman bila berbeda ('' = halaman menaruh judulnya sendiri)
 * - balik: [alamat, teks] tautan kembali; aksi: HTML tombol di kanan judul; info: kunci keterangan di samping judul
 * - aktif: kunci menu bila alamatnya tidak bisa ditebak; skrip: berkas JavaScript tambahan
 */
$jalan = Kernel::jalan();
$judul = (string) (meta('judul') ?? 'MIKRO-NET');
$h1 = meta('h1') ?? $judul;
$balik = meta('balik');
$di = function (string $awal) use ($jalan): bool {
    return $jalan === $awal || str_starts_with($jalan, $awal . '/');
};
// Menu yang alamatnya paling cocok (paling panjang) yang menyala, supaya /guru tidak ikut menyala di /guru/kelas.
$aktif = (string) (meta('aktif') ?? '');
if ($aktif === '') {
    $cocok = -1;
    foreach ($menu as [$href, , , $kunci, $lain]) {
        foreach ([$href, ...$lain] as $a) {
            if (strlen($a) > $cocok && ($jalan === $a || (!in_array($a, ['/siswa', '/guru', '/admin'], true) && $di($a)))) {
                [$aktif, $cocok] = [$kunci, strlen($a)];
            }
        }
    }
}
$siswa = $pengguna['peran'] === 'siswa';
?><!doctype html>
<html lang="id">
<head><?= View::bagian('partials/head', ['gaya' => 'dalam']) ?><title><?= e($judul) ?> | MIKRO-NET</title></head>
<body class="app">
<a class="lompat" href="#isi">Langsung ke isi</a>
<?= latar() ?>
<aside class="sisi"><?= gambar_jaringan() ?>
  <a class="merek" href="<?= e(url(Auth::beranda($pengguna))) ?>"><img src="<?= e(asset('img/logo.png')) ?>" alt="" width="40" height="40"><span><b>MIKRO-NET</b><small>SMKN 1 Sawit</small></span></a>
  <nav aria-label="Menu utama">
    <?php foreach ($menu as [$href, $label, $ikon, $kunci]): $n = (int) ($hitungan[$kunci] ?? 0); ?>
      <a href="<?= e(url($href)) ?>"<?= $kunci === $aktif ? ' aria-current="page"' : '' ?>><?= icon($ikon, 21) ?><span><?= e($label) ?></span><?php if ($n): ?><b><?= $n ?></b><?php endif; ?></a>
    <?php endforeach; ?>
  </nav>
</aside>
<div class="badan">
  <header class="kepala">
    <div><?php if ($balik): ?><a class="balik" href="<?= e(url($balik[0])) ?>"><?= icon('back', 17) ?><?= e($balik[1]) ?></a><?php endif; ?><?php if ($h1 !== ''): ?><h1><?= e($h1) ?><?= meta('info') ? info((string) meta('info')) : '' ?></h1><?php endif; ?></div>
    <div class="pojok"><?= meta('aksi') ?? '' ?>
      <?php if ($siswa): $baru = (int) ($hitungan['kabar'] ?? 0); ?><a class="bulat" href="<?= e(url('/kabar')) ?>" aria-label="Kabar<?= $baru ? ', ' . $baru . ' baru' : '' ?>"><?= icon('lonceng', 21) ?><?= $baru ? '<i></i>' : '' ?></a><?php endif; ?>
      <a class="akun" href="<?= e(url('/akun')) ?>" aria-label="Akun <?= e($pengguna['nama']) ?>"><?= muka($pengguna['nama']) ?></a>
    </div>
  </header>
  <main id="isi" class="isi-dalam"><?= View::bagian('partials/flash') ?><?= $isi ?></main>
  <footer class="kaki"><?= isi_kaki() ?></footer>
</div>
<?php foreach ((array) meta('skrip') as $s): ?><script src="<?= e(str_starts_with($s, 'http') ? $s : asset($s)) ?>" defer></script><?php endforeach; ?>
</body>
</html>
