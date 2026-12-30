<?php
// Menilai LKPD. Dipakai juga untuk remidi dan pengayaan lewat $label dan $dasar (alamat aksi).
$label ??= 'LKPD';
$dasar ??= '/guru/lkpd/' . $lb['id'];
meta('judul', 'Nilai ' . $label . ' ' . $siswa['nama']); meta('h1', $siswa['nama']); meta('balik', ['/guru/penilaian', 'Penilaian']); meta('aktif', $pengguna['peran'] === 'admin' ? 'beranda' : 'penilaian'); meta('skrip', ['js/guru.js']);
meta('aksi', chip($label . ' Modul ' . $m['nomor'] . ($kelas ? ', ' . $kelas['nama'] : '')));
$jaw = $lb['jawaban_arr'];
$kumpul = $lb['status'] === 'dikumpulkan';
$pg = $def['pg'] ?? [];
$uraian = $def['uraian'] ?? [];
$benar = Lembar::jumlahBenar($def, $jaw);
$poin = Lembar::poinPg($def);
$jPg = $kumpul ? count(array_filter($pg, fn($s) => array_key_exists($s['id'], $jaw))) : count($pg);
$skorPg = $kumpul ? (int) $lb['skor_pg'] : $benar * $poin;
$dinilai = array_filter($uraian, fn($s) => array_key_exists($s['id'], $jaw));
$tab = $pg ? [['Pilihan ganda', '', $benar . '/' . $jPg]] : [];
foreach ($uraian as $i => $s) { $tab[] = [count($uraian) === 1 ? 'Uraian' : 'Uraian ' . ($i + 1)]; }
$u0 = $pg ? 1 : 0;
// Yang belum dinilai langsung membuka uraian pertama, karena pilihan gandanya sudah dinilai otomatis.
$buka = $u0 && $dinilai && $kumpul && $lb['nilai'] === null ? 1 : 0; ?>
<div class="dua dua--nilai">
  <section class="kartu"><?= bilah_tab('jw', $tab, $buka, 'Jawaban siswa') ?>
    <?php if ($pg): ?><?= buka_panel('jw', 0, $buka) ?><p class="sr"><?= $benar ?> dari <?= $jPg ?> benar</p><?= View::bagian('partials/pembahasan', ['pg' => $pg, 'jaw' => $jaw, 'guru' => true, 'kumpul' => $kumpul]) ?></section><?php endif; ?>
    <?php foreach ($uraian as $i => $s): $t = trim((string) ($jaw[$s['id']] ?? '')); ?><?= buka_panel('jw', $i + $u0, $buka) ?><div class="uraian"><h2><?= nl2br(e($s['soal'])) ?></h2>
      <?php if (!array_key_exists($s['id'], $jaw) && $kumpul): ?><p class="pesan pesan--info">Soal ini tidak dinilai karena ditambahkan setelah siswa mengumpulkan jawaban.</p><?php else: ?><blockquote><?= $t === '' ? 'Tidak dijawab' : nl2br(e($t)) ?></blockquote><?php endif; ?>
      <?php if (trim((string) ($s['kunci'] ?? '')) !== ''): ?><details><summary>Kunci<?= icon('arrow', 17) ?></summary><p><?= nl2br(e($s['kunci'])) ?></p></details><?php endif; ?></div></section><?php endforeach; ?>
  </section>
  <?php if (!$kumpul): ?><section class="kartu"><?= sepi('clock', 'Belum dikumpulkan siswa', 'sepi--besar') ?></section>
  <?php else: $butir = []; foreach ($dinilai as $i => $s) { $butir[] = ['u[' . $i . ']', trim((string) ($s['topik'] ?? '')) ?: 'Uraian ' . ($i + 1), (int) ($s['maks'] ?? 10), $lb['skor_uraian_arr'][$i] ?? null, 0]; } ?>
    <?= View::bagian('partials/rubrik', ['aksi' => $dasar, 'dasar' => $skorPg, 'maks' => Lembar::maksUntuk($def, $jaw), 'nilai' => $lb['nilai'], 'catatan' => $lb['catatan'] ?? '', 'butir' => $butir,
        'atas' => $pg ? '<div class="rubrik-tetap"><span>Pilihan ganda</span><output><b>' . $skorPg . '</b> / ' . $jPg * $poin . '</output>' . batang($benar, max(1, $jPg)) . '</div>' : '',
        'bawah' => $label === 'Remidi' ? '<p class="rubrik-batas">' . icon('award', 18) . 'Nilai akhir paling tinggi ' . (int) Nilai::aturan($kelas)['kkm'] . '</p>' : '']) ?><?php endif; ?>
</div>
