# SafetyLog: Platform Keselamatan Kerja dan Keandalan Mesin

SafetyLog adalah platform closed-loop untuk keselamatan kerja (K3) dan
keandalan mesin di industri manufaktur. Alurnya empat langkah: Capture,
Resolve, Learn, Prevent. Laporan kondisi tidak aman atau gangguan mesin
tidak berhenti di chat atau kertas shift. Laporan itu menjadi kasus yang
punya penanggung jawab, tenggat, analisis akar penyebab, bukti perbaikan,
dan verifikasi oleh orang lain. Sesudah selesai, kasusnya terkunci dan
riwayatnya menjadi bahan belajar agar masalah yang sama tidak berulang.

Ini proyek tim. Saya mengerjakan sebagian besar pembangunan frontend dan
backend, dari skema database sampai halaman yang dipakai pekerja di HP.

## Siapa yang memakai

Ada empat peran dengan hak akses yang dibatasi di backend, bukan hanya di UI.

- Pelapor (`reporter`) memindai QR mesin atau memilih mesin secara manual,
  mengirim laporan dengan foto, lalu melihat laporan dan tindakannya sendiri.
- Supervisor membuka antrean kasus, menilai risiko dengan matriks 5x5,
  menunjuk PIC, dan mengelola tindakan CAPA.
- K3 atau verifikator (`hse`) memverifikasi perbaikan secara independen.
  Orang yang mengerjakan tindakan tidak boleh menjadi orang yang menutup
  kasusnya, termasuk admin.
- Admin mengelola site, area, mesin, cetak QR, pengguna dan peran, serta
  konfigurasi matriks risiko dan SLA.

Kasus berisiko Sedang atau Tinggi tidak bisa ditutup sebelum minimal satu
tindakan berjenis preventif selesai. Kasus yang berstatus Selesai terkunci,
dan hanya bisa dibuka lagi lewat alur resmi dengan alasan yang tercatat.
Riwayat perubahan status bersifat append-only: boleh ditambah, tidak boleh
diubah atau dihapus lewat aplikasi.

Setiap tabel operasional utama membawa `organization_id`. Semua query dan
endpoint dibatasi berdasarkan organisasi pengguna yang login, jadi data satu
perusahaan tidak terbaca oleh perusahaan lain. Ambang risiko, kategori,
jenis kasus, target SLA, dan label status disimpan di tabel konfigurasi.
Admin mengubahnya dari halaman konfigurasi tanpa deployment baru.

## Alur satu kasus

1. Pelapor memindai stiker QR di mesin, atau memilih mesin dari daftar kalau
   stiker rusak. Ia menandai apakah mesin berhenti dan apakah ada pekerja
   terdampak, menulis kronologi, dan melampirkan sampai lima foto yang
   dikompresi otomatis di browser.
2. Supervisor melakukan triase: keputusan `assess`, `reject`, atau
   `duplicate`, lalu skor keparahan dan kemungkinan 1 sampai 5, kategori,
   dan PIC kasus.
3. PIC menyelesaikan tindakan CAPA berjenis sementara, korektif, atau
   preventif. Setiap tindakan selesai dengan catatan hasil dan foto bukti,
   disertai analisis akar penyebab 5 Why dan 6M.
4. Verifikator independen meninjau semuanya. Ia menyetujui untuk mengunci
   kasus, atau menolak agar diperbaiki. Kalau masalah muncul lagi, kasus
   atau tindakan tertentu dibuka ulang dengan alasan wajib di audit log.

Untuk laporan berjenis insiden dengan orang terdampak, aplikasi menampilkan
pengingat untuk mengikuti prosedur darurat perusahaan terlebih dahulu.
Aplikasi ini bukan pengganti prosedur itu.

## Stack

Frontend adalah React 19 dengan Vite, Tailwind CSS, TanStack Query, React
Hook Form, dan Zod. Aplikasi ini PWA mobile-first dengan target sentuh
minimal 44px, mode siang dan malam, dan dukungan penuh Bahasa Indonesia dan
Bahasa Inggris. Backend adalah Laravel 12 dengan REST API dan Sanctum untuk
token sesi. Database utama PostgreSQL, dengan full-text search dan `pg_trgm`
untuk pencarian yang toleran terhadap salah ketik. SQLite dipakai untuk
pengembangan lokal dan test. Foto lampiran disimpan privat dan hanya keluar
lewat endpoint yang berotorisasi.

## Peran AI yang sengaja dibatasi

AI di SafetyLog adalah asisten, bukan pengambil keputusan. Backend
menghubungkannya lewat gateway ke layanan AI dan membungkus setiap jawaban
dengan penanda `requires_review`. Ada empat kemampuan: saran triase,
pembanding kasus mirip, draf tindakan, dan narasi ringkasan dashboard.

Batasnya tegas. Saran AI tidak pernah tersimpan otomatis ke database.
Ringkasan dashboard hanya boleh memakai angka yang sudah dihitung layanan
statistik aplikasi, AI dilarang mengarang angka baru. Pencarian kasus mirip
mengambil kandidat dari database lewat kemiripan teks `pg_trgm`, lalu AI
membandingkannya; AI tidak pernah mengarang nomor kasus. Semua endpoint AI
diberi throttle khusus. Versi MVP memakai data demo, dan produknya tidak
mengklaim fitur yang belum ada.

## Bahasa dan CI/CD

Antarmuka mendukung Bahasa Indonesia dan Bahasa Inggris. Lokalisasi
dikerjakan di empat lapisan sekaligus: teks UI statis, konten dinamis dan
pesan error, header `Accept-Language` pada setiap request API, serta prompt
dan output AI di backend. Cache ringkasan AI dipisahkan per bahasa, jadi
jawaban Inggris tidak tercampur jawaban Indonesia.

CI berjalan di GitHub Actions pada setiap push dan pull request. Job backend
menjalankan Pint, PHPUnit di SQLite, dan PHPUnit di PostgreSQL dengan
`pg_trgm`. Job frontend menjalankan test Vitest, oxlint, dan build produksi
Vite. Aturan tim melarang perubahan aturan bisnis tanpa feature test
otomatis, karena aturan seperti verifikator tidak sama dengan PIC dan wajib
preventif untuk risiko Sedang/Tinggi adalah inti produknya.

Produksi berjalan di shared hosting cPanel. Frontend hasil build disalin ke
`public_html`, API ke folder backend terpisah, dan API publiknya berada di
`api.safetylog.web.id`. Karena itu tidak ada proses service yang panjang
atau antrean terpisah; semua yang dikerjakan aplikasi adalah request pendek
yang terhubung ke PostgreSQL.
