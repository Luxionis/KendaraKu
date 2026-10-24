# 🚗 KENDARAKU: COMPLETE DEVELOPMENT, AGENT PROTOCOLS & REFACTORING AUDIT TRAIL
> **Document:** `EXECUTION TASK.md`  
> **Project:** KendaraKu (Sistem Manajemen Rental Aset & Kendaraan — Platform Otomotif Eksklusif)  
> **Mata Kuliah:** Pemrograman Internet (26STIE05X020) — Fakultas Teknik, Universitas Udayana  
> **Framework:** Monorepo (Laravel 11 REST API + React 19 Vite + Tailwind CSS v4 + Lucide React)  
> **Repository Root:** `c:\Users\Acer\Documents\Universitas Udayana\Semester 3\Pemrograman Internet\Project UAS`  
> **Scope:** Fase Kickoff Minggu ke-7 hingga Rekayasa Frontend Single-Page Minggu ke-11  
> **Status:** Living Master Document & AI Operating Protocol (Active Sprint)

---

## 📑 Daftar Isi
1. [Protokol Operasional AI Agent & Kontributor (MANDATORY AGENT DIRECTIVE)](#-0-protokol-operasional-ai-agent--kontributor-mandatory)
2. [Ringkasan Eksekutif & Filosofi Rekayasa](#-1-ringkasan-eksekutif--filosofi-rekayasa)
3. [Timeline Kronologis Komit, Debugging & Refactoring](#-2-timeline-kronologis-komit-debugging--refactoring)
   - [Fase 1: Inisialisasi Monorepo & Lingkungan Docker](#fase-1-inisialisasi-monorepo--lingkungan-docker)
   - [Fase 2: Perancangan & Migrasi 9 Tabel Relasional Database](#fase-2-perancangan--migrasi-9-tabel-relasional-database)
   - [Fase 3: Debugging Ekstensi Migrasi & Scaffolding Sanctum](#fase-3-debugging-ekstensi-migrasi--scaffolding-sanctum)
   - [Fase 4: Rekayasa 9 Model Eloquent & Relasi Master-Detail](#fase-4-rekayasa-9-model-eloquent--relasi-master-detail)
   - [Fase 5: Database Seeder 25 Armada Bali & User Role](#fase-5-database-seeder-25-armada-bali--user-role)
   - [Fase 6: Adopsi Skill Global Ponytail & Impeccable](#fase-6-adopsi-skill-global-ponytail--impeccable)
   - [Fase 7: Perumusan Spesifikasi Desain Otomotif (DESIGN.md v2.0.0)](#fase-7-perumusan-spesifikasi-desain-otomotif-designmd-v200)
   - [Fase 8: Penyusunan Dokumen Spesifikasi Produk (FE-PRD.md)](#fase-8-penyusunan-dokumen-spesifikasi-produk-feprdmd)
   - [Fase 9: Rekayasa Frontend Single-Page Enterprise](#fase-9-rekayasa-frontend-single-page-enterprise-frontendsrcappjsx)
   - [Fase 10: Eliminasi AI-Slop & Peningkatan Craft Ekstrem](#fase-10-eliminasi-ai-slop--peningkatan-craft-ekstrem-impeccable--ponytail)
4. [Matriks Penyelesaian Masalah & Riwayat Bug (Incident & Debugging Matrix)](#-3-matriks-penyelesaian-masalah--riwayat-bug)
5. [Roadmap Pengerjaan Mendatang (Upcoming Sprints & Action Plan)](#-4-roadmap-pengerjaan-mendatang-upcoming-sprints)
6. [Checklist Verifikasi Status & Definition of Done](#-5-checklist-verifikasi-status--definition-of-done)

---

## 🤖 0. PROTOKOL OPERASIONAL AI AGENT & KONTRIBUTOR (MANDATORY)

> [!IMPORTANT]
> **PANDUAN WAJIB BAGI SETIAP AI ASSISTANT / AGENT (Antigravity, Cursor, Claude Code, Copilot, dsb.)**:  
> Sebelum mengeksekusi instruksi apa pun dari user atau memodifikasi berkas di repositori ini, Anda **WAJIB MENGIKUTI 4 LANGKAH PROTOKOL BERIKUT**:

```mermaid
flowchart TD
    Step1["1. PERIKSA & BACA AGENTS.md serta Folder AGENTS/"] --> Step2["2. BACA DIREKTORI KERJA & AMATI CODEBASE LOKAL"]
    Step2 --> Step3["3. PATUHI BATASAN RUANG KERJA (WORKSPACE BOUNDARY)"]
    Step3 --> Step4["4. EKSEKUSI DENGAN PRINSIP PONYTAIL & IMPECCABLE"]
```

### Aturan 1: Wajib Baca `AGENTS.md` dan Folder `AGENTS/`
* Buka dan pelajari [AGENTS/ponytail.md](file:///c:/Users/Acer/Documents/Universitas%20Udayana/Semester%203/Pemrograman%20Internet/Project%20UAS/AGENTS/ponytail.md): Terapkan **The Decision Ladder** (YAGNI $\rightarrow$ Reuse $\rightarrow$ Standard Library $\rightarrow$ Native Browser $\rightarrow$ Existing Dependencies $\rightarrow$ One Line $\rightarrow$ Minimum Viable Code). Jangan pernah menambah dependensi paket npm/composer jika bisa diselesaikan dengan native primitives.
* Buka dan pelajari [AGENTS/impeccable.md](file:///c:/Users/Acer/Documents/Universitas%20Udayana/Semester%203/Pemrograman%20Internet/Project%20UAS/AGENTS/impeccable.md): Terapkan **Anti-AI-Slop Checklist**. Dilarang menggunakan font Inter generik, dilarang gradien ungu-biru murahan, dilarang *card-inside-card syndrome*, gunakan rasio kontras WCAG AA, dan bedakan perlakuan antara mode *Operate* (padat, bersih, fokus tugas) dan mode *Persuade* (tipografi masif, estetika poster otomotif).

### Aturan 2: Wajib Baca Direktori Kerja Sebelum Menulis Kode
* **Jika Bekerja di Frontend:** Buka dan telusuri folder `frontend/src/`, baca `frontend/package.json`, periksa komponen yang sudah ada, dan rujuk selalu [DESIGN.md](file:///c:/Users/Acer/Documents/Universitas%20Udayana/Semester%203/Pemrograman%20Internet/Project%20UAS/DESIGN.md) serta [FE-PRD.md](file:///c:/Users/Acer/Documents/Universitas%20Udayana/Semester%203/Pemrograman%20Internet/Project%20UAS/FE-PRD.md).
* **Jika Bekerja di Backend:** Buka folder `backend/app/Models/`, pelajari relasi Eloquent, periksa skema di `backend/database/migrations/`, dan rujuk [Panduan-Pengembangan-Tim.md](file:///c:/Users/Acer/Documents/Universitas%20Udayana/Semester%203/Pemrograman%20Internet/Project%20UAS/Panduan-Pengembangan-Tim.md).

### Aturan 3: Batasan Wilayah Kerja (Workspace Boundaries)
* **Mode Mockup Frontend:** Ketika user meminta pengerjaan/rombak tampilan frontend di `frontend/src/App.jsx`, **DILARANG KERAS MENGUBAH / MENYENTUH FOLDER `backend/`** kecuali diinstruksikan secara eksplisit.
* **Ketersediaan Gambar:** Seluruh gambar unit armada wajib menggunakan URL CDN resmi beresolusi tinggi yang terverifikasi aktif (dari Section 7 di `DESIGN.md`). Jangan gunakan link rusak atau placeholder tiruan.

### Aturan 4: Disiplin Git & Konfirmasi Mutlak
* Dilarang push langsung ke branch `main`.
* Jangan mengubah atau menghapus fitur yang sudah berjalan tanpa persetujuan eksplisit dari user ("Goesde").

---

## 🧭 1. RINGKASAN EKSEKUTIF & FILOSOFI REKAYASA

Proyek **KendaraKu** adalah platform sistem manajemen penyewaan aset dan armada kendaraan komersial yang dirancang dengan **arsitektur terpisah (*Decoupled Full-Stack Architecture*)**:
1. **Frontend:** Single-Page Application (SPA) berbasis **React 19**, **Vite**, dan **Tailwind CSS v4** dengan pendekatan visual **Dark Luxury Minimalism** dan **Kinetic Racing Poster Editorial**.
2. **Backend:** REST API berkinerja tinggi berbasis **PHP 8.3 / Laravel 11** dengan autentikasi stateless **Laravel Sanctum**.
3. **Database:** Skema relasional normal 3NF (9 Tabel) yang mengamankan integritas transaksi keuangan, master-detail booking, dan pencegahan jadwal tumpang tindih (*anti-overlapping schedule*).

---

## 📜 2. TIMELINE KRONOLOGIS KOMIT, DEBUGGING & REFACTORING

### Fase 1: Inisialisasi Monorepo & Lingkungan Docker
* **Konteks:** Dosen merilis repositori monorepo awal dengan struktur decoupled (`backend/`, `frontend/`, `docker-compose.yml`).
* **Tindakan Rekayasa:** Setup lingkungan Docker Compose multi-service (`prognet_database` MySQL 8.0, `prognet_backend` Laravel, `prognet_frontend` React Vite).
* **Pencegahan Bug:** Mengatasi port conflict 3306 dengan mematikan service MySQL/Laragon lokal di komputer host.

---

### Fase 2: Perancangan & Migrasi 9 Tabel Relasional Database
* **Konteks:** Pembagian tugas sprint database mahasiswa (Minggu 7–8):
  * **Goesde:** Migrasi `users`, `categories`, `vehicles` (PR #2).
  * **Parta:** Migrasi `payments`, `returns`, `reviews` (PR #3).
  * **Astri:** Migrasi `rentals`, `rental_items`, `rental_addons` (PR #4).
* **Tindakan Rekayasa:** Penyusunan skema master-detail 1 invoice banyak armada, field status transaksional, enum pembayaran, dan pencatatan denda parsial (*partial return*).

---

### Fase 3: Debugging Ekstensi Migrasi & Scaffolding Sanctum
* **Gejala Masalah:** Perintah `php artisan migrate` gagal mendeteksi migrasi rental milik Astri. File tidak terpanggil oleh *migrator glob pattern*.
* **Root Cause:** Kesalahan penamaan berkas dengan ekstensi ganda `.php.php` (`2026_10_05_000001_create_rentals_table.php.php`).
* **Solusi Debugging:** Menjalankan `git mv` untuk menormalkan ekstensi berkas menjadi `.php` tunggal pada branch fitur sebelum di-merge ke `main`.
* **Eksekusi Lanjutan:** Goesde menjalankan `php artisan install:api` untuk mengaktifkan Laravel Sanctum dan menerbitkan migrasi `personal_access_tokens` (PR #5 & #6).

---

### Fase 4: Rekayasa 9 Model Eloquent & Relasi Master-Detail
* **Konteks:** Menghubungkan seluruh tabel database dengan Model Eloquent yang aman dan type-safe (PR #9).
* **Solusi Debugging:**
  - Memperbaiki namespace factory pada `Category.php` dari `Model\Factories` menjadi `Illuminate\Database\Eloquent\Factories\HasFactory`.
  - Memperbaiki relasi `Rental.php`: dari `belongsTo(RentalItem::class)` menjadi `hasMany(RentalItem::class)`.
  - Memperbaiki *syntax typo* pada `RentalItem.php`: menghapus titik koma di dalam string `'rental_item_id;'`.
  - Memperbaiki case sensitivity: `Hasfactory` di `Vehicle.php` diubah menjadi `HasFactory` agar aman di Linux server.

---

### Fase 5: Database Seeder 25 Armada Bali & User Role
* **Konteks:** Mengisi database dengan data awal yang realistis untuk presentasi dan pengujian (PR #10).
* **Tindakan Rekayasa:**
  - Membuat akun default Admin (`admin@kendaraku.com`) dan Customer (`customer@kendaraku.com`).
  - Menyusun 5 kategori awal dan **25 kendaraan riil berplat Bali (DK)** lengkap dengan tarif sewa harian dan foto resolusi tinggi.
  - Memperbaiki *syntax error* titik koma pada array `$categories` di `DatabaseSeeder.php`.

---

### Fase 6: Adopsi Skill Global Ponytail & Impeccable
* **Konteks:** User menginstruksikan integrasi standar rekayasa software modern untuk mencegah *overengineering* dan *AI slop*.
* **Tindakan Rekayasa:**
  - Membuat [AGENTS/ponytail.md](file:///c:/Users/Acer/Documents/Universitas%20Udayana/Semester%203/Pemrograman%20Internet/Project%20UAS/AGENTS/ponytail.md) (karya Dietrich Gebert: The Decision Ladder, YAGNI, native web APIs).
  - Membuat [AGENTS/impeccable.md](file:///c:/Users/Acer/Documents/Universitas%20Udayana/Semester%203/Pemrograman%20Internet/Project%20UAS/AGENTS/impeccable.md) (karya Paul Bakaus: Anti-AI-slop, 4 surface modes, sistem kontras WCAG AA).
  - Mendaftarkan keduanya pada file induk [AGENTS.md](file:///c:/Users/Acer/Documents/Universitas%20Udayana/Semester%203/Pemrograman%20Internet/Project%20UAS/AGENTS.md) di root proyek.

---

### Fase 7: Perumusan Spesifikasi Desain Otomotif (DESIGN.md v2.0.0)
* **Konteks:** User merancang identitas visual prestise untuk KendaraKu dan menghendaki ekspansi kategori armada.
* **Tindakan Rekayasa:**
  - Menyempurnakan [DESIGN.md](file:///c:/Users/Acer/Documents/Universitas%20Udayana/Semester%203/Pemrograman%20Internet/Project%20UAS/DESIGN.md) ke Versi 2.0.0.
  - Mengadopsi 4 Kategori Baru: **Hyper Car**, **Sports Car**, **Sedan**, dan **Bike**.
  - Merancang blueprint spesifikasi **Mode Operate Single-Page**: *Multi-Item Cart Drawer*, *Quick Auth Modal Gate*, dan *Payment Preview Modal* (kalkulasi DP 30% dan upload struk transfer).
  - Menyusun registry 16 URL gambar CDN Unsplash asli beresolusi tinggi yang terverifikasi aktif.

---

### Fase 8: Penyusunan Dokumen Spesifikasi Produk (FE-PRD.md)
* **Konteks:** Dibutuhkan dokumen acuan fungsional enterprise sebelum eksekusi rombak frontend di `frontend/src/App.jsx`.
* **Tindakan Rekayasa:**
  - Membuat [FE-PRD.md](file:///c:/Users/Acer/Documents/Universitas%20Udayana/Semester%203/Pemrograman%20Internet/Project%20UAS/FE-PRD.md) di root direktori.
  - Mendefinisikan model reaktif state root, schema data 16 armada, spesifikasi 13 komponen antarmuka, diagram alur transaksi checkout multi-unit, dan kriteria Definition of Done (DoD).

---

### Fase 9: Rekayasa Frontend Single-Page Enterprise (`frontend/src/App.jsx`)
* **Konteks:** Transformasi kode frontend menjadi Single-Page Application (SPA) komersial modern tanpa dependensi backend aktif.
* **Tindakan Rekayasa:**
  - Pembangunan 16 registry armada terverifikasi (Hyper Car, Sports Car, Sedan, Bike) lengkap dengan spesifikasi telemetri performa mesin.
  - Pembangunan `<MultiItemCartDrawer />` slide-over dengan pemilih tanggal mandiri, kalkulasi diskon otomatis $\ge 3$ hari, add-on individual, dan estimasi DP 30%.
  - Pembangunan `<QuickAuthModal />` untuk perlindungan gerbang transaksi tanpa redirect halaman.
  - Pembangunan `<PaymentPreviewModal />` dengan dropzone bukti transfer dan simulasi QRIS / Virtual Account.

---

### Fase 10: Eliminasi AI-Slop & Peningkatan Craft Ekstrem (Impeccable & Ponytail)
* **Konteks:** User mengidentifikasi elemen UI yang tampak generik/AI slop (badge mengambang, kartu bersarang, layout berulang yang membosankan).
* **Tindakan Rekayasa:**
  - **Hero Badges:** Menghilangkan badge mengambang bersarang; digantikan dengan *Architectural Telemetry Strip* bergaris hairline tipis.
  - **Services Section:** Mengubah 3 kartu grid kaku menjadi *Editorial Magazine Spread (The Three Disciplines)* dengan tajuk tipografi brutalist masif, aksen font serif miring (*Instrument Serif*), dan strip protokol teknis.
  - **Heritage & Trust Metrics:** Mentransformasi 3 kotak statistik menjadi *Interactive Telemetry Cockpit & Asymmetric Split Panel*. Menampilkan kokpit sinematik ber-HUD dinamis (Porsche 911 / Ferrari), 3 tab inspeksi protokol interaktif (`100% APM Integrity`, `24/7 Bali Rapid Squad`, `DP 30% Escrow`), serta *Bali Island-Wide 9-District Rapid Dispatch Radar Bar*.
  - **How To Rent & FAQ:** Mengeliminasi kotak-kotak bertumpuk; digantikan dengan *Procedural Architectural Timeline Rail* vertikal dan *Editorial Hairline Accordion* bebas distraksi.
  - **Verifikasi Build Produksi:** Pengujian `npm run build` sukses bersih dengan Exit Code 0 (3.27s).

---

## 🔬 3. MATRIKS PENYELESAIAN MASALAH & RIWAYAT BUG

| No | Gejala / Isu Teknis | File / Lokasi | Akar Masalah (Root Cause) | Tindakan & Solusi Debugging |
| :---: | :--- | :--- | :--- | :--- |
| **1** | Docker MySQL error `bind: address already in use: 3306`. | `docker-compose.yml` | Port 3306 sedang digunakan oleh Laragon / MySQL service lokal. | Stop MySQL service pada OS Windows host sebelum `docker compose up`. |
| **2** | Migrasi rentals tidak terbaca oleh Laravel migrator. | `backend/database/migrations/` | Berkas bernama ganda `*.php.php` akibat kesalahan penamaan git. | Eksekusi `git mv` untuk menghapus `.php` duplikat menjadi singular. |
| **3** | Fatal error `Class "HasFactory" not found` pada Model Category. | `backend/app/Models/Category.php` | Namespace typo `Model\Factories\HasFactory`. | Koreksi namespace menjadi `Illuminate\Database\Eloquent\Factories\HasFactory`. |
| **4** | Error query relasi `RentalItem` saat eager loading `with('items')`. | `backend/app/Models/Rental.php` | Menggunakan relasi terbalik `belongsTo(RentalItem::class)`. | Perbaiki relasi menjadi `hasMany(RentalItem::class)`. |
| **5** | SQL Error `Column rental_item_id; not found`. | `backend/app/Models/RentalItem.php` | Typo tanda titik koma di dalam string relasi `'rental_item_id;'`. | Hapus karakter titik koma dari parameter string relasi. |
| **6** | Parse error `unexpected token "}"` di Seeder. | `backend/database/seeders/DatabaseSeeder.php` | Lupa menambahkan titik koma `;` setelah deklarasi array `$categories`. | Tambahkan titik koma penutup array pada baris 45. |
| **7** | PowerShell error `The ampersand (&) character is not allowed`. | Git CLI terminal | Nama branch `feat/payment-api-&-front-end...` mengandung karakter `&` unescaped. | Bungkus nama branch dalam tanda kutip dua ganda `"..."` di PowerShell. |
| **8** | Potensi AI Slop & Desain Generik pada Frontend. | `frontend/src/` | AI cenderung menghasilkan gradien ungu, kartu bersarang, dan font Inter default. | Konfigurasi ketat [AGENTS.md](file:///c:/Users/Acer/Documents/Universitas%20Udayana/Semester%203/Pemrograman%20Internet/Project%20UAS/AGENTS.md), [ponytail.md](file:///c:/Users/Acer/Documents/Universitas%20Udayana/Semester%203/Pemrograman%20Internet/Project%20UAS/AGENTS/ponytail.md), dan [impeccable.md](file:///c:/Users/Acer/Documents/Universitas%20Udayana/Semester%203/Pemrograman%20Internet/Project%20UAS/AGENTS/impeccable.md). |

---

## 🚀 4. ROADMAP PENGERJAAN MENDATANG (UPCOMING SPRINTS)

```text
[ SPRINT 1: FRONTEND SINGLE-PAGE MOCKUP ]  ◄── (FASE AKTIF SAAT INI)
  ├── 1. Implementasi State Root & Registry Data 16 Armada Terverifikasi
  ├── 2. Rombak Floating Capsule Navbar & Hero Section Sinematik
  ├── 3. Pembangunan Editorial Showcase Poster (Watermark "KENDARAKU SPEED")
  ├── 4. Pembangunan Grid Katalog 4 Kategori (Hyper Car, Sports Car, Sedan, Bike)
  ├── 5. Pembangunan Modal Spesifikasi Armada (<VehicleDetailModal />)
  ├── 6. Pembangunan Slide-Over Panel Multi-Item Cart (<MultiItemCartDrawer />)
  ├── 7. Pembangunan Inline Login Gate (<QuickAuthModal />)
  └── 8. Pembangunan Simulasi Pembayaran DP 30% (<PaymentPreviewModal />)

[ SPRINT 2: VERIFIKASI BUILD & POLISH UI/UX ]
  ├── 1. Audit Kepatuhan Visual Impeccable (Kontras WCAG AA, No AI Slop)
  ├── 2. Pengujian Responsivitas (Mobile <768px, Tablet, Desktop 1024px+)
  └── 3. Verifikasi Build Produksi Vite (`npm run build` Exit Code 0)

[ SPRINT 3: KONTROLLER REST API GOESDE (BACKEND) ]
  ├── 1. Pembuatan AuthController.php (Register, Login, Me, Logout via Sanctum)
  ├── 2. Pembuatan VehicleController.php & CategoryController.php (Katalog Publik)
  ├── 3. Pembuatan ReviewController.php (Rating Bintang 1–5 & Ulasan Unit)
  └── 4. Pendaftaran Route di backend/routes/api.php

[ SPRINT 4: INTEGRASI PENGGABUNGAN TIM (FULLSTACK MERGE) ]
  ├── 1. Gabungkan Kontroller Astri (Rental Multi-Item Checkout & Partial Return)
  ├── 2. Gabungkan Kontroller Parta (Payment DP & Verifikasi Bukti Struk)
  └── 3. Hubungkan Frontend React ke API Backend Riil via Axios Client
```

---

## 🎯 5. CHECKLIST VERIFIKASI STATUS & DEFINITION OF DONE

Setiap langkah pengerjaan dinyatakan tuntas (*Definition of Done*) apabila memenuhi kriteria berikut:

- [x] **Database:** 9 tabel termigrasi normal (3NF) dan 25 armada ter-seed di MySQL/SQLite.
- [x] **Agent Discipline:** Berkas `AGENTS.md`, `AGENTS/ponytail.md`, dan `AGENTS/impeccable.md` aktif di root.
- [x] **Design Specs:** Berkas `DESIGN.md` Versi 2.0.0 siap pakai dengan palet Obsidian & Racing Red.
- [x] **Product Requirements:** Berkas `FE-PRD.md` Versi 1.0.0 mendefinisikan seluruh komponen dan interaksi.
- [ ] **Frontend Mockup Code (`frontend/src/App.jsx`):**
  - [ ] Bebas dari error kompilasi dan lulus build Vite (`npm run build`).
  - [ ] 16 armada memiliki gambar CDN Unsplash asli yang tampil tajam.
  - [ ] Multi-Item Cart Drawer mendukung tanggal sewa mandiri dan add-ons per unit.
  - [ ] Quick Auth Modal dan Payment Preview Modal berfungsi secara interaktif tanpa refresh halaman.
  - [ ] Folder `backend/` tidak mengalami modifikasi apa pun selama pengerjaan mockup.
- [ ] **Backend Controllers (Goesde):** Lulus pengujian Postman dan unit test `php artisan test`.

