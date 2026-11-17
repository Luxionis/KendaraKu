---
name: synthetic-seeder
description: >-
  Generate realistic, high-fidelity Indonesian automotive and rental mock data for database
  seeders: authentic Balinese (DK) and Jakarta (B) license plates, real vehicle specifications,
  valid Indonesian 16-digit NIK algorithms, realistic phone numbers, and coherent booking timelines.
---

# 🇮🇩 Synthetic Seeder: Realistic Indonesian Rental Data
*Core Philosophy: "No fake US phones, no lorem ipsum plates. Seed authentic Indonesian automotive data."*

---

## ⚡ The Indonesian Automotive Data Standard

### 1. License Plate Formats (Plat Nomor)
* **Bali Region (Primary):** `DK [1-9][0-9]{1,3} [A-Z]{2,3}`
  * Examples: `DK 4128 FAY`, `DK 8910 AB`, `DK 1234 XYZ`
* **Jakarta Region:** `B [1-9][0-9]{1,3} [A-Z]{2,3}`
  * Examples: `B 1024 SYZ`, `B 2910 EFX`

### 2. Vehicle Catalog Authenticity (Bali Fleet)
* **Mobil Keluarga & Wisata (Cars):**
  * Toyota All New Avanza 1.5 G CVT (2023) — White / Silver — Rp 350.000 / hari
  * Toyota Kijang Innova Zenix 2.0 V CVT (2024) — Black / Grey — Rp 750.000 / hari
  * Daihatsu Rocky 1.2 X MT (2023) — Red / Black — Rp 300.000 / hari
  * Mitsubishi Xpander Ultimate CVT (2023) — White Pearl — Rp 450.000 / hari
* **Motor Matik Wisata (Motorcycles):**
  * Yamaha NMAX 155 Connected (2024) — Matte Black — Rp 150.000 / hari
  * Honda PCX 160 ABS (2024) — Pearl White — Rp 160.000 / hari
  * Honda Scoopy Prestige Smartkey (2023) — Prestige White — Rp 90.000 / hari
  * Honda Vario 160 CBS (2023) — Matte Red — Rp 110.000 / hari

### 3. Valid Indonesian Identity (NIK & Phone)
* **Phone format:** `08[1-3][0-9]{7,9}` or `+628[1-3][0-9]{7,9}` (Telkomsel, Indosat, XL).
* **NIK 16-digit algorithm:**
  * `[Provinsi 2-digit][Kota/Kab 2-digit][Kecamatan 2-digit][Tanggal Lahir 6-digit][Urutan 4-digit]`
  * Example Bali (Kuta, Badung): `510301` + `150898` + `0001` = `5103011508980001`
* **Real Balinese & Indonesian Names:**
  * *Balinese:* I Putu Gede Artha, Ni Made Ayu Saraswati, I Komang Wahyu Diantara, I Ketut Sudira.
  * *Indonesian General:* Raden Aditya Pratama, Siti Nurhaliza, Budi Setiawan, Rizky Firmansyah.

---

## 🛠️ Usage Example in Laravel Seeder
```php
$baliPlates = ['DK 4128 FAY', 'DK 8910 AB', 'DK 5521 OP', 'DK 2219 CD'];
$userPhones = ['081234567890', '085712345678', '087812345678'];
```
Always use realistic seeders so demos to lecturers and stakeholders feel like a live, production-ready product.
