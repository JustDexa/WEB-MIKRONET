# Peta kode MIKRO-NET (untuk seluruh tim)

Tujuan dokumen ini: setiap anggota bisa menjelaskan sebagian backend dengan kata-katanya sendiri.
Aplikasinya sengaja **kecil dan tanpa framework** supaya seluruh alurnya bisa dibaca dalam beberapa jam.

## Alur satu permintaan (hafalkan ini)

```
Browser  ->  public/index.php  ->  Kernel::jalankan()        (memuat .env, memulai sesi)
         ->  app/rute.php      ->  Router mencocokkan METHOD + alamat
         ->  Middleware        (tamu? login? peran? token CSRF?)   <- penjaga di server
         ->  Controller        (baca input, panggil Model, putuskan hasil)
         ->  Model             (query SQL dengan prepared statement -> database)
         ->  View (app/views)  (HTML; semua data lewat e() supaya aman dari XSS)  -> Browser
```

## Struktur folder

| Folder / berkas | Isi | Catatan |
|---|---|---|
| `public/` | satu-satunya folder yang terlihat dari internet: `index.php`, `assets/` (css, js, gambar), `games/` | document root hosting |
| `app/Core/` | mesin kecil: `Router`, `Middleware`, `Auth`, `Csrf`, `DB`, `Env`, `View`, `Respon`, `helpers.php`, `komponen.php` (potongan tampilan), `keterangan.php` (teks tanda seru) | jarang diubah |
| `app/rute.php` | **daftar semua alamat** aplikasi | mulai membaca dari sini |
| `app/Controllers/` | logika per halaman: `AuthController`, `SiswaController`, `LkpdController`, `GuruController`, `AdminController`, `KuisController` (siswa), `KelolaKuisController` dan `KontenController` (guru/admin), `TindakController` (remidi dan pengayaan), `DiskusiController` | |
| `app/Models/` | semua SQL: `Pengguna`, `Kelas`, `Modul`, `Lkpd`, `Lembar`, `Kuis`, `Nilai`, `Tindak`, `Diskusi`, `Notifikasi`, serta `Tugas`, `Antrean`, `Ringkas` (rangkuman untuk beranda dan daftar) | satu-satunya tempat query |
| `app/views/` | tampilan: `layouts/` (kerangka), `partials/`, `auth/`, `siswa/`, `kuis/`, `diskusi/`, `guru/`, `kelola/`, `admin/`, `akun/` | |
| `database/` | `schema.sql` (tabel), `seed-*.sql` (data awal), `content/` (LKPD JSON, PDF contoh) | |
| `storage/` | unggahan dan log — **di luar `public/`** | diakses hanya lewat controller |
| `tests/` | `smoke.php` (uji otomatis), `buat-sqlite.php` | |

## Urutan membaca yang disarankan (± 3 jam)

1. `app/rute.php` — peta seluruh aplikasi.
2. `public/index.php` → `app/Core/Kernel.php` — bagaimana permintaan masuk.
3. `app/Core/Router.php`, `Middleware.php` — pencocokan alamat dan penjaga.
4. `app/Controllers/AuthController.php` + `app/Models/Pengguna.php` + `app/views/auth/masuk.php` — satu fitur utuh dari klik sampai database.
5. `database/schema.sql` — gambarkan hubungan antar tabel di kertas.
6. `app/Controllers/LkpdController.php` + `public/assets/js/lkpd.js` — fitur AJAX (simpan otomatis) dan unggah berkas.
7. `app/Controllers/GuruController.php` — otorisasi: guru hanya boleh melihat siswa di kelasnya.

## Konsep yang dicontohkan di kode ini

| Konsep | Di mana | Kaitan dengan RPS Pemrograman Web |
|---|---|---|
| Koneksi PHP–database (PDO) | `app/Core/DB.php` | Koneksi web dengan database |
| CRUD | `Pengguna`, `Kelas`, `Modul` (buat, baca, ubah, hapus) | Operasi CRUD |
| Metode HTTP GET/POST, kode status (302, 403, 404, 419, 422) | `rute.php`, `Respon.php` | HTTP Method / REST |
| AJAX + JSON | `lkpd.js`, `pdf-viewer.js`, `simulasi.js`, `AuthController::cekKode` | AJAX |
| Manajemen berkas (unggah aman) | `LkpdController::unggah`, `AdminController::unggahMateri` | File management |
| Function, kontrol alur, syntax PHP | seluruh `app/` | Syntax & logika PHP |
| Library | PDF.js (penampil PDF) | Library |
| REST API untuk mobile | **sprint berikutnya** | Service REST API |

