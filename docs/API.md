# REST API MIKRO-NET (v1)

API ini dipakai aplikasi mobile (Flutter) dan integrasi lain. Alamat dasarnya `https://<domain>/api/v1`
(di laptop: `http://localhost:8080/api/v1`). Semua balasan berupa JSON, kecuali unduhan berkas (PDF/gambar).

## Aturan umum

| Hal | Aturan |
|---|---|
| Otentikasi | `POST /api/v1/token` dengan email dan password → simpan `token`, lalu kirim header `Authorization: Bearer <token>` di setiap permintaan. Token berlaku 30 hari. Tanpa cookie, tanpa CSRF. |
| Format kiriman | JSON (`Content-Type: application/json`). Unggah berkas memakai `multipart/form-data`. |
| Balasan berhasil | `{"ok": true, "data": ...}` |
| Balasan galat | `{"ok": false, "pesan": "kalimat untuk pengguna", "galat": {...rincian opsional}}` |
| CORS | `Access-Control-Allow-Origin: *` (aman karena tidak memakai cookie); preflight `OPTIONS` dijawab `204`. |
| Keamanan | Token disimpan di database hanya sebagai hash SHA-256. Token dicabut otomatis saat sandi diganti atau direset admin. Login API memakai pembatas percobaan yang sama dengan halaman masuk. |

### Metode dan kode status

| Metode | Arti | Kode berhasil |
|---|---|---|
| `GET` | membaca data | `200 OK` |
| `POST` | membuat data baru / menjalankan aksi | `201 Created` + header `Location`, atau `200` untuk aksi |
| `PUT` | mengganti seluruh isi data | `200 OK` |
| `PATCH` | mengubah sebagian data | `200 OK` |
| `DELETE` | menghapus data | `204 No Content` |

| Kode galat | Kapan |
|---|---|
| `401 Unauthorized` | token tidak ada, salah, kedaluwarsa, atau email/password salah |
| `403 Forbidden` | peran tidak boleh (mis. siswa membuka bank soal), sandi sementara belum diganti, atau langkah modul masih terkunci |
| `404 Not Found` | data tidak ada atau bukan milikmu |
| `405 Method Not Allowed` | alamat ada tetapi metodenya salah; header `Allow` berisi metode yang boleh |
| `409 Conflict` | data dikunci (pengumpulan sudah dikirim, soal dipakai kuis yang sudah dikerjakan) |
| `422 Unprocessable Entity` | isian tidak valid; rincian di `galat` |
| `429 Too Many Requests` | terlalu banyak login gagal; tunggu sesuai header `Retry-After` |

## Daftar alamat

### Token dan profil (semua peran)

| Metode | Alamat | Keterangan |
|---|---|---|
| GET | `/api/v1` | keterangan API dan daftar alamat (tanpa token) |
| POST | `/api/v1/token` | `{email, password, perangkat?}` → `201 {token, jenis, kedaluwarsa_pada, pengguna}` |
| DELETE | `/api/v1/token` | keluar: mencabut token yang sedang dipakai → `204` |
| GET | `/api/v1/saya` | profil pemilik token (siswa: beserta kelasnya) |
| GET | `/api/v1/berkas/{id}` | unduh berkas pengumpulan: pemiliknya, guru pengampu kelasnya, atau admin |

### Siswa

| Metode | Alamat | Keterangan |
|---|---|---|
| GET | `/api/v1/modul` | 10 modul beserta status dan persen kemajuan |
| GET | `/api/v1/modul/{id}` | detail: tujuan pembelajaran, enam langkah dan statusnya, `materi_url`, `bacaan_url` |
| GET | `/api/v1/modul/{id}/materi` | slide materi (PDF) |
| GET | `/api/v1/modul/{id}/bacaan` | bahan bacaan (PDF) |
| GET | `/api/v1/modul/{id}/praktikum` | panduan praktikum per tahap dan langkah; gambar sudah berupa URL lengkap; `kemajuan` |
| PATCH | `/api/v1/modul/{id}/praktikum` | `{langkah?, selesai?}`: kemajuan hanya maju; `selesai` hanya bila sudah sampai langkah terakhir |
| GET | `/api/v1/modul/{id}/pengumpulan` | form pengumpulan: bagian, butir (jenis `teks`/`paragraf`/`pilihan`/`angka`/`berkas`; isian `angka` dikirim sebagai string), jawaban, berkas, status, nilai |
| PUT | `/api/v1/modul/{id}/pengumpulan` | `{jawaban: {id_butir: "isi"}}` menyimpan isian (bukan berkas) |
| POST | `/api/v1/modul/{id}/pengumpulan/berkas` | multipart `butir`, `berkas` → `201`; jenis: jpg, jpeg, png, webp, pdf, pkt, zip, rsc; maks. 20 MB |
| DELETE | `/api/v1/modul/{id}/pengumpulan/berkas/{berkas}` | hapus berkas sebelum dikirim → `204` |
| POST | `/api/v1/modul/{id}/pengumpulan/kirim` | kirim; `422` dengan `galat.kurang` berisi butir wajib yang belum diisi |

