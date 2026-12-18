# SKOMDA: Dokumentasi DevOps Website dan CMS SMK Telkom Sidoarjo

Skomda adalah website resmi dan CMS SMK Telkom Sidoarjo.
Skomda adalah proyek tim. Bagian saya adalah DevOps.
Saya menyiapkan VPS, jaringan, Docker, pipeline CI/CD, deployment, Redis, observability, dan backup untuk portal ini.

## Arsitektur

Portal berjalan sebagai aplikasi web bilingual Bahasa Indonesia dan Bahasa Inggris, dengan fitur informasi PPDB, pendaftaran Trial Class dan Virtual Class, portal lowongan BKK, TEFA, dan pengelolaan berita melalui CMS. Pengelolaan konten dilakukan lewat admin yang tidak dipublikasikan di navigasi utama, dengan path `/gate-internal-skomda`.

Ringkasan komponen aplikasi:

- Frontend Next.js 16.3.6 mode standalone, berjalan di port 3000 di dalam jaringan privat.
- Backend Go dengan framework Fiber, berjalan di port 8080 di dalam jaringan privat.
- PostgreSQL di Supabase sebagai database utama.
- Redis 7.4 untuk rate limiting, cache publik singkat, dan lease konkurensi AI.
- Cloudinary untuk media.
- Chatbot AI melalui gateway NexusRouter.

Diagram teks jalur request untuk halaman dan API publik:

```text
[Browser] -> [Cloudflare DNS/TLS] -> [Cloudflare Tunnel]
  container skomda-cloudflared, dikelola di luar Compose
      -> [Nginx edge nginx:1.28-alpine]
         satu-satunya ingress, jaringan skomda-runtime
         listen 3000 web / 8080 api
      -> [Frontend A/B Next.js standalone, port internal 3000]
      -> [Backend A/B Go Fiber, port internal 8080]
             -> [Supabase PostgreSQL]
             -> [Redis 7.4, jaringan privat]
  eksternal: [Cloudinary media]   [NexusRouter gateway AI]
```

Catatan penting dari diagram di atas:

- Hanya Nginx edge yang menerima traffic dari tunnel.
- Port frontend, backend, PostgreSQL, dan Redis tidak dipublikasikan ke internet.
- Frontend dan backend masing-masing berjalan sebagai dua replica pada satu slot aktif.
- Stack observability berjalan terpisah dari stack aplikasi, lihat bagian Observability.

Tabel lapisan:

| Lapisan | Komponen | Keterangan |
| --- | --- | --- |
| Edge internet | Cloudflare DNS dan TLS | DNS dan terminasi TLS berada di Cloudflare |
| Tunnel | `skomda-cloudflared` | Container `cloudflared`, dikelola di luar Compose |
| Ingress VPS | Nginx `nginx:1.28-alpine` | Satu-satunya ingress, jaringan `skomda-runtime` |
| Web | Frontend Next.js 16.3.6 standalone | Port internal 3000, dua replica per slot |
| API | Backend Go Fiber | Port internal 8080, dua replica per slot |
| Database | PostgreSQL di Supabase | Database utama aplikasi |
| Cache dan koordinasi | Redis 7.4 | Jaringan privat, terproteksi autentikasi |
| Media eksternal | Cloudinary | Penyimpanan media |
| AI eksternal | NexusRouter | Gateway untuk chatbot AI |
| Observability | Prometheus, Loki, Grafana, nginx-exporter | Berjalan di project infra terpisah |

## Network edge: Cloudflare dan Nginx

### Cloudflare dan tunnel

Saya menangani penyiapan VPS, Cloudflare, domain forwarding, Docker, CI/CD, Nginx, dan Redis untuk deployment ini. Pada sisi jaringan, hostname publik diarahkan melalui Cloudflare, DNS dan terminasi TLS berada di Cloudflare, lalu traffic masuk ke VPS melalui Cloudflare Tunnel.

Container tunnel bernama `skomda-cloudflared` dan dikelola di luar Docker Compose, sehingga tunnel tidak dapat dibuat ulang hanya dari file Compose di repo. Konsekuensi operasional ini saya catat apa adanya di bagian Kendala.

Domain yang saat ini live adalah domain demo:

