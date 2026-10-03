<?php
// Daftar semua alamat (rute) aplikasi. Format: $router->get('/alamat', [Controller::class, 'fungsi'], ['middleware']);
/** @var Router $router */

$router->get('/', [AuthController::class, 'landing']);
$router->get('/health', [AuthController::class, 'health']);

// --- Masuk / daftar ---
$router->get('/masuk', [AuthController::class, 'formMasuk'], ['tamu']);
$router->post('/masuk', [AuthController::class, 'masuk'], ['tamu', 'csrf']);
$router->post('/keluar', [AuthController::class, 'keluar'], ['login', 'csrf']);

// --- Siswa ---
$s = ['login', 'peran:siswa'];
$sp = ['login', 'peran:siswa', 'csrf'];
$router->get('/siswa', [SiswaController::class, 'beranda'], $s);
$router->get('/modul', [SiswaController::class, 'daftarModul'], $s);
$router->get('/modul/{id}', [SiswaController::class, 'detailModul'], $s);
$router->get('/modul/{id}/materi', [SiswaController::class, 'materi'], $s);
$router->get('/modul/{id}/materi/pdf', [SiswaController::class, 'materiPdf'], $s);
$router->post('/modul/{id}/materi/progres', [SiswaController::class, 'materiProgres'], $sp);
$router->get('/kuis', [KuisController::class, 'daftar'], $s);
$router->get('/kuis/{jenis}', [KuisController::class, 'intro'], $s);
$router->post('/kuis/{jenis}/mulai', [KuisController::class, 'mulai'], $sp);
$router->get('/kuis/{jenis}/kerjakan', [KuisController::class, 'kerjakan'], $s);
$router->post('/kuis/{jenis}/jawab', [KuisController::class, 'jawab'], $sp);
$router->post('/kuis/{jenis}/selesai', [KuisController::class, 'selesai'], $sp);
$router->get('/kuis/{jenis}/hasil', [KuisController::class, 'hasil'], $s);

// Kelola pretest dan post-test (guru dan admin). Alamat tetap ("soal/baru") harus di atas alamat berparameter ("soal/{id}").
$router->get('/kelola/kuis', [KelolaKuisController::class, 'indeks'], $g);
$router->post('/kelola/kuis/{id}/atur', [KelolaKuisController::class, 'atur'], $gp);
$router->get('/kelola/kuis/soal/baru', [KelolaKuisController::class, 'soalBaru'], $g);
$router->post('/kelola/kuis/soal', [KelolaKuisController::class, 'soalSimpan'], $gp);
$router->get('/kelola/kuis/soal/{id}', [KelolaKuisController::class, 'soalForm'], $g);
$router->post('/kelola/kuis/soal/{id}', [KelolaKuisController::class, 'soalUbah'], $gp);
$router->post('/kelola/kuis/soal/{id}/hapus', [KelolaKuisController::class, 'soalHapus'], $gp);
$router->post('/kelola/kuis/hapus-contoh', [KelolaKuisController::class, 'hapusContoh'], $gp);
$router->get('/kelola/kuis/impor', [KelolaKuisController::class, 'impor'], $g);
$router->post('/kelola/kuis/impor', [KelolaKuisController::class, 'imporSimpan'], $gp);
$router->post('/kelola/kuis/percobaan/{id}/reset', [KelolaKuisController::class, 'reset'], $gp);
