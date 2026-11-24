# 🗄️ Skema Database & Diagram Entity-Relationship (ERD) KendaraKu
**Platform:** KendaraKu Luxury Vehicle Rental Monorepo  
**Mata Kuliah:** Pemrograman Internet (26STIE05X020) — Fakultas Teknik Universitas Udayana  
**Standar Spesifikasi:** Decoupled Architecture, 9 Tabel Relasional Normal Master-Detail  

---

## 📌 1. Diagram Visual Entity-Relationship (Mermaid ERD)

```mermaid
erDiagram
    USERS ||--o{ RENTALS : "melakukan (user_id)"
    USERS ||--o{ REVIEWS : "menulis (user_id)"
    CATEGORIES ||--o{ VEHICLES : "mengelompokkan (category_id)"
    VEHICLES ||--o{ RENTAL_ITEMS : "disewa sebagai (vehicle_id)"
    VEHICLES ||--o{ REVIEWS : "diulas di (vehicle_id)"
    RENTALS ||--|{ RENTAL_ITEMS : "memiliki rincian (rental_id)"
    RENTALS ||--o{ PAYMENTS : "memiliki mutasi (rental_id)"
    RENTALS ||--o| HANDOVERS : "diserahterimakan di (rental_id)"
    RENTAL_ITEMS ||--o{ RENTAL_ADDONS : "dilengkapi (rental_item_id)"
    RENTAL_ITEMS ||--o| RETURNS : "dikembalikan di (rental_item_id)"
    RENTAL_ITEMS ||--o| REVIEWS : "diberi rating di (rental_item_id)"

    USERS {
        bigint id PK
        string name
        string email UK
        string password
        enum role "admin, customer"
        string phone
        string id_card_number
        string id_card_photo
        enum kyc_status "unverified, pending, verified, rejected"
        string kyc_rejected_reason
        datetime kyc_verified_at
        bigint kyc_verified_by FK
        string license_sim_a
        datetime license_sim_a_verified_at
        string license_sim_c
        datetime license_sim_c_verified_at
        timestamps timestamps
    }

    CATEGORIES {
        bigint id PK
        string name
        string slug UK
        text description
        timestamps timestamps
    }

    VEHICLES {
        bigint id PK
        bigint category_id FK
        string name
        string license_plate UK
        decimal daily_rate "12, 2"
        enum status "available, rented, maintenance"
        string image_url
        timestamps timestamps
    }

    RENTALS {
        bigint id PK
        string booking_code UK
        bigint user_id FK
        decimal grand_total "14, 2"
        enum status "pending, approved, active, completed, cancelled"
        text notes
        timestamps timestamps
    }

    RENTAL_ITEMS {
        bigint id PK
        bigint rental_id FK
        bigint vehicle_id FK
        date start_date
        date end_date
        integer total_days
        decimal subtotal "12, 2"
        enum status "pending, active, returned"
        timestamps timestamps
    }

    RENTAL_ADDONS {
        bigint id PK
        bigint rental_item_id FK
        string addon_name
        decimal price "12, 2"
        timestamps timestamps
    }

    PAYMENTS {
        bigint id PK
        bigint rental_id FK
        enum payment_type "dp, settlement, fine"
        string payment_method "transfer, qris, cash, bca, mandiri"
        decimal amount "14, 2"
        string payment_proof
        enum status "pending, verified, rejected"
        bigint verified_by FK
        timestamps timestamps
    }

    RETURNS {
        bigint id PK
        bigint rental_item_id FK
        date return_date
        integer late_days
        decimal fine_amount "12, 2"
        text damage_notes
        timestamps timestamps
    }

    REVIEWS {
        bigint id PK
        bigint rental_item_id FK
        bigint user_id FK
        bigint vehicle_id FK
        integer rating "1 to 5"
        text comment
        timestamps timestamps
    }

    HANDOVERS {
        bigint id PK
        bigint rental_id FK
        bigint verified_by FK
        string recipient_name
        string recipient_phone
        string officer_name
        string handover_location
        json vehicle_inspections
        string recipient_signature
        string officer_signature
        datetime handover_date
        timestamps timestamps
    }
```