- Frontend demo: `https://linear.smktelkom-sidoarjo.my.id`
- API demo: `https://api-linear.smktelkom-sidoarjo.my.id`

Domain kanonis `smktelkom-sda.sch.id` sudah ada di kode, antara lain sebagai `metadataBase` dan sitemap, tetapi menurut catatan proyek promosinya masih menunggu persetujuan pemilik, jadi saya tidak menulis langkah promosi di dokumen ini.

### Nginx edge

Nginx adalah satu-satunya ingress ke aplikasi, memakai image `nginx:1.28-alpine` di jaringan privat `skomda-runtime`, listen di port 3000 untuk web dan 8080 untuk API.

Perilaku routing yang saya konfigurasi:

- Upstream frontend dan backend memakai strategi `least_conn`.
- Setiap upstream memakai `keepalive 32`.
- Konfigurasi upstream dibuat per rilis oleh `scripts/render-edge.py`.
- Script tersebut men-pin alamat IP upstream pada saat render.
- `server_tokens` dimatikan.
- HSTS diaktifkan.
- Gzip diaktifkan.
- Access log ditulis dalam format JSON.
- Log akses tidak mencatat alamat IP, query string, dan cookie.
- Retry ke upstream berikutnya hanya dilakukan untuk error koneksi.
- Chunk statis dari rilis sebelumnya diarsipkan agar halaman yang sudah terunduh pengguna lama tidak gagal memuat aset saat rilis berganti.

Cache proxy Nginx saya batasi secara sengaja:

- Cache proxy berlaku 15 detik untuk empat halaman publik.
- Bypass cache dilakukan bila request membawa cookie.
- Bypass cache juga dilakukan untuk request RSC dan prefetch.

Jalur khusus untuk API publik:

- Request GET publik ke `/api/backend/*` masuk allowlist.
- Request tersebut melewati Node dan diteruskan langsung ke backend.
- Tujuan jalur ini adalah menghindari satu hop yang tidak perlu untuk endpoint GET publik.

## Docker di VPS

### VPS

Aplikasi berjalan di satu VPS Ubuntu dengan spesifikasi 4 GB RAM dan 8 CPU. Saya masuk sebagai user `deploy` melalui SSH port 58300, dan direktori aplikasi di VPS adalah `/opt/skomda-demo`.

VPS yang sama juga menjadi tempat legacy Webuzo dan Apache berjalan, dan keduanya saya turunkan prioritasnya agar tidak bersaing penuh dengan stack Skomda. Keadaan ini bukan desain ideal, melainkan kondisi VPS yang tersedia, dan batasannya muncul lagi pada bagian PID cap.

Hardening di sisi host: Docker dan containerd diberi drop-in pembatas thread karena provider membatasi total PID seluruh host, dan host menjalankan service systemd untuk host metrics. Batas PID provider adalah 500 untuk seluruh host dan dipakai bersama Apache legacy, sehingga angka 500 ini menjadi parameter nyata dalam script deployment yang membaca jumlah PID dan menyesuaikan langkah rilis bila angkanya tinggi.

### Dua project Compose

Di VPS, stack dibagi menjadi dua jenis project Compose.

Project infra, nama project `skomda-infra`, berisi:

- Nginx edge
- Redis
- Prometheus
- Loki
- Grafana
- nginx-exporter

Project per slot, nama project `skomda-<slot>`, berisi:

- Backend replica A dan B
- Frontend replica A dan B
- Profile `migrate` untuk menjalankan migrasi database

Pemisahan ini membuat rilis aplikasi tidak perlu menyentuh stack infra: Prometheus, Loki, Grafana, dan Redis tetap berjalan ketika slot aplikasi berganti.

### Hardening container

Pengaturan hardening yang dipakai pada service:

- `cap_drop: ALL`
- `no-new-privileges`
- User non-root di dalam container
- Limit CPU dan memori per service
- Rotasi log agar log container tidak tumbuh tanpa batas
- Healthcheck per service

Angka limit berada di file Compose dan dapat berubah per service. Yang tetap adalah aturannya: setiap service mempunyai batasnya sendiri.

### Image

Build memakai Dockerfile multi-stage.

- Backend: Go 1.26-alpine.
- Frontend: Node 22-alpine, mode standalone, dengan artefak npm yang dibuang dari image akhir.

