# 📘 Panduan Pengembangan Sistem Rental (Master Data, Transaksi, & API)
**Mata Kuliah:** Pemrograman Internet (26STIE05X020) — Fakultas Teknik, Universitas Udayana  
**Arsitektur:** Decoupled Architecture (Laravel 11 REST API + React Vite Tailwind)

Dokumen ini adalah acuan kerja bersama untuk **Goesde**, **Astri**, dan **Parta** dalam melanjutkan pengerjaan Backend API, integrasi Frontend, serta alur pengujian.

---

## 📌 1. Status Capaian Proyek Saat Ini (Changelog)

Seluruh fondasi dasar sistem sudah berhasil diselesaikan dan disatukan di branch `main`:
1. **Frontend Landing Page (Parta):** Antarmuka React 19 + Tailwind v4 + Lucide React di `frontend/src/App.jsx` (katalog armada, filter kategori, simulasi keranjang sewa, FAQ).
2. **Database Migrasi 9 Tabel (Semua Anggota):**
   * `users`, `categories`, `vehicles` dikerjakan oleh **Goesde**.
   * `payments`, `returns`, `reviews` dikerjakan oleh **Parta**.
   * `rentals`, `rental_items`, `rental_addons` dikerjakan oleh **Astri**.
   * *Catatan:* Typo ekstensi `.php.php` pada migrasi rentals sudah diperbaiki oleh Goesde, sehingga seluruh migrasi kini berjalan 100% tanpa kendala Foreign Key.
3. **Scaffolding REST API & Sanctum:** Perintah `php artisan install:api` sudah dieksekusi di branch `feat/backend-api-core`, menghasilkan tabel `personal_access_tokens` dan file konfigurasi `routes/api.php`.

---

## 🗄️ 2. Fondasi Eloquent Models & Relasi Database

Model adalah representasi objek dari tabel database. Melalui Eloquent ORM, kita tidak perlu menulis query SQL mentah (`JOIN`, `SELECT`) saat menghubungkan data antar-tabel.

### Ringkasan Relasi 9 Model:

```mermaid
erDiagram
    User ||--o{ Rental : "membuat (user_id)"
    User ||--o{ Review : "menulis (user_id)"
    Category ||--o{ Vehicle : "mengelompokkan (category_id)"
    Vehicle ||--o{ RentalItem : "disewa pada (vehicle_id)"
    Vehicle ||--o{ Review : "diulas pada (vehicle_id)"
    Rental ||--|{ RentalItem : "memiliki rincian (rental_id)"
    Rental ||--o{ Payment : "memiliki pembayaran (rental_id)"
    RentalItem ||--o{ RentalAddon : "memiliki layanan tambahan (rental_item_id)"
    RentalItem ||--o| ReturnModel : "dicatat pengembaliannya (rental_item_id)"
    RentalItem ||--o| Review : "diberi rating (rental_item_id)"
```

### Rincian Kode 9 Model (`backend/app/Models/`):

#### 1. `User.php`
* **Fungsi:** Mengelola autentikasi token Sanctum, data profil pelanggan/admin, dan relasi ke rental.
```php
namespace App\Models;

use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    protected $fillable = ['name', 'email', 'password', 'role', 'phone', 'id_card_number'];
    protected $hidden   = ['password', 'remember_token'];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password'          => 'hashed',
        ];
    }

    public function rentals() { return $this->hasMany(Rental::class); }
    public function reviews() { return $this->hasMany(Review::class); }
}
```

#### 2. `Category.php`
* **Fungsi:** Klasifikasi kendaraan (MPV, SUV, City Car, Minibus, Motor).
```php
namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Category extends Model
{
    use HasFactory;
    protected $fillable = ['name', 'slug', 'description'];

    public function vehicles() { return $this->hasMany(Vehicle::class); }
}
```

#### 3. `Vehicle.php`
* **Fungsi:** Master armada kendaraan, tarif sewa harian, plat nomor, dan status ketersediaan.
```php
namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Vehicle extends Model
{
    use HasFactory;
    protected $fillable = ['category_id', 'name', 'license_plate', 'daily_rate', 'status', 'image_url'];
    protected $casts    = ['daily_rate' => 'decimal:2'];

    public function category()    { return $this->belongsTo(Category::class); }
    public function rentalItems() { return $this->hasMany(RentalItem::class); }
    public function reviews()     { return $this->hasMany(Review::class); }
}
```

#### 4. `Rental.php` (Master Transaksi / Invoice Booking)
* **Fungsi:** Induk transaksi pemesanan (1 invoice bisa menampung banyak kendaraan).
```php
namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Rental extends Model
{
    use HasFactory;
    protected $fillable = ['booking_code', 'user_id', 'grand_total', 'status', 'notes'];
    protected $casts    = ['grand_total' => 'decimal:2'];

    public function user()     { return $this->belongsTo(User::class); }
    public function items()    { return $this->hasMany(RentalItem::class); }
    public function payments() { return $this->hasMany(Payment::class); }
}
```

