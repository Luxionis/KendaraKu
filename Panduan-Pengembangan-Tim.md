# 📘 Panduan Pengembangan Sistem Rental (Fase Minggu 8 – 11: Integrasi Transaksi & Fullstack)
**Mata Kuliah:** Pemrograman Internet (26STIE05X020) — Fakultas Teknik, Universitas Udayana  
**Arsitektur:** Decoupled Architecture (Laravel 11 REST API + React 19 Vite Tailwind CSS)

Dokumen ini adalah acuan kerja resmi bersama untuk **Goesde**, **Astri**, dan **Parta** pada **Fase Minggu 8 – 11** (Integrasi API Transaksi, Manajemen State Keranjang, Pembayaran DP, dan Penggabungan Frontend-Backend).

---

## 📜 1. Rekam Jejak Proyek & Audit Komit Git (Tracing s/d Minggu 10)

Berdasarkan audit repositori resmi (`origin/main`) per **22 Oktober 2026**, seluruh fondasi database dan rancangan UI sudah tuntas 100%:

```mermaid
gitGraph
   commit id: "Initial Monorepo (Dosen - M7)"
   branch PartoTaro
   checkout PartoTaro
   commit id: "Mockup FE KendaraKu"
   checkout main
   merge PartoTaro id: "PR #1 (Parta)"
   branch feat/master-armada
   checkout feat/master-armada
   commit id: "Migrasi users, cat, vehicles"
   checkout main
   merge feat/master-armada id: "PR #2 (Goesde)"
   branch feat/db-payments
   checkout feat/db-payments
   commit id: "Migrasi payments, returns, reviews"
   checkout main
   merge feat/db-payments id: "PR #3 (Parta)"
   branch feat/db-rentals
   checkout feat/db-rentals
   commit id: "Migrasi rentals, items, addons"
   checkout main
   merge feat/db-rentals id: "PR #4 (Astri+Goesde)"
   branch feat/models-seeders
   checkout feat/models-seeders
   commit id: "9 Model Eloquent"
   commit id: "Seeder 25 Armada Bali"
   checkout main
   merge feat/models-seeders id: "PR #9 & #10 (Goesde)"
```