---

## 📖 2. Kamus Data Entitas Relasional (Data Dictionary)

### 2.1 Tabel `users` (Pengguna & Hak Akses)
Menyimpan kredensial otentikasi, hak akses peran (*Role-Based Access Control*), serta dossier identitas e-KTP dan lisensi mengemudi (*Zero-Trust KYC*).

| Kolom | Tipe Data SQL | Constraint | Keterangan & Contoh Nilai |
| :--- | :--- | :--- | :--- |
| `id` | `BIGINT UNSIGNED` | Primary Key, Auto Increment | Identifier unik pengguna (contoh: `1` admin, `2` customer). |
| `name` | `VARCHAR(255)` | Not Null | Nama lengkap resmi (contoh: `"I Made Wijaya"`). |
| `email` | `VARCHAR(255)` | Unique, Not Null | Alamat email unik (contoh: `"admin@kendaraku.com"`). |
| `password` | `VARCHAR(255)` | Not Null | Hash password menggunakan algoritma Bcrypt (12 rounds). |
| `role` | `ENUM('admin', 'customer')` | Default: `'customer'` | Otoritas hak akses akun dalam sistem. |
| `phone` | `VARCHAR(20)` | Nullable | Nomor WhatsApp/telepon aktif (contoh: `"081234567890"`). |
| `id_card_number` | `VARCHAR(30)` | Nullable | 16-digit NIK e-KTP (dimask pada respons API). |
| `id_card_photo` | `VARCHAR(255)` | Nullable | Path penyimpanan foto berkas identitas e-KTP. |
| `kyc_status` | `ENUM('unverified','pending','verified','rejected')` | Default: `'unverified'` | Status kurasi identitas pelanggan. |
| `kyc_rejected_reason` | `TEXT` | Nullable | Catatan koreksi dari admin jika berkas ditolak. |
| `kyc_verified_at` | `TIMESTAMP` | Nullable | Waktu stempel persetujuan KYC. |
| `kyc_verified_by` | `BIGINT UNSIGNED` | Foreign Key $\rightarrow$ `users.id` | ID Admin yang melakukan kurasi verifikasi. |
| `license_sim_a` | `VARCHAR(255)` | Nullable | Path foto SIM A untuk kelayakan sewa mobil. |
| `license_sim_c` | `VARCHAR(255)` | Nullable | Path foto SIM C untuk kelayakan sewa motor. |
| `created_at`, `updated_at`| `TIMESTAMP` | Nullable | Waktu pembuatan dan pembaruan rekaman. |

---

### 2.2 Tabel `categories` (Klasifikasi Kendaraan)
Mengelompokkan armada berdasarkan kelas dan segmen komersial.

| Kolom | Tipe Data SQL | Constraint | Keterangan & Contoh Nilai |
| :--- | :--- | :--- | :--- |
| `id` | `BIGINT UNSIGNED` | Primary Key, Auto Increment | ID Kategori (contoh: `1`). |
| `name` | `VARCHAR(255)` | Not Null | Nama klasifikasi (contoh: `"Multi-Purpose Vehicle (MPV)"`, `"Hypercar"`). |
| `slug` | `VARCHAR(255)` | Unique, Not Null | URL Slug ramah SEO (contoh: `"hypercar"`, `"luxury-sedan"`). |
| `description` | `TEXT` | Nullable | Penjelasan segmen kenyamanan dan kapasitas armada. |
| `created_at`, `updated_at`| `TIMESTAMP` | Nullable | Waktu pembuatan dan pembaruan data. |

---

### 2.3 Tabel `vehicles` (Master Armada Kendaraan)
Menyimpan data unit fisik kendaraan yang siap disewa.

