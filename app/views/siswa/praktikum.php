<?php meta('judul', 'Praktikum'); meta('skrip', ['js/praktikum.js', 'js/ruang.js']);
$dasar = '/modul/' . $m['id'];
// "Tahap 2: Konfigurasi router (30 menit)" cukup ditulis "Konfigurasi router" di daftar kiri.
$bersih = fn(string $t) => trim(preg_replace(['/^(Tahap|Fase) \S+?\s*[:.·-]\s*/iu', '/^Praktik \d+: /', '/\s*\(.*\)$/'], '', $t)) ?: $t;
$semua = [];
foreach ($def['tahap'] as $i => $t) { foreach ($t['langkah'] as $s) { $semua[] = $s + ['tahap' => $bersih($t['judul']), 'ke' => $i]; } }
$total = count($semua);
$selesai = (int) $p['praktikum_selesai'] === 1;
$mulai = $selesai ? 1 : max(1, min($total, (int) $p['praktikum_langkah'] + 1));
$gambar = fn(string $f) => asset('praktikum/p' . $m['nomor'] . '/' . $f);
$tabel = function (array $kolom, array $baris): string {
    $h = '<div class="gulir"><table class="tabel"><thead><tr>' . implode('', array_map(fn($k) => '<th scope="col">' . e($k) . '</th>', $kolom)) . '</tr></thead><tbody>';
    foreach ($baris as $b) { $h .= '<tr>' . implode('', array_map(fn($c) => '<td>' . e($c) . '</td>', $b)) . '</tr>'; }
    return $h . '</tbody></table></div>';
};
$rinci = fn(string $grup, string $judul, string $isi) => '<details name="' . $grup . '"><summary>' . e($judul) . icon('arrow', 17) . '</summary><p>' . e($isi) . '</p></details>';
$daftar = fn(array $u) => '<ul class="laci-daftar">' . implode('', array_map(fn($t) => '<li>' . e($t) . '</li>', $u)) . '</ul>';
$topo = $def['topologi'] ?? null;
// Isi panel Bantuan: hanya bagian yang ada isinya.
$bantuan = array_filter([
    'Macet' => implode('', array_map(fn($r) => $rinci('macet', $r[0], trim($r[1] . ' ' . $r[2])), $def['masalah'] ?? [])),
    'Topologi' => $topo ? (!empty($topo['gambar']) ? '<a href="' . e($gambar($topo['gambar'])) . '" target="_blank" rel="noopener"><img class="foto" src="' . e($gambar($topo['gambar'])) . '" alt="' . e($topo['alt'] ?? 'Topologi') . '" loading="lazy"></a>' : '') . $tabel($topo['kolom'] ?? [], $topo['baris'] ?? []) . (!empty($topo['catatan']) ? '<p class="nota">' . e($topo['catatan']) . '</p>' : '') : '',
    'Istilah' => implode('', array_map(fn($t) => $rinci('istilah', $t['istilah'], $t['arti']), $def['teori'] ?? [])),
    'Alat' => !empty($def['alat']) ? $daftar($def['alat']) : '',
    'Tantangan' => !empty($def['tantangan']) ? $daftar($def['tantangan']) : '',
]);
ob_start(); ?>
<?php foreach ($semua as $i => $s): $punya = !empty($s['gambar']) || !empty($s['tabel']) || !empty($s['kode']); ?>
  <section class="pk-langkah layar<?= $punya ? '' : ' layar--teks' ?>"<?= $i + 1 === $mulai ? ' data-awal' : '' ?>>
    <div><p class="tahap"><?= e($s['tahap']) ?></p><h2><?= e($s['judul']) ?></h2><p class="baca"><?= nl2br(e($s['isi'])) ?></p>
      <?php if (!empty($s['catatan'])): ?><p class="nota"><?= e($s['catatan']) ?></p><?php endif; ?>
      <?php foreach ($s['cek'] ?? [] as $c): ?><label class="cek"><input type="checkbox"><span><?= e($c) ?></span></label><?php endforeach; ?></div>
    <?php if ($punya): ?><div class="peraga">
      <?php foreach ($s['gambar'] ?? [] as $g): ?><a href="<?= e($gambar($g)) ?>" target="_blank" rel="noopener" title="Buka gambar ukuran penuh"><img class="foto" src="<?= e($gambar($g)) ?>" alt="Langkah <?= $i + 1 ?>: <?= e($s['judul']) ?>" loading="lazy"></a><?php endforeach; ?>
      <?= !empty($s['tabel']) ? $tabel($s['tabel']['kolom'], $s['tabel']['baris']) : '' ?>
      <?php if (!empty($s['kode'])): ?><div class="kode"><pre><?= e($s['kode']) ?></pre><button type="button" data-salin-kode><?= icon('salin', 16) ?>Salin</button></div><?php endif; ?></div><?php endif; ?>
  </section>
<?php endforeach; ?>
<?php $isi = ob_get_clean(); ob_start(); ?>
<ul class="sub"><?php foreach ($def['tahap'] as $i => $t): $ini = array_keys(array_filter($semua, fn($s) => $s['ke'] === $i)); if (!$ini) { continue; } ?><li><button type="button" data-layar="<?= min($ini) ?>" data-sampai="<?= max($ini) ?>"><?= e($bersih($t['judul'])) ?></button></li><?php endforeach; ?></ul>
<?php $sub = ob_get_clean(); ob_start(); ?>
<?php if ($bantuan): ?>
<dialog class="laci" id="bantuan" aria-labelledby="judul-bantuan"><header><h2 id="judul-bantuan">Bantuan</h2><button type="button" data-tutup aria-label="Tutup"><?= icon('x', 20) ?></button></header>
  <div class="pilah" role="tablist" aria-label="Bantuan"><?php foreach (array_keys($bantuan) as $i => $t): ?><button type="button" role="tab" id="tb<?= $i ?>" aria-controls="pb<?= $i ?>" aria-selected="<?= $i ? 'false' : 'true' ?>"><?= $t ?></button><?php endforeach; ?></div>
  <?php foreach (array_values($bantuan) as $i => $x): ?><section role="tabpanel" id="pb<?= $i ?>" aria-labelledby="tb<?= $i ?>"<?= $i ? ' hidden' : '' ?>><?= $x ?></section><?php endforeach; ?></dialog>
<?php endif; ?>
<?php $laci = ob_get_clean();
$akhir = '<button type="button" class="tb tb--kuning" id="pk-selesai"' . ($selesai ? ' hidden' : '') . '>Selesai praktikum</button>' . View::bagian('partials/lanjut', ['langkah' => $langkah, 'dari' => 'praktikum', 'tampil' => $selesai, 'modulHref' => $dasar]); ?>
<div id="pk" data-total="<?= (int) $total ?>" data-selesai="<?= $selesai ? '1' : '0' ?>" data-progres="<?= e(url($dasar . '/praktikum/progres')) ?>">
<?= View::bagian('partials/ruang', ['kls' => 'ruang--pisah', 'balik' => [$dasar, 'Modul ' . $m['nomor']], 'nama' => $m['judul'], 'langkah' => $langkah, 'aktif' => 'praktikum', 'sub' => $sub, 'judul' => 'Praktikum',
    'alat' => $bantuan ? '<button type="button" class="tb tb--garis" data-laci="bantuan">Bantuan</button>' : '', 'isi' => $isi, 'akhir' => $akhir, 'laci' => $laci]) ?>
</div>
