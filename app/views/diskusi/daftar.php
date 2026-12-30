<?php
// Ruang diskusi: tulis pertanyaan, saring menurut status, ruang, dan modul, lalu daftar topik bersampul modulnya.
meta('judul', 'Diskusi');
$guru = Diskusi::guru($u);
$qs = function (array $ubah) use ($f): string {
    $x = array_filter(array_merge($f, $ubah), fn($v) => $v !== null && $v !== '');
    return '/diskusi' . ($x ? '?' . http_build_query($x) : '');
};
$modulPilih = $lama['modul'] ?? (ctype_digit((string) ($f['modul'] ?? '')) ? $f['modul'] : '');
$ruangPilih = $lama['ruang'] ?? (isset($f['ruang']) && isset($ruang[$f['ruang']]) ? $f['ruang'] : 'umum');
$cuplik = Diskusi::cuplikan(array_column($hasil['baris'], 'id'));
$pilihStatus = ['' => ['Semua', 'chat'], 'belum' => ['Belum dijawab', 'clock'], 'selesai' => ['Selesai', 'check'], 'saya' => [$guru ? 'Tulisanku' : 'Pertanyaanku', 'edit']]; ?>
<details class="kartu tulis" id="tulis"<?= $tulis || $lama ? ' open' : '' ?>>
  <summary><i class="petak-ikon petak-ikon--emas"><?= icon('chat', 21) ?></i><b><?= $guru ? 'Tulis pengumuman' : 'Tulis pertanyaan' ?></b><span class="tb tb--kuning">Tulis</span></summary>
  <form method="post" action="<?= e(url('/diskusi')) ?>"><?= csrf_field() ?>
    <div class="isian"><label for="judul">Judul</label><input id="judul" name="judul" minlength="5" maxlength="160" required autocomplete="off" value="<?= e($lama['judul'] ?? '') ?>" placeholder="<?= $guru ? 'Foto bukti harus terbaca' : 'Mengapa PC tidak memperoleh alamat IP dari DHCP?' ?>"></div>
    <div class="isian"><label for="isi-d"><?= $guru ? 'Isi' : 'Penjelasan' ?></label><textarea id="isi-d" name="isi" rows="4" minlength="5" maxlength="3000" required><?= e($lama['isi'] ?? '') ?></textarea></div>
    <div class="dua-isian">
      <div class="isian"><label for="modul-d">Tentang</label><select class="pilih" id="modul-d" name="modul"><option value="">Umum</option><?php foreach ($modul as $x): ?><option value="<?= (int) $x['id'] ?>"<?= (string) $modulPilih === (string) $x['id'] ? ' selected' : '' ?>>Modul <?= (int) $x['nomor'] ?> · <?= e($x['judul']) ?></option><?php endforeach; ?></select></div>
      <div class="isian"><label for="ruang-d">Yang bisa melihat</label><select class="pilih" id="ruang-d" name="ruang"><?php foreach ($ruang as $k => $label): ?><option value="<?= e((string) $k) ?>"<?= (string) $ruangPilih === (string) $k ? ' selected' : '' ?>><?= e($label) ?></option><?php endforeach; ?></select></div>
    </div>
    <button class="tb">Kirim</button>
  </form>
</details>

