<?php require_once ROOT.'/app/Models/AlatJaringan.php'; ?>
<nav class="lab-links" aria-label="Alat bantu terkait">
<strong>Alat bantu P<?= (int)$m['nomor'] ?></strong>
<?php foreach (AlatJaringan::terkait((int)$m['nomor']) as $kodeAlat): ?>
<a target="_blank" rel="noopener" href="<?= e(url('/alat/subnet?alat='.$kodeAlat)) ?>"><?= e(AlatJaringan::MENU[$kodeAlat]) ?> ↗</a>
<?php endforeach ?>
</nav>