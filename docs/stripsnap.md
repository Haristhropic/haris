# StripSnap: Web Photobooth untuk Event

StripSnap adalah web photobooth untuk event yang saya bangun sendiri, dari
produk sampai deployment. Penyelenggara membagikan satu link. Tamu membuka
link itu di HP sendiri, memilih layout, jepret atau unggah foto dari galeri,
menghias strip dengan filter, stiker, dan frame, lalu menyimpan hasilnya.
Tidak ada aplikasi yang diinstall, tidak ada akun tamu, dan tidak ada antrean
di satu booth fisik. HP tamu adalah booth-nya.

Proyek ini adalah proyek solo: riset produk, desain antarmuka, frontend,
backend, skema database, pipeline test, dan deployment semuanya saya kerjakan.

## Alur tamu

1. Tamu membuka `/booth` dan memilih layout: Strip 2, Strip 3, Strip 4,
   Grid 2x2, atau Single.
2. Tamu bisa memakai kamera dengan hitung mundur 3 detik per bidikan, atau
   mode unggah (`/booth?mode=upload`) untuk memilih foto yang sudah ada di
   galeri HP. Kamera hanya bisa diakses lewat HTTPS atau `localhost`.
3. Foto ditata ulang, diganti, dihapus, digeser, dan di-zoom per slot sebelum
   lanjut ke studio.
4. Di studio, strip digambar jadi satu PNG di canvas browser: filter foto,
   stiker tempel, dan frame. Tombol retake selalu tersedia sebelum menyimpan;
   tidak ada batas dan tidak ada koin.
5. PNG disimpan lewat `POST /api/sessions`. Halaman hasil `/p/[accessKey]`
   menampilkan strip, QR ke halaman yang sama, dan tombol unduh yang
   menambah `download_count`.
6. Kalau tamu mencentang "Tampilkan di galeri publik", PNG yang sama juga
   diunggah ke Cloudinary dan muncul di `/gallery`. Foto tanpa centang tidak
   pernah muncul di galeri.

Foto asli dari kamera atau galeri tidak pernah dikirim ke server. Semua
pemrosesan upload terjadi di browser: format yang diterima JPEG, PNG, WebP,
AVIF, HEIC, dan HEIF (tergantung kemampuan decode browser), dibatasi 25 MB dan
60 megapiksel, diperkecil ke sisi terpanjang 1440px, di-encode ulang sebagai
JPEG, dan metadata seperti GPS serta nama kamera ikut terbuang. Orientasi
EXIF dihormati. Yang dikirim ke server selalu hanya PNG strip final, lewat
jalur yang sama dengan hasil kamera.

## Arsitektur

```text
Browser tamu / admin
  -> Next.js (App Router) di Vercel
       halaman publik, booth, studio, galeri, admin
  -> Route API Next.js
       sesi foto, unduh, katalog frame, galeri, cron retensi
  -> Neon Postgres (Drizzle ORM)
       sesi foto, frame admin, pengguna admin, hitungan unduhan
  -> Vercel Blob privat (produksi) / folder lokal (dev)
       file strip privat per sesi
  -> Cloudinary (hanya untuk yang dipublikasikan)
       foto galeri publik dan frame buatan admin
```

Komponen server dan client dipisah mengikuti pola App Router. Halaman hasil
dan foto pertama galeri dirender di server supaya gambar pertama ditemukan
tanpa menunggu hidrasi. Booth, studio, dan tombol unduh adalah komponen
client karena ketiganya berinteraksi langsung dengan kamera, canvas, dan
klik unduh.

## Data dan penyimpanan

Strip privat disimpan di Vercel Blob dengan akses private, atau di folder
lokal saat development. Tidak ada URL Blob publik yang bocor ke halaman
hasil; file disajikan lewat `/api/files/[...path]` yang hanya menerima
basename PNG yang aman.

Galeri publik adalah jalur terpisah yang disengaja. Saat foto dipublikasikan,
PNG yang sama diunggah ke Cloudinary dan `public_id`-nya memakai id baris
database, bukan `accessKey`. `accessKey` adalah kapabilitas yang membuka
halaman hasil dan endpoint unduh; kalau nilai itu ikut masuk ke URL aset
publik, siapa pun yang menyalin tautan gambar ikut memegang kuncinya. Karena
itu keduanya dipisah.

Foto publik tidak pernah kedaluwarsa selama masih dipublikasikan. Job
retensi melewati baris yang sudah terbit, dan admin bisa menyembunyikan foto
dari `/admin/storage`: salinan Cloudinary dihapus, salinan privat tamu tetap
ada, dan sesi kembali mengikuti retensi biasa.

## Frame, filter, dan stiker

Studio punya tujuh frame canvas bawaan (Pita, Kucing, Mata, Spidol, Hantu,
Neon, Balap) yang digambar dari primitif yang sama untuk swatch, pratinjau,
dan PNG tersimpan. Frame dua jendela (Kultur) dan tiga jendela (Fiksi)
dikelola admin: PNG diunggah dari dashboard, jendela fotonya dideteksi
otomatis dari alpha channel, lalu metadata dan jendelanya disimpan di Neon.
Frame hanya muncul di layout yang cocok. Tamu juga bisa membuat frame custom
yang hanya hidup di sesi studio itu, tanpa menyentuh database.

