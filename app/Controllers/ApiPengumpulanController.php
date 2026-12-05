<?php
// REST API v1: Pengumpulan hasil praktikum siswa (isian + foto/berkas), dipakai aplikasi mobile untuk mengirim foto praktik.
final class ApiPengumpulanController extends ApiKontroler
{
    /** Modul, definisi form, dan baris pengumpulan siswa (dibuat bila $buat). */
    private function konteks(array $p, bool $buat): array
    {
        $m = $this->modulTerbit($p);
        $this->langkahBoleh($m, 'lkpd');
        $def = Lkpd::definisi((int) $m['nomor']);
        if (!$def) {
            $this->galat(404, 'Form pengumpulan untuk modul ini belum tersedia.');
        }
        $pg = $buat ? Lkpd::pastikan((int) $m['id'], Auth::id()) : Lkpd::ambil((int) $m['id'], Auth::id());
        return [$m, $def, $pg];
    }

    private function berkasJson(array $b): array
    {
        return [
            'id' => (int) $b['id'], 'butir' => $b['butir_id'], 'nama' => $b['nama_asli'], 'mime' => $b['mime'], 'ukuran' => (int) $b['ukuran'],
            'url' => $this->urlPenuh('api/v1/berkas/' . $b['id']), 'dibuat_pada' => $b['dibuat_pada'],
        ];
    }

    /** Isi lengkap: bagian, butir (beserta jawaban dan berkasnya), status, dan nilai bila sudah dinilai guru. */
    private function isi(array $def, ?array $pg): array
    {
        $berkas = [];
        foreach ($pg ? Lkpd::berkas((int) $pg['id']) : [] as $b) {
            $berkas[$b['butir_id']][] = $this->berkasJson($b);
        }
        $bagian = [];
        foreach ($def['bagian'] as $bg) {
            $butir = [];
            foreach ($bg['butir'] ?? [] as $x) {
                $butir[] = [
                    'id' => $x['id'], 'jenis' => $x['jenis'], 'label' => $x['label'] ?? $x['id'], 'petunjuk' => $x['petunjuk'] ?? null,
                    'wajib' => ($x['wajib'] ?? true) !== false, 'opsi' => $x['opsi'] ?? null,
                    'maks_berkas' => $x['jenis'] === 'berkas' ? (int) ($x['maks_berkas'] ?? 3) : null,
                    'jawaban' => $x['jenis'] === 'berkas' ? null : ($pg['jawaban_arr'][$x['id']] ?? ''),
                    'berkas' => $x['jenis'] === 'berkas' ? ($berkas[$x['id']] ?? []) : null,
                ];
            }
            $bagian[] = ['judul' => $bg['judul'] ?? '', 'butir' => $butir];
        }
        return [
            'judul' => $def['judul'] ?? 'Pengumpulan', 'petunjuk' => $def['petunjuk'] ?? null,
            'status' => $pg['status'] ?? 'belum', 'dikumpulkan_pada' => $pg['dikumpulkan_pada'] ?? null,
            'nilai' => isset($pg['nilai']) ? (int) $pg['nilai'] : null, 'catatan_guru' => $pg['catatan'] ?? null,
            'jenis_berkas' => array_keys(Lkpd::EKSTENSI), 'maks_byte' => Lkpd::MAKS_BYTE,
            'bagian' => $bagian,
        ];
    }

    /** GET /api/v1/modul/{id}/pengumpulan */
    public function tampil(array $p): void
    {
        [, $def, $pg] = $this->konteks($p, false);
        $this->kirim($this->isi($def, $pg));
    }

    /** PUT /api/v1/modul/{id}/pengumpulan {jawaban: {id_butir: "teks"}} — simpan isian (butir berkas lewat /berkas). */
    public function simpan(array $p): void
    {
        [, $def, $pg] = $this->konteks($p, true);
        if ($pg['status'] === 'dikumpulkan') {
            $this->galat(409, 'Pengumpulan sudah dikirim dan dikunci.');
        }
        $in = $this->masukan();
        if (!is_array($in['jawaban'] ?? null)) {
            $this->galat(422, 'Kirim objek "jawaban" berisi id butir dan isiannya.', ['jawaban' => 'wajib berupa objek']);
        }
        $tidakDikenal = array_values(array_diff(array_keys($in['jawaban']), array_keys(array_filter(Lkpd::butir($def), fn($b) => $b['jenis'] !== 'berkas'))));
        if ($tidakDikenal) {
            $this->galat(422, 'Ada id butir yang tidak dikenal atau berjenis berkas.', ['jawaban' => $tidakDikenal]);
        }
        Lkpd::simpanJawaban((int) $pg['id'], $def, $in['jawaban']);
        $this->kirim($this->isi($def, Lkpd::byId((int) $pg['id'])));
    }

    /** POST /api/v1/modul/{id}/pengumpulan/berkas (multipart: butir, berkas) → 201 */
    public function unggah(array $p): void
    {
        [$m, $def, $pg] = $this->konteks($p, true);
        [$kode, $pesan, $b] = Lkpd::simpanBerkas($pg, $def, (string) ($_POST['butir'] ?? $_POST['butir_id'] ?? ''), $_FILES['berkas'] ?? null);
        if ($pesan) {
            $this->galat($kode, $pesan);
        }
        $this->dibuat($this->berkasJson($b), 'api/v1/berkas/' . $b['id']);
    }

    /** DELETE /api/v1/modul/{id}/pengumpulan/berkas/{berkas} → 204 */
    public function hapusBerkas(array $p): void
    {
        [$m, , $pg] = $this->konteks($p, false);
        $b = Lkpd::berkasById($this->id($p, 'berkas'));
        if (!$b || !$pg || (int) $b['pengumpulan_id'] !== (int) $pg['id']) {
            $this->galat(404, 'Berkas tidak ditemukan.');
        }
        if ($pg['status'] === 'dikumpulkan') {
            $this->galat(409, 'Pengumpulan sudah dikirim dan dikunci.');
        }
        Lkpd::hapusBerkas($b);
        Respon::kosong();
    }

    /** POST /api/v1/modul/{id}/pengumpulan/kirim — kumpulkan; 422 beserta daftar butir wajib yang masih kosong. */
    public function kirimkan(array $p): void
    {
        [, $def, $pg] = $this->konteks($p, true);
        if ($pg['status'] === 'dikumpulkan') {
            $this->galat(409, 'Pengumpulan sudah dikirim sebelumnya.');
        }
        $kurang = Lkpd::kekurangan($def, $pg);
        if ($kurang) {
            $this->galat(422, 'Masih ada yang belum diisi.', ['kurang' => $kurang]);
        }
        Lkpd::kumpulkan((int) $pg['id']);
        $this->kirim($this->isi($def, Lkpd::byId((int) $pg['id'])));
    }

    /** GET /api/v1/berkas/{id} — unduh berkas: pemiliknya, guru pengampu kelasnya, atau admin. */
    public function berkas(array $p): void
    {
        $b = Lkpd::berkasById($this->id($p));
        if (!$b || !GuruController::bolehLihatSiswa(Auth::pengguna(), (int) $b['siswa_id'])) {
            $this->galat(404, 'Berkas tidak ditemukan.');
        }
        $tampil = str_starts_with($b['mime'], 'image/') || $b['mime'] === 'application/pdf';
        Respon::berkas(ROOT . '/storage/uploads/lkpd/' . basename($b['jalan']), $b['nama_asli'], $b['mime'], !$tampil);
    }
}
