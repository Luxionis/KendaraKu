# 📜 Spesifikasi Kontrak REST API KendaraKu
**Base URL:** `http://localhost:8000/api`  
**Otentikasi:** Laravel Sanctum (Header: `Authorization: Bearer <sanctum_token>`)  
**Format Payload:** JSON (`application/json`) dan Multipart Form (`multipart/form-data` untuk unggahan berkas)  
**Standar Arsitektur:** RESTful API dengan unified JSON error envelope & respon berstatus HTTP semantik.

---

## 📑 Daftar Isi Modul API
1. [Modul 1: Autentikasi & Akun Pengguna](#1-modul-autentikasi--akun-pengguna)
2. [Modul 2: Katalog Armada & Kategori (Publik)](#2-modul-katalog-armada--kategori-publik)
3. [Modul 3: Transaksi Sewa & Pembayaran (Pelanggan)](#3-modul-transaksi-sewa--pembayaran-pelanggan)
4. [Modul 4: Profil Pelanggan & Verifikasi Dokumen KYC](#4-modul-profil-pelanggan--verifikasi-dokumen-kyc)
5. [Modul 5: Manajemen Operasional Administrator](#5-modul-manajemen-operasional-administrator)

---

## 1. Modul Autentikasi & Akun Pengguna

### 1.1 POST `/api/register`
Mendaftarkan akun pelanggan baru ke dalam sistem KendaraKu.
* **Akses:** Publik
* **Content-Type:** `application/json`
* **Request Body:**
  ```json
  {
    "name": "Budi Santoso",
    "email": "budi@gmail.com",
    "password": "password123",
    "password_confirmation": "password123",
    "phone": "081234567890",
    "id_card_number": "5171012345670002"
  }
  ```
* **Success Response (201 Created):**
  ```json
  {
    "message": "Registrasi berhasil. Selamat datang di KendaraKu Bali Atelier.",
    "token": "1|sanctum_generated_bearer_token_string...",
    "user": {
      "id": 4,
      "name": "Budi Santoso",
      "email": "budi@gmail.com",
      "role": "customer",
      "phone": "081234567890",
      "kyc_status": "unverified"
    }
  }
  ```
* **Validation Errors (422 Unprocessable Entity):**
  ```json
  {
    "message": "Validasi gagal.",
    "errors": {
      "email": ["Email ini telah terdaftar dalam sistem."],
      "password": ["Konfirmasi kata sandi tidak cocok."]
    }
  }
  ```

---

### 1.2 POST `/api/login`
Melakukan otentikasi akun dan menerbitkan Bearer Token Sanctum.
* **Akses:** Publik
* **Content-Type:** `application/json`
* **Request Body:**
  ```json
  {
    "email": "customer@kendaraku.com",
    "password": "password123"
  }
  ```
* **Success Response (200 OK):**
  ```json
  {
    "message": "Otentikasi berhasil. Selamat datang kembali.",
    "token": "2|sanctum_generated_bearer_token_string...",
    "user": {
      "id": 2,
      "name": "Pelanggan Setia",
      "email": "customer@kendaraku.com",
      "role": "customer",
      "kyc_status": "verified"
    }
  }
  ```
* **Error Response (401 Unauthorized):**
  ```json
  {
    "message": "Kredensial yang diberikan tidak cocok dengan data kami."
  }
  ```

---

### 1.3 GET `/api/me`
Mengambil profil pengguna yang sedang login beserta status KYC dan lisensi.
* **Akses:** Terproteksi (`auth:sanctum`)
* **Headers:** `Authorization: Bearer <token>`
* **Success Response (200 OK):**
  ```json
  {
    "id": 2,
    "name": "Pelanggan Setia",
    "email": "customer@kendaraku.com",
    "role": "customer",
    "phone": "081234567890",
    "kyc_status": "verified",
    "can_rent_car": true,
    "can_rent_motorcycle": false
  }
  ```

---

### 1.4 POST `/api/logout`
Mencabut token sesi aktif pengguna saat ini.
* **Akses:** Terproteksi (`auth:sanctum`)
* **Headers:** `Authorization: Bearer <token>`
* **Success Response (200 OK):**
  ```json
  {
    "message": "Sesi Anda berhasil diakhiri secara aman."
  }
  ```

---

## 2. Modul Katalog Armada & Kategori (Publik)

### 2.1 GET `/api/categories`
Mengambil daftar kategori armada beserta statistik total kendaraan dan unit siap sewa.
* **Akses:** Publik
* **Success Response (200 OK):**
  ```json
  [
    {
      "id": 1,
      "name": "Hypercar",
      "slug": "hypercar",
      "description": "Puncak performa mesin W16 dan aero track edition",
      "vehicles_count": 8,
      "available_count": 7
    },
    {
      "id": 2,
      "name": "Luxury Sedan",
      "slug": "luxury-sedan",
      "description": "Kenyamanan eksekutif kelas satu untuk mobilitas Bali",
      "vehicles_count": 10,
      "available_count": 9
    }
  ]
  ```

---

### 2.2 GET `/api/vehicles`
Mengambil katalog armada kendaraan dengan dukungan filtering, sorting, dan kalkulasi rating rata-rata bintang.
* **Akses:** Publik
* **Query Parameters (Opsional):**
  * `category` (string, slug kategori: `hypercar`, `luxury-sedan`, dll.)
  * `search` (string, kata kunci pencarian nama atau plat nomor)
  * `all` (boolean: `true` mengabaikan paginasi untuk landing catalog)
  * `sort` (string: `price_asc`, `price_desc`, `rating_desc`)
* **Success Response (200 OK):**
  ```json
  [
    {
      "id": 1,
      "category_id": 1,
      "name": "Bugatti Chiron Pur Sport",
      "license_plate": "DK 1 CHR",
      "daily_rate": "65000000.00",
      "status": "available",
      "image_url": "https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=1200&q=85",
      "reviews_avg_rating": 4.95,
      "reviews_count": 12,
      "category": {
        "id": 1,
        "name": "Hypercar",
        "slug": "hypercar"
      }
    }
  ]
  ```

---

### 2.3 GET `/api/vehicles/{id}`
Mengambil rincian detail spesifikasi armada, status ketersediaan, serta 15 ulasan pelanggan terbaru.
* **Akses:** Publik
* **Success Response (200 OK):**
  ```json
  {
    "id": 1,
    "name": "Bugatti Chiron Pur Sport",
    "license_plate": "DK 1 CHR",
    "daily_rate": "65000000.00",
    "status": "available",
    "reviews_avg_rating": 4.95,
    "reviews_count": 12,
    "category": {
      "id": 1,
      "name": "Hypercar"
    },
    "reviews": [
      {
        "id": 1,
        "rating": 5,
        "comment": "Sensasi W16 yang luar biasa di jalan tol Bali Mandara!",
        "created_at": "2026-11-20T10:00:00.000000Z",
        "user": {
          "id": 2,
          "name": "Pelanggan Setia"
        }
      }
    ]
  }
  ```

---

### 2.4 GET `/api/vehicles/{id}/booked-dates`
Mengambil daftar rentang tanggal sewa aktif/terjadwal unit armada untuk memblokir tanggal bentrok pada datepicker kalender frontend.
* **Akses:** Publik
* **Success Response (200 OK):**
  ```json
  {
    "vehicle_id": 1,
    "vehicle_name": "Bugatti Chiron Pur Sport",
    "booked_dates": [
      {
        "start_date": "2026-12-01",
        "end_date": "2026-12-04"
      },
      {
        "start_date": "2026-12-10",
        "end_date": "2026-12-15"
      }
    ]
  }
  ```

---

## 3. Modul Transaksi Sewa & Pembayaran (Pelanggan)

### 3.1 POST `/api/rentals`
Membuat reservasi rental baru (*Checkout Keranjang Multi-Item* atau *Direct Reservation*) beserta unggahan berkas bukti transfer DP 30%.
* **Akses:** Terproteksi (`auth:sanctum`)
* **Headers:** `Authorization: Bearer <token>`, `Content-Type: multipart/form-data`
* **Form-Data Parameters:**
  * `items`: JSON Serialized String array unit sewa:
    ```json
    [
      {
        "vehicle_id": 1,
        "start_date": "2026-12-05",
        "end_date": "2026-12-07",
        "addons": [
          {"name": "Chauffeur Service", "price": 450000}
        ]
      }
    ]
    ```
  * `payment_method`: `transfer` | `bca` | `mandiri` | `qris`
  * `payment_proof`: File gambar bukti transfer (.jpg, .jpeg, .png, maks 5MB)
  * `notes`: Catatan opsional / instruksi pengantaran
* **Success Response (201 Created):**
  ```json
  {
    "message": "Reservasi sewa berhasil dibuat. Berkas bukti transfer DP 30% sedang ditinjau admin.",
    "rental": {
      "id": 501,
      "booking_code": "KK-202611-001",
      "user_id": 2,
      "grand_total": "130450000.00",
      "status": "pending",
      "items": [
        {
          "id": 101,
          "vehicle_id": 1,
          "start_date": "2026-12-05",
          "end_date": "2026-12-07",
          "total_days": 2,
          "subtotal": "130000000.00",
          "status": "pending",
          "addons": [
            {
              "id": 1,
              "addon_name": "Chauffeur Service",
              "price": "450000.00"
            }
          ]
        }
      ],
      "payments": [
        {
          "id": 901,
          "payment_type": "dp",
          "amount": "39135000.00",
          "status": "pending"
        }
      ]
    }
  }
  ```
* **Conflict / Collision Error (422 Unprocessable Entity):**
  ```json
  {
    "message": "Kendaraan #1 tidak tersedia pada rentang tanggal 2026-12-05 s/d 2026-12-07 karena telah terbooking oleh penyewa lain."
  }
  ```

---

### 3.2 GET `/api/rentals`
Mengambil daftar seluruh riwayat reservasi rental milik pengguna yang sedang login.
* **Akses:** Terproteksi (`auth:sanctum`)
* **Success Response (200 OK):**
  ```json
  [
    {
      "id": 501,
      "booking_code": "KK-202611-001",
      "grand_total": "130450000.00",
      "status": "pending",
      "created_at": "2026-11-23T08:00:00.000000Z",
      "items": [...],
      "payments": [...]
    }
  ]
  ```

---

### 3.3 GET `/api/rentals/{id}`
Mengambil detail satu faktur kontrak sewa, unit kendaraan, add-on, log pembayaran, dan rekaman pengembalian fisik.
* **Akses:** Terproteksi (`auth:sanctum`)
* **Success Response (200 OK):** JSON object lengkap faktur sewa.

---

### 3.4 PUT `/api/rentals/{id}/cancel`
Membatalkan reservasi yang masih berstatus `pending` oleh pelanggan.
* **Akses:** Terproteksi (`auth:sanctum`)
* **Success Response (200 OK):**
  ```json
  {
    "message": "Reservasi #KK-202611-001 berhasil dibatalkan.",
    "rental": {
      "id": 501,
      "status": "cancelled"
    }
  }
  ```

---

### 3.5 POST `/api/rentals/{id}/reupload-payment`
Mengunggah ulang bukti transfer pembayaran DP yang sempat ditolak oleh kurator admin.
* **Akses:** Terproteksi (`auth:sanctum`)
* **Headers:** `Content-Type: multipart/form-data`
* **Form-Data:** `payment_proof` (File)
* **Success Response (200 OK):**
  ```json
  {
    "message": "Bukti pembayaran berhasil diunggah ulang. Antrean masuk kembali ke verifikasi admin."
  }
  ```

---

### 3.6 POST `/api/payments`
Mengunggah bukti pembayaran sisa tagihan pelunasan (70%) atau pembayaran denda fisik/keterlambatan.
* **Akses:** Terproteksi (`auth:sanctum`)
* **Headers:** `Content-Type: multipart/form-data`
* **Form-Data:**
  * `rental_id`: `501` (integer)
  * `payment_type`: `'settlement'` | `'fine'`
  * `payment_method`: `'transfer'` | `'qris'` | `'bca'`
  * `amount`: `91315000` (numeric)
  * `payment_proof`: File gambar bukti transfer
* **Success Response (201 Created):**
  ```json
  {
    "message": "Bukti transfer pelunasan 70% berhasil diunggah. Menunggu verifikasi admin.",
    "payment": {
      "id": 902,
      "rental_id": 501,
      "payment_type": "settlement",
      "amount": "91315000.00",
      "status": "pending"
    }
  }
  ```

---

### 3.7 POST `/api/reviews`
Mengirimkan ulasan testimoni dan rating 1–5 bintang untuk unit armada fisik yang telah dikembalikan.
* **Akses:** Terproteksi (`auth:sanctum`)
* **Content-Type:** `application/json`
* **Request Body:**
  ```json
  {
    "rental_item_id": 101,
    "rating": 5,
    "comment": "Armada sangat terawat, proses serah terima tepat waktu di bandara."
  }
  ```
* **Success Response (201 Created):**
  ```json
  {
    "message": "Terima kasih! Ulasan bintang Anda untuk Bugatti Chiron Pur Sport berhasil diterbitkan.",
    "review": {
      "id": 1,
      "rental_item_id": 101,
      "rating": 5,
      "comment": "Armada sangat terawat, proses serah terima tepat waktu di bandara."
    }
  }
  ```

---

## 4. Modul Profil Pelanggan & Verifikasi Dokumen KYC

### 4.1 GET `/api/profile`
Mengambil dossier profil pengguna, nomor NIK termask, dan status kelayakan sewa armada mobil/motor.
* **Akses:** Terproteksi (`auth:sanctum`)
* **Success Response (200 OK):**
  ```json
  {
    "name": "Pelanggan Setia",
    "email": "customer@kendaraku.com",
    "phone": "081234567890",
    "id_card_number_masked": "517101******0001",
    "kyc_status": "verified",
    "can_rent_car": true,
    "can_rent_motorcycle": false
  }
  ```

---

### 4.2 PUT `/api/profile`
Memperbarui informasi nama, nomor telepon, dan memperbarui kata sandi akun pelanggan.
* **Akses:** Terproteksi (`auth:sanctum`)
* **Content-Type:** `application/json`
* **Request Body:**
  ```json
  {
    "name": "Pelanggan Setia Baru",
    "phone": "081987654321",
    "current_password": "password123",
    "new_password": "newpassword123",
    "new_password_confirmation": "newpassword123"
  }
  ```
* **Success Response (200 OK):**
  ```json
  {
    "message": "Dossier profil berhasil diperbarui secara aman."
  }
  ```

---

### 4.3 POST `/api/profile/upload-ktp`
Mengunggah berkas identitas e-KTP dan 16-digit NIK untuk kurasi admin (*Terkunci HTTP 403 jika status sudah verified*).
* **Akses:** Terproteksi (`auth:sanctum`)
* **Headers:** `Content-Type: multipart/form-data`
* **Form-Data:**
  * `id_card_number`: `"5171012345670001"` (16 digit)
  * `id_card_photo`: Berkas gambar KTP
* **Success Response (200 OK):**
  ```json
  {
    "message": "Berkas identitas e-KTP berhasil diajukan. Status kurasi kini: Menunggu Peninjauan Admin.",
    "kyc_status": "pending"
  }
  ```

---

### 4.4 POST `/api/profile/upload-license`
Merekam berkas lisensi mengemudi resmi (SIM A atau SIM C) untuk membuka izin sewa kendaraan.
* **Akses:** Terproteksi (`auth:sanctum`)
* **Headers:** `Content-Type: multipart/form-data`
* **Form-Data:**
  * `license_type`: `'sim_a'` | `'sim_c'`
  * `license_photo`: Berkas foto SIM
* **Success Response (200 OK):**
  ```json
  {
    "message": "Dokumen lisensi SIM A berhasil diverifikasi.",
    "can_rent_car": true
  }
  ```

---

## 5. Modul Manajemen Operasional Administrator
> **Otoritas Khusus:** Seluruh endpoint di bawah ini wajib menggunakan Bearer Token dari akun ber-role `'admin'`. Jika bukan admin, sistem merespons **HTTP 403 Forbidden**.

### 5.1 GET `/api/admin/stats`
Mengambil metrik ringkasan harian (Executive KPI Strip): antrean pembayaran pending, unit aktif di tangan penyewa, omset, dan antrean kurasi anggota.
* **Success Response (200 OK):**
  ```json
  {
    "pending_payments": 3,
    "pending_members": 2,
    "active_rentals": 4,
    "active_units": 6,
    "total_revenue": "450000000.00"
  }
  ```

---

### 5.2 GET `/api/admin/analytics`
Mengambil data analitik dinamis: tren omset 7 hari terakhir, rasio utilisasi armada per kategori, dan distribusi status rental.
* **Success Response (200 OK):** JSON analitik grafik dashboard.

---

### 5.3 GET `/api/admin/members`
Mengambil antrean daftar pelanggan beserta ringkasan counter status KYC untuk kurasi keanggotaan.
* **Query Parameters:** `status` (`all`, `pending`, `verified`, `rejected`), `search` (nama/email/NIK)
* **Success Response (200 OK):** Daftar objek anggota dan berkas identitasnya.

---

### 5.4 PUT `/api/admin/members/{id}/verify`
Menyetujui verifikasi berkas identitas e-KTP pelanggan.
* **Success Response (200 OK):**
  ```json
  {
    "message": "Identitas anggota I Made Wijaya berhasil diverifikasi secara sah.",
    "member": {"id": 2, "kyc_status": "verified"}
  }
  ```

---

### 5.5 PUT `/api/admin/members/{id}/reject`
Menolak pengajuan e-KTP pelanggan dengan menyertakan alasan penolakan.
* **Request Body:**
  ```json
  {
    "reason": "Foto e-KTP buram dan nomor NIK tidak terbaca jelas."
  }
  ```
* **Success Response (200 OK):**
  ```json
  {
    "message": "Pengajuan KYC anggota berhasil ditolak dengan catatan koreksi."
  }
  ```

---

### 5.6 GET `/api/admin/payments`
Mengambil antrean seluruh mutasi pembayaran (DP, Pelunasan 70%, dan Denda) yang memerlukan tindakan verifikasi.
* **Query Parameters:** `status` (`pending`, `verified`, `rejected`, `all`)
* **Success Response (200 OK):** Daftar pembayaran beserta relasi invoice rental dan penyewa.

---

### 5.7 PUT `/api/admin/payments/{id}/verify`
Menyetujui mutasi pembayaran. Jika pembayaran adalah DP 30%, status sewa naik ke `approved` dan secara otomatis meng-enqueue surel konfirmasi (*Laravel Queue*).
* **Success Response (200 OK):**
  ```json
  {
    "message": "Pembayaran #901 berhasil diverifikasi. Status invoice diperbarui.",
    "payment": {
      "id": 901,
      "status": "verified"
    }
  }
  ```

---

### 5.8 PUT `/api/admin/payments/{id}/reject`
Menolak bukti transfer pembayaran disertai alasan penolakan tertulis.
* **Request Body:**
  ```json
  {
    "reason": "Nominal transfer pada mutasi bank tidak sesuai dengan nilai DP 30%."
  }
  ```
* **Success Response (200 OK):**
  ```json
  {
    "message": "Bukti pembayaran berhasil ditolak."
  }
  ```

---

### 5.9 GET `/api/admin/rentals`
Mengambil daftar seluruh transaksi sewa di platform dengan filter pencarian nama pelanggan, kode booking, atau plat nomor.
* **Success Response (200 OK):** Daftar faktur sewa lengkap.

---

### 5.10 PUT `/api/admin/rentals/{id}/handover`
Mencatat Berita Acara Serah Terima (BAST) fisik kendaraan, checklist inspeksi bodi, tanda tangan digital, dan mengubah status rental menjadi `active`.
* **Request Body:**
  ```json
  {
    "officer_name": "Wayan Darmawan",
    "location": "Garasi Atelier Sanur",
    "recipient_name": "I Made Wijaya",
    "recipient_phone": "081234567890",
    "recipient_signature": "data:image/png;base64,...",
    "inspections": [
      {
        "vehicle_id": 1,
        "fuel_level": "100%",
        "odometer": 12500,
        "condition_notes": "Bodi mulus, cat nano-ceramic prima."
      }
    ]
  }
  ```
* **Success Response (200 OK):**
  ```json
  {
    "message": "Serah terima armada berhasil direkam. Transaksi resmi berstatus aktif."
  }
  ```

---

### 5.11 GET `/api/admin/rentals/{id}/bast`
Mengambil data resmi Berita Acara Serah Terima (BAST) untuk ditampilkan atau dicetak.
* **Success Response (200 OK):** Data handover, inspeksi fisik, dan tanda tangan digital.

---

### 5.12 POST `/api/admin/returns`
**Partial Return Workflow:** Memproses pengembalian unit armada per baris sewa, menghitung denda keterlambatan/kerusakan, dan mengembalikan unit ke status `available`.
* **Request Body:**
  ```json
  {
    "rental_item_id": 101,
    "return_date": "2026-12-08",
    "late_days": 1,
    "fine_amount": 3500000,
    "damage_notes": "BBM 90%, lecet minor splitter depan."
  }
  ```
* **Success Response (200 OK):**
  ```json
  {
    "message": "Pengembalian unit Bugatti Chiron Pur Sport berhasil dicatat. Status unit kembali siap sewa (available)."
  }
  ```

---

### 5.13 GET `/api/admin/returns`
Mengambil rekapan laporan pengembalian unit armada dan rincian denda yang telah diproses.
* **Success Response (200 OK):** Daftar catatan pengembalian unit.

---

### 5.14 POST `/api/admin/vehicles`
Menambahkan unit armada mewah baru beserta gambar ke garasi sistem.
* **Headers:** `Content-Type: multipart/form-data`
* **Form-Data:** `name`, `category_id`, `license_plate`, `daily_rate`, `status`, `image` (File)
* **Success Response (201 Created):** Objek unit armada yang baru dibuat.

---

### 5.15 PUT `/api/admin/vehicles/{id}`
Memperbarui tarif harian, nama, atau mengubah status armada menjadi `maintenance`.
* **Request Body:** `daily_rate`, `name`, `status`, `category_id`
* **Success Response (200 OK):** Objek unit armada yang diperbarui.

---

### 5.16 DELETE `/api/admin/vehicles/{id}`
Menghapus unit armada dari inventaris aktif (*soft delete*).
* **Success Response (200 OK):**
  ```json
  {
    "message": "Armada Bugatti Chiron Pur Sport berhasil dihapus dari inventaris."
  }
  ```