Stiker tempel (Senyum, Cakep, Squad, Bestie, Party, Gemes) digambar di canvas
dan menempel di strip sebagai bagian dari PNG final, bukan lapisan terpisah.

## Admin dan keamanan

Dashboard ada di `/admin`, sengaja tidak ditautkan dari beranda atau footer
dan halamannya memasang `robots: noindex`. Itu menyembunyikan pintunya, bukan
menguncinya. Login memeriksa email dan password terhadap tabel `users`,
menolak role selain `ADMIN`, lalu memasang cookie sesi yang ditandatangani
HMAC dengan kunci `SESSION_SECRET`. Yang mengunci adalah pemeriksaan sesi di
setiap aksi admin, yang membalas `401` tanpa cookie yang sah. Akun admin
pertama dibuat oleh seed dari `ADMIN_EMAIL` dan `ADMIN_PASSWORD`. Seed
bersifat upsert berdasarkan email: mengganti password lalu menjalankan seed
lagi memperbarui akun yang sama, sedangkan mengganti email membuat akun
admin kedua dan akun lama tetap aktif. Kredensial contoh hanya untuk lokal
dan harus diganti sebelum deploy.

Retensi berjalan lewat `POST /api/cron/cleanup` dengan bearer token
`CRON_SECRET`, dijadwalkan harian oleh Vercel cron. Sesi privat dan filenya
dihapus otomatis 24 jam setelah sesi dibuat. Di produksi endpoint cron
membalas 503 kalau secret-nya belum diset, jadi job ini tidak pernah terbuka
tanpa sengaja. Semua waktu di database adalah UTC tanpa zona waktu, dan
perbandingan kedaluwarsa memakai `now() at time zone 'utc'`; kesalahan di
titik ini pernah membuat job retensi diam-diam gagal total.

## Bidikan kamera dan mode cermin

Booth memakai tampilan cermin seperti kamera depan HP. Bingkai tidak diambil
sebelum `readyState` cukup dan frame video yang benar-benar baru sudah
datang, lalu diperiksa bukan frame kosong atau frame rata. Effect yang
menempelkan stream ke elemen video juga dijaga tidak me-assign ulang
`srcObject` karena itu me-restart pipeline media. Hasil jepretan diperkecil
ke sisi terpanjang 1440px sebelum disimpan supaya draft di `sessionStorage`
tidak penuh oleh data URL multi-megabyte dari kamera 4K.

Draft studio adalah poin rapuh lain: ia hidup di `sessionStorage` dan harus
stabil secara referensial, di-memoize terhadap string mentahnya, atau studio
bisa menampilkan "belum ada foto" padahal tamu baru saja jepret, atau malah
memakai foto run sebelumnya. Invariant ini dijaga test regresi khusus.

## Test

Ada 12 skrip Playwright di `scripts/` yang menutupi perjalanan booth sampai
unduhan dengan kamera palsu: hero statis yang tidak pernah meminta kamera,
timer 3 detik dan pembatalannya, cermin yang sama antara pratinjau dan file
tersimpan, draft saat penyimpanan penuh, unggah 2/3/4 foto dan penyesuaian
layout otomatis, tally unduhan tanpa reload, semua rute dan tautan navigasi,
serta dialog kembali dari booth dan studio. Verifikasi rilis yang dipakai:
typecheck, lint, build produksi, lalu rangkaian e2e itu.

## Keterbatasan yang diakui

Dokumentasi baru proyek ini mencatat tiga keterbatasan secara terbuka.
Belum ada pendaftaran organizer mandiri: satu-satunya akun admin dibuat oleh
seed, jadi jalur self-serve belum ada. Belum ada lapisan i18n di UI aplikasi:
UI yang terpasang masih berbahasa Indonesia penuh, dan komitmen dwibahasa
saat ini hidup di dokumentasi, bukan di aplikasi. Endpoint unggah sesi
publik belum memakai autentikasi dan belum ada rate limit, jadi untuk
produk internet terbuka itu adalah vektor biaya dan penyalahgunaan yang
harus ditutup sebelum pendaftaran umum dibuka.

## Deployment

Produksi berjalan di Vercel: import repo, set `DATABASE_URL`,
`SESSION_SECRET`, `CRON_SECRET`, dan kredensial Cloudinary, hubungkan Blob
store privat, jalankan migrasi Drizzle sekali di database baru, lalu deploy
branch `main`. Kamera hanya aktif di HTTPS, jadi domain produksi adalah
syarat fungsi, bukan kosmetik. QR dan tautan berbagi mengikuti origin
request, jadi tetap benar di domain produksi maupun preview. Batas unggahan
PNG final adalah 4 MB di Vercel dan 12 MB di lokal, ditegakkan di
`POST /api/sessions`.