## Keamanan yang sudah dipasang (dan di mana)

| Ancaman | Penangkal | Lokasi |
|---|---|---|
| SQL injection | prepared statement (`?`), tak pernah menyambung teks input ke SQL | `DB.php`, `Models/` |
| XSS | semua keluaran lewat `e()` | `helpers.php`, seluruh `views/` |
| CSRF | token di setiap form/AJAX yang mengubah data | `Csrf.php`, middleware `csrf` |
| Pencurian sandi | `password_hash` (bcrypt), sandi tak pernah disimpan polos | `Pengguna.php`, `AuthController` |
| Tebak sandi | batas 5 gagal / 15 menit per email | `AuthController::masuk`, tabel `login_percobaan` |
| Session fixation | `session_regenerate_id` saat login | `Auth::masuk` |
| Akses tanpa hak | pemeriksaan peran **di server**, bukan sekadar menyembunyikan menu | `Middleware`, `GuruController::bolehLihatSiswa` |
| Unggahan berbahaya | daftar ekstensi, cek isi (finfo), nama acak, disimpan di luar `public/` | `LkpdController::unggah` |
| Berkas internal bocor | `.htaccess` memblokir `app`, `database`, `storage`, `.env` | `.htaccess` |
| Game jahat | dijalankan di `iframe sandbox` (tanpa akses cookie) | `views/siswa/simulasi.php` |

## Pembagian belajar untuk 10 orang

Setiap orang memegang satu irisan: **menjelaskan alurnya di depan tim (5 menit)** dan mengerjakan **satu tugas kecil**
lewat cabang Git sendiri. Ketua meninjau Pull Request.

| # | Irisan | Berkas utama | Tugas kecil |
|---|---|---|---|
| 1 | Integrasi & hosting | `Kernel.php`, `.env`, `.htaccess`, `docs/DEPLOY-CPANEL.md` | deploy uji ke hosting, uji beban |
| 2 | Masuk & sesi | `AuthController`, `Auth`, `Middleware` | tambah aturan sandi (min. 1 angka) + uji |
| 3 | Database | `schema.sql`, `DB.php` | gambar ERD; tulis migrasi `002_...sql` untuk kolom baru |
| 4 | Pengguna & kelas | `Models/Pengguna`, `Models/Kelas`, `GuruController::kelas` | tambah "ubah nama kelas" (CRUD: update) |
| 5 | Modul & progres | `Models/Modul`, `SiswaController` | tampilkan tanggal terakhir belajar di daftar modul |
| 6 | Penampil materi | `materi.php`, `pdf-viewer.js`, `AdminController::unggahMateri` | tombol "lompat ke halaman N" |
| 7 | LKPD siswa | `LkpdController`, `lkpd.js`, `lkpd-p1.json` | tambah jenis butir baru (mis. `tanggal`) |
| 8 | Penilaian guru | `GuruController::penilaian*`, `Models/Antrean`, `Models/Lkpd` | tambah urutan "paling lama menunggu" |
| 9 | Panel admin | `AdminController`, `views/admin/` | tambah hitung siswa aktif per kelas |
| 11 | Pretest & post-test | `Models/Kuis`, `KuisController`, `KelolaKuisController`, `kuis.js` | tampilkan grafik N-gain per siswa |
| 10 | Tampilan & pengujian | `dalam.css`, `dalam.js`, `tests/smoke.php` | tambah 5 pemeriksaan baru di `smoke.php`; uji di HP |

**REST API v1** (`/api/v1`, rincian di `docs/API.md`) memakai pola yang sama (`rute.php` → Controller → Model) dengan respons JSON:
`ApiKontroler` (induk: format balasan, kode status), `ApiController` (token, profil, modul, materi, praktikum),
`ApiPengumpulanController` (isian + unggah foto praktikum), `ApiGuruController` (kelas, rekap pengumpulan, CRUD bank soal).
Token di `Models/Token.php` (tabel `api_token`, migrasi 021), middleware `token`. Diskusi dan notifikasi lewat API di `ApiDiskusiController`; notifikasi dibuat otomatis oleh `Models/Notifikasi.php` (tabel `notifikasi`, migrasi 022). `Router` mendukung GET, POST, PUT, PATCH, DELETE
dan membalas 405 + header `Allow` bila metodenya salah. Validasi unggahan ada di `Lkpd::simpanBerkas`, dipakai web dan API.

## Tampilan

