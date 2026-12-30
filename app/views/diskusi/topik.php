<?php
// Satu topik diskusi: pertanyaan, balasan, dan kotak untuk membalas.
meta('judul', $t['judul']);
meta('h1', '');
meta('aktif', 'diskusi');
meta('balik', ['/diskusi' . ($t['modul_id'] ? '?modul=' . (int) $t['modul_id'] : ''), $t['modul_id'] ? 'Diskusi Modul ' . (int) $t['modul_nomor'] : 'Semua diskusi']);
$umum = Diskusi::pengumuman($t);
$selesai = (bool) (int) $t['selesai'];
$bolehTandai = !$umum && ($pemilik || $moderator);
$aku = $umum || !$pemilik ? (Diskusi::guru($u) ? 'guru' : 'teman') : 'tanya';
$peranDi = fn(array $b): string => in_array($b['penulis_peran'], ['guru', 'admin'], true) ? 'guru' : ((int) $b['penulis_id'] === (int) $t['penulis_id'] ? 'tanya' : 'teman');
$tanda = ['guru' => '<span class="tanda tanda--guru">Guru</span>', 'tanya' => '<span class="tanda tanda--tanya">Penanya</span>', 'teman' => ''];
$aksi = fn(string $ke, string $isi, string $atribut = '', string $formulir = ''): string => '<form method="post" action="' . e(url('/diskusi/' . $ke)) . '"' . $formulir . '>' . csrf_field() . '<button ' . $atribut . '>' . $isi . '</button></form>'; ?>
<div class="dk-halaman">
  <article class="kartu topik<?= $umum ? ' topik--umum' : '' ?>">
    <header class="soal"><?= $t['modul_id'] ? sampul((int) $t['modul_nomor']) : gambar_jaringan() ?><div>
      <div class="soal-atas"><span class="tanda tanda--<?= $umum ? 'guru' : 'tanya' ?>"><?= $umum ? 'Pengumuman' : 'Pertanyaan' ?></span><small><?= $t['modul_id'] ? 'Modul ' . (int) $t['modul_nomor'] : 'Umum' ?> · <?= e($t['kelas_id'] === null ? 'Semua kelas' : $t['kelas_nama']) ?></small><?= $umum ? '' : chip(...Diskusi::capStatus($t + ['jumlah_balasan' => count($balasan), 'balasan_guru' => count(array_filter($balasan, fn($b) => $peranDi($b) === 'guru'))])) ?><?= (int) $t['disematkan'] ? chip('Disematkan', 'kuning') : '' ?></div>
      <h1><?= e($t['judul']) ?></h1>
      <div class="soal-orang"><?= muka($t['penulis_nama'], $umum ? 'muka--guru' : 'muka--tanya') ?><span><b><?= e($t['penulis_nama']) ?></b><small><?= e(waktu_lalu((string) $t['dibuat_pada'])) ?></small></span></div>
    </div></header>
    <div class="topik-isi">
      <p class="baca"><?= nl2br(e($t['isi'])) ?></p>
      <?php if (!$umum && $pemilik && (int) $t['jumlah_ikut']): ?><p class="ikut"><?= icon('users', 16) ?><?= (int) $t['jumlah_ikut'] ?> orang mengikuti pertanyaan ini</p>
      <?php elseif (!$umum && !$pemilik): ?><?= $aksi($t['id'] . '/ikut', icon('users', 17) . '<span>Saya juga ingin tahu' . ((int) $t['jumlah_ikut'] ? ' · ' . (int) $t['jumlah_ikut'] : '') . '</span>', 'class="tb tb--garis" aria-pressed="' . ((int) $t['saya_ikut'] ? 'true' : 'false') . '"', ' class="ikut-tahu"') ?><?php endif; ?>
      <?php if ($pemilik || $moderator): ?><div class="atur-topik">
        <?= $bolehTandai ? $aksi($t['id'] . '/selesai', icon('check', 16) . '<span>' . ($selesai ? 'Buka kembali' : 'Tandai selesai') . '</span>', 'class="tb tb--garis tb--kecil" aria-pressed="' . ($selesai ? 'true' : 'false') . '"') : '' ?>
        <?= $moderator ? $aksi($t['id'] . '/sematkan', icon('star', 16) . '<span>' . ((int) $t['disematkan'] ? 'Lepas sematan' : 'Sematkan') . '</span>', 'class="tb tb--garis tb--kecil" aria-pressed="' . ((int) $t['disematkan'] ? 'true' : 'false') . '"') : '' ?>
        <?= $aksi($t['id'] . '/hapus', 'Hapus', 'class="tb tb--garis tb--kecil"', ' data-konfirmasi="Hapus diskusi ini beserta semua balasannya?" data-ya="Hapus"') ?>
      </div><?php endif; ?>

      <section class="jawab">
        <?php if ($balasan): ?><h2 class="jumlah"><?= count($balasan) ?> balasan</h2><?php else: ?><?= sepi('chat', $umum ? 'Belum ada balasan' : 'Belum ada jawaban') ?><?php endif; ?>
        <ol class="utas">
          <?php foreach ($balasan as $b):
              $p = $peranDi($b);
              $terpilih = (bool) (int) $b['terpilih']; ?>
            <li class="jwb jwb--<?= $p ?><?= $terpilih ? ' jwb--pilih' : '' ?>" id="b<?= (int) $b['id'] ?>"><?= muka($b['penulis_nama'], 'muka--' . $p) ?><div class="jwb-kotak">
              <?php if ($terpilih): ?><p class="pita-ok"><?= icon('check', 16) ?>Jawaban terpilih</p><?php endif; ?>
              <p class="jwb-atas"><b><?= e($b['penulis_nama']) ?></b><?= $tanda[$p] ?><small><?= $p === 'teman' && $t['kelas_id'] === null && $b['kelas_nama'] ? e($b['kelas_nama']) . ' · ' : '' ?><?= e(waktu_lalu((string) $b['dibuat_pada'])) ?></small></p>
              <p><?= nl2br(e($b['isi'])) ?></p>
              <div class="jwb-aksi">
                <button type="button" data-balas="<?= e($b['penulis_nama']) ?>"><?= icon('balas', 16) ?>Balas</button>
                <?= $bolehTandai && $p !== 'tanya' ? $aksi('balasan/' . $b['id'] . '/pilih', icon('check', 16) . ($terpilih ? 'Lepas tanda' : 'Tandai jawaban'), 'class="ok"') : '' ?>
                <?= (int) $b['penulis_id'] === (int) $u['id'] || $moderator ? $aksi('balasan/' . $b['id'] . '/hapus', 'Hapus', '', ' data-konfirmasi="Hapus balasan ini?" data-ya="Hapus"') : '' ?>
              </div>
            </div></li>
          <?php endforeach; ?>
        </ol>
        <form class="balas" id="balas" method="post" action="<?= e(url('/diskusi/' . $t['id'] . '/balas')) ?>"><?= csrf_field() ?><?= muka($u['nama'], 'muka--' . $aku) ?><textarea name="isi" rows="1" maxlength="3000" required aria-label="Tulis balasan" placeholder="Tulis balasan"><?= e($draf) ?></textarea><button class="tb">Kirim</button></form>
      </section>
    </div>
  </article>
</div>
