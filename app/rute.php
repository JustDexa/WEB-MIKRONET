<?php
// Daftar semua alamat (rute) aplikasi. Format: $router->get('/alamat', [Controller::class, 'fungsi'], ['middleware']);
/** @var Router $router */

$router->get('/', [AuthController::class, 'landing']);
$router->get('/health', [AuthController::class, 'health']);

// --- Masuk / daftar ---
$router->get('/masuk', [AuthController::class, 'formMasuk'], ['tamu']);
$router->post('/masuk', [AuthController::class, 'masuk'], ['tamu', 'csrf']);
$router->post('/keluar', [AuthController::class, 'keluar'], ['login', 'csrf']);
$router->get('/modul/{id}/lembar', [LembarController::class, 'halaman'], $s);
$router->post('/modul/{id}/lembar/simpan', [LembarController::class, 'simpan'], $sp);
$router->post('/modul/{id}/lembar/kumpul', [LembarController::class, 'kumpul'], $sp);
$router->get('/modul/{id}/lkpd', [LkpdController::class, 'halaman'], $s);
$router->post('/modul/{id}/lkpd/simpan', [LkpdController::class, 'simpan'], $sp);
$router->post('/modul/{id}/lkpd/berkas', [LkpdController::class, 'unggah'], $sp);
$router->post('/modul/{id}/lkpd/kumpul', [LkpdController::class, 'kumpul'], $sp);
$router->post('/lkpd/berkas/{id}/hapus', [LkpdController::class, 'hapusBerkas'], $sp);
$router->get('/lkpd/berkas/{id}', [LkpdController::class, 'berkas'], ['login']);
