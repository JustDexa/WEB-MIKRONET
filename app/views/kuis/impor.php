<?php meta('judul', 'Impor soal');
$contoh = "1 | Berapa jumlah bit pada satu alamat IPv4? | 8 | 16 | 32 | 128 | C | semua\n2 | Perangkat yang meneruskan paket antarjaringan disebut? | Hub | Router | Repeater | Kabel UTP | B"; ?>
<?= View::bagian('partials/kepala', ['konteks' => 'Guru & Admin · Kuis', 'judul' => 'Impor soal sekaligus', 'sub' => 'Tempel banyak soal dari Excel atau Google Sheets. Kalau ada satu baris yang salah, tidak ada yang disimpan.', 'kembali' => ['/kelola/kuis#bank-soal', 'Bank soal']]) ?>
<div class="isi"><div class="kolom">
  <section class="card">
    <form method="post" action="<?= e(url('/kelola/kuis/impor')) ?>"><?= csrf_field() ?>
      <div class="field"><label for="data">Soal (satu soal per baris)</label><textarea class="input input--mono" id="data" name="data" rows="12" required spellcheck="false"><?= e($lama['data'] ?? '') ?></textarea></div>
      <button class="btn btn--utama" type="submit">Impor soal</button>
    </form>
  </section>
  <div><section class="card"><h2>Format kolom</h2>
    <p class="mini">Dipisah tanda <code>|</code> atau TAB (langsung tempel dari kolom spreadsheet):</p>
    <ol class="mini" style="padding-left:20px;line-height:1.7"><li>Nomor modul (<?= e(implode(', ', $nomor)) ?>; 0 = materi umum)</li><li>Pertanyaan</li><li>Pilihan A sampai E (minimal dua)</li><li>Kunci: huruf pilihan yang benar</li><li>Opsional: <code>semua</code>, <code>pre</code>, atau <code>post</code></li></ol>
    <p class="mini" style="margin-bottom:6px">Contoh:</p><pre class="kode-contoh"><?= e($contoh) ?></pre>
  </section></div>
</div></div>
