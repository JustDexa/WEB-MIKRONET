<?php
require_once ROOT.'/app/Models/AlatJaringan.php';
meta('judul','Alat bantu');
meta('skrip',['js/subnet.js','js/alat.js']);
$get = static fn($key,$default='') => is_string($_GET[$key] ?? null) ? trim($_GET[$key]) : $default;
$menu = AlatJaringan::MENU;
$id = $get('alat','ip');
if (!isset($menu[$id])) $id='ip';
$link = fn($key)=>url('/alat/subnet?alat='.$key);
?>
<div class="lab">
<?php
$ikonAlat = [
 'ip'=>'M3 4h18v11H3z M8 20h8 M12 15v5 M7 9h.1 M11 9h.1 M15 9h2',
 'vlsm'=>'M9 3h6v5H9z M3 16h6v5H3z M15 16h6v5h-6z M12 8v4 M6 16v-4h12v4',
 'basis'=>'M3 6l2-1v6 M3 11h4 M10 7a2 2 0 0 1 4 0v2a2 2 0 0 1-4 0z M17 6l2-1v6 M17 11h4 M4 16h16 M4 20h9',
 'band'=>'M3 18a10 10 0 1 1 18 0 M12 15l5-6 M5 14h1 M8 9l-1-1 M12 6v1 M18 14h1 M10 18h4',
 'radio'=>'M2 8q10-9 20 0 M5 12q7-7 14 0 M8 16q4-4 8 0 M11 20q1-1 2 0',
 'cli'=>'M3 4h18v16H3z M7 9l3 3-3 3 M13 15h4',
 'kata'=>'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14',
 'cek'=>'M2 12h5l3-8 4 16 3-8h5'
];
?>
<button type="button" class="lab-toggle" hidden aria-expanded="false" aria-controls="lab-menu"><?= e($menu[$id]) ?><span>Ganti alat <?= icon('daftar',16) ?></span></button>
<nav id="lab-menu" aria-label="Pilih alat jaringan">
<?php foreach ($menu as $key=>$label): ?>
<a href="<?= e($link($key)) ?>" <?= $key===$id?'aria-current="page"':'' ?>>
<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="<?= $ikonAlat[$key] ?>"/></svg>
<?= e($label) ?></a>
<?php endforeach ?>
</nav>
<?php if ($id==='ip'): ?>

<section class="kartu"><header><h2>Kalkulator IP</h2></header>
  <form class="subnet" id="subnet">
    <div class="ip mono"><input id="sn-ip" value="192.168.10.37" aria-label="Alamat IP" inputmode="decimal" autocomplete="off" aria-describedby="sn-galat"><b>/</b><input id="sn-cidr" value="26" aria-label="Prefix" inputmode="numeric" maxlength="2" autocomplete="off" aria-describedby="sn-galat"></div>
    <output class="galat" id="sn-galat"></output>
    <div class="bit" id="sn-bit" aria-hidden="true"></div>
    <dl class="hasil" id="sn-hasil" aria-live="polite"></dl>
  </form></section>

