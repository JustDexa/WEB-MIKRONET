<?php meta('judul', 'Alat bantu'); ?>
<?= View::bagian('partials/kepala', ['konteks' => 'Alat bantu', 'judul' => 'Alat bantu', 'sub' => 'Kumpulan alat untuk membantu belajar jaringan.']) ?>
<div class="isi"><div class="card segera-hadir">
  <div class="segera-ikon"><?= icon('wrench', 34) ?></div>
  <span class="segera-label">Segera hadir</span>
  <h2>Alat bantu sedang disiapkan</h2>
  <p>Kalkulator IP dan subnetting serta alat lainnya akan dibuka di pertemuan berikutnya. Untuk sekarang, fokus dulu ke modul, ya.</p>
  <a class="btn btn--utama" href="<?= e(url('/modul')) ?>">Ke daftar modul</a>
</div></div>
