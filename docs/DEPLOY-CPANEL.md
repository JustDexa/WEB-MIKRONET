# Deploy MIKRO-NET ke hosting cPanel

Berlaku untuk hosting Linux dengan cPanel (Biznet Gio, Dewaweb, Rumahweb, dll.). Waktu: ± 30–45 menit.
Sebelum membeli, tanyakan ke CS: **versi PHP (butuh 8.2+), ekstensi pdo_mysql, batas upload, entry process/inode, SSL gratis, SSH/Git**.

## 1. Domain dan HTTPS
1. Arahkan domain ke hosting (nameserver dari penyedia hosting).
2. cPanel → **SSL/TLS Status** → *Run AutoSSL* → tunggu gembok hijau. Aktifkan **Force HTTPS Redirect** (Domains).

## 2. Versi PHP
cPanel → **Select PHP Version** (atau *MultiPHP Manager*) → pilih **8.2 atau lebih tinggi**.
Di *Extensions* pastikan `pdo_mysql`, `mbstring`, `fileinfo` aktif.

## 3. Database
1. cPanel → **MySQL Databases** → buat database (mis. `akun_mikronet`) dan pengguna (mis. `akun_app`) dengan sandi kuat.
2. **Add User To Database** → pilih semua hak (*ALL PRIVILEGES*).
3. cPanel → **phpMyAdmin** → pilih database → **Import**, berurutan:
   1. `database/schema.sql`
   2. `database/seed-modul.sql`
   3. `database/seed-kuis.sql` (pretest dan post-test berstatus Draf + 30 soal asli)
   4. `database/admin-awal.sql` — **edit dulu** email admin di dalamnya. Sandi awal `GantiSaya-2026`, dipaksa ganti saat masuk pertama.
4. **Jangan** impor `seed-dev.sql` (akun uji) ke hosting.

**Jalan pintas:** keempat berkas di atas sudah digabung dalam `database/setup-hosting.sql` (edit email admin di bagian bawahnya dulu). Untuk laptop pakai `database/setup-laptop.sql` (dengan akun uji). Keduanya menghapus tabel lama lebih dulu, jadi aman diimpor ulang ke database yang sudah ada isinya.

### Mulai bersih (reset akun dan progres)
- **Database baru di hosting** (langkah 3 di atas) sudah otomatis bersih: tidak ada akun selain admin, tidak ada progres. Ini cara yang disarankan.
- **Mau memakai database dari laptop** (mis. karena sudah mengubah modul atau soal lewat panel admin)? Di phpMyAdmin laptop impor
  `database/reset-data.sql` (menghapus semua akun, kelas, progres, pengumpulan, refleksi, dan hasil kuis; modul, materi, game,
  pretest/post-test, dan bank soal tetap), lalu impor `database/admin-awal.sql`, baru *Export* database dan *Import* ke hosting.
- Saat mengunggah folder proyek, **jangan ikut sertakan** isi `storage/uploads/lkpd/`, `storage/logs/*.log`, `storage/*.sqlite`, dan `.env` laptop.
  Isi `storage/uploads/materi/` boleh ikut bila kamu pernah mengunggah PDF lewat panel admin.

## 4. Unggah berkas
Pilih **salah satu**:

**Cara A (disarankan): document root langsung ke `public/`**
1. Unggah seluruh isi proyek ke folder di luar `public_html`, mis. `/home/akun/mikronet/`
   (File Manager → Upload zip → Extract; atau Git/SSH bila tersedia).
2. cPanel → **Domains** → domain ini → ubah **Document Root** menjadi `mikronet/public`.
   Bila hosting tidak mengizinkan, pakai Cara B.

**Cara B: seluruh proyek di `public_html`**
Unggah semua isi proyek ke `public_html/`. Berkas `.htaccess` di akar sudah mengarahkan semua permintaan ke `public/`
dan memblokir folder internal (`app`, `database`, `storage`, dst.). Pastikan **Show Hidden Files** aktif di File Manager
supaya `.htaccess` ikut terunggah.

## 5. Berkas `.env` di server
Buat berkas `.env` di **akar proyek** (sejajar dengan folder `app`), isi:

```
APP_ENV=production
DB_HOST=localhost
DB_PORT=3306
DB_NAME=akun_mikronet
DB_USER=akun_app
DB_PASS=SANDI_DARI_LANGKAH_3
APP_TZ=Asia/Jakarta
```

`APP_TZ` membuat semua jam (simpan otomatis, waktu kumpul, pretest) memakai WIB walaupun server hosting berada di zona waktu lain.

`APP_ENV=production` menyembunyikan detail galat dari pengguna dan mengaktifkan cookie sesi khusus HTTPS.

## 6. Izin folder
`storage/uploads/materi`, `storage/uploads/lkpd`, dan `storage/logs` harus **dapat ditulis** (izin `755`, atau `775` bila diminta;
jangan `777`). Di File Manager: klik kanan → *Change Permissions*.

## 7. Batas unggah
Berkas `public/.user.ini` sudah berisi batas 25 MB. Bila unggahan PDF/foto gagal, di **Select PHP Version → Options** naikkan
`upload_max_filesize` ke 25M dan `post_max_size` ke 30M.

## 8. Uji
1. Buka `https://domainmu/health` → `{"ok":true,"modul":10,...}`.
2. Masuk sebagai admin (email dari `admin-awal.sql`) → ganti sandi → Pengguna → tambah akun guru → catat sandi sementara.
3. Guru masuk → Kelas → buat kelas → catat **kode kelas**.
4. Buka `https://domainmu/daftar` di HP, daftar sebagai siswa uji dengan kode itu → kerjakan Modul 1 sampai LKPD.
5. Pastikan alamat ini menampilkan **403/404** (bukan isi berkasnya): `/.env`, `/app/rute.php`, `/database/schema.sql`, `/storage/logs/app.log`.

## 9. Uji beban (wajib sebelum 5 Oktober)
Simulasikan kelas masuk bersamaan (± 40 siswa). Contoh dengan `ab` (Apache Bench) dari laptop:
`ab -n 200 -c 20 https://domainmu/masuk`. Perhatikan: tidak ada error 500/503 dan waktu respons wajar. Batas *entry process*
shared hosting adalah titik lemah utama; bila sering 503, naik paket atau pindah VPS.

## 10. Cadangan
- cPanel → **Backup** → unduh *Home Directory* dan *MySQL Databases* sebelum P1 dan setelah tiap pertemuan.
- Folder `storage/uploads` berisi materi dan foto siswa — ikut dicadangkan.

## Daftar centang keamanan
- [ ] HTTPS aktif dan dipaksa
- [ ] `APP_ENV=production`
- [ ] Sandi admin awal sudah diganti
- [ ] Tidak ada akun uji (`@mikronet.test`) di database produksi
- [ ] `/.env`, `/app/…`, `/database/…`, `/storage/…` tidak bisa dibuka lewat browser
- [ ] Sandi database kuat dan hanya ada di `.env`
- [ ] Cadangan pertama sudah diunduh
