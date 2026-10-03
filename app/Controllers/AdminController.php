<?php
// Halaman admin: ringkasan, pengguna, modul (termasuk unggah PDF materi), dan daftar kelas.
final class AdminController extends Kontroler
{
    public function ringkasan(array $p): void
    {
        $this->tampil('admin/ringkasan', [
            'jumlah' => [
                'siswa' => Pengguna::hitung('siswa'), 'guru' => Pengguna::hitung('guru'),
                'kelas' => (int) DB::nilai('SELECT COUNT(*) FROM kelas'),
                'lkpd' => (int) DB::nilai("SELECT COUNT(*) FROM lkpd_pengumpulan WHERE status = 'dikumpulkan'"),
            ],
            'modul' => Modul::semua(),
            'terbaru' => DB::semua("SELECT u.nama, u.peran, u.dibuat_pada FROM users u ORDER BY u.id DESC LIMIT 6"),
        ]);
    }
}