| Berkas | Fungsi |
|---|---|
| `views/layouts/depan.php`, `auth.php` | halaman depan, masuk, dan daftar (`app.css`) |
| `views/layouts/app.php` | halaman dalam: menu samping, judul, isi, dan footer (`dalam.css`) |
| `views/layouts/ruang.php` | ruang kerja satu layar tanpa menu: materi, simulasi, praktikum, pengumpulan, LKPD, kuis |
| `app/Core/komponen.php` | potongan yang dipakai berulang: `kartu_angka()`, `bilah_tab()`, `chip()`, `sampul()`, `saklar_form()`, `info()` |
| `app/Core/keterangan.php` | penjelasan singkat di balik tanda seru; tambah istilah baru di sini |
| `public/assets/js/dalam.js` | tab, pencarian, saringan, nomor halaman (`data-hal="10"`), saklar, kotak konfirmasi |
| `public/assets/js/gerak.js`, `css/gerak.css` | pergantian halaman: hanya isi yang memudar, menu dan judul tetap |
| `public/assets/js/ruang.js` | pindah layar di ruang kerja |
| `public/assets/img/sampul/` | gambar sampul Modul 1–10 |

Setiap kali CSS atau JS berubah, naikkan `ASSET_VERSION` di `public/index.php` supaya browser tidak memakai berkas lama.

Warna, sudut, dan jarak diatur lewat variabel di awal `dalam.css`. Mode gelap memakai variabel yang sama di `[data-theme=dark]`.

## Aturan tim

1. Jangan menyambung input ke SQL. Selalu `?` + array parameter.
2. Jangan mencetak data tanpa `e()` di view.
3. Setiap form `POST` wajib `<?= csrf_field() ?>`, rute `POST` wajib middleware `csrf`.
4. Perubahan struktur database = berkas baru di `database/migrations/` (mis. `002_kelompok.sql`), bukan klik di phpMyAdmin.
5. Sebelum Pull Request: `php -l` pada berkas yang diubah dan `php tests/smoke.php` harus hijau.


## Tambahan: alur 6 langkah (Materi, Simulasi, Praktikum, Pengumpulan, LKPD, Refleksi)

| Berkas | Fungsi |
|---|---|
| `app/Models/Modul.php` | `langkah()` (status + penguncian berurutan), `berikut()`, `langkahTerbuka()`, `praktikum()` |
| `app/Controllers/Kontroler.php` | `langkahBuka()`: penjaga server untuk halaman dan endpoint AJAX |
| `app/Controllers/SiswaController.php` | halaman materi, simulasi, praktikum + `praktikumProgres` |
| `app/views/siswa/praktikum.php`, `public/assets/js/praktikum.js` | satu langkah per layar |
| `app/views/partials/lanjut.php` | tombol "Lanjut ke ..." |
| `app/Models/Lembar.php`, `LembarController.php`, `views/siswa/lembar.php`, `views/guru/lembar.php` | LKPD: PG dinilai otomatis saat dikumpulkan, uraian dinilai guru di `/guru/lkpd/{id}`; tabel `lembar_kerja`; soal di `database/content/lembar-p{N}.json` |
| `app/views/siswa/refleksi.php`, `SiswaController::refleksi/simpanRefleksi` | langkah 5; disimpan sebagai JSON di `modul_siswa.refleksi`, tampil juga di halaman penilaian guru |
| `app/Models/Tugas.php`, `views/siswa/tugas.php` | daftar tugas siswa: pretest, post-test, langkah yang belum selesai, remidi |
| `app/Core/View.php` | catatan: variabel internal berawalan `__` supaya data view (mis. `berkas`, `nama`) tidak tertimpa `extract()` |
| `database/content/*-pN.json`, `materi-pN.pdf/.pptx`, `bacaan-pN.pdf`, `modul-ajar-pN.pdf` | konten bawaan Modul 1–10 (rincian di `KONTRAK-KONTEN.md`) |
| `public/games/simulasi-p1/` … `simulasi-p10/` | game DMI tiap modul |
| `app/Models/Diagnostik.php`, `views/siswa/diagnostik.php` | kuis awal 5 soal per modul; tabel `diagnostik_jawaban`; rekap di Analisis → tab Kuis awal |
| `AdminController::slide` | `/kelola/modul/{id}/slide/{pdf|pptx}`: guru melihat slide dan mengunduh PPT |
| `public/assets/vendor/` | PDF.js lokal |
| `database/migrations/002_…` sampai `022_notifikasi.sql` | migrasi untuk database yang sudah berjalan (jalankan berurutan) |
