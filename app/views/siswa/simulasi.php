<?php meta('judul', 'Simulasi'); meta('skrip', ['js/ruang.js', 'js/simulasi.js']);
$dasar = '/modul/' . $m['id']; $ada = $folder !== '';
$sudah = $p['game_skor'] !== null || (int) $p['simulasi_selesai'];
$teksSkor = $p['game_skor'] !== null ? 'Skor terbaik ' . (int) $p['game_skor'] . ' / ' . (int) $p['game_skor_maks'] : ($sudah ? 'Sudah selesai' : 'Belum ada skor');
$alat = $ada ? '<span class="chip' . ($sudah ? ' chip--hijau' : ' chip--abu') . '" id="game-status" aria-live="polite">' . e($teksSkor) . '</span><button type="button" class="tb tb--garis" data-penuh>' . icon('maximize', 17) . '<span>Layar penuh</span></button>' : '';
ob_start(); ?>
<?php if (!$ada): ?><section class="layar"><?= sepi('game', 'Simulasi belum dipasang', 'sepi--besar') ?></section>
<?php else: ?>
<section class="layar" data-panggung><iframe id="game" title="Simulasi" src="<?= e(url('/games/' . $folder . '/index.html') . '?v=' . ASSET_VERSION) ?>" name="<?= e((string) ($p['game_data'] ?? '')) ?>" sandbox="allow-scripts allow-same-origin allow-pointer-lock" data-hasil="<?= e(url($dasar . '/simulasi/hasil')) ?>" data-progres="<?= e(url($dasar . '/simulasi/progres')) ?>"></iframe>
  <button type="button" class="tb tb--kaca keluar-penuh" data-keluar-penuh><?= icon('x', 17) ?>Tutup</button></section>
<?php endif; ?>
<?php $isi = ob_get_clean(); ?>
<?php $bawah = ($ada ? '<button type="button" class="tb tb--garis" id="game-selesai"' . ($sudah ? ' hidden' : '') . ' data-konfirmasi-klik="Gunakan opsi ini hanya jika simulasi tidak dapat dibuka di perangkat Anda. Skor tidak akan dicatat.">Simulasi tidak muncul?</button>' : '')
    . View::bagian('partials/lanjut', ['langkah' => $langkah, 'dari' => 'simulasi', 'tampil' => (bool) $sudah, 'modulHref' => $dasar]); ?>
<?= View::bagian('partials/ruang', ['kls' => $ada ? 'ruang--penuh' : '', 'balik' => [$dasar, 'Modul ' . $m['nomor']], 'nama' => $m['judul'], 'langkah' => $langkah, 'aktif' => 'simulasi', 'judul' => 'Simulasi',
    'alat' => $alat, 'isi' => $isi, 'navigasi' => false, 'bawah' => $bawah]) ?>
