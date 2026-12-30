<?php meta('judul', 'Nilai praktik ' . $siswa['nama']); meta('h1', $siswa['nama']); meta('balik', ['/guru/penilaian', 'Penilaian']); meta('aktif', $pengguna['peran'] === 'admin' ? 'beranda' : 'penilaian'); meta('skrip', ['js/guru.js']);
meta('aksi', chip('Praktik Modul ' . $m['nomor'] . ($kelas ? ', ' . $kelas['nama'] : '')));
$rubrik = $def['rubrik'] ?? [];
$jaw = $pg['jawaban_arr'];
$bagian = array_values(array_filter($def['bagian'] ?? [], fn($b) => !empty($b['butir'])));
// Tab pertama yang terbuka adalah bagian yang berisi bukti foto atau berkas.
$buka = 0;
foreach ($bagian as $i => $b) { if (array_filter($b['butir'], fn($x) => !empty($berkas[$x['id']]))) { $buka = $i; break; } }
$tab = array_map(fn($b) => [preg_replace('/^[A-Z]\.\s+/', '', (string) ($b['judul'] ?? 'Jawaban'))], $bagian);
if ($refleksi) { $tab[] = ['Refleksi']; }
$maks = array_sum(array_map(fn($r) => isset($r['maks']) ? max(1, (int) $r['maks']) : 4, $rubrik)); ?>
<div class="dua dua--nilai">
  <section class="kartu"><?= bilah_tab('bk', $tab, $buka, 'Isi pengumpulan') ?>
    <?php foreach ($bagian as $i => $b): ?><?= buka_panel('bk', $i, $buka, 'lihat') ?><div class="bukti-siswa">
      <?php foreach ($b['butir'] as $x): $v = trim((string) ($jaw[$x['id']] ?? '')); ?>
        <?php if ($x['jenis'] === 'berkas'): ?><figure><figcaption><?= e($x['label']) ?></figcaption>
          <?php if (empty($berkas[$x['id']])): ?><p class="kosong">Tidak ada berkas</p><?php endif; ?>
          <?php foreach ($berkas[$x['id']] ?? [] as $f): $ke = e(url('/lkpd/berkas/' . $f['id'])); ?><?php if (str_starts_with($f['mime'], 'image/')): ?><a href="<?= $ke ?>" target="_blank" rel="noopener"><img src="<?= $ke ?>" alt="<?= e($x['label'] . ', ' . $f['nama_asli']) ?>" loading="lazy"></a><?php else: ?><a class="berkasku" href="<?= $ke ?>" target="_blank" rel="noopener"><?= icon('file', 18) ?><b><?= e($f['nama_asli']) ?></b><small><?= e(ukuran_berkas((int) $f['ukuran'])) ?></small></a><?php endif; ?><?php endforeach; ?></figure>
        <?php else: ?><dl class="jawab-refleksi"><div><dt><?= e($x['label']) ?></dt><dd><?= $v === '' ? '–' : nl2br(e($v)) ?></dd></div></dl><?php endif; ?>
      <?php endforeach; ?></div></section><?php endforeach; ?>
    <?php if ($refleksi): ?><?= buka_panel('bk', count($bagian), $buka, 'lihat') ?><?= View::bagian('partials/refleksi-jawaban', ['refleksi' => $refleksi, 'tujuan' => $tujuan, 'khusus' => Modul::refleksiKhusus((int) $m['nomor']), 'kls' => 'jawab-refleksi']) ?></section><?php endif; ?>
  </section>
  <?php if ($pg['status'] !== 'dikumpulkan'): ?><section class="kartu"><?= sepi('clock', 'Belum dikumpulkan siswa', 'sepi--besar') ?></section>
  <?php elseif (!$rubrik): ?><section class="kartu"><div class="sepi sepi--besar"><?= icon('clip', 28) ?><b>Kriteria penilaian modul belum tersedia</b><a class="tb" href="<?= e(url('/kelola/modul/' . $m['id'] . '/isi/lkpd')) ?>">Buat kriteria</a></div></section>
  <?php else: ?><?= View::bagian('partials/rubrik', ['aksi' => '/guru/penilaian/' . $pg['id'], 'dasar' => 0, 'maks' => $maks, 'nilai' => $pg['nilai'], 'catatan' => $pg['catatan'] ?? '',
      'butir' => array_map(fn($r, $i) => ['r[' . $i . ']', $r['kriteria'], isset($r['maks']) ? max(1, (int) $r['maks']) : 4, $rubrikSkor[$i] ?? null, isset($r['maks']) ? 0 : 1], $rubrik, array_keys($rubrik))]) ?><?php endif; ?>
</div>
