<?php meta('judul', 'Ganti password'); ?>
<?= View::bagian('partials/kepala', ['konteks' => 'Akun', 'judul' => $wajib ? 'Buat password baru' : 'Ganti password', 'sub' => $wajib ? 'Akunmu memakai password sementara. Ganti dulu sebelum lanjut.' : 'Pilih password yang belum kamu pakai di tempat lain.']) ?>
<div class="isi"><div class="card" style="max-width:520px">
  <form method="post" action="<?= e(url('/akun/password')) ?>">
    <?= csrf_field() ?>
    <div class="field"><label for="lama">Password saat ini</label><input class="input" id="lama" name="lama" type="password" autocomplete="current-password" required></div>
    <div class="field"><label for="baru">Password baru</label><input class="input" id="baru" name="baru" type="password" autocomplete="new-password" minlength="8" required aria-describedby="baru-hint"><div class="hint" id="baru-hint">Minimal 8 karakter.</div></div>
    <div class="field"><label for="baru2">Ulangi password baru</label><input class="input" id="baru2" name="baru2" type="password" autocomplete="new-password" required></div>
    <button class="btn btn--utama" type="submit">Simpan password</button>
  </form>
</div></div>