Image disimpan di GitHub Container Registry.
Tag image bersifat immutable dalam format `sha-<full commit SHA>`.
Tag `demo-latest` juga didorong untuk kebutuhan demo.
Tag immutable adalah acuan deployment, bukan tag bergerak.
Dengan begitu, slot aktif selalu menunjuk ke commit yang dapat dilacak.

## CI/CD pipeline

Pipeline berada di `.github/workflows/ci.yml`.
Trigger pipeline adalah push dan pull request ke branch `main`, `master`, dan `deploy`.

Langkah pemeriksaan pada setiap trigger:

1. Backend menjalankan `go vet`.
2. Backend menjalankan test Go.
3. Frontend menjalankan typecheck.
4. Frontend menjalankan lint.
5. Frontend menjalankan boundary check.
6. Frontend menjalankan `next build`.
7. Ops test menjalankan regression test untuk `render-edge.py`.

Langkah build dan publikasi image hanya berjalan pada push ke `deploy` dengan perubahan pada jalur rilis:

1. Buildx membangun image backend dan frontend.
2. Trivy memindai kedua image untuk kerentanan HIGH dan CRITICAL.
3. Kegagalan pada level HIGH atau CRITICAL menggagalkan pipeline.
4. Image yang lolos didorong ke GHCR dengan tag `sha-<full commit SHA>`.
5. Tag `demo-latest` juga didorong ke GHCR.

Langkah deploy adalah job terpisah setelah build:

- Deploy berjalan di GitHub Environment bernama `demo`.
- Job deploy digated oleh variabel `DEMO_DEPLOY_ENABLED`.
- Koneksi SSH memakai secret key dan known_hosts dengan `StrictHostKeyChecking`.
- File Compose, script, dan file deploy disalin ke VPS dengan `scp`.
- Script `deploy-demo.sh` dijalankan di VPS di bawah `flock` dengan batas 600 detik.
- File env di VPS wajib memiliki mode 600.

Gate Trivy saya posisikan sebelum push image, bukan setelahnya, jadi image dengan temuan HIGH atau CRITICAL tidak masuk ke registry dari pipeline ini.

## Blue/green deployment dan rollback

Deployment demo memakai pola blue/green dengan dua slot.
Script rilis adalah `scripts/deploy-demo.sh`.
Saya menulis urutan di bawah sesuai urutan kerja script tersebut.

Urutan rilis:

1. Script memilih slot yang sedang tidak aktif.
2. Script menarik candidate image dari GHCR.
3. Script menjalankan migrasi database melalui profile `migrate`.
4. Koneksi migrasi memakai koneksi admin yang terpisah dari koneksi aplikasi.
5. Script menyalakan backend dan frontend candidate.
6. Script menunggu healthcheck kedua service dengan flag `--wait`.
7. Rilis otomatis berhenti bila candidate tidak sehat.
8. Script mengarsipkan chunk statis dari rilis sebelumnya.
9. Script me-render konfigurasi upstream Nginx yang baru dengan `scripts/render-edge.py`.
10. Script menjalankan `nginx -t` untuk memvalidasi konfigurasi.
11. Nginx dimuat ulang secara graceful setelah validasi lulus.
12. Script mengganti pointer slot aktif secara atomik.
13. Pointer yang dipakai adalah `.active-slot` dan `.deployed-image-tag`.
14. Nilai pointer sebelumnya disimpan sebelum diganti.
15. Script memberi waktu drain 35 detik.
16. Script menghentikan slot lama.
17. Slot lama tidak dihapus dan disimpan untuk rollback hangat.
18. Script menyalakan pasangan replica kedua hanya bila headroom PID memungkinkan.

Penjaga headroom PID adalah bagian nyata dari rilis, bukan hiasan:

- Provider membatasi total PID host pada angka 500.
- Apache legacy memakai sebagian jatah tersebut.
- Bila jumlah PID tinggi, script menolak atau menyederhanakan langkah lanjutan.
- Langkah yang disederhanakan adalah penambahan pasangan replica kedua.
- Replica pertama pada slot candidate tetap menjadi prioritas.
- Mengorbankan replica kedua lebih aman daripada mematikan proses host lain.