| Kolom | Tipe Data SQL | Constraint | Keterangan & Contoh Nilai |
| :--- | :--- | :--- | :--- |
| `id` | `BIGINT UNSIGNED` | Primary Key, Auto Increment | ID Armada (contoh: `10`). |
| `category_id` | `BIGINT UNSIGNED` | Foreign Key $\rightarrow$ `categories.id` | Relasi kategori (Cascade on delete). |
| `name` | `VARCHAR(255)` | Not Null | Nama komersial (contoh: `"Bugatti Chiron Pur Sport"`). |
| `license_plate` | `VARCHAR(20)` | Unique, Not Null | Plat nomor kendaraan fisik (contoh: `"DK 1 CHR"`). |
| `daily_rate` | `DECIMAL(12, 2)` | Not Null | Tarif sewa per hari dalam mata uang Rupiah (IDR). |
| `status` | `ENUM('available', 'rented', 'maintenance')` | Default: `'available'` | Ketersediaan fisik unit di garasi Atelier. |
| `image_url` | `VARCHAR(255)` | Nullable | Tautan URL gambar beresolusi tinggi kendaraan. |
| `created_at`, `updated_at`| `TIMESTAMP` | Nullable | Waktu pembuatan dan pembaruan data. |

---

### 2.4 Tabel `rentals` (Header Invoice Reservasi)
Menyimpan transaksi induk (*Master Record*) yang mengelompokkan satu atau lebih unit armada dalam satu kali checkout.

| Kolom | Tipe Data SQL | Constraint | Keterangan & Contoh Nilai |
| :--- | :--- | :--- | :--- |
| `id` | `BIGINT UNSIGNED` | Primary Key, Auto Increment | ID Faktur Rental (contoh: `501`). |
| `booking_code` | `VARCHAR(255)` | Unique, Not Null | Kode invoice resmi (contoh: `"INV-202611-001"`). |
| `user_id` | `BIGINT UNSIGNED` | Foreign Key $\rightarrow$ `users.id` | Pelanggan pemesan (Cascade on delete). |
| `grand_total` | `DECIMAL(14, 2)` | Not Null | Total kumulatif tagihan seluruh unit dan add-on. |
| `status` | `ENUM('pending', 'approved', 'active', 'completed', 'cancelled')` | Default: `'pending'` | Status siklus transaksi (*FSM Lifecycle*). |
| `notes` | `TEXT` | Nullable | Instruksi pengantaran atau preferensi sewa penyewa. |
| `created_at`, `updated_at`| `TIMESTAMP` | Nullable | Timestamp transaksi dibuat dan diperbarui. |

---

### 2.5 Tabel `rental_items` (Rincian Unit Sewa / Detail Record)
Menyimpan rincian setiap unit armada fisik yang disewa dalam satu faktur transaksi induk.

| Kolom | Tipe Data SQL | Constraint | Keterangan & Contoh Nilai |
| :--- | :--- | :--- | :--- |
| `id` | `BIGINT UNSIGNED` | Primary Key, Auto Increment | ID Baris Unit (contoh: `101`). |
| `rental_id` | `BIGINT UNSIGNED` | Foreign Key $\rightarrow$ `rentals.id` | Faktur induk pemilik unit (Cascade on delete). |
| `vehicle_id` | `BIGINT UNSIGNED` | Foreign Key $\rightarrow$ `vehicles.id` | Unit armada fisik yang disewa (Cascade on delete). |
| `start_date` | `DATE` | Not Null | Tanggal awal pemakaian armada. |
| `end_date` | `DATE` | Not Null | Tanggal akhir masa sewa unit. |
| `total_days` | `INT` | Not Null | Total durasi hari sewa (dihitung otomatis). |
| `subtotal` | `DECIMAL(12, 2)` | Not Null | Nilai subtotal biaya sewa unit sebelum diskon/add-on. |
| `status` | `ENUM('pending', 'active', 'returned')` | Default: `'pending'` | Status operasional fisik unit per baris sewa. |
| `created_at`, `updated_at`| `TIMESTAMP` | Nullable | Timestamp baris unit sewa. |

---

### 2.6 Tabel `rental_addons` (Layanan Tambahan per Unit)
Menyimpan layanan ekstra opsional yang dipilih untuk armada tertentu (contoh: Jasa Driver, Proteksi Zero-Deductible).

