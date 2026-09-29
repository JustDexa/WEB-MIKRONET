<?php
// Pembungkus PDO. Semua query WAJIB memakai prepared statements (tanda ?).
// Dengan begitu input pengguna tidak pernah disambung ke teks SQL -> aman dari SQL injection.
final class DB
{
    private static ?PDO $pdo = null;

    public static function pdo(): PDO
    {
        if (self::$pdo) {
            return self::$pdo;
        }
        $driver = Env::get('DB_DRIVER', 'mysql');
        if ($driver === 'sqlite') {
            // Hanya untuk pengujian otomatis (tanpa server MySQL).
            $pdo = new PDO('sqlite:' . Env::get('DB_SQLITE', ROOT . '/storage/test.sqlite'));
            $pdo->exec('PRAGMA foreign_keys = ON');
        } else {
            $dsn = sprintf(
                'mysql:host=%s;port=%s;dbname=%s;charset=utf8mb4',
                Env::get('DB_HOST', '127.0.0.1'),
                Env::get('DB_PORT', '3306'),
                Env::get('DB_NAME', 'mikronet')
            );
            $pdo = new PDO($dsn, Env::get('DB_USER', 'root'), Env::get('DB_PASS', ''));
        }
        $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
        if ($driver !== 'sqlite') {
            $pdo->setAttribute(PDO::ATTR_EMULATE_PREPARES, false);
            // Samakan jam MySQL (NOW(), CURRENT_TIMESTAMP) dengan zona waktu PHP (WIB = +07:00).
            $pdo->exec("SET time_zone = '" . date('P') . "'");
        }
        return self::$pdo = $pdo;
    }

    /** Semua baris hasil query. */
    public static function semua(string $sql, array $p = []): array
    {
        $st = self::pdo()->prepare($sql);
        $st->execute($p);
        return $st->fetchAll();
    }

    /** Satu baris (atau null). */
    public static function satu(string $sql, array $p = []): ?array
    {
        $st = self::pdo()->prepare($sql);
        $st->execute($p);
        $r = $st->fetch();
        return $r === false ? null : $r;
    }

    /** Satu nilai (kolom pertama baris pertama). */
    public static function nilai(string $sql, array $p = []): mixed
    {
        $st = self::pdo()->prepare($sql);
        $st->execute($p);
        $r = $st->fetchColumn();
        return $r === false ? null : $r;
    }

    /** INSERT/UPDATE/DELETE. Mengembalikan jumlah baris terpengaruh. */
    public static function jalankan(string $sql, array $p = []): int
    {
        $st = self::pdo()->prepare($sql);
        $st->execute($p);
        return $st->rowCount();
    }

    /** INSERT dan kembalikan id baru. */
    public static function sisip(string $sql, array $p = []): int
    {
        $st = self::pdo()->prepare($sql);
        $st->execute($p);
        return (int) self::pdo()->lastInsertId();
    }

    /** Jalankan beberapa perintah sekaligus: semua berhasil, atau tidak ada yang tersimpan. */
    public static function transaksi(callable $kerja): void
    {
        $pdo = self::pdo();
        $pdo->beginTransaction();
        try {
            $kerja();
            $pdo->commit();
        } catch (Throwable $e) {
            $pdo->rollBack();
            throw $e;
        }
    }
}