Penanganan kegagalan:

- Script memasang failure trap.
- Trap mengembalikan pointer aktif ke nilai sebelumnya.
- Pengembalian pointer mengembalikan traffic ke slot lama.
- Slot lama masih berjalan pada saat trap bekerja bila kegagalan terjadi sebelum penghentian slot lama.

Rollback memakai script tersendiri yang mencerminkan langkah rilis:

- Pointer aktif dikembalikan ke slot sebelumnya.
- Konfigurasi Nginx di-render ulang untuk slot tersebut.
- Konfigurasi divalidasi dengan `nginx -t` sebelum reload.
- Slot yang digagalkan dihentikan setelah slot lama aktif lagi.

Batas rollback yang harus dipahami operator:

- Migrasi database tidak di-rollback.
- Karena itu, setiap migrasi wajib backward-compatible.
- Kode lama harus tetap dapat berjalan di atas skema hasil migrasi baru.
- Rollback di sini berarti rollback kode dan routing, bukan rollback skema.

## Redis

Redis 7.4 dipakai untuk tiga macam pekerjaan, dan semua replica backend berbagi satu instance melalui `go-redis` v9. Redis berjalan di jaringan privat, tidak terekspos ke internet, terproteksi autentikasi, dan konfigurasinya berasal dari secret (`redis.conf` tidak disimpan di repo).

### 1. Rate limiting terdistribusi

Rate limiting memakai script Lua dengan pola fixed-window yang atomik.
Sifat atomik penting karena dua replica memeriksa counter yang sama pada saat bersamaan.
Batas yang berlaku antara lain:

- Login: 5 request per menit.
- Chatbot AI: 60 request per menit.
- Upload: 20 request per 10 menit.
- Submit Trial Class dan submit BKK ikut dibatasi.

Bila Redis dikonfigurasi tetapi terjadi error, rate limiting gagal tertutup dan request mendapat respons 503. Saya memilih gagal tertutup untuk jalur login, chatbot, upload, dan submit: lebih baik menolak request daripada membuka jalur tanpa batas saat Redis mati.

### 2. Cache GET publik

- Cache untuk GET publik mempunyai TTL 30 detik.
- Invalidasi memakai generation counter.
- Pengisian cache memakai single-fill lease agar banyak request tidak mengisi cache secara bersamaan.

### 3. Lease konkurensi AI

- Maksimum 16 panggilan AI berjalan bersamaan di semua replica.
- Pengaturan ini memakai lease berbasis sorted-set.
- Lease membuat batas konkurensi berlaku lintas replica, bukan per instance.

Status Redis dilaporkan oleh health endpoint backend, sehingga operator dapat melihat apakah Redis komponen yang bermasalah sebelum menelusuri log aplikasi.

## Observability dan backup

### Observability

Komponen observability berjalan di project `skomda-infra`, terpisah dari slot aplikasi:

- Prometheus memindai metrik backend di port 9091.
- Prometheus juga membaca metrik edge melalui stub status.
- nginx-exporter mengekspos metrik Nginx.
- Loki menerima log yang aman melalui `scripts/forward-safe-logs.py`.
- Log yang diteruskan ke Loki adalah log metadata saja.
- Grafana bersifat privat.
- Akses Grafana dilakukan melalui proksi Next.js khusus super-admin.
- Service systemd pada host memasok host metrics.

Keputusan log metadata-only saya ambil karena log lengkap melewati beberapa hop.
Script penerus adalah titik di mana isi log dibatasi sebelum masuk ke Loki.
Grafik dan kueri berada di Grafana, bukan di endpoint publik.

### Backup

- Backup database berjalan harian dalam bentuk terenkripsi.
- Script backup adalah `scripts/backup-encrypted.py`.
- Uji restore berjalan terisolasi melalui `scripts/restore-backup-check.py`.
- Retensi lokal backup adalah 7 hari.
- Destination offsite belum dikonfigurasi.

Saya menuliskan status offsite apa adanya.
Backup harian yang hanya berada di VPS yang sama belum melindungi dari kegagalan VPS.
Bagian ini belum selesai dan tidak saya tampilkan sebagai selesai.

## Kendala nyata di lapangan

### Satu VPS adalah satu titik kegagalan

