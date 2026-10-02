<?php
// Daftar semua alamat (rute) aplikasi. Format: $router->get('/alamat', [Controller::class, 'fungsi'], ['middleware']);
/** @var Router $router */

$router->get('/', [AuthController::class, 'landing']);
$router->get('/health', [AuthController::class, 'health']);

// --- Masuk / daftar ---
$router->get('/masuk', [AuthController::class, 'formMasuk'], ['tamu']);
$router->post('/masuk', [AuthController::class, 'masuk'], ['tamu', 'csrf']);
$router->post('/keluar', [AuthController::class, 'keluar'], ['login', 'csrf']);
$router->get('/kuis', [KuisController::class, 'daftar'], $s);
$router->get('/kuis/{jenis}', [KuisController::class, 'intro'], $s);
$router->post('/kuis/{jenis}/mulai', [KuisController::class, 'mulai'], $sp);
$router->get('/kuis/{jenis}/kerjakan', [KuisController::class, 'kerjakan'], $s);
$router->post('/kuis/{jenis}/jawab', [KuisController::class, 'jawab'], $sp);
$router->post('/kuis/{jenis}/selesai', [KuisController::class, 'selesai'], $sp);
$router->get('/kuis/{jenis}/hasil', [KuisController::class, 'hasil'], $s);
