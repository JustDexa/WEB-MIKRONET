<?php
// Router sederhana: mencocokkan METHOD + path ke sebuah fungsi controller.
// Pola path memakai {nama} untuk bagian yang berubah, contoh: /modul/{id}/lkpd
// Metode HTTP yang didukung: GET, POST, PUT, PATCH, DELETE (PUT/PATCH/DELETE dipakai REST API di /api/v1).
final class Router
{
    private array $rute = [];

    public function get(string $pola, array $handler, array $mw = []): void
    {
        $this->tambah('GET', $pola, $handler, $mw);
    }

    public function post(string $pola, array $handler, array $mw = []): void
    {
        $this->tambah('POST', $pola, $handler, $mw);
    }

    public function put(string $pola, array $handler, array $mw = []): void
    {
        $this->tambah('PUT', $pola, $handler, $mw);
    }

    public function patch(string $pola, array $handler, array $mw = []): void
    {
        $this->tambah('PATCH', $pola, $handler, $mw);
    }

    public function delete(string $pola, array $handler, array $mw = []): void
    {
        $this->tambah('DELETE', $pola, $handler, $mw);
    }

    private function tambah(string $method, string $pola, array $handler, array $mw): void
    {
        $regex = '#^' . preg_replace('#\{(\w+)\}#', '(?P<$1>[^/]+)', $pola) . '$#';
        $this->rute[] = [$method, $regex, $handler, $mw];
    }

    /** Metode yang terdaftar untuk sebuah path (untuk header Allow dan preflight CORS). */
    public function metodeUntuk(string $path): array
    {
        $ada = [];
        foreach ($this->rute as [$m, $regex]) {
            if (preg_match($regex, $path)) {
                $ada[$m] = true;
            }
        }
        if (isset($ada['GET'])) {
            $ada['HEAD'] = true;
        }
        return array_keys($ada);
    }

    public function jalankan(string $method, string $path): void
    {
        // HEAD diperlakukan seperti GET (server web membuang isi balasannya).
        $cari = $method === 'HEAD' ? 'GET' : $method;
        foreach ($this->rute as [$m, $regex, $handler, $mw]) {
            if ($m !== $cari || !preg_match($regex, $path, $cocok)) {
                continue;
            }
            $param = [];
            foreach ($cocok as $k => $v) {
                if (is_string($k)) {
                    $param[$k] = urldecode($v);
                }
            }
            // Middleware dijalankan berurutan; kalau ada yang gagal, ia sendiri yang mengakhiri permintaan.
            foreach ($mw as $aturan) {
                Middleware::cek($aturan);
            }
            [$kelas, $fungsi] = $handler;
            (new $kelas())->$fungsi($param);
            return;
        }
        // Path dikenal tetapi metodenya tidak: 405 Method Not Allowed beserta daftar metode yang boleh.
        $boleh = $this->metodeUntuk($path);
        if ($boleh) {
            header('Allow: ' . implode(', ', $boleh));
            Respon::galat(405, 'Metode ' . $method . ' tidak didukung untuk alamat ini. Gunakan: ' . implode(', ', $boleh) . '.');
        }
        Respon::galat(404, 'Halaman tidak ditemukan');
    }
}
