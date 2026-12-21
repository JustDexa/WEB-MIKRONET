<?php $guru = (Auth::pengguna()['peran'] ?? '') === 'guru'; ?>
<section class="kartu"><div class="sepi sepi--besar"><?= icon('users', 28) ?><b>Belum ada kelas</b><?php if ($guru): ?><a class="tb" href="<?= e(url('/guru/kelas/baru')) ?>">Buat kelas</a><?php endif; ?></div></section>