<div class="saring saring--dk">
  <nav class="pilah" aria-label="Status"><?php foreach ($pilihStatus as $k => [$nama, $ik]): ?><a href="<?= e(url($qs(['status' => $k, 'hal' => null]))) ?>"<?= ($f['status'] ?? '') === $k ? ' aria-current="page"' : '' ?>><?= icon($ik, 18) ?><?= e($nama) ?></a><?php endforeach; ?></nav>
  <form method="get" action="<?= e(url('/diskusi')) ?>" data-langsung>
    <?php if (isset($f['status'])): ?><input type="hidden" name="status" value="<?= e($f['status']) ?>"><?php endif; ?>
    <select class="pilih" name="ruang" aria-label="Ruang"><option value="">Semua ruang</option><?php foreach ($ruang as $k => $label): ?><option value="<?= e((string) $k) ?>"<?= ($f['ruang'] ?? '') === (string) $k ? ' selected' : '' ?>><?= e($k === 'umum' ? 'Lintas kelas' : ($u['peran'] === 'siswa' ? 'Kelasku' : $label)) ?></option><?php endforeach; ?></select>
    <select class="pilih" name="modul" aria-label="Modul"><option value="">Semua modul</option><option value="umum"<?= ($f['modul'] ?? '') === 'umum' ? ' selected' : '' ?>>Umum</option><?php foreach ($modul as $x): ?><option value="<?= (int) $x['id'] ?>"<?= ($f['modul'] ?? '') === (string) $x['id'] ? ' selected' : '' ?>>Modul <?= (int) $x['nomor'] ?></option><?php endforeach; ?></select>
    <label class="cari"><?= icon('cari', 18) ?><input type="search" name="q" maxlength="60" value="<?= e($f['q'] ?? '') ?>" placeholder="Cari" aria-label="Cari diskusi"></label>
  </form>
</div>

<?php if (!$hasil['baris']): ?>
  <?= sepi($f ? 'cari' : 'chat', $f ? 'Tidak ada diskusi yang cocok' : 'Belum ada diskusi') ?>
<?php else: ?>
  <ul class="dk">
    <?php foreach ($hasil['baris'] as $t):
        $umum = Diskusi::pengumuman($t);
        $b = $cuplik[(int) $t['id']] ?? null; ?>
      <li>
        <div class="dk-sampul"><?= $t['modul_id'] ? sampul((int) $t['modul_nomor'], 'loading="lazy"') : gambar_jaringan() . icon($umum ? 'toa' : 'chat', 32) ?></div>
        <div class="dk-isi">
          <div class="dk-tanya"><?= muka($t['penulis_nama'], $umum ? 'muka--guru' : 'muka--tanya') ?><div>
            <h2><a href="<?= e(url('/diskusi/' . $t['id'])) ?>"><?= e($t['judul']) ?></a></h2>
            <p><b><?= e($t['penulis_nama']) ?></b><?= $umum ? '' : ' bertanya' ?> · <?= e(waktu_lalu((string) $t['dibuat_pada'])) ?> · <?= $t['modul_id'] ? 'Modul ' . (int) $t['modul_nomor'] : 'Umum' ?> · <?= e($t['kelas_id'] === null ? 'Semua kelas' : $t['kelas_nama']) ?></p>
          </div></div>
          <?php if ($b): $bg = in_array($b['peran'], ['guru', 'admin'], true); ?><div class="dk-cuplik"><?= muka($b['nama'], 'muka--kecil' . ($bg ? ' muka--guru' : '')) ?><p><b><?= e($b['nama']) ?></b><?= $bg ? '<span class="tanda tanda--guru">Guru</span>' : '' ?> <?= e(mb_strimwidth($b['isi'], 0, 160, '…')) ?></p></div><?php endif; ?>
        </div>
        <div class="dk-ujung"><span><?= (int) $t['disematkan'] ? chip('Disematkan', 'kuning') . ' ' : '' ?><?= chip(...Diskusi::capStatus($t)) ?></span><p><span title="Balasan"><?= icon('chat', 16) ?><?= (int) $t['jumlah_balasan'] ?><span class="sr"> balasan</span></span><?php if (!$umum): ?><span title="Juga ingin tahu"><?= icon('users', 16) ?><?= (int) $t['jumlah_ikut'] ?><span class="sr"> juga ingin tahu</span></span><?php endif; ?></p></div>
      </li>
    <?php endforeach; ?>
  </ul>
  <?= nomor_halaman($hal, (int) $hasil['total'], Diskusi::PER_HALAMAN, fn(int $ke) => $qs(['hal' => $ke > 1 ? (string) $ke : null])) ?>
<?php endif; ?>