#### 5. `RentalItem.php` (Detail Unit yang Disewa)
* **Fungsi:** Baris detail unit armada yang disewa, mencatat rentang tanggal, durasi hari, dan subtotal per unit.
```php
namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class RentalItem extends Model
{
    use HasFactory;
    protected $fillable = ['rental_id', 'vehicle_id', 'start_date', 'end_date', 'total_days', 'subtotal', 'status'];
    protected $casts    = ['start_date' => 'date', 'end_date' => 'date', 'subtotal' => 'decimal:2'];

    public function rental()       { return $this->belongsTo(Rental::class); }
    public function vehicle()      { return $this->belongsTo(Vehicle::class); }
    public function addons()       { return $this->hasMany(RentalAddon::class); }
    public function returnRecord() { return $this->hasOne(ReturnModel::class, 'rental_item_id'); }
    public function review()       { return $this->hasOne(Review::class, 'rental_item_id'); }
}
```

#### 6. `RentalAddon.php`
* **Fungsi:** Layanan opsional per armada (contoh: Jasa Sopir, Helm Tambahan, Child Seat).
```php
namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class RentalAddon extends Model
{
    use HasFactory;
    protected $fillable = ['rental_item_id', 'addon_name', 'price'];
    protected $casts    = ['price' => 'decimal:2'];

    public function rentalItem() { return $this->belongsTo(RentalItem::class); }
}
```

#### 7. `Payment.php`
* **Fungsi:** Pencatatan mutasi finansial (DP 30%, Pelunasan, atau Denda), upload bukti transfer, dan status verifikasi admin.
```php
namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Payment extends Model
{
    use HasFactory;
    protected $fillable = ['rental_id', 'payment_type', 'payment_method', 'amount', 'payment_proof', 'status', 'verified_by'];
    protected $casts    = ['amount' => 'decimal:2'];

    public function rental()   { return $this->belongsTo(Rental::class); }
    public function verifier() { return $this->belongsTo(User::class, 'verified_by'); }
}
```

#### 8. `ReturnModel.php`
> [!IMPORTANT]
> Karena nama model `ReturnModel` berbeda dari nama tabel database (`returns`), **wajib** mendefinisikan `protected $table = 'returns';` agar query tidak mencari tabel `return_models`.
```php
namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ReturnModel extends Model
{
    use HasFactory;
    protected $table    = 'returns';
    protected $fillable = ['rental_item_id', 'return_date', 'late_days', 'fine_amount', 'damage_notes'];
    protected $casts    = ['return_date' => 'date', 'fine_amount' => 'decimal:2'];

    public function rentalItem() { return $this->belongsTo(RentalItem::class); }
}
```

#### 9. `Review.php`
* **Fungsi:** Menyimpan rating bintang (1–5) dan ulasan pelanggan untuk unit kendaraan setelah pengembalian unit selesai.
```php
namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Review extends Model
{
    use HasFactory;
    protected $fillable = ['rental_item_id', 'user_id', 'vehicle_id', 'rating', 'comment'];

    public function rentalItem() { return $this->belongsTo(RentalItem::class); }
    public function user()       { return $this->belongsTo(User::class); }
    public function vehicle()    { return $this->belongsTo(Vehicle::class); }
}
```

---

## 👥 3. Pembagian Jobdesk Tim (Fase Backend & Integrasi)

Agar pembagian komit individu seimbang dan dinilai maksimal oleh dosen saat audit repositori, pembagian modul dibagi sebagai berikut:

| Anggota Tim | Modul Tanggung Jawab | Output Deliverables |
| :--- | :--- | :--- |
| **Goesde**<br>*(Master Data, Auth & Reviews)* | • Setup Model Eloquent bersama.<br>• Database Seeder (Admin, Customer, Kategori, Armada Mobil Bali).<br>• Autentikasi Stateless Sanctum (`register`, `login`, `me`, `logout`).<br>• API Master Data Kendaraan & Kategori (Publik & Admin).<br>• API Ulasan & Rating Bintang (`POST /api/reviews`). | Controller `AuthController`, `VehicleController`, `CategoryController`, `ReviewController`. |
| **Astri**<br>*(Transaksi Inti & Partial Return)* | • Endpoint Checkout Keranjang (`POST /api/rentals`) via `DB::transaction`.<br>• Validasi Anti-Overlapping tanggal per kendaraan.<br>• API Riwayat & Detail Invoice (`GET /api/rentals`, `GET /api/rentals/{id}`).<br>• Endpoint Serah Terima Armada & Partial Return (`POST /api/admin/returns`).<br>• Kalkulasi otomatis denda telat per unit. | Controller `RentalController`, `ReturnController`, FormRequest validasi anti-overlap. |
| **Parta**<br>*(Payments API & Frontend Integration)* | • Endpoint Pembayaran DP & Pelunasan (`POST /api/payments`).<br>• Endpoint Verifikasi/Penolakan Bukti Transfer oleh Admin.<br>• Integrasi antarmuka React dengan Axios ke API backend.<br>• Mengganti data statis `FLEET` di React dengan data real dari API `/api/vehicles`.<br>• Form modal upload bukti bayar dan tampilan status invoice. | Controller `PaymentController`, Axios Client di React, Component Checkout & Payment Modal. |