| Kolom | Tipe Data SQL | Constraint | Keterangan & Contoh Nilai |
| :--- | :--- | :--- | :--- |
| `id` | `BIGINT UNSIGNED` | Primary Key, Auto Increment | ID Layanan Tambahan (contoh: `1`). |
| `rental_item_id` | `BIGINT UNSIGNED` | Foreign Key $\rightarrow$ `rental_items.id` | Unit yang dilengkapi add-on (Cascade on delete). |
| `addon_name` | `VARCHAR(255)` | Not Null | Nama layanan (contoh: `"Chauffeur Service"`). |
| `price` | `DECIMAL(12, 2)` | Not Null | Total biaya add-on sesuai durasi sewa unit. |
| `created_at`, `updated_at`| `TIMESTAMP` | Nullable | Waktu penambahan layanan. |

---

### 2.7 Tabel `payments` (Mutasi Finansial & Bukti Pembayaran)
Mencatat seluruh rekaman arus kas masuk (DP 30%, Pelunasan 70%, serta Pembayaran Denda).

| Kolom | Tipe Data SQL | Constraint | Keterangan & Contoh Nilai |
| :--- | :--- | :--- | :--- |
| `id` | `BIGINT UNSIGNED` | Primary Key, Auto Increment | ID Mutasi Finansial (contoh: `901`). |
| `rental_id` | `BIGINT UNSIGNED` | Foreign Key $\rightarrow$ `rentals.id` | Faktur sewa terkait (Cascade on delete). |
| `payment_type` | `ENUM('dp', 'settlement', 'fine')` | Not Null | Klasifikasi pembayaran (DP, Pelunasan, atau Denda). |
| `payment_method` | `VARCHAR(50)` | Not Null | Saluran bayar (contoh: `'transfer'`, `'qris'`, `'bca'`). |
| `amount` | `DECIMAL(14, 2)` | Not Null | Nominal uang yang dibayarkan dalam Rupiah. |
| `payment_proof` | `VARCHAR(255)` | Not Null | Lokasi berkas bukti transfer fisik (foto/struk). |
| `status` | `ENUM('pending', 'verified', 'rejected')` | Default: `'pending'` | Status verifikasi oleh kurator admin. |
| `verified_by` | `BIGINT UNSIGNED` | Foreign Key $\rightarrow$ `users.id` | ID Admin yang menyetujui mutasi pembayaran. |
| `created_at`, `updated_at`| `TIMESTAMP` | Nullable | Timestamp pembayaran dikirim dan diverifikasi. |

---

### 2.8 Tabel `returns` (Pencatatan Pengembalian Fisik & Audit Denda)
Merekam pengembalian unit secara parsial, keterlambatan jam/hari, catatan kondisi fisik bodi, dan nilai penalti denda.

| Kolom | Tipe Data SQL | Constraint | Keterangan & Contoh Nilai |
| :--- | :--- | :--- | :--- |
| `id` | `BIGINT UNSIGNED` | Primary Key, Auto Increment | ID Catatan Pengembalian (contoh: `701`). |
| `rental_item_id` | `BIGINT UNSIGNED` | Foreign Key $\rightarrow$ `rental_items.id` | Unit spesifik yang dikembalikan (Cascade on delete). |
| `return_date` | `DATE` | Not Null | Tanggal fisik unit diterima kembali di Atelier. |
| `late_days` | `INT` | Default: `0` | Jumlah hari keterlambatan pengembalian unit. |
| `fine_amount` | `DECIMAL(12, 2)` | Default: `0.00` | Total denda keterlambatan dan biaya perbaikan fisik. |
| `damage_notes` | `TEXT` | Nullable | Catatan checklist inspeksi (contoh: `"BBM full, lecet minor"`). |
| `created_at`, `updated_at`| `TIMESTAMP` | Nullable | Waktu rekaman pengembalian diproses admin. |

---

### 2.9 Tabel `reviews` (Ulasan & Rating Bintang)
Menyimpan rating kepuasan (1–5 bintang) dan testimoni pelanggan per unit armada yang telah selesai disewa.