Seluruh stack demo berjalan pada satu VPS Ubuntu.
Bila VPS mati, frontend demo, API demo, dan observability ikut mati pada saat yang sama.
Saya tidak dapat menyembunyikan fakta ini di balik konfigurasi Nginx atau jumlah replica.
Dua replica per service hanya melindungi dari kegagalan satu proses aplikasi, bukan kegagalan host.

### PID cap provider 500 dipakai bersama Apache

Provider membatasi total thread dan PID host pada angka 500.
Jatah tersebut dipakai bersama dengan Apache dan Webuzo legacy yang masih berjalan di VPS yang sama.
Karena itu:

- Docker dan containerd diberi drop-in pembatas thread.
- Apache dan Webuzo diturunkan prioritasnya.
- Script rilis memeriksa headroom PID sebelum menambah replica kedua.
- Rilis dapat menyederhanakan jumlah replica yang dinaikkan.

Angka 500 ini menjelaskan mengapa rilis berjalan dengan penjaga tambahan.
Tanpa penjaga tersebut, rilis dapat menghabiskan jatah PID host dan mengganggu proses lain.

### Tunnel dikelola di luar Compose

Container `skomda-cloudflared` berjalan di luar Docker Compose.
Konsekuensinya, tunnel tidak dapat dibuat ulang hanya dari repo.
Operator harus memperlakukan keberadaan container tunnel sebagai keadaan host yang harus dijaga.
Menghapus stack Compose tidak menghapus tunnel, dan sebaliknya.

### Domain utama belum dipromosikan

Domain demo `linear.smktelkom-sidoarjo.my.id` dan `api-linear.smktelkom-sidoarjo.my.id` sudah live melalui tunnel.
Domain `smktelkom-sda.sch.id` sudah tertanam di kode.
Codebase memakai domain tersebut sebagai `metadataBase` dan sitemap.
Promosi domain utama masih menunggu persetujuan pemilik.

### Belum ada kanal alert eksternal

Metrik dan log sudah dikumpulkan di dalam VPS.
Saya belum memasang kanal alert eksternal.
Gangguan harus ditemukan melalui monitoring manual atau laporan pengguna sampai alert eksternal terpasang.

### Compose men-pin Fiber

Engine Gin sudah sebagian tersedia di codebase.
Compose men-pin Fiber sampai bagian Gin selesai.
Bagian ini saya catat karena pilihan framework pada Compose mungkin terlihat tidak konsisten dengan kode yang sedang berkembang.

## Checklist operasional

Checklist ini adalah aturan kerja yang saya pakai saat menangani rilis dan host.

- Periksa mode file env di VPS sebelum rilis: mode wajib 600.
- Jangan menjalankan `compose down` pada saat rilis berlangsung.
- Jangan menghentikan Nginx edge saat pergantian slot.
- Jalankan `nginx -t` dan pastikan valid sebelum reload konfigurasi.
- Pastikan candidate lulus healthcheck sebelum pointer aktif diganti.
- Biarkan drain 35 detik berjalan sebelum slot lama dihentikan.
- Simpan slot lama untuk rollback hangat, jangan langsung menghapusnya.
- Periksa jumlah PID host sebelum menaikkan pasangan replica kedua.
- Bila PID tinggi, terima rilis dengan satu pasang replica terlebih dahulu.
- Pastikan migrasi backward-compatible karena migrasi tidak di-rollback.
- Jalankan migrasi lewat profile `migrate` dengan koneksi admin terpisah.
- Jangan mempublikasikan port aplikasi, Redis, atau database ke internet.
- Jaga container `skomda-cloudflared` tetap berada di luar alur Compose.
- Periksa status Redis dari health endpoint backend bila rate limiting berperilaku janggal.
- Ingat batas rate limiting login 5 per menit dan chatbot 60 per menit.
- Ingat batas konkurensi AI adalah 16 panggilan lintas replica.
- Perlakukan kegagalan Redis sebagai kegagalan tertutup dengan respons 503.
- Periksa retensi backup lokal 7 hari tetap berjalan.
- Jangan menganggap backup lokal sebagai backup offsite.
- Jangan mempromosikan domain utama sebelum persetujuan pemilik diberikan.
