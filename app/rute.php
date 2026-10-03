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
