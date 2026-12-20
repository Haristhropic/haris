# Montra: Personal Finance Offline-First

Montra adalah aplikasi personal finance yang saya bangun sendiri untuk
mencatat pemasukan, pengeluaran, dan transfer antar-wallet dalam Rupiah.
Domain targetnya Indonesia, mata uang default IDR, dan seluruh nilai uang
disimpan sebagai integer, bukan float.

Prinsip utamanya offline-first. Aplikasi tetap bisa dipakai tanpa koneksi:
semua perubahan ditulis ke penyimpanan lokal lebih dulu, masuk ke outbox,
lalu dikirim ke backend saat koneksi tersedia. Backend tetap menjadi tempat
data akhir yang konsisten, tetapi mencatat pengeluaran tidak pernah menunggu
sinyal.

## Fitur

- Multi-wallet untuk kas, bank, dan e-wallet, masing-masing dengan saldo
  awal dan status arsip.
- Transaksi pemasukan, pengeluaran, dan transfer antar-wallet milik pengguna
  yang sama. Transfer tidak dihitung sebagai income, expense, atau
  pemakaian budget.
- Pencarian dan filter transaksi berdasarkan tipe, wallet, kategori, dan
  kata kunci.
- Budget keseluruhan dan per kategori untuk satu periode, dihitung dari
  transaksi pengeluaran dalam periode tersebut. Statusnya `OK`, `WARNING`
  di atas 80%, dan `EXCEEDED` di atas 100%.
- Saving goal dengan kontribusi dan penarikan. Goal adalah model alokasi
  dari dana yang sudah ada di wallet, bukan sumber saldo tambahan.
- Analytics per minggu, bulan, atau tahun: total income, total expense, net
  cash flow, savings rate, rata-rata pengeluaran harian, kategori terbesar,
  dan expense breakdown.
- Profil dengan tema terang dan gelap, sembunyikan saldo, ekspor CSV
  transaksi, dan sinkronisasi manual.

## Arsitektur

Aplikasi mobile memakai Expo SDK 58 dan React Native 0.88 dengan TypeScript,
Expo Router untuk navigasi, Zustand untuk state, dan TanStack Query. Di
native, snapshot data tersimpan di SQLite lokal `montra.db`, token di
SecureStore. Di web, snapshot memakai `localStorage`.

Store mobile menerapkan pola tulis lokal lebih dulu. Setiap wallet,
transaksi, budget, dan goal yang dibuat mengubah snapshot lokal dan
menambah operasi ke outbox. Saat aplikasi online dan pengguna login, outbox
dikirim ke `POST /api/v1/sync/push`. Backend menjalankan operasi yang belum
pernah diterapkan, mencatat `operationId` di tabel `SyncOperation`, lalu
mengembalikan snapshot terbaru. Pengiriman ulang operasi yang sama hanya
menghasilkan acknowledgement, bukan record keuangan kedua. Bila outbox
kosong, client mengambil snapshot penuh lewat `GET /api/v1/sync/pull`.

Backend adalah modular monolith Express 5 dengan TypeScript dan Prisma 6 di
atas SQLite. Satu proses, route terpisah per domain: auth, wallets,
transactions, budgets, goals, analytics, dan sync. Semua route selain auth
dan health check memakai middleware `requireAuth`. Identitas pengguna selalu
diambil dari token JWT, bukan dari body atau query, dan semua query keuangan
dibatasi dengan `userId` pemilik data.

Saldo tidak pernah disimpan sebagai angka jadi. Saldo dihitung ulang dari
saldo awal ditambah pemasukan, dikurangi pengeluaran dan transfer keluar,
ditambah transfer masuk. Rumus yang sama dipakai backend dan mobile.
Transaksi soft-delete dikeluarkan dari semua perhitungan.

Aturan transfer ditegakkan di backend: wallet sumber dan tujuan harus
berbeda, milik pengguna yang login, tidak terarsip, dan bermata uang sama.
Transfer lintas mata uang ditolak. Budget dihitung ulang setiap dibaca dari
transaksi, jadi mengedit atau menghapus transaksi mengubah pemakaian budget
tanpa kolom cache yang bisa basi. Kontribusi goal dan penarikannya berjalan
dalam satu transaksi database, dan penarikan tidak boleh melebihi alokasi
saat ini.

Repo juga berisi prototipe web statis di root (`index.html`, `styles.css`,
`app.js`) yang meniru alur produk dengan data contoh. Prototipe itu tidak
memanggil backend dan tidak dipakai aplikasi mobile; gunanya meninjau
tampilan dan perilaku tanpa menjalankan Expo dan server.

## Layar utama

Route Expo Router-nya onboarding, lima tab utama (Home, Activity, Insights,
Goals, Profile), dan modal tambah transaksi. Home menampilkan saldo total,
income dan expense periode ini, daftar wallet, ringkasan budget dan goal,
serta transaksi terbaru. Activity adalah riwayat dengan pencarian dan
filter. Insights adalah ringkasan berdasarkan periode dengan grafik cash
flow dan breakdown kategori. Goals menampilkan total alokasi dan progres
tiap goal. Profile berisi tema, mode offline, ekspor CSV, sinkronisasi
manual, logout, dan hapus akun.

Aplikasi juga menyediakan jalur Offline Demo di onboarding. Jalur itu membuat
profil lokal dan membuka aplikasi dengan data contoh dari store, sehingga
alur penuh bisa dicoba tanpa backend.

## Keterbatasan saat ini

Bagian ini sengaja dicatat apa adanya di README repo, supaya pembaca tidak
mengira seluruh isi PRD sudah selesai. Endpoint Google menerima email dan
googleId dari client tanpa verifikasi ID token, dan tombol Continue with
Google di mobile saat ini belum memanggil endpoint itu. Toggle biometric
app lock dan budget warning alerts masih mengubah state lokal; belum ada
modul biometric dan belum ada notifikasi push. Tombol hapus akun di mobile
saat ini hanya memanggil logout lokal, padahal endpoint backendnya sudah
tersedia. Sinkronisasi masih snapshot penuh: belum ada delta per revision,
layar penyelesaian konflik, retry terjadwal dengan backoff, atau refresh
token. Kontribusi saving goal belum terhubung ke wallet atau ledger
transaksi. Belum ada password reset, transaksi berulang, lampiran struk,
integrasi bank, parsing mutasi otomatis, dan belum ada test suite otomatis.

Sesi API adalah satu access token JWT yang berlaku 7 hari. Password minimal
6 karakter dan disimpan sebagai hash bcrypt. Repo belum mempunyai test suite
dan belum mempunyai script lint, jadi perubahan kode minimal diperiksa
dengan typecheck pada package yang diubah.
