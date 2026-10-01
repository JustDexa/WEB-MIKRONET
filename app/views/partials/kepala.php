<?php /* Kepala halaman (pita biru). Variabel: $judul, $konteks, $sub, $kembali [href, label], $jejak (daftar langkah), $aktif (kunci langkah halaman ini), $naik (bool: isi di bawahnya menumpang ke atas pita) */ ?>
<header class="kepala<?= !empty($naik) ? ' kepala--naik' : '' ?>">
  <div class="jar"><?= jaringan() ?></div>
  <div class="kepala-dalam">
    <?php if (!empty($kembali)): ?><a class="kembali" href="<?= e(url($kembali[0])) ?>"><?= icon('back', 18) ?><?= e($kembali[1]) ?></a><?php endif; ?>
    <?php if (!empty($konteks)): ?><p class="konteks"><?= e($konteks) ?></p><?php endif; ?>
    <h1><?= e($judul) ?></h1>
    <?php if (!empty($sub)): ?><p class="sub"><?= e($sub) ?></p><?php endif; ?>
    <?php if (!empty($jejak)): ?><?= View::bagian('partials/jejak', ['langkah' => $jejak, 'aktif' => $aktif ?? '', 'berikut' => $berikut ?? null]) ?><?php endif; ?>
  </div>
</header>
