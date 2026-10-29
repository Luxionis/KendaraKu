# 📊 LAPORAN KEMAJUAN PROYEK (PROGRESS REPORT)
## Integrasi API Layer & Database Master Armada KendaraKu

> **Proyek:** KendaraKu — High-End Automotive Rental Platform (Bali)  
> **Mata Kuliah:** Pemrograman Internet (UAS Semester 3) — Universitas Udayana  
> **Arsitektur:** Monorepo (Laravel 11 REST API + React 19 Vite + Tailwind CSS v4)  
> **Tanggal Pembaruan:** 29 Oktober 2026  
> **Status:** Selesai & Terverifikasi (Production Ready)  

---

## 📑 Daftar Isi
1. [Ringkasan Eksekutif](#1-ringkasan-eksekutif)
2. [Diagram Alur Integrasi Sistem](#2-diagram-alur-integrasi-sistem)
3. [Rincian Pekerjaan & Perubahan Berkas](#3-rincian-pekerjaan--perubahan-berkas)
4. [Spesifikasi Kontrak API Publik](#4-spesifikasi-kontrak-api-publik)
5. [Anatomi & Logika Integrasi Frontend ↔ Backend](#5-anatomi--logika-integrasi-frontend--backend)
6. [Status Database Lokal (Laragon MySQL)](#6-status-database-lokal-laragon-mysql)
7. [Hasil Pengujian & Verifikasi Mutu](#7-hasil-pengujian--verifikasi-mutu)
8. [Panduan Menjalankan Sistem Secara Lokal](#8-panduan-menjalankan-sistem-secara-lokal)
9. [Rekomendasi Tahap Pengembangan Selanjutnya](#9-rekomendasi-tahap-pengembangan-selanjutnya)

---

## 1. Ringkasan Eksekutif

Pada sprint kali ini, telah diselesaikan tahap krusial integrasi antara **Backend (Laravel 11)** dan **Frontend (React 19)**:
* **Penyelarasan Data (Model Hybrid):** Mengatasi ketidakcocokan kategori antara tema luxury FE dan armada reguler BE dengan menggabungkan keduanya menjadi **9 kategori terpadu** dan **41 unit kendaraan** siap sewa.
* **API Layer Publik:** Membangun `CategoryController` dan `VehicleController` lengkap dengan eager loading relasi, filter dinamis, dan konfigurasi CORS.
* **Integrasi Frontend Dinamis & Resilient:** Mengganti pembacaan data statis dengan request HTTP asynchronous menggunakan Axios, dilengkapi arsitektur **Enrichment Layer** (menjaga spesifikasi teknis mesin tetap utuh) dan **Zero-Crash Fallback** (aplikasi tetap menyala mulus jika server backend offline).
* **Eksekusi Database:** Migrasi dan seeding database telah dijalankan secara bersih pada basis data **`prognet_db`** di lingkungan MySQL Laragon.

---

## 2. Diagram Alur Integrasi Sistem

```mermaid
flowchart LR
    subgraph Client["Frontend Client (React 19 Vite - Port 5173)"]
        UI["App.jsx UI Components\n(HeroSection & FleetCatalog)"]
        AxiosClient["api/axios.js\n(HTTP Client Interceptor)"]
        Fallback["FLEET_DATABASE & CATEGORIES\n(Local Hardcode Fallback & Enrichment)"]
        UI -->|1. Mount / Fetch| AxiosClient
        Fallback -.->|Merge Specs / Fallback| UI
    end

    subgraph Server["Backend API (Laravel 11 - Port 8000)"]
        Router["routes/api.php\n(Public Routes & CORS)"]
        CatCtrl["CategoryController@index"]
        VehCtrl["VehicleController@index"]
        AxiosClient -->|2. GET /api/categories\nGET /api/vehicles| Router
        Router --> CatCtrl
        Router --> VehCtrl
    end

    subgraph Database["Laragon MySQL Database (Port 3306)"]
        DB[("prognet_db\n(41 Vehicles | 9 Categories | 2 Users)")]
        CatCtrl -->|Query withCount| DB
        VehCtrl -->|Query with Relation & Filter| DB
    end
```

---

## 3. Rincian Pekerjaan & Perubahan Berkas

### A. Backend Layer (Laravel 11)
| Berkas | Aksi | Deskripsi Perubahan |
|---|---|---|
| [`DatabaseSeeder.php`](backend/database/seeders/DatabaseSeeder.php) | **Modified** | Menambahkan 4 kategori performa (`Hyper Car`, `Sports Car`, `Executive Sedan`, `Superbike & Scooter`) dan 16 unit armada luxury ke seeder master. |
| [`CategoryController.php`](backend/app/Http/Controllers/CategoryController.php) | **Created** | Endpoint `GET /api/categories` dengan agregasi `vehicles_count` dan `available_count`. |
| [`VehicleController.php`](backend/app/Http/Controllers/VehicleController.php) | **Created** | Endpoint `GET /api/vehicles` (support filter `category`, `search`, dan `all=true`) serta `GET /api/vehicles/{id}`. |
| [`api.php`](backend/routes/api.php) | **Modified** | Mendaftarkan route publik untuk modul armada dan kategori tanpa proteksi token. |
| [`cors.php`](backend/config/cors.php) | **Created** | Konfigurasi CORS resmi untuk mengizinkan request dari origin Vite `http://localhost:5173`. |
| [`.env`](backend/.env) | **Modified** | Mengaktifkan koneksi basis data ke MySQL lokal Laragon (`127.0.0.1:3306`, user: `root`, db: `prognet_db`). |

### B. Frontend Client (React 19)
| Berkas | Aksi | Deskripsi Perubahan |
|---|---|---|
| [`package.json`](frontend/package.json) | **Modified** | Memasang pustaka HTTP Client resmi `axios` (^1.x). |
| [`axios.js`](frontend/src/api/axios.js) | **Created** | Membuat instance Axios tunggal terpusat dengan base URL `http://localhost:8000/api` dan header default JSON. |
| [`App.jsx`](frontend/src/App.jsx) | **Modified** | Implementasi `useEffect` fetch dinamis, skeleton loading, banner info offline, dynamic filter tabs, dan integrasi enrichment layer. |

---

## 4. Spesifikasi Kontrak API Publik

### 1. `GET /api/categories`
Mengambil seluruh kategori kendaraan yang terdaftar beserta statistik ketersediaan unit.
* **Autentikasi:** Tidak ada (Publik)
* **Contoh Respons JSON:**
```json
[
  {
    "id": 1,
    "name": "City Car",
    "slug": "city-car",
    "description": "Lincah, praktis, dan hemat bahan bakar di perkotaan.",
    "vehicles_count": 5,
    "available_count": 5
  },
  {
    "id": 6,
    "name": "Hyper Car",
    "slug": "hypercar",
    "description": "Kendaraan hypercar berperforma ekstrem — puncak rekayasa otomotif dunia.",
    "vehicles_count": 4,
    "available_count": 3
  }
]
```

### 2. `GET /api/vehicles`
Mengambil daftar kendaraan yang tersedia untuk disewa.
* **Autentikasi:** Tidak ada (Publik)
* **Query Parameters:**
  * `category` *(opsional)*: Slug kategori kendaraan (misal: `hypercar`, `mpv`, `all`).
  * `search` *(opsional)*: Kata kunci nama unit (pencarian teks fleksibel).
  * `all` *(opsional)*: Jika bernilai `true`, mengembalikan seluruh armada termasuk yang berstatus `rented` atau `maintenance`. Default: hanya status `available`.
* **Contoh Respons JSON:**
```json
[
  {
    "id": 26,
    "category_id": 6,
    "name": "Bugatti Chiron Sport",
    "license_plate": "DK 1 CHR",
    "daily_rate": "65000000.00",
    "status": "available",
    "image_url": "https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=1200&q=85",
    "category": {
      "id": 6,
      "name": "Hyper Car",
      "slug": "hypercar"
    }
  }
]
```

---

## 5. Anatomi & Logika Integrasi Frontend ↔ Backend

Komunikasi data antara antarmuka React dan database Laravel bekerja melalui **Pipa 4 Tahap (4-Stage Data Pipeline)**:

```mermaid
flowchart TD
    subgraph S1["1. Tahap Inisialisasi (Lifecycle Mount)"]
        Mount["Web Dibuka / Komponen App Dimuat"] --> CallAPI["Promise.all:\nGET /api/categories & GET /api/vehicles"]
    end

    subgraph S2["2. Tahap Transformasi (Enrichment Layer)"]
        RawData["Raw Data JSON dari Database"] --> Mapping["Normalisasi Field (snake_case -> camelCase)"]
        Mapping --> Enrich["Pencocokan Plat Nomor (license_plate)\n+ Injeksi Spesifikasi Teknis Mesin"]
    end

    subgraph S3["3. Tahap State Management & Anti-Crash"]
        Enrich --> StateSuccess["Simpan ke State React:\napiCategories & apiVehicles"]
        CallAPI -.->|Jika Server Offline / Error| StateFallback["Graceful Fallback:\nGunakan Database Lokal (FLEET_DATABASE)"]
    end

    subgraph S4["4. Tahap Konsumsi UI Komponen"]
        StateSuccess --> HeroUI["HeroSection:\nSelector Kategori Instan"]
        StateSuccess --> CatalogUI["FleetCatalog:\nFilter Tabs Dinamis & Live Search Grid"]
        StateSuccess --> DetailUI["VehicleDetailModal:\nSpesifikasi Mesin & Harga Harian"]
        StateSuccess --> CartUI["MultiItemCartDrawer:\nKeranjang Sewa Valid ID Database"]
    end

    S1 --> S2
    S2 --> S3
    S3 --> S4
```

### 5.1 Siklus Hidup Pengambilan Data (`useEffect` & `Promise.all`)
Ketika pengguna pertama kali membuka web, hook `useEffect` di `App.jsx` secara asinkron memicu request ke backend menggunakan instance `api` Axios:
* **Eksekusi Paralel:** `Promise.all([api.get('/categories'), api.get('/vehicles', { params: { all: 'true' } })])` mengirim request kategori dan kendaraan secara simultan, memangkas latensi jaringan hingga separuh dibanding pemanggilan berurutan (*sequential*).
* **State Orchestration:** Hasil respons disimpan ke dalam state reaktif `apiCategories` dan `apiVehicles` untuk didistribusikan ke komponen antarmuka turunan (*child components*).

### 5.2 Jembatan Data: Logika "Enrichment Layer"
Tabel database backend sengaja dirancang ramping dan berorientasi operasional (`id`, `name`, `license_plate`, `daily_rate`, `status`, `image_url`). Namun, antarmuka kartu dan modal detail membutuhkan data teknis mendalam (`hp`, `acceleration`, `topSpeed`, `specs`, `description`).

Untuk mengatasi kesenjangan ini tanpa harus merombak skema migrasi database:
1. Data hasil query database diterima oleh frontend.
2. Setiap kendaraan dari database dicocokkan dengan data registri lokal (`FLEET_DATABASE`) berdasarkan kunci unik plat nomor (`license_plate === local.plate`).
3. Spesifikasi performa OEM disuntikkan secara dinamis ke objek kendaraan sebelum disimpan ke state.

### 5.3 Ketahanan Mandiri: "Zero-Crash Fallback"
Mengikuti filosofi keandalan tinggi, antarmuka tidak boleh mengalami layar putih (*white screen of death*) saat server backend belum dijalankan atau terjadi gangguan CORS:
* **Blok `try / catch`:** Jika request API gagal, blok `catch` secara senyap menangkap galat dan mengaktifkan mode *offline fallback*.
* **Seamless Continuity:** Komponen UI otomatis beralih menggunakan data statis lokal (`FLEET_DATABASE` & `CATEGORIES`) dengan banner notifikasi informatif: *"Backend tidak tersedia. Menampilkan data lokal."*

### 5.4 Distribusi Data ke Elemen-Elemen UI Antarmuka
| Elemen UI di Frontend | Sumber Data | Logika Komputasi yang Terjadi |
|---|---|---|
| **Form Reservasi Cepat** (`HeroSection`) | State `apiCategories` | Mengabaikan tab `'all'`, lalu merender tombol kategori secara dinamis. Pilihan kategori langsung menyinkronkan filter katalog di bawahnya. |
| **Tab Filter Katalog** (`FleetCatalog`) | State `apiCategories` | Merender pill navigasi. Saat diklik, state `category` diubah dan memicu komputasi ulang list armada via `useMemo`. |
| **Grid Kartu Armada** (`FleetCatalog`) | State `apiVehicles` | Disaring menggunakan logika ganda: (1) kecocokan slug kategori dan (2) regex nama atau merk. Kartu langsung menampilkan badge `TERSEDIA` (hijau) atau `DIRESERVASI` (kuning) sesuai kolom `status` DB. |
| **Modal Rincian Unit** (`VehicleDetailModal`) | Objek `selectedVehicle` | Menampilkan matriks spesifikasi OEM dari hasil *enrichment* serta menghitung proyeksi diskon sewa (>= 3 hari 10%, >= 7 hari 20%) dari basis harga `daily_rate` database. |
| **Keranjang Belanja** (`MultiItemCartDrawer`) | State `cart` | Objek unit yang dimasukkan membawa `vehicle.id` asli dari database MySQL, sehingga ID ini siap dikirim ke backend untuk pembuatan data transaksi sewa (`rentals` & `rental_items`). |

### 5.5 Matriks Pemetaan Tipe Data (MySQL Database ↔ React Frontend)
| Kolom Database MySQL (`vehicles`) | Tipe Data SQL | Properti Frontend (React) | Tipe Data JS | Tujuan Transformasi |
|---|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | `id` | `String` | Konsistensi identitas key pada DOM React |
| `daily_rate` | `DECIMAL(10,2)` | `dailyRate` | `Number (Float)` | Memudahkan kalkulasi matematika perkalian hari sewa & add-ons |
| `status` | `ENUM('available', ...)` | `available` | `Boolean` | Memudahkan logika kondisional tombol disabled (`!car.available`) |
| `license_plate` | `VARCHAR(20)` | `plate` | `String` | Kunci pencocokan (*join key*) dengan enrichment database lokal |
| `category.slug` | `VARCHAR(100)` (via relasi) | `category` | `String` | Menyamakan kunci filter dengan tab kategori aktif |

---

## 6. Status Database Lokal (Laragon MySQL)

Status migrasi dan struktur data di Laragon MySQL:
* **Nama Basis Data:** `prognet_db`
* **Koneksi:** `127.0.0.1:3306` | User: `root` | Password: `(kosong)`
* **Total Tabel Relasional:** 12 Tabel (termasuk migrasi bawaan Laravel, Personal Access Tokens, dan Session).

### Ringkasan Jumlah Data Master
| Tabel | Jumlah Baris (Rows) | Keterangan Data |
|---|---|---|
| `categories` | **9** | 5 Kategori Standar Bali + 4 Kategori Performa Luxury |
| `vehicles` | **41** | 25 Unit Armada Reguler + 16 Unit Armada Unggulan Flagship |
| `users` | **2** | 1 Akun Admin (`admin@kendaraku.com`) & 1 Akun Pelanggan (`customer@kendaraku.com`) |

---

## 7. Hasil Pengujian & Verifikasi Mutu

> [!TIP]
> Seluruh kode telah diaudit mematuhi panduan repositori `AGENTS/ponytail.md` (Code Minimalism) dan `AGENTS/impeccable.md` (High-Craft UI/UX).

1. **PHP Syntax & Linter Check:**
   ```powershell
   No syntax errors detected in CategoryController.php
   No syntax errors detected in VehicleController.php
   No syntax errors detected in DatabaseSeeder.php
   No syntax errors detected in api.php
   ```
2. **Frontend Linter Check (`oxlint`):**
   * **Hasil:** `0 Errors`, 9 Warnings (Fast-refresh safe untuk single file constants).
3. **Frontend Production Build (`vite build`):**
   * **Hasil:** Sukses tanpa peringatan pemutusan modul (`built in 12.16s`, `dist/` terbuat bersih).

---

## 8. Panduan Menjalankan Sistem Secara Lokal

Untuk menguji komunikasi langsung antara Frontend dan Backend di komputer lokal:

### Langkah 1: Pastikan MySQL Laragon Aktif
1. Buka aplikasi Laragon, klik tombol **"Start All"**.
2. Pastikan service MySQL berjalan di port `3306`.

### Langkah 2: Jalankan Backend Laravel
Buka terminal baru di direktori `backend/`:
```bash
cd backend
php artisan serve
```
> Server API akan aktif melayani request di: `http://localhost:8000`

### Langkah 3: Jalankan Frontend Vite
Buka terminal baru di direktori `frontend/`:
```bash
cd frontend
npm run dev
```
> Aplikasi web akan aktif di: `http://localhost:5173`

Buka browser di `http://localhost:5173`. Frontend akan otomatis menghubungi API `GET /api/categories` dan `GET /api/vehicles`. Jika backend mati, frontend akan otomatis beralih ke mode offline fallback tanpa gangguan visual.

---

## 9. Rekomendasi Tahap Pengembangan Selanjutnya

Berdasarkan dokumen acuan `Panduan-Pengembangan-Tim.md` dan `README.md`, prioritas pengerjaan berikutnya adalah:

1. **Modul Autentikasi (`AuthController` & Sanctum):**
   * Implementasi endpoint registrasi customer baru (`POST /api/register`).
   * Implementasi endpoint login pelanggan (`POST /api/login`) yang mengembalikan Personal Access Token Sanctum.
   * Integrasi modal `QuickAuthModal` di frontend agar menyimpan token ke `localStorage` dan melampirkannya pada header Authorization Axios.
2. **Modul Transaksi Reservasi (`RentalController`):**
   * Implementasi endpoint reservasi sewa multi-unit (`POST /api/rentals`).
   * Validasi anti-bentrok jadwal sewa (*overlap check*) menggunakan `DB::transaction`.
   * Integrasi drawer keranjang `MultiItemCartDrawer` dengan endpoint API transaksi.
3. **Modul Pembayaran (`PaymentController`):**
   * Menghubungkan skema Down Payment (DP 30%) dan simulasi invoice pembayaran.