### Guru dan admin

| Metode | Alamat | Keterangan |
|---|---|---|
| GET | `/api/v1/kelas` | kelas yang diajar (admin: semua) |
| GET | `/api/v1/kelas/{id}/pengumpulan?modul={id}` | status pengumpulan tiap siswa beserta URL foto/berkasnya |
| GET | `/api/v1/soal?modul={nomor}` | bank soal pretest/post-test (0 = materi umum) |
| POST | `/api/v1/soal` | `{teks, modul_nomor, opsi[2..5], kunci (0-4 atau "A"-"E"), untuk: semua/pre/post}` → `201` |
| GET | `/api/v1/soal/{id}` | satu soal |
| PUT | `/api/v1/soal/{id}` | ganti seluruh isi soal (`409` bila soal dipakai kuis yang sudah dikerjakan) |
| DELETE | `/api/v1/soal/{id}` | hapus soal → `204` |

### Diskusi dan notifikasi (semua peran)

| Metode | Alamat | Keterangan |
|---|---|---|
| GET | `/api/v1/diskusi?modul={id}&status=&q=&hal=` | topik yang boleh dilihat (30 per halaman); `status`: `belum`/`selesai`/`saya`; balasan juga berisi `halaman`, `total`, dan `ruang` (pilihan ruang untuk menulis) |
| POST | `/api/v1/diskusi` | `{judul (≥5), isi (≥5), ruang: "umum" atau id kelas, modul_id?}` → `201`; `429` bila terlalu sering mengirim |
| GET | `/api/v1/diskusi/{id}` | topik + `balasan[]` (jawaban terpilih paling atas) |
| POST | `/api/v1/diskusi/{id}/balas` | `{isi (≥2)}` → `201`; peserta topik lain otomatis mendapat notifikasi |
| POST | `/api/v1/diskusi/{id}/ikut` | "Saya juga ingin tahu", tekan lagi untuk berhenti → `{ikut: true/false}`; `409` untuk penulis topik |
| GET | `/api/v1/notifikasi?sejak={id}` | notifikasi yang id-nya > `sejak` (maks. 50, terbaru dulu) + `belum_dibaca` |
| PATCH | `/api/v1/notifikasi/{id}` | tandai satu notifikasi dibaca → `204` |
| POST | `/api/v1/notifikasi/baca` | tandai semua dibaca → `{diubah}` |

Notifikasi dibuat otomatis oleh server (tabel `notifikasi`, migrasi 022):

| `jenis` | Kapan | Penerima | `tautan` |
|---|---|---|---|
| `balasan` | ada balasan baru di topik diskusi | penulis topik, pengikut, dan pembalas sebelumnya (kecuali yang membalas) | `{jenis: "diskusi", id}` |
| `modul` | admin mengubah status modul menjadi terbit | semua siswa di kelas aktif | `{jenis: "modul", id}` |
| `tugas` | guru membuka LKPD sebuah modul untuk kelasnya | siswa kelas itu | `{jenis: "modul", id}` |
| `nilai` | guru menilai pengumpulan, LKPD, remidi, atau pengayaan | siswa yang dinilai | `{jenis: "modul", id}` |

Aplikasi mobile cukup menyimpan id notifikasi terbesar yang sudah diterima, lalu memanggil `GET /notifikasi?sejak=<id itu>` secara berkala (mis. tiap 15 menit di latar belakang) dan menampilkan yang baru sebagai notifikasi HP.

