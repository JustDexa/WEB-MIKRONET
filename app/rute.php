<?php
// Daftar semua alamat (rute) aplikasi. Format: $router->get('/alamat', [Controller::class, 'fungsi'], ['middleware']);
/** @var Router $router */

$router->get('/', [AuthController::class, 'landing']);
$router->get('/health', [AuthController::class, 'health']);
