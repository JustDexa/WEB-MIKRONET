<?php
// Router sederhana: mencocokkan METHOD + path ke sebuah fungsi controller.
// Pola path memakai {nama} untuk bagian yang berubah, contoh: /modul/{id}/lkpd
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

    private function tambah(string $method, string $pola, array $handler, array $mw): void
    {
        $regex = '#^' . preg_replace('#\{(\w+)\}#', '(?P<$1>[^/]+)', $pola) . '$#';
        $this->rute[] = [$method, $regex, $handler, $mw];
    }

    public function jalankan(string $method, string $path): void
    {
        foreach ($this->rute as [$m, $regex, $handler, $mw]) {
            if ($m !== $method || !preg_match($regex, $path, $cocok)) {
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
        Respon::galat(404, 'Halaman tidak ditemukan');
    }
}