---

## 🌐 4. Matriks Kontrak REST API

Semua endpoint diawali dengan prefix `/api/`.

### A. Modul Autentikasi & Akun (Goesde)
* `POST /api/register` — Publik: Pendaftaran akun pelanggan baru.
* `POST /api/login` — Publik: Autentikasi email & password, mengembalikan Bearer Token.
* `GET /api/me` — Auth (Sanctum): Mengambil profil user yang sedang login.
* `POST /api/logout` — Auth (Sanctum): Menghapus (*revoke*) token aktif pengguna.

### B. Modul Master Data Kendaraan (Goesde)
* `GET /api/categories` — Publik: Mengambil seluruh daftar kategori armada.
* `GET /api/vehicles` — Publik: Mengambil armada aktif (support query filter `?category=...&search=...`).
* `GET /api/vehicles/{id}` — Publik: Detail kendaraan beserta ulasan bintang.
* `GET /api/vehicles/{id}/booked-dates` — Publik: Mengambil rentang tanggal booking aktif untuk kalender frontend.
* `POST /api/admin/vehicles` — Auth (Admin): Menambah unit armada baru.
* `PUT /api/admin/vehicles/{id}` — Auth (Admin): Mengubah tarif, plat nomor, atau status armada.
* `DELETE /api/admin/vehicles/{id}` — Auth (Admin): Menghapus unit kendaraan.

### C. Modul Transaksi & Partial Return (Astri)
* `POST /api/rentals` — Auth (Customer): Checkout keranjang belanja (multi-item booking).
  * *Ketentuan:* Wajib dibungkus dalam `DB::transaction()` dan memvalidasi anti-overlapping tanggal untuk setiap `vehicle_id`.
* `GET /api/rentals` — Auth (Customer): Mengambil daftar riwayat rental milik pengguna yang login.
* `GET /api/rentals/{id}` — Auth (Customer / Admin): Mengambil detail invoice, status tiap baris unit, dan log pembayaran.
* `PUT /api/rentals/{id}/cancel` — Auth (Customer): Membatalkan sewa jika status masih `pending`.
* `PUT /api/admin/rentals/{id}/handover` — Auth (Admin): Serah terima kendaraan $\rightarrow$ status transaksi berubah jadi `active`.
* `POST /api/admin/returns` — Auth (Admin): Mencatat pengembalian fisik per unit (`rental_item_id`), hitung denda keterlambatan, dan ubah status unit kembali jadi `available`.
* `GET /api/admin/returns` — Auth (Admin): Laporan rekapan pengembalian dan denda.

### D. Modul Pembayaran (Parta)
* `POST /api/payments` — Auth (Customer): Submit bukti transfer DP atau pelunasan dengan menyertakan file bukti gambar (`payment_proof`).
* `GET /api/admin/payments` — Auth (Admin): Daftar antrean verifikasi bukti transfer.
* `PUT /api/admin/payments/{id}/verify` — Auth (Admin): Verifikasi pembayaran $\rightarrow$ update status invoice menjadi `approved`.
* `PUT /api/admin/payments/{id}/reject` — Auth (Admin): Menolak bukti transfer disertai alasan penolakan.

### E. Modul Ulasan & Rating (Goesde)
* `POST /api/reviews` — Auth (Customer): Mengirimkan rating (1–5) dan komentar per unit armada (`rental_item_id`) setelah status item menjadi `returned`.

---

## 🔄 5. Alur Kerja Git Anggota Tim

Setiap anggota tim **wajib** mengikuti alur ini untuk menjaga kebersihan repositori:

1. **Sinkronkan branch `main` terlebih dahulu:**
   ```bash
   git checkout main
   git pull origin main
   ```
2. **Buat branch fitur mandiri sesuai tugas:**
   ```bash
   # Goesde:
   git checkout -b feat/backend-auth-and-master

   # Astri:
   git checkout -b feat/backend-rental-transaction

   # Parta:
   git checkout -b feat/backend-payments-and-fe-integration
   ```
3. **Jalankan migrasi lokal secara berkala:**
   ```powershell
   docker compose exec backend php artisan migrate
   ```
4. **Commit dan Push secara mandiri:**
   ```bash
   git add .
   git commit -m "feat: implementasi endpoint <nama-fitur>"
   git push -u origin <nama-branch-anda>
   ```
5. **Buka Pull Request (PR) ke `main`** dan pastikan seluruh test CI GitHub Actions berstatus hijau sebelum di-merge.