## Contoh (curl)

```bash
# 1. Masuk, simpan token
curl -X POST http://localhost:8080/api/v1/token -H "Content-Type: application/json" \
     -d '{"email":"siswa1@mikronet.test","password":"Siswa12345","perangkat":"HP Andi"}'
# → {"ok":true,"data":{"token":"3f9c…","jenis":"Bearer","kedaluwarsa_pada":"2027-01-07 19:00:00","pengguna":{...}}}

TOKEN=3f9c…
# 2. Daftar modul
curl http://localhost:8080/api/v1/modul -H "Authorization: Bearer $TOKEN"

# 3. Isi pengumpulan Modul 9, unggah foto, lalu kirim
curl -X PUT http://localhost:8080/api/v1/modul/9/pengumpulan -H "Authorization: Bearer $TOKEN" \
     -H "Content-Type: application/json" -d '{"jawaban":{"kelompok":"Kelompok 2"}}'
curl -X POST http://localhost:8080/api/v1/modul/9/pengumpulan/berkas -H "Authorization: Bearer $TOKEN" \
     -F butir=s_topologi -F berkas=@topologi.jpg
curl -X POST http://localhost:8080/api/v1/modul/9/pengumpulan/kirim -H "Authorization: Bearer $TOKEN"

# 4. Keluar
curl -X DELETE http://localhost:8080/api/v1/token -H "Authorization: Bearer $TOKEN"
```

## Contoh Flutter (Dart, paket `http`)

```dart
final res = await http.post(Uri.parse('$base/api/v1/token'),
    headers: {'Content-Type': 'application/json'},
    body: jsonEncode({'email': email, 'password': sandi, 'perangkat': 'Aplikasi MIKRO-NET'}));
final token = jsonDecode(res.body)['data']['token'];

final req = http.MultipartRequest('POST', Uri.parse('$base/api/v1/modul/$id/pengumpulan/berkas'))
  ..headers['Authorization'] = 'Bearer $token'
  ..fields['butir'] = butirId
  ..files.add(await http.MultipartFile.fromPath('berkas', foto.path)); // foto dari image_picker
final kirim = await req.send(); // 201 bila berhasil
```

## Catatan pemasangan

- Jalankan migrasi `database/migrations/021_api_token.sql` (tabel `api_token`) lalu `022_notifikasi.sql` (tabel `notifikasi`) di database yang sudah berjalan.
- `public/.htaccess` meneruskan header `Authorization` ke PHP; tanpa baris itu sebagian hosting CGI/FastCGI membuangnya dan semua permintaan dibalas `401`.
- Uji otomatis seluruh alamat ada di `tests/smoke.php` bagian "REST API (/api/v1)".

## Tautan masuk web (aplikasi mobile)

| Metode | Alamat | Isi | Balasan |
|---|---|---|---|
| POST | `/api/v1/tautan-web` | `{"ke": "/modul/3/simulasi"}` | 201 `{url, kedaluwarsa_pada}` |
| GET | `/masuk/tautan?kode=..&ke=..` | (dibuka di WebView/peramban) | 302 ke halaman `ke`, sudah login |

Dipakai aplikasi untuk membuka langkah yang tampilannya ada di web (simulasi, LKPD, refleksi) tanpa siswa mengetik sandi lagi. Kode tautan acak 64 karakter, hanya hash-nya yang disimpan (tabel `api_token`, perangkat `tautan-web`), berlaku 2 menit, dan dihapus begitu dipakai. `ke` wajib jalur di dalam situs ini (diawali `/`, bukan `//`); kode tautan tidak bisa dipakai sebagai token Bearer.

## Kemajuan membaca materi (aplikasi mobile)

| Metode | Alamat | Isi | Balasan |
|---|---|---|---|
| PATCH | `/api/v1/modul/{id}/materi` | `{"halaman": 12, "total": 41}` | 200 `{halaman, total, selesai}` |

Dikirim aplikasi saat siswa membaca slide materi PDF, supaya langkah Materi bisa selesai dari HP. Aturannya sama dengan halaman materi di web: yang disimpan halaman terjauh, jadi kemajuan tidak pernah mundur. `halaman` 0 sampai `total`, `total` 1 sampai 2000; di luar itu `422`. Khusus siswa.

