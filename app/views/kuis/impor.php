<?php meta('judul', 'Impor soal'); meta('balik', ['/kelola/kuis#bank-soal', 'Bank soal']); meta('aktif', 'modul'); ?>
<div class="dua">
  <section class="kartu"><form method="post" action="<?= e(url('/kelola/kuis/impor')) ?>" data-impor><?= csrf_field() ?>
    <div class="isian"><label for="data">Satu soal per baris</label><textarea class="mono" id="data" name="data" rows="11" required spellcheck="false" placeholder="1 | Berapa bit alamat IPv4? | 8 | 16 | 32 | 128 | C"><?= e($lama['data'] ?? '') ?></textarea></div>
    <output aria-live="polite"></output><button class="tb">Impor</button></form></section>
  <section class="kartu"><header><h2>Urutan kolom</h2></header><ol class="urutan"><li>Nomor modul, 0 untuk umum</li><li>Pertanyaan</li><li>Pilihan A sampai E</li><li>Huruf kunci</li><li>Boleh ditambah pre atau post</li></ol><p class="nota">Pisahkan kolom dengan tanda | atau salin langsung dari Excel.</p></section>
</div>
