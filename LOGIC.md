# 🧠 LOGIC.md — Dokumentasi Komprehensif Arsitektur & Logika Sistem KendaraKu

Dokumen ini membedah secara mendalam seluruh arsitektur, integrasi **Frontend (FE) ↔ Backend (BE) ↔ Database (DB)**, serta logika matematika dan algoritma interaktif yang diterapkan pada platform penyewaan kendaraan mewah **KendaraKu Bali Atelier**.

---

## 📑 Daftar Isi
1. [Arsitektur Sistem & Alur Komunikasi FE ↔ BE ↔ DB](#1-arsitektur-sistem--alur-komunikasi-fe--be--db)
2. [Bedah Logika Komponen Utama `App.jsx`](#2-bedah-logika-komponen-utama-appjsx)
   - [2.1 Revolving Overslide Stage (3D Multi-Card Carousel)](#21-revolving-overslide-stage-overlapping-3d-multi-card-carousel)
   - [2.2 Katalog Armada Lengkap (`<section id="katalog">`)](#22-katalog-armada-lengkap-section-idkatalog)
   - [2.3 Panggung Keunggulan Protokol Atelier (`<section id="keunggulan">`)](#23-panggung-keunggulan-protokol-atelier-section-idkeunggulan)
   - [2.4 Hairline Accordion FAQ Transparansi](#24-hairline-accordion-faq-transparansi)
3. [Bedah Logika Autentikasi (`LoginPage.jsx` & `RegisterPage.jsx`)](#3-bedah-logika-autentikasi-loginpagejsx--registerpagejsx)
4. [Bedah Logika `CustomerDashboard.jsx` (Portal Dinamis)](#4-bedah-logika-customerdashboardjsx-portal-pelanggan-dinamis)

---

## 1. Arsitektur Sistem & Alur Komunikasi FE ↔ BE ↔ DB

Platform KendaraKu dirancang menggunakan arsitektur **Decoupled Client-Server (SPA & Headless REST API)** dengan prinsip keamanan stateless dan integritas data ACID.

```mermaid
flowchart TD
    subgraph Client ["Frontend (React 19 + Vite + Tailwind CSS)"]
        UI["Antarmuka Pengguna (Pages & Components)"]
        AxiosClient["Centralized Axios Client (src/api/axios.js)"]
        LocalStorage[("Browser LocalStorage (Token Sanctum)")]
    end

    subgraph Server ["Backend (Laravel 11 REST API)"]
        Router["API Router (routes/api.php)"]
        SanctumMW["Middleware: auth:sanctum"]
        Controllers["Controllers (Auth, Rental, Vehicle, Category)"]
        Eloquent["Eloquent ORM Models (Relationships & DB::transaction)"]
    end

    subgraph Database ["Database (MySQL 8.0 / MariaDB)"]
        Tables[("9 Tabel Relasional Ter-Normalisasi")]
    end

    UI -->|"User Trigger / Event"| AxiosClient
    LocalStorage -.->|"Attach Bearer Token"| AxiosClient
    AxiosClient -->|"HTTP Requests (GET, POST, PUT)"| Router
    Router --> SanctumMW
    SanctumMW --> Controllers
    Controllers --> Eloquent
    Eloquent -->|"SQL Queries / Transactions"| Tables
    Tables -->|"Result Sets"| Eloquent
    Eloquent -->|"JSON Response"| AxiosClient
    AxiosClient -->|"Reactive State Update"| UI
```

### A. Lapisan Frontend (`frontend/`)
- **React 19 Primitives**: Mengutamakan *state-driven reactivity* (`useState`, `useMemo`, `useEffect`, `useRef`) tanpa dependensi state eksternal yang membengkak.
- **Sentralisasi Axios Client (`frontend/src/api/axios.js`)**:
  - **Request Interceptor**: Secara otomatis menyuntikkan token autentikasi (`Authorization: Bearer <token>`) dari `localStorage` pada setiap request terproteksi.
  - **Response Interceptor**: Menangkap response status `401 Unauthorized` secara terpusat untuk membersihkan sesi kedaluwarsa dan mengarahkan pengguna kembali ke status tamu (*guest mode*).
  - **Konektivitas Dual-Mode**: Mendukung operasi dinamis online dengan fallback data atelier offline yang tangguh jika koneksi jaringan atau server lokal terputus.

### B. Lapisan Backend (`backend/`)
- **Laravel Sanctum**: Menyediakan penerbitan dan validasi personal access token (`Bearer Token`) secara stateless tanpa session cookies berbasis web tradisional.
- **Database Transactions (`DB::transaction`)**: Seluruh operasi yang memodifikasi status transaksi ganda (seperti checkout invoice atau pembatalan rental) dibungkus dalam blok atomik transaksi database untuk mencegah *race condition* atau *dirty reads*.
- **Controller & Resource Separation**:
  - `AuthController.php`: Menangani register, login, profil (`/api/me`), dan pencabutan token logout.
  - `RentalController.php`: Menangani riwayat sewa (`GET /api/rentals`), detail transaksi (`GET /api/rentals/{id}`), dan pembatalan sewa pending (`PUT /api/rentals/{id}/cancel`).
  - `VehicleController.php`: Menangani listing katalog publik armada dengan eager loading kategori dan filter status ketersediaan.
  - `CategoryController.php`: Menangani query kategori armada untuk pill filter.

### C. Lapisan Database (9 Tabel Relasional)
- Hubungan antar-tabel dikunci menggunakan **Foreign Key Constraints** (`cascadeOnDelete` atau `nullOnDelete`):
  1. `users` → Menyimpan kredensial (admin & customer), password terenkripsi bcrypt, telepon, dan NIK.
  2. `categories` → Master kategori (`slug`, `name`).
  3. `vehicles` → Master data unit (`category_id`, `name`, `license_plate`, `daily_rate`, `status: available|rented|maintenance`).
  4. `rentals` → Header invoice sewa (`user_id`, `booking_code`, `grand_total`, `status: pending|approved|active|completed|cancelled`).
  5. `rental_items` → Detail baris kendaraan sewa (`rental_id`, `vehicle_id`, `start_date`, `end_date`, `total_days`, `subtotal`, `status`).
  6. `rental_addons` → Opsi layanan ekstra per unit (`rental_item_id`, `addon_name`, `price`).
  7. `payments` → Mutasi pembayaran (`rental_id`, `payment_type: dp|settlement|fine`, `amount`, `status: pending|verified|rejected`, `verified_by`).
  8. `returns` → Log pengembalian fisik dan denda keterlambatan/kerusakan.
  9. `reviews` → Rating bintang 1–5 dan ulasan per `rental_item_id`.

---

## 2. Bedah Logika Komponen Utama `App.jsx`

---

### 2.1 Revolving Overslide Stage (Overlapping 3D Multi-Card Carousel)
**Lokasi Komponen:** `EditorialShowcasePoster` (`App.jsx:796-930`)

Bagian ini adalah panggung visual interaktif sinematik yang menampilkan armada unggulan dalam format kartu 3D yang saling bertumpuk (*overlapping depth*) dengan transisi rotasi halus.

```
       [ Kartu Kiri ]           [ KARTU UTAMA AKTIF ]           [ Kartu Kanan ]
         (Offset -1)                  (Offset 0)                  (Offset +1)
       Skala: 84%                   Skala: 100%                   Skala: 84%
       Opacity: 45%                 Opacity: 100%                 Opacity: 45%
       z-index: 10                  z-index: 30                   z-index: 10
       X: -56% (Intip Kiri)         X: 0% (Pusat Panggung)        X: +56% (Intip Kanan)
```

#### Logika Matematika Offset Sirkular (`getOffset`)
Tantangan pada carousel melingkar adalah: bagaimana menghitung posisi relatif sebuah kartu terhadap kartu aktif, agar saat kartu terakhir berputar ke kartu pertama, posisinya tidak melompat (*glitch*) melainkan tetap bersambung mulus.

Logikanya dipecahkan dengan fungsi modulo sirkular:

```javascript
const nextCar = () => setCurrentIndex((prev) => (prev + 1) % total)
const prevCar = () => setCurrentIndex((prev) => (prev - 1 + total) % total)

const getOffset = (idx) => {
  let diff = (idx - currentIndex) % total
  if (diff > total / 2) diff -= total
  if (diff < -total / 2) diff += total
  return diff
}
```

1. **`currentIndex`**: Menyimpan index array (0 s.d. 3) dari mobil yang sedang menjadi fokus utama di tengah.
2. **`diff = (idx - currentIndex) % total`**: Menghitung selisih jarak index.
3. **Penyelarasan Paruh Array (`diff > total / 2`)**:
   - Jika ada 4 kartu dan posisi aktif di index 0, kartu index 3 akan menghasilkan `diff = 3`.
   - Karena `3 > (4 / 2)`, maka `diff -= 4` → menghasilkan `-1`.
   - Artinya, kartu index 3 diposisikan secara visual di **sebelah kiri** (offset `-1`), siap masuk jika pengguna memutar ke arah kiri!
4. **Penerjemahan Offset ke Kelas CSS (Tailwind)**:
   - **`diff === 0` (Aktif / Tengah)**:
     `translate-x-0 scale-100 z-30 opacity-100 pointer-events-auto shadow-[0_30px_70px_rgba(0,0,0,0.9)]`
   - **`diff === 1` (Mengintip Kanan)**:
     `translate-x-[48%] sm:translate-x-[56%] lg:translate-x-[64%] scale-[0.84] z-10 opacity-45 cursor-pointer brightness-75 hover:brightness-100`
   - **`diff === -1` (Mengintip Kiri)**:
     `-translate-x-[48%] sm:-translate-x-[56%] lg:-translate-x-[64%] scale-[0.84] z-10 opacity-45 cursor-pointer brightness-75 hover:brightness-100`
   - **`Math.abs(diff) >= 2` (Layar Belakang)**:
     `scale-[0.7] opacity-0 pointer-events-none z-0` (disembunyikan di balik panggung).
5. **Kemudahan Interaksi Pengguna**:
   - Pengguna dapat mengklik tombol panah mengambang kiri/kanan (`prevCar` / `nextCar`).
   - Atau langsung **mengklik kartu yang sedang mengintip di kiri/kanan** (`onClick={() => setCurrentIndex(idx)}`), sehingga kartu tersebut otomatis meluncur mulus ke posisi tengah panggung.

---

### 2.2 Katalog Armada Lengkap (`<section id="katalog">`)
**Lokasi Komponen:** `FleetCatalog` (`App.jsx:1054-1240`)

Bagian ini menyajikan katalog kendaraan secara menyeluruh yang responsif terhadap pencarian instan dan penyaringan kategori disiplin otomotif.

#### Logika Penyaringan Multi-Kondisi (`useMemo`)
Agar proses filter dan search berjalan instan tanpa lag (60 FPS), kalkulasi filter dibungkus dalam memoization:

```javascript
const filteredVehicles = useMemo(() => {
  return vehicles.filter((car) => {
    // 1. Kondisi Filter Kategori
    const matchesCategory =
      activeCategory === 'all' ||
      car.categoryId === activeCategory ||
      car.categorySlug === activeCategory

    // 2. Kondisi Pencarian Teks (Live Search)
    const q = searchQuery.toLowerCase().trim()
    const matchesSearch =
      !q ||
      car.name.toLowerCase().includes(q) ||
      car.brand.toLowerCase().includes(q) ||
      (car.plate && car.plate.toLowerCase().includes(q))

    return matchesCategory && matchesSearch
  })
}, [vehicles, activeCategory, searchQuery])
```

#### Alur Integrasi Data:
1. **Pill Kategori**: Mengubah state `activeCategory` saat diklik (`onCategoryChange(cat.id)`). Tombol yang aktif otomatis mendapatkan aksen crimson `#D90429` dan bayangan lembut.
2. **Pencarian Real-Time**: Input teks mengubah state `searchQuery` secara langsung tanpa memerlukan tombol submit.
3. **Penyajian Data Dinamis / Fallback**:
   - Jika API backend Laravel aktif, katalog armada diambil dari `GET /api/vehicles`.
   - Jika API belum menyala, sistem otomatis menggunakan `FLEET_DATABASE` lokal sehingga antarmuka tetap menyala prima bagi pengunjung.
4. **Interaksi Kartu**:
   - Tombol **"Detail"**: Membuka modal inspeksi spesifikasi teknis (`VehicleDetailModal`) dengan rincian rasio tenaga, akselerasi, dan fitur kenyamanan.
   - Tombol **"Sewa"** / **"Amankan Unit"**: Memanggil fungsi `onAddToCart(car)` yang memasukkan kendaraan ke dalam slide-over drawer keranjang sewa multi-armada (`MultiItemCartDrawer`).

---

### 2.3 Panggung Keunggulan Protokol Atelier (`<section id="keunggulan">`)
**Lokasi Komponen:** `ServicesSection` (`App.jsx:2250-2380`)

Bagian ini mengedepankan diferensiasi nilai KendaraKu melalui **3 Protokol Integritas** yang dapat di-toggle secara interaktif:

```
[ PANGGUNG FOTO KIRI (HUD OVERLAY) ]  <--->  [ 3 STACK PROTOKOL KANAN (TOGGLEABLE) ]
  • Foto berganti dinamis                      • [01] 120-Point APM Precision (Aktif)
  • Gradien obsidian mewah                     • [02] Direct Airport Concierge (Non-aktif)
  • Crosshair presisi teknis                   • [03] Zero Hidden Surcharges (Non-aktif)
```

#### Logika Switch & Sinkronisasi:
1. **State `activeMetric`**: Menyimpan integer (0, 1, atau 2) yang menunjukkan protokol mana yang sedang aktif.
2. **Sinkronisasi Komponen Kiri (Stage Foto)**:
   - Mengambil data dari `const activeData = metricsData[activeMetric]`.
   - Gambar latar belakang `activeData.image` diperbarui dengan transisi opacity 700ms (`transition-all duration-700 ease-out`).
   - Setiap gambar dilengkapi HUD crosshair tipis `+` dan overlay gradien vignette obsidian gelap untuk estetika kemewahan tanpa AI-slop box bloat.
3. **Stack Tombol Interaktif Kanan**:
   - Tiga baris protokol dirender menggunakan `.map()`.
   - Baris yang aktif (`isActive = activeMetric === idx`) mendapatkan indikator vertikal merah crimson di sisi kiri (`w-1 bg-[#D90429] rounded-r`), opacity 100%, serta tipografi angka telemetri yang tegas (`item.stat`).
   - Baris non-aktif dirender dengan opacity 60% dan bertransisi menjadi 100% saat kursor mouse menyentuhnya (*hover*).
   - Mengklik baris mana saja akan mengeksekusi `onClick={() => setActiveMetric(idx)}`, memperbarui foto panggung sebelah kiri secara instan.

---

### 2.4 Hairline Accordion FAQ Transparansi
**Lokasi Komponen:** `HowToRentAndFAQ` (`App.jsx:2442-2505`)

Fitur tanya-jawab yang dirancang dengan konsep *Editorial Hairline Accordion* — menyingkirkan kotak-kotak bertumpuk (*card soup*) dan menggantinya dengan garis pemisah tipis (*hairline border*) berestetika editorial majalah otomotif papan atas.

#### Logika Buka-Tutup (*Single Open Accordion*):
```javascript
const [openFaq, setOpenFaq] = useState(null)

const toggleFaq = (index) => {
  setOpenFaq((prev) => (prev === index ? null : index))
}
```

1. **State `openFaq`**: Menyimpan index pertanyaan yang sedang terbuka, atau `null` jika seluruh pertanyaan tertutup.
2. **Kondisi Toggle**:
   - Jika pengguna mengklik pertanyaan yang **sudah terbuka** (`prev === index`), state diset menjadi `null` (menutup kembali pertanyaan tersebut).
   - Jika pengguna mengklik pertanyaan yang **berbeda**, state diperbarui menjadi `index` baru (menutup pertanyaan lama dan membuka yang baru secara eksklusif).
3. **Animasi & Indikator**:
   - Ikon chevron panah kanan berputar 180 derajat (`rotate-180`) saat aktif, dengan lingkaran beraksen crimson `border-[#D90429] bg-[#D90429]/10 text-[#D90429]`.
   - Teks jawaban dirender bersyarat `{isOpen && (...)}` dengan transisi fade-in lembut (`animate-in fade-in duration-300`).

---

## 3. Bedah Logika Autentikasi (`LoginPage.jsx` & `RegisterPage.jsx`)

Autentikasi di KendaraKu menggunakan arsitektur **Stateless Token Authentication via Laravel Sanctum**.

```mermaid
sequenceDiagram
    autonumber
    actor Customer as Pelanggan / Admin
    participant FE as Frontend React (LoginPage / RegisterPage)
    participant Axios as Axios API Client
    participant BE as Laravel API (AuthController)
    participant DB as Database MySQL (users & tokens)

    Customer->>FE: Masukkan Kredensial (Email & Password)
    FE->>FE: Validasi Klien (Format Email, Password >= 8 char)
    FE->>Axios: POST /api/login { email, password }
    Axios->>BE: HTTP POST Request
    BE->>DB: Query User berdasarkan email
    DB-->>BE: Data User (password hash bcrypt)
    BE->>BE: Verifikasi Password (Hash::check)
    alt Kredensial Valid
        BE->>DB: Buat Personal Access Token (Sanctum)
        DB-->>BE: PlainText Token
        BE-->>Axios: 200 OK { token, user: { id, name, role, ... } }
        Axios-->>FE: Response Data
        FE->>FE: Simpan Token di localStorage ('kendaraku_token')
        FE->>FE: Trigger Callback onLoginSuccess(userData)
        FE-->>Customer: Redirect ke /dashboard atau Lanjut Checkout
    else Kredensial Salah
        BE-->>Axios: 401 Unauthorized / 422 Unprocessable Content
        Axios-->>FE: Error Response
        FE-->>Customer: Tampilkan Feedback Banner Merah di Atas Form
    end
```

### A. Alur Komunikasi `LoginPage.jsx`
1. **Validasi Klien**:
   - Form memeriksa apakah email berformat valid dan password tidak kosong. Jika kosong, form menolak submit dan menyorot input terkait.
2. **Pengiriman ke Backend (`POST /api/login`)**:
   - Mengirimkan JSON payload `{ email, password }`.
   - Mengaktifkan status loading (`isSubmitting = true`) sehingga tombol submit menampilkan spinner dan dinonaktifkan untuk mencegah klik ganda.
3. **Penanganan Respon Sukses (200 OK)**:
   - Token bearer yang diterbitkan Sanctum disimpan ke `localStorage.setItem('kendaraku_token', token)`.
   - Profil pengguna disimpan ke `localStorage.setItem('kendaraku_user', JSON.stringify(user))`.
   - Memanggil `onLoginSuccess(res.data.user)` untuk memperbarui sesi global di root `App.jsx`.
   - Melakukan navigasi otomatis: jika akun memiliki role `admin`, diarahkan ke dashboard admin; jika `customer`, diarahkan ke `/dashboard` pelanggan.
4. **1-Click Seeder Quick Fills**:
   - Tombol cepat untuk mengisi akun demo `admin@kendaraku.com` atau `customer@kendaraku.com` dengan password standar seeder, mempermudah pengujian saat presentasi tugas tanpa mengetik ulang.
5. **Graceful Offline Mode**:
   - Jika server backend belum dijalankan, sistem secara cerdas menawarkan tombol *"Lanjutkan dengan Sesi Demo Lokal"* sehingga penguji tetap dapat menjelajahi antarmuka tanpa terhambat koneksi server.

### B. Alur Komunikasi `RegisterPage.jsx`
1. **Validasi Komprehensif Sisi Klien**:
   - **Nama Lengkap**: Minimal 3 karakter.
   - **Nomor Telepon**: Wajib diawali format Indonesia (`08` atau `+62`) dengan panjang 10–15 digit numerik.
   - **Nomor NIK / KTP**: Wajib tepat 16 digit angka (sesuai standar kependudukan Indonesia).
   - **Password & Konfirmasi**: Minimal 8 karakter dan kedua field wajib identik (`formData.password === formData.password_confirmation`).
2. **Pengiriman ke Backend (`POST /api/register`)**:
   - Dikirim ke endpoint registrasi Laravel.
   - Di sisi backend, `AuthController::register` memvalidasi keunikan email (`unique:users,email`).
   - Password di-hash menggunakan algoritma **Bcrypt** (`Hash::make($request->password)`).
   - User baru dibuat di tabel `users` dengan `role: 'customer'`.
   - Laravel Sanctum langsung menerbitkan token sesi pertama (`$user->createToken('auth_token')->plainTextToken`), sehingga pengguna tidak perlu login ulang setelah registrasi berhasil.

---

## 4. Bedah Logika `CustomerDashboard.jsx` (Portal Pelanggan Dinamis)

`CustomerDashboard.jsx` adalah konsol eksklusif pelanggan yang mengintegrasikan data operasional riil dari **tiga endpoint REST API** secara paralel.

```
                           [ CustomerDashboard.jsx ]
                                      |
            +-------------------------+-------------------------+
            |                         |                         |
   GET /api/rentals          GET /api/categories      GET /api/vehicles?all=true
 (Riwayat Sewa & Status)    (Kategori Master DB)      (Katalog Armada Real-time)
            |                         |                         |
            v                         v                         v
     [ Tab Ledger &             [ Pill Filter             [ Katalog Armada &
      Cockpit Stage ]             Kategori ]               Modal Spesifikasi ]
```

---

### A. Navigasi Multi-View Tunggal (SPA Atelier)
Sidebar kendali di sisi kiri menyediakan 3 tombol navigasi presisi yang mengubah state `activeNav`:
1. **`activeNav === 'dashboard'` (Ikhtisar Utama)**:
   - Panggung Cockpit unit aktif.
   - Kalender multi-booking interaktif.
   - Ringkasan 5 mutasi sewa terakhir.
2. **`activeNav === 'fleet'` (Koleksi Armada Atelier)**:
   - Menampilkan seluruh kendaraan terdaftar di database.
   - Dilengkapi filter kategori pill dan pencarian nama/plat.
   - Modal spesifikasi teknis unit dengan tautan langsung *"Sewa Unit Ini di Beranda"*.
3. **`activeNav === 'ledger'` (Konsol Ledger & Riwayat Resmi)**:
   - Strip telemetri finansial (Total Reservasi, Unit Aktif, Nilai Kontrak, DP Terbayar).
   - Segmented filter tabs (`Semua`, `Berlangsung`, `Menunggu DP`, `Selesai`).
   - Tabel berdensitas tinggi dengan aksi buka **Dossier Kontrak** dan **Batalkan Reservasi** (untuk status pending).

---

### B. Parallel Data Fetching (`Promise.allSettled`)
Saat dashboard dimuat, aplikasi tidak melakukan pemanggilan API berantai (*waterfall*), melainkan secara paralel untuk kecepatan pemuatan data maksimum:

```javascript
const [rentalsRes, categoriesRes, vehiclesRes] = await Promise.allSettled([
  api.get('/rentals'),
  api.get('/categories'),
  api.get('/vehicles', { params: { all: 'true' } }),
])
```

- Jika satu request gagal (misalnya pengguna belum pernah menyewa), request lain (seperti kategori dan armada) tetap berhasil diproses tanpa menyebabkan antarmuka error (*fault-tolerant*).
- Status koneksi `isBackendConnected` otomatis diset `true` jika data backend berhasil diambil, atau beralih ke fallback demo jika backend sedang offline.

---

### C. Transformasi Relasional Data Transaksi
Backend mengembalikan response `Rental` yang eager-load ke tabel relasinya:
- `rental.items` → Relasi ke `RentalItem` dan `Vehicle`.
- `rental.payments` → Relasi ke riwayat `Payment`.

Frontend melakukan normalisasi data:
1. **Kalkulasi Uang Muka (DP 30%)**:
   ```javascript
   const verifiedDp = rental.payments?.reduce((acc, p) => {
     return p.payment_type === 'dp' && p.status === 'verified'
       ? acc + Number(p.amount)
       : acc
   }, 0) || 0
   ```
2. **Perhitungan Sisa Tagihan**:
   ```javascript
   const totalRentalPrice = Number(rental.grand_total || 0)
   const defaultDp = verifiedDp > 0 ? verifiedDp : totalRentalPrice * 0.3
   const balanceDue = Math.max(0, totalRentalPrice - defaultDp)
   ```
3. **Penetapan Status Transaksi**:
   - Jika `rental.status === 'active'` → Label: `SEDANG AKTIF`, Tema: `emerald` (hijau bercahaya).
   - Jika `rental.status === 'pending'` → Label: `MENUNGGU VERIFIKASI DP`, Tema: `amber` (kuning siaga).
   - Jika `rental.status === 'completed'` → Label: `SELESAI`, Tema: `gray` (netral arsip).
   - Jika `rental.status === 'cancelled'` → Label: `DIBATALKAN`, Tema: `gray`.

---

### D. Mesin Kalender Multi-Booking Dinamis (`currentMonthData`)
Fitur kalender di dashboard tidak hanya membaca satu mobil, melainkan memetakan **seluruh jadwal reservasi aktif dan tertunda** milik pengguna di bulan tersebut.

#### Logika Algoritma Kalender:
```javascript
const currentMonthData = useMemo(() => {
  const monthDate = new Date(calendarYear, calendarMonth, 1)
  const firstDayOfWeek = monthDate.getDay()
  // Penyesuaian offset: Hari Senin = kolom 0, Minggu = kolom 6
  const startOffset = (firstDayOfWeek + 6) % 7
  const totalDays = new Date(calendarYear, calendarMonth + 1, 0).getDate()

  const dayBookingsMap = {}
  const selectedDays = []

  // Looping seluruh reservasi aktif pengguna
  reservations
    .filter((r) => r.status === 'berlangsung' || r.status === 'pending')
    .forEach((r) => {
      if (!r.startDate || !r.endDate) return
      const start = new Date(r.startDate)
      const end = new Date(r.endDate)

      for (let day = 1; day <= totalDays; day++) {
        const checkDay = new Date(calendarYear, calendarMonth, day)
        if (checkDay >= start && checkDay <= end) {
          if (!dayBookingsMap[day]) dayBookingsMap[day] = []
          dayBookingsMap[day].push(r)

          // Jika hari ini termasuk dalam rentang mobil yang sedang dipilih di cockpit stage
          if (selectedVehicle && r.id === selectedVehicle.id) {
            selectedDays.push(day)
          }
        }
      }
    })

  return {
    name: monthName,
    startOffset,
    totalDays,
    dayBookingsMap,
    selectedDays,
  }
}, [calendarYear, calendarMonth, reservations, selectedVehicle])
```

#### Visualisasi & Interaktivitas Hari Kalender:
- **`isSelected` (Mobil yang Sedang Dipilih)**:
  Hari diwarnai merah crimson solid (`bg-[#D90429] text-white shadow-[0_0_10px_rgba(217,4,41,0.5)]`).
- **`hasBooking` (Mobil Lain Milik Pengguna di Hari Tersebut)**:
  Hari ditandai dengan kotak semi-transparan berbingkai (`bg-white/10 text-white border border-white/20`).
- **Klik Tanggal Kalender**:
  Jika pengguna mengklik tanggal yang memiliki booking armada lain, cockpit stage di sebelah kiri otomatis **beralih menampilkan mobil tersebut** (`setSelectedVehicle(otherBookings[0])`), dan kalender menyinkronkan statusnya secara *real-time*.

---

### E. Logika Pembatalan Sewa Pending (`PUT /api/rentals/{id}/cancel`)
Pelanggan memiliki hak membatalkan transaksi yang belum diverifikasi atau belum dibayar DP-nya.

1. **Proteksi Backend (`RentalController::cancel`)**:
   - Memeriksa otentikasi pengguna (`$rental->user_id === $request->user()->id`).
   - Memastikan status rental adalah `pending`. Jika status sudah `active` atau `completed`, server menolak pembatalan dengan kode status `422 Unprocessable Content`.
   - Mengubah status sewa menjadi `cancelled` di dalam blok database transaksi aman (`DB::transaction`).
2. **Penanganan Frontend (`handleCancelReservation`)**:
   - Meminta konfirmasi dialog (`window.confirm`).
   - Mengirim request `api.put('/rentals/${rentalId}/cancel')`.
   - Melakukan *optimistic UI update*: memperbarui objek state `reservations`, `selectedVehicle`, dan `activeModalReservation` secara instan tanpa perlu me-reload halaman.
   - Memunculkan notifikasi toast konfirmasi di pojok kanan bawah.

---

### F. Modal Arsip Kontrak & Tagihan Resmi (Dossier Modal)
Menggantikan seluruh mockup fiktif (seperti passcode QR generator atau nomor PIC palsu) dengan **Official Reservation Contract & Invoice** sejati:
- **Header Resmi**: Menampilkan nama armada, nomor booking resmi dari database (`KK-SP-...`), dan nomor plat terdaftar.
- **Spesifikasi Kontrak**: Menampilkan durasi hari, rentang tanggal sewa terkonfirmasi, dan status transaksi resmi.
- **Catatan & Instruksi Khusus**: Mengambil data riil dari field `rental.notes` di database (misal alamat drop-off villa atau instruksi concierge).
- **Rincian Finansial**:
  - Total Nilai Kontrak (100%)
  - Uang Muka DP Terbayar (30%)
  - Sisa Pelunasan Tagihan (70%)
- **Tombol Aksi**:
  - Tombol **"Batalkan Reservasi"** (muncul dinamis hanya jika status transaksi adalah `pending`).
  - Tombol **"Tutup Dossier"** untuk kembali ke ikhtisar dashboard.

---

## 5. Ringkasan Prinsip Disiplin Kode (Ponytail & Impeccable)

Dalam seluruh implementasi di atas, proyek ini secara disiplin mematuhi dua aturan utama di `AGENTS.md`:

1. **🐴 Ponytail Discipline (Code Minimalism)**:
   - **YAGNI**: Tidak menulis fitur spekulatif tanpa kebutuhan nyata.
   - **No Heavy Libraries**: Memanfaatkan native ES6+, standard React hooks, dan native CSS alih-alih menginstal puluhan paket npm asing.
   - **Data Integrity**: Memastikan transaksi finansial dan relasi rental selalu dilindungi `DB::transaction` di backend.
2. **💎 Impeccable Craft (Anti-AI-Slop & High-End Visuals)**:
   - **No Fake Gimmicks**: Menghapus telemetry acak fiktif (tekanan ban palsu, PIC rekaan) dan menggantinya dengan data kontrak database riil.
   - **Anti-Card Bloat**: Tidak menumpuk kotak di dalam kotak (*card-inside-card syndrome*). Pemisahan visual menggunakan hairline border tipis `border-white/[0.08]` dan pergeseran tonal warna obsidian.
   - **Accessible Contrast**: Seluruh data dan label teks memenuhi standar kontras WCAG AA di atas latar belakang `#0B0C0E` dan `#141416`.

---
*Dokumentasi ini disusun sebagai acuan teknis arsitektur dan penilaian tugas besar Pemrograman Internet (Project UAS).*