| Kolom | Tipe Data SQL | Constraint | Keterangan & Contoh Nilai |
| :--- | :--- | :--- | :--- |
| `id` | `BIGINT UNSIGNED` | Primary Key, Auto Increment | ID Ulasan (contoh: `1`). |
| `rental_item_id` | `BIGINT UNSIGNED` | Foreign Key $\rightarrow$ `rental_items.id` | Unit sewa yang dinilai (anti-duplikasi 1 ulasan per item). |
| `user_id` | `BIGINT UNSIGNED` | Foreign Key $\rightarrow$ `users.id` | Pelanggan penulis ulasan (Cascade on delete). |
| `vehicle_id` | `BIGINT UNSIGNED` | Foreign Key $\rightarrow$ `vehicles.id` | Unit kendaraan yang diulas (Cascade on delete). |
| `rating` | `TINYINT UNSIGNED` | CHECK (1 s/d 5) | Skor kepuasan pelanggan dari 1 hingga 5 bintang. |
| `comment` | `TEXT` | Nullable | Testimoni tekstual pengalaman berkendara di Bali. |
| `created_at`, `updated_at`| `TIMESTAMP` | Nullable | Waktu penulisan ulasan pelanggan. |

---

### 2.10 Tabel Pendukung: `handovers` (Berita Acara Serah Terima Digital / BAST)
Merekam bukti serah terima unit saat status transaksi bertransisi menjadi `active`.

| Kolom | Tipe Data SQL | Constraint | Keterangan |
| :--- | :--- | :--- | :--- |
| `id` | `BIGINT UNSIGNED` | Primary Key, Auto Increment | ID Dokumen Serah Terima. |
| `rental_id` | `BIGINT UNSIGNED` | Foreign Key $\rightarrow$ `rentals.id` | Transaksi sewa terkait (Cascade on delete). |
| `verified_by` | `BIGINT UNSIGNED` | Foreign Key $\rightarrow$ `users.id` | Petugas admin penyerah unit. |
| `recipient_name` | `VARCHAR(255)` | Not Null | Nama penerima unit fisik kendaraan. |
| `recipient_phone` | `VARCHAR(50)` | Not Null | Kontak telepon penerima saat serah terima. |
| `officer_name` | `VARCHAR(255)` | Not Null | Nama staf operasional lapangan KendaraKu. |
| `handover_location` | `VARCHAR(255)` | Not Null | Titik lokasi serah terima (Garasi Atelier / Bandara DPS / Villa). |
| `vehicle_inspections` | `JSON` | Nullable | Metadata status fisik (kondisi bodi, odometer, indikator BBM). |
| `recipient_signature` | `VARCHAR(255)` | Nullable | Tanda tangan digital penerima (data URL). |
| `officer_signature` | `VARCHAR(255)` | Nullable | Tanda tangan digital petugas penyerah. |
| `handover_date` | `DATETIME` | Not Null | Tanggal dan jam penyerahan fisik unit. |

---

## 🛡️ 3. Aturan Integritas & Validasi Bisnis di Level Database

1. **Anti-Overlapping Validation:**  
   Pencegahan bentrok jadwal pemakaian unit kendaraan diterapkan di level query database sebelum transaksi dibuat:
   ```sql
   SELECT COUNT(*) FROM rental_items
   WHERE vehicle_id = :vehicle_id
     AND status NOT IN ('cancelled', 'returned')
     AND (
       (:start_date BETWEEN start_date AND end_date) OR
       (:end_date BETWEEN start_date AND end_date) OR
       (start_date BETWEEN :start_date AND :end_date)
     );
   ```
2. **Partial Return & Unit Independence:**  
   Armada yang selesai disewa lebih awal dapat dikembalikan (*status item: returned*) tanpa menunggu unit lain dalam faktur yang sama selesai. Kendaraan fisik otomatis kembali berstatus `available`.
3. **Double Review Guard:**  
   Relasi `reviews.rental_item_id` bersifat unik per unit sewa. Seorang pelanggan tidak dapat menulis ulasan ganda untuk baris penyewaan armada yang sama.
4. **Cascade Safety:**  
   Penghapusan master transaksi menghapus rincian item, add-ons, mutasi payments, pengembalian returns, dan ulasan reviews yang terikat untuk mencegah adanya rekaman yatim (*orphaned records*).
