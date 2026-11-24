# 📚 Panduan Dokumentasi & Pengujian API KendaraKu
**Repositori Resmi:** KendaraKu Luxury Vehicle Rental Monorepo  
**Mata Kuliah:** Pemrograman Internet (26STIE05X020) — Fakultas Teknik Universitas Udayana  

Direktori `docs/` ini memuat seluruh berkas dokumentasi resmi, skema arsitektur database, dan perkakas pengujian API yang diwajibkan dalam [README.md](../README.md):

```text
📁 docs/
├── 📄 ERD.md                          # Diagram visual Mermaid 9 tabel relasional + kamus data lengkap
├── 📄 api-contracts.md                # Spesifikasi kontrak 28 endpoint REST API
├── 📄 KendaraKu.postman_collection.json # Koleksi Postman v2.1.0 siap pakai (28 endpoint)
└── 📄 README.md                       # Panduan cepat pengujian dan impor koleksi Postman
```

---

## 🚀 1. Cara Mengimpor Koleksi Postman

1. Buka aplikasi **Postman** (Desktop App atau Web).
2. Klik tombol **Import** di pojok kiri atas antarmuka Postman.
3. Seret (*drag & drop*) berkas [`docs/KendaraKu.postman_collection.json`](./KendaraKu.postman_collection.json) atau klik **Upload Files** dan pilih berkas tersebut.
4. Koleksi **"KendaraKu Luxury Vehicle Rental API"** akan otomatis muncul pada tab *Collections*.

---

## ⚙️ 2. Konfigurasi Variabel Lingkungan (*Collection Variables*)

Koleksi ini telah dilengkapi dengan variabel bawaan sehingga Anda tidak perlu mengetikkan URL atau menyalin Bearer Token secara manual:

| Nama Variabel | Nilai Default | Keterangan |
| :--- | :--- | :--- |
| `{{base_url}}` | `http://localhost:8000/api` | Alamat host backend Laravel lokal. |
| `{{token}}` | *(Otomatis terisi)* | Bearer Token Sanctum milik akun Pelanggan (`customer`). |
| `{{admin_token}}` | *(Otomatis terisi)* | Bearer Token Sanctum milik akun Administrator (`admin`). |

> [!TIP]
> **Otomatisasi Token:**  
> Ketika Anda menjalankan request **"Login Customer"** atau **"Login Admin"**, script Postman Test bawaan akan secara otomatis mengekstrak token dari respons server dan memperbarui variabel `{{token}}` serta `{{admin_token}}`. Seluruh request berikutnya yang terproteksi akan langsung menggunakan token tersebut tanpa perlu *copy-paste*.

---

## 🔑 3. Kredensial Akun Default (Hasil Seeder Database)

| Peran Akun | Email | Kata Sandi | Kegunaan Pengujian |
| :--- | :--- | :--- | :--- |
| **Administrator** | `admin@kendaraku.com` | `password123` | Mengakses modul `05. Operasional Administrator` (Verifikasi KYC, approval DP, serah terima BAST, partial return). |
| **Customer Terverifikasi** | `customer@kendaraku.com` | `password123` | Menguji alur pemesanan armada, pelunasan 70%, denda, dan ulasan bintang. |
| **Customer Baru** | `vip_bali@kendaraku.com` | `password123` | Menguji alur pendaftaran awal dan pengajuan identitas e-KTP. |

---

## 🧪 4. Alur Pengujian Bisnis End-to-End (*Testing User Journey*)

Untuk mendemonstrasikan kelengkapan siklus transaksi rental komersial sesuai spesifikasi tugas besar, Anda dapat menjalankan request Postman dengan urutan berikut:

```mermaid
flowchart TD
    Step1["1. Login Admin<br/>(GET /admin/stats)"] --> Step2["2. Registrasi / Login Customer<br/>(POST /login)"]
    Step2 --> Step3["3. Eksplorasi Katalog<br/>(GET /vehicles?all=true)"]
    Step3 --> Step4["4. Periksa Tanggal Bentrok<br/>(GET /vehicles/{id}/booked-dates)"]
    Step4 --> Step5["5. Checkout Keranjang & Unggah DP<br/>(POST /rentals)"]
    Step5 --> Step6["6. Admin Verifikasi DP<br/>(PUT /admin/payments/{id}/verify)"]
    Step6 --> Step7["7. Antrean Email Konfirmasi<br/>(Laravel Queue Worker)"]
    Step7 --> Step8["8. Admin Serah Terima BAST<br/>(PUT /admin/rentals/{id}/handover)"]
    Step8 --> Step9["9. Admin Partial Return Unit A<br/>(POST /admin/returns)"]
    Step9 --> Step10["10. Customer Bayar Pelunasan & Denda<br/>(POST /payments)"]
    Step10 --> Step11["11. Admin Verifikasi Pelunasan<br/>(Status Rental: Completed)"]
    Step11 --> Step12["12. Customer Beri Rating Bintang<br/>(POST /reviews)"]
```

1. **Autentikasi Awal:**
   - Jalankan `Login Admin` $\rightarrow$ Simpan token admin.
   - Jalankan `Login Customer` $\rightarrow$ Simpan token pelanggan.
2. **Katalog & Ketersediaan:**
   - Jalankan `Daftar Kategori Armada` & `Katalog Seluruh Armada`.
   - Jalankan `Jadwal Terbooking Unit (Booked Dates)` untuk unit kendaraan ID 1.
3. **Pemesanan (Checkout):**
   - Jalankan `Checkout Keranjang / Reservasi Unit` $\rightarrow$ Transaksi terbuat dengan status `pending` dan mutasi pembayaran DP berstatus `pending`.
4. **Persetujuan & Antrean Email:**
   - Jalankan `Antrean Pembayaran Pending` pada folder Admin.
   - Jalankan `Verifikasi Pembayaran` $\rightarrow$ Status transaksi berubah menjadi `approved` dan Mailable `RentalApprovedMail` masuk ke antrean background queue.
5. **Serah Terima Armada:**
   - Jalankan `Rekam Serah Terima Armada (BAST)` $\rightarrow$ Status transaksi naik menjadi `active`.
   - Jalankan `Ambil Dokumen BAST Resmi` untuk melihat berita acara serah terima digital.
6. **Pengembalian Parsial (Partial Return) & Denda:**
   - Jalankan `Proses Pengembalian Unit (Partial Return)` $\rightarrow$ Unit spesifik berubah menjadi `returned` dan kendaraan fisik kembali `available`. Jika ada keterlambatan, denda otomatis tercatat.
7. **Pelunasan & Penyelesaian:**
   - Jalankan `Bayar Pelunasan 70% atau Denda` oleh customer.
   - Admin memverifikasi pembayaran pelunasan. Karena seluruh unit telah dikembalikan dan denda lunas, status rental berubah menjadi `completed`.
8. **Ulasan & Rating Bintang:**
   - Jalankan `Beri Ulasan Bintang & Testimoni Unit` $\rightarrow$ Rating bintang 1–5 tersimpan dan langsung tercermin pada rata-rata rating kendaraan.

---

## 📖 5. Referensi Skema Database & Kontrak Lengkap

* Untuk membaca diagram Mermaid dan kamus data 9 tabel relasional normal, silakan buka:  
  👉 **[ERD.md](./ERD.md)**
* Untuk melihat spesifikasi kontrak detail per endpoint (Header, Payload, Respon JSON Success/Error), silakan buka:  
  👉 **[api-contracts.md](./api-contracts.md)**
