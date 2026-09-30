<?php
// Membuat database SQLite dari database/schema.sql (hanya untuk pengujian otomatis tanpa MySQL).
// Pemakaian: php tests/buat-sqlite.php /jalan/ke/test.sqlite [--dev]
$root = dirname(__DIR__);
$tujuan = $argv[1] ?? $root . '/storage/test.sqlite';
if (is_file($tujuan)) {
    unlink($tujuan);
}
$sql = file_get_contents($root . '/database/schema.sql');
$sql = preg_replace('/INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY/', 'INTEGER PRIMARY KEY AUTOINCREMENT', $sql);
$sql = preg_replace('/\)\s*ENGINE=[^;]*;/', ');', $sql);
$sql = str_replace(['INT UNSIGNED', 'LONGTEXT'], ['INTEGER', 'TEXT'], $sql);
$pdo = new PDO('sqlite:' . $tujuan);
$pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
$pdo->exec('PRAGMA foreign_keys = ON');
$pdo->exec($sql);
$pdo->exec(file_get_contents($root . '/database/seed-modul.sql'));
$pdo->exec(file_get_contents($root . '/database/seed-kuis.sql'));
if (in_array('--dev', $argv, true)) {
    $pdo->exec(file_get_contents($root . '/database/seed-dev.sql'));
}
echo "OK: $tujuan\n";