### Ringkasan Status Capaian Tiap Anggota:
* **Goesde:**
  * ✅ Migrasi tabel `users`, `categories`, `vehicles` (PR #2).
  * ✅ Perbaikan typo ekstensi migrasi rentals & setup scaffolding Sanctum API (PR #4 & #5).
  * ✅ Definisi relasi 9 Model Eloquent lengkap (PR #9).
  * ✅ Database Seeder: Akun Admin, Customer, 5 Kategori, dan 25 armada kendaraan lengkap dengan plat DK & foto asli (PR #10).
* **Parta:**
  * ✅ Antarmuka awal React + Tailwind v4 + Lucide React di `App.jsx` (PR #1).
  * ✅ Migrasi tabel `payments`, `returns`, `reviews` (PR #3).
  * ⚡ *In Progress (Branch `feat/payment-api-&-front-end-integration-parta`):* Controller `PaymentController` (upload bukti transfer DP 30%/pelunasan, verifikasi & penolakan admin) + Feature Test `PaymentApiTest.php`.
* **Astri:**
  * ✅ Migrasi tabel transaksional `rentals`, `rental_items`, `rental_addons` (PR #4).
  * ⏳ *Next Milestone:* Pembangunan engine transaksi checkout `POST /api/rentals` dengan validasi anti-overlapping dan modul partial return.

---

## 🎯 2. Target Capaian Fase Minggu 8 – 11 (Sesuai README Dosen)

| Rentang Waktu | Target Deliverables Dosen | Kriteria Keberhasilan (Definition of Done) |
| :--- | :--- | :--- |
| **Minggu 8 – 9** | • API Checkout Keranjang (`DB::transaction`).<br>• Validasi ketersediaan tanggal per unit (*Anti-Overlapping*).<br>• Modul API Payments (DP & Pelunasan).<br>• Setup awal client routing & Axios di Frontend. | Seluruh endpoint transaksi & pembayaran lulus uji di Postman; data katalog armada berhasil diambil dari backend. |
| **Minggu 10 – 11** *(Fase Aktif)* | • Integrasi Frontend React: State Keranjang Sewa (*Cart State*).<br>• Pemilihan rentang tanggal & add-on per unit armada.<br>• Form checkout invoice multi-item tersimpan ke database Laravel.<br>• Modal upload struk transfer DP 30% terhubung ke API backend. | Alur bisnis sewa berhasil berjalan *end-to-end* dari klik katalog di browser sampai data booking masuk ke database. |

---

## 👥 3. Pembagian Jobdesk Terperinci (Minggu 8 – 11)

Agar audit komit individu di repositori tetap seimbang (bobot 25% Backend Logic, 25% Frontend UX, 10% Git Audit):

```mermaid
graph TD
    subgraph "Goesde (Auth, Master Data & Reviews)"
        G1["AuthController: Register, Login, Me, Logout"]
        G2["VehicleController: GET /vehicles & /categories (Dinamis)"]
        G3["Admin Vehicle CRUD: POST/PUT/DELETE /admin/vehicles"]
        G4["ReviewController: POST /reviews (Rating Bintang)"]
    end

    subgraph "Astri (Transaction Engine & Returns)"
        A1["RentalController: POST /api/rentals (Multi-Item Cart)"]
        A2["Algoritma Validasi Anti-Overlapping per Unit"]
        A3["GET /api/rentals & /api/rentals/{id} (Riwayat Invoice)"]
        A4["ReturnController: POST /api/admin/returns (Partial Return & Denda)"]
    end

    subgraph "Parta (Payments & Frontend Integration)"
        P1["PaymentController: Selesaikan PR # & Merge ke main"]
        P2["Install & Setup Axios Client + Auth Interceptor"]
        P3["Hubungkan Katalog React ke GET /api/vehicles (Ganti mock FLEET)"]
        P4["Hubungkan Form Checkout ke POST /api/rentals & Upload Bukti DP"]
    end

    G2 -.-> P3
    G1 -.-> P3
    A1 -.-> P4
    P1 -.-> P4
```

### A. Rincian Tugas GOESDE (Backend Master Data & Auth)
1. **`AuthController.php`:**
   * `POST /api/register` — Validasi name, email, password, phone, id_card_number; hash password; terbitkan token Sanctum.
   * `POST /api/login` — Cek kredensial; kembalikan token Sanctum + data user & role (`admin` / `customer`).
   * `GET /api/me` — Ambil data user aktif (Middleware: `auth:sanctum`).
   * `POST /api/logout` — Hapus token user aktif (`$request->user()->currentAccessToken()->delete()`).
2. **`VehicleController.php` & `CategoryController.php`:**
   * `GET /api/categories` — Menampilkan seluruh kategori.
   * `GET /api/vehicles` — Menampilkan katalog armada aktif (dukung query `?category=...&search=...`).
   * `GET /api/vehicles/{id}` — Detail kendaraan beserta ulasan bintang.
   * `GET /api/vehicles/{id}/booked-dates` — Daftar rentang tanggal yang sudah dibooking unit tersebut (untuk panduan datepicker di frontend).
3. **`ReviewController.php`:**
   * `POST /api/reviews` — Pelanggan memberi ulasan & rating bintang 1–5 per unit sewa.

### B. Rincian Tugas ASTRI (Transaction Engine & Partial Return)
1. **`RentalController.php` (Checkout Multi-Item):**
   * `POST /api/rentals` — Menerima array item kendaraan dari keranjang React:
     ```json
     {
       "notes": "Antar ke Bandara Ngurah Rai",
       "items": [
         { "vehicle_id": 1, "start_date": "2026-11-01", "end_date": "2026-11-04", "addons": ["Jasa Driver"] },
         { "vehicle_id": 7, "start_date": "2026-11-01", "end_date": "2026-11-03", "addons": [] }
       ]
     }
     ```
   * **Wajib Menggunakan `DB::transaction()`** untuk menjaga konsistensi master-detail (`rentals` & `rental_items`).
   * **Algoritma Anti-Overlapping (PENTING):** Wajib mengecek apakah unit kendaraan yang dipesan sedang disewa oleh orang lain pada rentang tanggal tersebut:
     ```php
     $bentrok = RentalItem::where('vehicle_id', $item['vehicle_id'])
         ->whereNotIn('status', ['cancelled', 'returned'])
         ->where(function ($q) use ($item) {
             $q->whereBetween('start_date', [$item['start_date'], $item['end_date']])
               ->orWhereBetween('end_date', [$item['start_date'], $item['end_date']])
               ->orWhere(function ($sub) use ($item) {
                   $sub->where('start_date', '<=', $item['start_date'])
                       ->where('end_date', '>=', $item['end_date']);
               });
         })->exists();

     if ($bentrok) {
         abort(422, "Kendaraan #{$item['vehicle_id']} tidak tersedia pada rentang tanggal tersebut!");
     }
     ```
2. **`ReturnController.php` (Partial Return & Kalkulasi Denda):**
   * `POST /api/admin/returns` — Pengembalian fisik unit armada:
     * Ubah status `rental_items` menjadi `'returned'`.
     * Ubah status unit di tabel `vehicles` kembali menjadi `'available'`.
     * Hitung keterlambatan hari (`late_days`) dan hitung denda (`late_days * vehicle.daily_rate`).
     * Jika seluruh item pada rental tersebut sudah `'returned'`, ubah status transaksi induk `rentals` menjadi `'completed'`.

### C. Rincian Tugas PARTA (Payments & Frontend Integration)
1. **Penyelesaian Modul Payments (Backend):**
   * Finalisasi PR branch `feat/payment-api-&-front-end-integration-parta` dan merge ke `main`.
2. **Integrasi Frontend React (Katalog Dinamis):**
   * Install Axios di folder frontend: `npm install axios`.
   * Buat instance client Axios di `frontend/src/api/axios.js` dengan baseURL `http://localhost:8000/api` dan otomatis menyertakan header `Authorization: Bearer <token>`.
   * Ganti array statis `FLEET` di `frontend/src/App.jsx` dengan data riil dari `GET /api/vehicles`.
3. **Form Auth & Integrasi Checkout:**
   * Buat Modal Login/Register sederhana di React untuk menyimpan token ke `localStorage`.
   * Sambungkan tombol "Konfirmasi Pemesanan" di `CartDrawer` agar mengirim payload JSON ke `POST /api/rentals` (milik Astri).
   * Tampilkan kode booking asli dan buka modal upload bukti transfer DP 30% ke `POST /api/payments`.

---

## 🌐 4. Matriks Kontrak REST API Lengkap

| Method | Endpoint | Akses | Penanggung Jawab | Keterangan & Payload Utama |
| :--- | :--- | :---: | :---: | :--- |
| `POST` | `/api/register` | Publik | **Goesde** | `name`, `email`, `password`, `phone`, `id_card_number` |
| `POST` | `/api/login` | Publik | **Goesde** | `email`, `password` $\rightarrow$ Return Bearer Token |
| `GET` | `/api/me` | Auth | **Goesde** | Mengambil profil user yang sedang login |
| `POST` | `/api/logout` | Auth | **Goesde** | Revoke token aktif pengguna |
| `GET` | `/api/categories` | Publik | **Goesde** | Daftar kategori untuk filter frontend |
| `GET` | `/api/vehicles` | Publik | **Goesde** | Katalog 25 armada (filter `?category=...&search=...`) |
| `GET` | `/api/vehicles/{id}` | Publik | **Goesde** | Detail unit kendaraan & spesifikasi |
| `GET` | `/api/vehicles/{id}/booked-dates` | Publik | **Goesde** | Rentang tanggal booking untuk kalender datepicker |
| `POST` | `/api/rentals` | Auth (Cust) | **Astri** | **Checkout Keranjang:** Buat invoice `rentals` & `rental_items` |
| `GET` | `/api/rentals` | Auth (Cust) | **Astri** | Daftar transaksi milik pelanggan login |
| `GET` | `/api/rentals/{id}` | Auth | **Astri** | Detail rincian invoice sewa & status unit |
| `PUT` | `/api/rentals/{id}/cancel` | Auth (Cust) | **Astri** | Batalkan sewa jika status masih pending |
| `POST` | `/api/payments` | Auth (Cust) | **Parta** | Submit bukti bayar DP / Pelunasan (`multipart/form-data`) |
| `GET` | `/api/admin/payments` | Auth (Admin) | **Parta** | Antrean verifikasi pembayaran masuk |
| `PUT` | `/api/admin/payments/{id}/verify` | Auth (Admin) | **Parta** | Verifikasi DP $\rightarrow$ status sewa jadi `approved` |
| `PUT` | `/api/admin/payments/{id}/reject` | Auth (Admin) | **Parta** | Tolak pembayaran disertai alasan |
| `PUT` | `/api/admin/rentals/{id}/handover`| Auth (Admin) | **Astri** | Serah terima armada $\rightarrow$ status transaksi jadi `active` |
| `POST` | `/api/admin/returns` | Auth (Admin) | **Astri** | **Partial Return:** Catat unit kembali, hitung denda, unit available |
| `POST` | `/api/reviews` | Auth (Cust) | **Goesde** | Kirim rating 1–5 dan ulasan per unit armada |

---

## 🔄 5. Alur Kerja Git & Sinkronisasi Tim

Sebelum masing-masing anggota mulai ngoding fitur minggu ini:

```bash
# 1. Selalu pastikan branch main di laptop Anda sinkron:
git checkout main
git pull origin main

# 2. Buat branch fitur baru sesuai pembagian:
# Goesde:
git checkout -b feat/backend-auth-and-vehicles

# Astri:
git checkout -b feat/backend-rental-checkout

# Parta:
git checkout -b feat/frontend-api-integration
```

> [!CAUTION]
> **ATURAN EMAS KELOMPOK:**
> Dilarang push langsung ke `main`. Semua fitur wajib digabungkan melalui **Pull Request (PR)** di GitHub dan harus lolos verifikasi CI Actions Runner (`php artisan test` dan `npm run build`).
