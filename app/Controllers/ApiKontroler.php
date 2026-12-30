<?php
// Kelas induk controller REST API (/api/v1). Semua balasan JSON:
//   berhasil: {"ok": true, "data": ...}      galat: {"ok": false, "pesan": "...", "galat": {...}}
// Kode status mengikuti arti HTTP: 200 OK, 201 Created, 204 No Content, 401, 403, 404, 405, 409, 422, 429.
abstract class ApiKontroler
{
    protected function kirim(mixed $data, int $kode = 200, array $tambahan = []): never
    {
        Respon::json(['ok' => true, 'data' => $data] + $tambahan, $kode);
    }

    /** 201 Created dengan header Location menuju sumber daya baru. */
    protected function dibuat(mixed $data, string $lokasi): never
    {
        header('Location: ' . $this->urlPenuh($lokasi));
        $this->kirim($data, 201);
    }

    protected function galat(int $kode, string $pesan, array $rinci = []): never
    {
        Respon::json(['ok' => false, 'pesan' => $pesan] + ($rinci ? ['galat' => $rinci] : []), $kode);
    }

    /** Isi permintaan: JSON (Content-Type: application/json) atau formulir biasa. */
    protected function masukan(): array
    {
        if (str_contains(strtolower((string) ($_SERVER['CONTENT_TYPE'] ?? '')), 'application/json')) {
            return input_json();
        }
        return $_POST;
    }

    protected function id(array $p, string $k = 'id'): int
    {
        return (int) ($p[$k] ?? 0);
    }

    /** Alamat lengkap (dengan skema dan host) supaya bisa langsung dibuka aplikasi mobile. */
    protected function urlPenuh(string $path): string
    {
        $https = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || strtolower((string) ($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '')) === 'https';
        $host = preg_replace('/[^A-Za-z0-9.\-:\[\]]/', '', (string) ($_SERVER['HTTP_HOST'] ?? 'localhost'));
        return ($https ? 'https' : 'http') . '://' . $host . url($path);
    }

    /** Modul yang sudah terbit. Modul lain dianggap tidak ada bagi siswa. */
    protected function modulTerbit(array $p): array
    {
        $m = Modul::byId($this->id($p));
        if (!$m || $m['status'] !== 'terbit') {
            $this->galat(404, 'Modul tidak ditemukan atau belum dibuka.');
        }
        return $m;
    }

    /** Tolak bila langkah modul masih terkunci (LANGKAH_URUT=1 dan langkah sebelumnya belum selesai). */
    protected function langkahBoleh(array $m, string $kunci): void
    {
        if (!Modul::langkahTerbuka($m, Auth::id(), $kunci)) {
            $this->galat(403, 'Selesaikan langkah sebelumnya terlebih dahulu.');
        }
    }

    /** Ringkasan pengguna yang aman dikirim (tanpa hash sandi). */
    protected function profil(array $u): array
    {
        return ['id' => (int) $u['id'], 'nama' => $u['nama'], 'email' => $u['email'], 'peran' => $u['peran'], 'nis' => $u['nis'] ?: null];
    }
}