<section class="kartu"><h2>Latihan subnetting</h2>
<?php
$acak = random_int(1,254);
$host = (int)$get('host',(string)$acak);
$cidr = (int)$get('prefix',(string)random_int(24,30));
if ($host<1 || $host>254 || $cidr<24 || $cidr>30) { $host=$acak; $cidr=26; }
$blok = 1 << (32-$cidr);
$batas = intdiv($host,$blok)*$blok;
$jawab = '192.168.10.'.$batas;
?>
<p>Tentukan alamat jaringan untuk <strong>192.168.10.<?= $host ?>/<?= $cidr ?></strong>.</p>
<form method="get">
<input type="hidden" name="alat" value="ip"><input type="hidden" name="host" value="<?= $host ?>"><input type="hidden" name="prefix" value="<?= $cidr ?>">
<label>Alamat jaringan<input name="jawab" required value="<?= e($get('jawab')) ?>"></label>
<button class="tb">Periksa</button> <a href="<?= e($link('ip')) ?>">Soal baru</a>
</form>
<?php if ($get('jawab')!==''): ?><p role="status"><?= $get('jawab')===$jawab?'Jawaban benar.':'Periksa kembali hasil perhitungan.' ?> Ukuran blok 2^(32 − <?= $cidr ?>) = <?= $blok ?>. Kelipatan <?= $blok ?> terbesar yang tidak melebihi <?= $host ?> adalah <?= $batas ?>. Jadi alamat jaringannya <?= $jawab ?>.</p><?php endif ?>
</section>
<?php else: ?>
<section class="kartu">
<h2><?= e($menu[$id]) ?></h2>
<?php if (in_array($id,['cli','kata','cek'],true)): require __DIR__.'/alat-referensi.php'; else:
$fitur = [
 'vlsm'=>['Bagi alamat dari kebutuhan terbesar. Sertakan gateway dalam jumlah host.',[
    'blok'=>['Jaringan induk','192.168.1.0/24'],'ruang'=>['Ruangan dan jumlah host per baris',"Lab Komputer 50\nRuang Guru 25\nPerpustakaan 12\nTata Usaha 5"]]],
 'basis'=>['Ubah bilangan bulat tanpa tanda antar-empat basis.',[
    'angka'=>['Bilangan','192'],'basis'=>['Basis asal','10']]],
 'band'=>['Hitung pembagian merata untuk pengguna aktif dan estimasi waktu unduh per orang.',[
    'total'=>['Koneksi (Mbps)',100,0.01,1000000],'orang'=>['Pengguna',40,1,1000000],
    'cadangan'=>['Cadangan (%)',20,0,99.99],'file'=>['Ukuran berkas (MB)',100,0.01,10000000]]],
 'radio'=>['Perkirakan sinyal sambungan titik ke titik di ruang bebas.',[
    'km'=>['Jarak (km)',2,0.001,1000],'ghz'=>['Frekuensi (GHz)',2.4,0.1,100],
    'tx'=>['Daya pancar (dBm)',20,-100,100],'gt'=>['Gain pengirim (dBi)',12,-50,100],
    'gr'=>['Gain penerima (dBi)',12,-50,100],'rugi'=>['Total rugi kabel (dB)',2,0,200]]]
];
[$info,$fields]=$fitur[$id];
$angka=[]; $error='';
?>
<p><?= e($info) ?></p>
<form method="get"><input type="hidden" name="alat" value="<?= $id ?>">
<div class="lab-grid">
<?php foreach ($fields as $k=>$f):
$v=$get($k,(string)$f[1]); ?>
<label><?= e($f[0]) ?>
<?php if ($k==='ruang'): ?><textarea name="ruang" rows="5" maxlength="6000" required><?= e($v) ?></textarea>
<?php elseif ($k==='basis'): ?><select name="basis"><?php foreach ([2,8,10,16] as $b): ?><option <?= (string)$b===$v?'selected':'' ?>><?= $b ?></option><?php endforeach ?></select>
<?php elseif (isset($f[2])):
if (!is_numeric($v) || $v<$f[2] || $v>$f[3] || ($k==='orang' && !ctype_digit($v))) $error='Periksa nilai '.$f[0].'. Rentang '.$f[2].' sampai '.$f[3].'.';
$angka[]=(float)$v; ?>
<input type="number" name="<?= $k ?>" min="<?= $f[2] ?>" max="<?= $f[3] ?>" step="<?= $k==='orang'?1:'any' ?>" required value="<?= e($v) ?>">
<?php else: ?><input name="<?= $k ?>" required maxlength="32" value="<?= e($v) ?>"><?php endif ?>
</label><?php endforeach ?>
</div><button class="tb">Hitung</button> <a href="<?= e($link($id)) ?>">Reset contoh</a>
</form>
<?php try {
if ($error) throw new InvalidArgumentException($error);
if ($id==='vlsm'):
[$rows,$sisa,$total]=AlatJaringan::vlsm($get('blok',$fields['blok'][1]),$get('ruang',$fields['ruang'][1])); ?>
<h3><?= $total-$sisa ?> dari <?= $total ?> alamat dialokasikan</h3>
<progress max="<?= $total ?>" value="<?= $total-$sisa ?>"></progress> Sisa <?= $sisa ?> alamat
<div class="lab-table"><table><thead><tr><?php foreach (['Ruangan','Diminta','Network','Kapasitas','Rentang host','Broadcast'] as $judul): ?><th><?= $judul ?></th><?php endforeach ?></tr></thead>
<tbody><?php foreach ($rows as $row): ?><tr><?php foreach ($row as $cell): ?><td><?= e((string)$cell) ?></td><?php endforeach ?></tr><?php endforeach ?></tbody></table></div>
<p>Tambahkan dua alamat untuk network dan broadcast. Bulatkan ke pangkat dua berikutnya. Untuk <?= $rows[0][1] ?> host, ukuran blok pertama <?= $rows[0][3]+2 ?> alamat.</p>
<?php else:
$data=match($id) {
 'basis'=>AlatJaringan::konversi($get('angka','192'),(int)$get('basis','10')),
 'band'=>AlatJaringan::bandwidth(...$angka),
 'radio'=>AlatJaringan::radio(...$angka)
}; ?>
<dl class="lab-grid"><?php foreach ($data as $key=>$nilai): ?><div><dt><?= e($key) ?></dt><dd><?= is_float($nilai)?sprintf('%.7g',$nilai):e((string)$nilai) ?></dd></div><?php endforeach ?></dl>
<p><?= match($id) {
 'basis'=>'Baca biner dari kanan. Bobot bit dimulai dari 1, lalu 2, 4, 8, dan seterusnya. Jumlahkan bobot bit bernilai 1.',
 'band'=>'Kurangi cadangan, lalu bagi rata. Waktu unduh = MB × 8 ÷ Mbps per pengguna. Estimasi memakai satuan desimal tanpa overhead.',
 'radio'=>'FSPL = 92,45 + 20 log₁₀(km × GHz). Daya terima = daya pancar + kedua gain − rugi kabel − FSPL. Jaga 60% radius pertama tetap bebas di titik tengah. Kondisi lapangan dapat mengubah hasil.'
} ?></p>
<?php endif;
} catch (InvalidArgumentException $err) { ?><p role="alert"><?= e($err->getMessage()) ?></p><?php } endif ?>
</section>
<?php endif ?>
</div>
