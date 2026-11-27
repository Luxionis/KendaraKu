# 📘 Panduan Pengembangan Sistem Rental (Sprint Refinement & Feature Roadmap)
**Mata Kuliah:** Pemrograman Internet (26STIE05X020) — Program Studi Sarjana Teknologi Informasi, Fakultas Teknik, Universitas Udayana  
**Arsitektur Proyek:** Decoupled Fullstack Monorepo (Laravel 11 REST API + React 19 Vite + Tailwind CSS v4)  
**Dokumen Acuan Kontributor:** Goesde (Lead), Astri, Parta (Parto)  
**Status Sprint:** *Active Refinement & Task Alignment (Eliminasi Mock, In-Dashboard Booking, & Kluster A: Verifikasi Legalitas KYC & SIM Driver)*

---

## 🧭 1. Ringkasan Eksekutif & Status Terkini Proyek

Proyek platform sewa armada mewah **KendaraKu Bali Atelier** telah menyelesaikan fase krusial:
1. **Autentikasi & Guarding Berbasis Sesi/Token:** Laravel Sanctum token-based auth (`/api/register`, `/api/login`), role gating (`admin` vs `customer`), proteksi redirect otomatis, dan boundary rute.
2. **Siklus Transaksi & Verifikasi (Lifecycle 7A):** Konsol Admin untuk approval DP 30%, penolakan dengan catatan revisi, re-upload bukti transfer oleh customer, serah terima unit (*handover dispatch*), dan pengembalian unit parsial + denda (*partial return*).
3. **Penyajian Aset Bukti Bayar Tanpa Symlink:** Endpoint `/storage/{path}` mandiri via streaming controller pada backend Laravel untuk menjamin berkas struk/bukti transfer terbaca di lingkungan Windows tanpa kendala permission NTFS.

### Roadmap Utama Sprint Ini:
* **Eliminasi Ambiguitas Data Mock:** Menghapus seluruh spesifikasi buatan (*hardcoded fake specs*) pada katalog beranda dan dashboard, digantikan 100% oleh data faktual database MySQL.
* **Transparansi Status Penolakan Pembayaran:** Menampilkan status transaksi `'BUKTI DITOLAK'` secara eksplisit pada dashboard customer ketika admin menolak bukti transfer DP.
* **Evolusi Interaktivitas (Anti-AI-Slop):** Mengganti `window.confirm` primitif dengan *Custom Dark Luxury Confirmation Modal*.
* **Seamless In-Dashboard Booking:** Memungkinkan pelanggan menyewa unit langsung dari dashboard tanpa harus terputus kembali ke landing page.
* **Verifikasi Legalitas & Identitas Penyewa (Kluster A — KYC & SIM Driver):** Registrasi wajib upload fisik e-KTP (`.jpg/.jpeg` maks 5MB), kurasi keanggotaan di Admin Dashboard via tab *Daftar Anggota* & lightbox dossier KTP, *gated booking* di Customer Dashboard bagi akun unverified/pending/rejected, serta modul profil mandiri (update kredensial, ganti password, upload SIM A & SIM C, KTP terkunci permanen jika terverifikasi).

```mermaid
flowchart TD
    subgraph "Landing & Registration (App.jsx & RegisterPage.jsx)"
        A["Hero & Services Section"] -- "Klik: Reservasi Chauffeur (TASK-01)" --> B["Fleet Catalog (#katalog) [Filter Auto Sedan]"]
        B -- "Detail Modal / Add to Cart" --> C["MultiItemCartDrawer & Checkout DP 30%"]
        REG["Register Page (TASK-A05)"] -- "Input Data + Upload e-KTP (.jpg/.jpeg)" --> REQ_REG["POST /api/register (Multipart TASK-A02)"]
    end

    subgraph "Backend API (Laravel 11 & MySQL)"
        D[("Database: users, vehicles, categories, rentals, payments")]
        MIG["Migration users (KYC & SIM Fields TASK-A01)"] --> D
        REQ_REG --> D
        E["GET /api/vehicles & /api/categories (TASK-02 & TASK-05)"]
        F["PUT /api/admin/payments/{id}/reject"]
        G["GET /api/rentals/my-rentals (TASK-03)"]
        H["PUT /api/rentals/{id}/cancel (TASK-04)"]
        I["POST /api/rentals (Direct Rent TASK-06)"]
        ADM_MEM["GET /api/admin/members & PUT verify/reject (TASK-A03)"]
        CUST_PROF["GET/PUT /api/customer/profile & upload-license (TASK-A04)"]
        D <--> E & F & G & H & I & ADM_MEM & CUST_PROF
    end

    subgraph "Admin Dashboard (AdminDashboard.jsx)"
        ADM_TAB["Tab: Daftar Anggota (TASK-A06)"] <--> ADM_MEM
        ADM_TAB -- "Tinjau Dossier" --> ADM_LIGHTBOX["Lightbox KTP + Tombol Setujui / Tolak"]
    end

    subgraph "Customer Dashboard (CustomerDashboard.jsx)"
        J["Ledger & Overview (TASK-07)"]
        G --> J
        J -- "Klik Batalkan" --> M["Custom Luxury Modal Konfirmasi (TASK-04)"]
        M -- "Konfirmasi" --> H
        N["In-Dashboard Fleet Catalog (TASK-05)"]
        E --> N
        N -- "Klik Sewa Langsung" --> O["Direct Reservation Modal (TASK-06)"]
        O --> I

        GATE{"Cek Status KYC (TASK-A07)"}
        N -.-> GATE
        GATE -- "kyc_status !== 'verified'" --> GATE_MODAL["Bespoke Verification Gate Modal (Katalog Dikunci)"]
        GATE -- "kyc_status === 'verified'" --> O

        PROF["Modul: Profil Saya & Legalitas (TASK-A08)"] <--> CUST_PROF
        PROF -- "Upload SIM A / SIM C & KTP Immutable" --> CUST_PROF
    end
```

---

## ⚠️ 2. Instruksi Wajib untuk Seluruh Kontributor & AI Coding Agent

Setiap pengembang (**Goesde, Astri, Parta**) dan **AI Coding Agent** masing-masing (Antigravity, Cursor, Claude Code, GitHub Copilot, dsb.) **WAJIB MEMATUHI ATURAN INI SECARA MUTLAK**:

### 2.1 Wajib Membaca Dokumen Inti Proyek & Mengaktifkan Agent Skills Stack (21 Skills)
Sebelum menulis atau mengedit baris kode apa pun, AI Agent dan pengembang wajib membaca dokumen tata kelola serta mengaktifkan ekosistem **21 Agent Skills modular** di direktori [`.agents/skills/`](./.agents/skills/) menggunakan prinsip **Just-In-Time (JIT) Dynamic Loading**:

1. [`AGENTS.md`]: Pedoman tata kelola utama (*Root Governance*), aturan Git kontributor manusia, proteksi database, dan indeks lengkap 21 skills.
2. **Kluster 1: Core Mindset (Selalu Aktif):**
   * [`.agents/skills/superpowers/`](./.agents/skills/superpowers/SKILL.md): Metodologi rekayasa terstruktur (*Plan-First RFC*, circuit breakers, verifikasi `php -l` & `npm run build`).
   * [`.agents/skills/ponytail/`](./.agents/skills/ponytail/SKILL.md): Disiplin kode minimalis (*Anti-Overengineering*, YAGNI, standard library PHP 8.2+ / ES6+, dilarang tambah package baru).
3. **Kluster 2: Backend & Data Architecture:**
   * [`.agents/skills/api-craft/`](./.agents/skills/api-craft/SKILL.md): Standar REST API JSON envelope seragam, FormRequest validation berbahasa Indonesia, dan JsonResource.
   * [`.agents/skills/query-optimizer/`](./.agents/skills/query-optimizer/SKILL.md): Eliminasi query N+1, eager loading (`with`), subquery select, dan dev lazy-loading breaker.
   * [`.agents/skills/fsm-rental/`](./.agents/skills/fsm-rental/SKILL.md): Finite State Machine rental kendaraan dan guard anti tumpang-tindih booking.
   * [`.agents/skills/synthetic-seeder/`](./.agents/skills/synthetic-seeder/SKILL.md): Database seeder realistis plat Bali (DK), mobil/motor riil, dan NIK 16 digit valid.
4. **Kluster 3: Security & Data Privacy:**
   * [`.agents/skills/pii-defense/`](./.agents/skills/pii-defense/SKILL.md): Proteksi identitas KTP/SIM, masking NIK, model `$hidden`, sanitasi log, dan KTP immutability (403).
   * [`.agents/skills/security-audit/`](./.agents/skills/security-audit/SKILL.md): **[Dormant On-Demand Advisor]** Hanya aktif jika user meminta audit security spesifik; output laporan ke root `SECURITY-AUDIT.md`.
5. **Kluster 4: Frontend UI/UX Craft:**
   * [`.agents/skills/impeccable/`](./.agents/skills/impeccable/SKILL.md): Visual craft kelas tinggi (*Anti-AI-Slop*, Dark Luxury Obsidian `#0B0C0E`, WCAG AA contrast).
   * [`.agents/skills/ui-ux-pro-max/`](./.agents/skills/ui-ux-pro-max/SKILL.md): Database desain UI/UX (ragam style, font Syne + Space Grotesk, 8px grid).
   * [`.agents/skills/a11y-standards/`](./.agents/skills/a11y-standards/SKILL.md): Aksesibilitas WCAG 2.2 AA di React (accessible dialog modal, visible focus rings, multi-sensory badges).
   * [`.agents/skills/i18n-locale/`](./.agents/skills/i18n-locale/SKILL.md): Kamus terpusat ID/EN untuk turis Bali, standard currency `Intl.NumberFormat` (Rp & $).
6. **Kluster 5: QA, Forensics & Audit:**
   * [`.agents/skills/rea/`](./.agents/skills/rea/SKILL.md): Metodologi forensik berbasis bukti (*Evidence-Driven Protocol*, audit bundle, database query trace).
   * [`.agents/skills/web-quality/`](./.agents/skills/web-quality/SKILL.md): Core Web Vitals, lazy-loaded fleet images, CLS prevention, code-splitting `React.lazy()`.
   * [`.agents/skills/laravel-testing/`](./.agents/skills/laravel-testing/SKILL.md): Pest / PHPUnit feature tests untuk API endpoint dan upload testing via `Storage::fake()`.
   * [`.agents/skills/e2e-playwright/`](./.agents/skills/e2e-playwright/SKILL.md): Automated E2E testing user journey (Register -> Upload KTP -> Direct Booking).
7. **Kluster 6: Team Sync, Git & DevOps:**
   * [`.agents/skills/git-flow-conflict/`](./.agents/skills/git-flow-conflict/SKILL.md): Panduan resolusi merge conflict 3 arah (Goesde, Astri, Parta) di `routes/api.php` dan `App.jsx`.
   * [`.agents/skills/git-commit-work/`](./.agents/skills/git-commit-work/SKILL.md): Rekomendasi Conventional Commits siap copy-paste untuk eksekusi oleh manusia.
   * [`.agents/skills/api-docs-sync/`](./.agents/skills/api-docs-sync/SKILL.md): Sinkronisasi kontrak Postman Collection & OpenAPI Markdown di `docs/`.
   * [`.agents/skills/docker-pro/`](./.agents/skills/docker-pro/SKILL.md): Multi-container Docker Compose (PHP 8.2-FPM, MySQL 8, Nginx, Vite).
   * [`.agents/skills/peer-review/`](./.agents/skills/peer-review/SKILL.md): 5-point quality gate checklist sebelum branch dimerge ke `main`.
8. [`DESIGN.md`]: Spesifikasi lengkap token desain, palet warna, tipografi, dan mode permukaan (*Operate* vs *Persuade*).
9. [`README.md`]: Spesifikasi tugas besar, arsitektur decoupled monorepo, dan alur setup lokal.

### 2.2 Standar Wajib Komentar & Anotasi Kode (*Strict Code Commenting Standard*)
Setiap baris atau blok kode penting yang dibuat atau dimodifikasi **WAJIB** menyertakan komentar terstruktur yang menjelaskan:
1. **Fungsi:** Apa nama dan peran blok fungsi/komponen ini.
2. **Tujuan:** Mengapa kode ini ada dan masalah apa yang diselesaikannya.
3. **Logika:** Bagaimana alur eksekusinya bekerja secara runut.

**Format Standar yang Wajib Digunakan:**
* **Untuk Handler / Logic Function:**
  ```javascript
  // Aksi Pembatalan Reservasi Pending (PUT /api/rentals/{id}/cancel)
  // Memvalidasi status rental sebelum mengirim permintaan pembatalan ke backend.
  const handleCancelReservation = async (rentalId, bookingCode) => { ... }
  ```
* **Untuk Guard & Proteksi Akses:**
  ```javascript
  /* Strict Role Guard: Administrator dilarang mengakses Customer Dashboard, otomatis dialihkan ke /admin */
  if (user.role === 'admin') {
    return <Navigate to="/admin" replace />
  }
  ```
* **Untuk Pembagi Section JSX (Visual Banner):**
  ```jsx
  {/* ================================================================= */}
  {/* VIEW 1: FLEET CATALOG (Koleksi Eksklusif KendaraKu)               */}
  {/* Mengambil data dinamis armada dari REST API endpoint /api/vehicles */}
  {/* ================================================================= */}
  ```

### 2.3 Protokol Git & Kewajiban Dokumentasi Pasca-Implementasi (*Wajib bagi Seluruh AI Agent*)
> [!IMPORTANT]
> **ATURAN MUTLAK KENDALI GIT & SPRINT TRACKING:**
> 1. **Hak Eksklusif Kontributor Manusia:** Hanya kontributor manusia (Goesde, Astri, Parta) yang memiliki wewenang membuat branch baru (`git branch`, `git checkout -b`), melakukan penambahan index staging (`git add`), maupun mengeksekusi komit (`git commit`). AI Agent murni bertindak sebagai eksekutor modifikasi kode, advisor, dan perencana.
> 2. **Dilarang Keras Bekerja di Branch `main`:** Seluruh pengerjaan kode wajib dilakukan pada branch fitur / branch kontributor masing-masing (misal: `feat/chauffeur-deep-link`, `goesde`, `astri`, dsb.).
> 3. **Kewajiban Dokumentasi Pasca-Implementasi:** Setiap kali AI Agent menyelesaikan tugas dan seluruh pemeriksaan otomatis (`npm run lint`, `npm run build`, `php artisan test`) dinyatakan lolos:
>    * AI Agent **WAJIB** memperbarui dokumen `Panduan-Pengembangan-Tim.md` ini.
>    * Menandai checklist `[x]` pada kriteria *Definition of Done (DoD)* dari task yang diselesaikan beserta tanggal dan kontributor pelaksana.
>    * Memperbarui visualisasi grafik progres tim (*Graphical Progress Chart*) pada Bagian 3.
>    * Mencatat ringkasan status implementasi secara transparan agar kontributor lain dapat melanjutkan tanpa terjadi miskomunikasi.

---

## 👥 3. Matriks Pembagian Tugas Kontributor (Zero Merge Conflict)

Agar kolaborasi berjalan lancar tanpa tumpang tindih berkas (*zero conflict*), pekerjaan dibagi secara terstruktur sebagai berikut:

| Kontributor | Role Utama | Berkas Kerja Utama | Fokus Tanggung Jawab & Fitur |
| :--- | :--- | :--- | :--- |
| **Goesde** | **Lead Fullstack & Core Transactions** | `backend/app/Http/Controllers/RentalController.php`<br>`backend/app/Http/Controllers/AuthController.php`<br>`backend/app/Http/Controllers/CustomerProfileController.php`<br>`backend/routes/api.php`<br>`frontend/src/App.jsx`<br>`frontend/src/pages/RegisterPage.jsx` | - **TASK-01:** Deep linking & filter category Chauffeur di `App.jsx` **[SELESAI]**.<br>- **TASK-02 (FE):** Dynamic specs & audit mock data `App.jsx` **[SELESAI]**.<br>- **TASK-06 (BE):** Direct booking API payload normalizer & anti-overlapping **[SELESAI]**.<br>- **TASK-08 (FE):** Multi-quantity fleet counter di cart drawer **[SELESAI]**.<br>- **TASK-A02 (BE):** Multipart Register with KTP Storage (`POST /api/register`) **[SELESAI]**.<br>- **TASK-A04 (BE):** Customer Profile & License APIs (`CustomerProfileController.php`) **[SELESAI]**.<br>- **TASK-A05 (FE):** Form e-KTP Dropper & Validasi `.jpg/.jpeg` di `RegisterPage.jsx` **[SELESAI]**.<br>- **TASK-G01:** Zero-Trust Document Vault & KTP Blur/Reveal Toggle **[SELESAI / PRD KEEP]**.<br>- Koordinasi arsitektur, security token Sanctum, dan code review PR. |
| **Astri** | **Frontend Specialist & UX Craft** | `frontend/src/pages/CustomerDashboard.jsx`<br>`frontend/src/pages/AdminDashboard.jsx`<br>`frontend/src/components/` (Modals) | - **TASK-03:** Badge status `'BUKTI DITOLAK'` & integrasi alasan reject **[SELESAI]**.<br>- **TASK-04:** Custom luxury confirmation modal pembatalan sewa **[SELESAI]**.<br>- **TASK-05:** Dynamic catalog view pada customer dashboard **[SELESAI]**.<br>- **TASK-06 (Frontend):** In-Dashboard direct reservation modal & form **[SELESAI]**.<br>- **TASK-07:** Sinkronisasi state ledger tab navigation **[SELESAI]**.<br>- **TASK-A06 (FE):** Tab 'Daftar Anggota' & Dossier Lightbox di `AdminDashboard.jsx` **[SELESAI]**.<br>- **TASK-A07 (FE):** Gated Booking & Bespoke Verification Gate Modal di `CustomerDashboard.jsx` **[SELESAI]**.<br>- **TASK-A08 (FE):** Modul Profil Pelanggan & Lisensi Driver (SIM A & C, KTP terkunci) di `CustomerDashboard.jsx` **[SELESAI]**. |
| **Parta (Parto)** | **Backend & Database Specialist + Admin Sync** | `backend/app/Http/Controllers/AdminController.php`<br>`backend/app/Http/Controllers/VehicleController.php`<br>`backend/database/migrations/`<br>`backend/database/seeders/` | - **TASK-02 (BE):** Standardisasi payload dinamis `/api/vehicles` (hapus mock specs) **[SELESAI]**.<br>- Sinkronisasi alasan reject pembayaran di `AdminController.php` ke `rentals.notes` **[SELESAI]**.<br>- **TASK-A01 (BE):** Database Migration `users` (kolom KYC & SIM) & Model `User.php` **[SELESAI]**.<br>- **TASK-A03 (BE):** Admin Member KYC Verification APIs (`/api/admin/members`, verify & reject) **[SELESAI]**.<br>- Automated Feature Tests (`AdminMemberKycTest.php`, 5 tests passed) **[SELESAI]**. |

### 📊 3.1 Graphical Chart Progress Tim (Sprint Tracking)

```mermaid
flowchart TD
    classDef done fill:#10B981,stroke:#059669,stroke-width:2px,color:#ffffff;
    classDef inprog fill:#3B82F6,stroke:#1D4ED8,stroke-width:2px,color:#ffffff;
    classDef pending fill:#1F2937,stroke:#4B5563,stroke-width:1.5px,color:#9CA3AF;
    classDef klusterA fill:#831843,stroke:#BE185D,stroke-width:2px,color:#FCE7F3;

    subgraph Goesde["👑 Goesde (Lead Fullstack & Core Transactions)"]
        G1["TASK-01: Chauffeur Deep-Link & Filter"]:::done
        G2["TASK-02 (FE): Dynamic Specs in App.jsx"]:::done
        G3["TASK-06 (BE): Direct Booking API Support"]:::done
        G4["TASK-08 (FE): Cart Multi-Quantity Counter"]:::done
        GA2["TASK-A02 (BE): Multipart Register KTP"]:::done
        GA4["TASK-A04 (BE): Profile & License APIs"]:::done
        GA5["TASK-A05 (FE): Register KTP Dropper UI"]:::done
        G5["TASK-G01: KTP Privacy Vault & Blur"]:::done
    end

    subgraph Astri["💎 Astri (Frontend Specialist & UX Craft)"]
        A1["TASK-03: Badge BUKTI DITOLAK"]:::done
        A2["TASK-04: Custom Cancel Confirmation Modal"]:::done
        A3["TASK-05: Dynamic Dashboard Fleet Catalog"]:::done
        A4["TASK-06 (FE): In-Dashboard Direct Rent Modal"]:::done
        A5["TASK-07: Ledger State Sync"]:::done
        AA6["TASK-A06 (FE): Admin Daftar Anggota & Lightbox"]:::done
        AA7["TASK-A07 (FE): Gated Booking Modal"]:::done
        AA8["TASK-A08 (FE): Customer Profile & SIM Modul"]:::done
    end

    subgraph Parta["⚙️ Parta (Backend & Database Specialist)"]
        P1["TASK-02 (BE): Clean /api/vehicles Payload"]:::done
        P2["Admin Reject Reason Sync to rentals.notes"]:::done
        P3["Vehicle Seeder & Automated PHPUnit Tests"]:::done
        PA1["TASK-A01 (BE): Migration & User Model KYC"]:::done
        PA3["TASK-A03 (BE): Admin Member KYC APIs"]:::done
    end

    G1 --> G2
    G2 -.-> A3
    G3 -.-> A4
    P1 -.-> G2

    %% Kluster A Workflows
    PA1 --> GA2
    PA1 --> PA3
    PA1 --> GA4
    GA2 -.-> GA5
    PA3 -.-> AA6
    PA3 -.-> AA7
    GA4 -.-> AA8
```

**Ringkasan Pencapaian Tim:**
* ✅ **Selesai (Completed):** 5 Sub-Item (TASK-01, TASK-02 FE, TASK-06 BE, TASK-08 FE, TASK-A05 FE - Goesde)
* 🚀 **Sedang Berjalan (In Progress):** 0 Sub-Item
* ⏳ **Dalam Antrean (Pending):** 14 Sub-Item (Sprint 1: TASK-03 s/d TASK-07 FE Astri, TASK-02 BE & Tests Parta; Sprint 2 Kluster A: TASK-A01 s/d TASK-A04, TASK-A06 s/d TASK-A08)

---

## 🛠️ 4. Spesifikasi Backlog Teknis & Rencana Implementasi

### 4.1. SPRINT 1: Refinement & In-Dashboard Booking (TASK-01 s/d TASK-08)

---

### 📌 TASK-01 [FRONTEND/UX FIX]: Deep-Linking & Auto-Filtering Chauffeur VVIP Concierge
* **Pelaksana:** Goesde
* **Berkas Target:** `frontend/src/App.jsx` (`ServicesSection`, `FleetCatalog`, `App`)
* **Masalah:** Tombol `"Reservasi Chauffeur"` pada kartu Chauffeur VVIP Concierge di `ServicesSection` hanya melakukan scroll kasar ke `#katalog` tanpa mengaktifkan filter kategori **Executive Sedan**. Akibatnya, calon penyewa disuguhi seluruh unit campuran (Supercar, Luxury SUV, dll.).
* **Perilaku yang Diharapkan:**
  1. Pengguna mengklik tombol `"Reservasi Chauffeur"`.
  2. Sistem mencari `category_id` atau `slug` untuk kategori yang bernama `'Executive Sedan'` (atau slug `'sedan'`).
  3. Mengubah state kategori aktif (`activeCategory` / `category`) menjadi kategori sedan tersebut.
  4. Melakukan *smooth scrolling* ke elemen `#katalog`.
* **Rencana Implementasi:**
  1. Di `App.jsx`, tambahkan prop `onSelectCategory` dan `categories` ke pemanggilan `<ServicesSection />`:
     ```jsx
     {/* Pilar Layanan Gaya Hidup & Chauffeur Eksklusif */}
     <ServicesSection
       categories={apiCategories}
       onSelectCategory={(catId) => {
         setCategory(catId)
         document.getElementById('katalog')?.scrollIntoView({ behavior: 'smooth' })
       }}
     />
     ```
  2. Pada komponen `ServicesSection`:
     ```jsx
     // Handler Pemilihan Layanan Spesifik (Deep-Link ke Katalog Sedan)
     const handleActionClick = (targetId, actionLabel) => {
       if (actionLabel === 'Reservasi Chauffeur' && onSelectCategory) {
         const sedanCat = categories.find(
           (c) => c.name?.toLowerCase().includes('sedan') || c.slug === 'sedan'
         )
         if (sedanCat) {
           onSelectCategory(sedanCat.id || sedanCat.slug)
           return
         }
       }
       document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth' })
     }
     ```
* **Definition of Done (DoD):**
  - [x] **[SELESAI - Goesde]** Klik `"Reservasi Chauffeur"` memicu tab "Executive Sedan" menjadi aktif (berlatar merah `#D90429`).
  - [x] **[SELESAI - Goesde]** Halaman melakukan *smooth scroll* tepat ke judul katalog `#katalog`.
  - [x] **[SELESAI - Goesde]** Tidak ada error konsol React (Lolos `npm run lint` & `npm run build`).

---

### 📌 TASK-02 [REFACTOR]: Eliminasi Ambiguitas Data Mock & Hardcoded Specs
* **Pelaksana:** Parta (Backend Payload) & Goesde (Frontend UI Consumption)
* **Berkas Target:** `frontend/src/App.jsx`, `backend/app/Http/Controllers/VehicleController.php`
* **Masalah:** `VehicleDetailModal` dan `EditorialShowcasePoster` di `App.jsx` merujuk ke properti fiktif dari `FLEET_DATABASE` lama (`hp`, `topSpeed`, `acceleration`, `specs.engine`). Kendaraan yang murni berasal dari database backend memiliki properti `undefined` pada field-field ini, menciptakan tampilan rancu atau kosong.
* **Perilaku yang Diharapkan:**
  1. Hapus ketergantungan pada array hardcoded `FLEET_DATABASE`.
  2. Tampilkan metrik resmi yang tersimpan di database:
     * Plat Nomor (`DK ...`)
     * Kategori Resmi (`Executive Sedan`, `Luxury SUV`, `Supercar`)
     * Status Ketersediaan Faktual (`Tersedia Siap Jalan` vs `Sedang Disewa`)
     * Tarif Sewa Harian (`daily_rate` dalam format IDR)
     * Deskripsi Faktual Kendaraan (`description`)
* **Definition of Done (DoD):**
  - [x] **[SELESAI (Frontend Scope) - Goesde]** Tidak ada referensi ke nilai statis `1.500 HP`, `2.4 detik`, dll. pada komponen `App.jsx`.
  - [x] **[SELESAI (Frontend Scope) - Goesde]** Modal inspeksi menampilkan data 100% konsisten dengan isi tabel `vehicles` di MySQL.
  - [ ] **[PENDING - Parta]** Backend `VehicleController.php` membersihkan payload dan menjamin relasi `category` ter-load sempurna (`with('category')`).

---

### 📌 TASK-03 [FRONTEND FIX]: Status Transaksi 'BUKTI DITOLAK' pada Customer Dashboard
* **Pelaksana:** Astri
* **Berkas Target:** `frontend/src/pages/CustomerDashboard.jsx` (baris ~380-415, ~1400-1460, ~1860-1885)
* **Masalah:** Saat admin menolak bukti pembayaran DP (`PUT /api/admin/payments/{id}/reject`), status rental di backend tetap `pending` (agar penyewa dapat mengunggah ulang bukti baru). Namun, di sisi customer dashboard, `statusLabel` tetap menampilkan `'MENUNGGU VERIFIKASI DP'`. Pelanggan tidak menyadari bahwa berkas transfer mereka ditolak kecuali mereka membuka modal detail.
* **Perilaku yang Diharapkan:**
  1. Jika salah satu payment terkait memiliki status `rejected` (atau rental memiliki catatan penolakan), `statusLabel` wajib berubah menjadi `'BUKTI DITOLAK'`.
  2. Badge status diberi gaya visual tegas warna merah/rose Atelier (`text-[#D90429] bg-[#D90429]/10 border border-[#D90429]/30`).
  3. Alasan penolakan dari admin (`payment.notes` atau `rental.notes`) wajib disajikan dengan jelas kepada pelanggan.
  4. Tombol aksi cepat *"Unggah Ulang Bukti Transfer"* langsung tersedia di baris tabel ledger maupun kartu ringkasan.
* **Rencana Implementasi:**
  ```javascript
  // 1. Logika Pendeteksian Bukti Ditolak pada Mapping Data Rental
  const hasRejectedPayment = Array.isArray(rental.payments) && rental.payments.some((p) => p.status === 'rejected')
  const isRejected = hasRejectedPayment || (rental.notes && rental.notes.toLowerCase().includes('ditolak'))

  // 2. Penetapan Label dan Tema Status Visual
  const statusLabel =
    rental.status === 'active'
      ? 'SEDANG AKTIF'
      : rental.status === 'approved'
      ? 'TERVERIFIKASI (DP 30%)'
      : rental.status === 'completed'
      ? 'SELESAI'
      : rental.status === 'cancelled'
      ? 'DIBATALKAN'
      : isRejected
      ? 'BUKTI DITOLAK'
      : 'MENUNGGU VERIFIKASI DP'

  const statusTheme =
    isItemActive
      ? 'emerald'
      : isRejected
      ? 'rose'
      : rental.status === 'pending'
      ? 'amber'
      : 'gray'
  ```
  Di JSX render badge:
  ```jsx
  {/* Badge Status Bukti Ditolak (Rose / Red High Contrast) */}
  {row.statusTheme === 'rose' && (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10.5px] font-mono font-bold text-[#D90429] bg-[#D90429]/10 border border-[#D90429]/30">
      <span className="h-1.5 w-1.5 rounded-full bg-[#D90429] animate-pulse" />
      {row.statusLabel}
    </span>
  )}
  ```
* **Definition of Done (DoD):**
  - [ ] Customer dengan bukti transfer ditolak melihat badge jelas **'BUKTI DITOLAK'** di tabel dan modal.
  - [ ] Keterangan penolakan dari admin muncul di bawah status.
  - [ ] Tombol "Unggah Ulang Bukti" memicu modal re-upload dan berhasil mengirim ke `POST /api/rentals/{id}/reupload-payment`.

---

### 📌 TASK-04 [FRONTEND REFACTOR]: Custom Luxury Confirmation Modal Pembatalan Reservasi
* **Pelaksana:** Astri
* **Berkas Target:** `frontend/src/pages/CustomerDashboard.jsx`
* **Masalah:** Fungsi `handleCancelReservation` saat ini menggunakan browser alert bawaan: `if (!window.confirm(...)) return`. Ini melanggar filosofi *Impeccable UI* dan tampak sangat amatir (*AI-slop standard*).
* **Perilaku yang Diharapkan:**
  1. Hapus seluruh penggunaan `window.confirm()`.
  2. Buat state modal baru: `confirmCancelModalReservation` (berisi data rental yang akan dibatalkan).
  3. Saat tombol "Batalkan Reservasi" diklik, buka dialog modal bertema *Dark Luxury Obsidian*:
     * Header dengan label monospaced merah: `PEMBATALAN KONTRAK RESERVASI`.
     * Menampilkan nama armada, nomor pelat, dan nomor booking (`KK-...`).
     * Peringatan informatif bahwa pembatalan bersifat permanen dan slot unit akan dilepas kembali ke publik.
     * Dua tombol aksi: Tombol Sekunder *"Kembali / Pertahankan"* dan Tombol Primer Bahaya *"Ya, Konfirmasi Pembatalan"* dengan spinner saat `isCancelling === true`.
* **Rencana Implementasi:**
  ```jsx
  {/* ===================================================================== */}
  {/* MODAL KONFIRMASI PEMBATALAN RESERVASI (Dark Luxury Custom Dialog)     */}
  {/* Menggantikan fungsi window.confirm native agar selaras dengan Impeccable */}
  {/* ===================================================================== */}
  {confirmCancelModal && (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in"
      onClick={() => !isCancelling && setConfirmCancelModal(null)}
    >
      <div
        className="relative w-full max-w-md bg-[#141416] border border-red-500/30 rounded-2xl p-6 sm:p-8 shadow-2xl shadow-black space-y-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-white/[0.08] pb-4">
          <div className="p-2.5 rounded-xl bg-red-500/10 border border-red-500/20 text-[#D90429]">
            <AlertTriangle size={20} />
          </div>
          <div>
            <span className="text-[10px] font-mono uppercase tracking-widest text-[#D90429] font-bold block">
              Konfirmasi Pembatalan
            </span>
            <h3 className="text-lg font-bold font-display text-[#F5F5F7]">
              Batalkan Reservasi?
            </h3>
          </div>
        </div>

        <p className="text-xs text-[#9DA1AD] leading-relaxed">
          Anda akan membatalkan reservasi nomor{' '}
          <span className="font-mono font-semibold text-white">#{confirmCancelModal.code}</span>{' '}
          untuk unit <span className="font-semibold text-white">{confirmCancelModal.unitTitle}</span>. 
          Tindakan ini tidak dapat dibatalkan dan slot armada akan segera dialihkan ke pelanggan lain.
        </p>

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            disabled={isCancelling}
            onClick={() => setConfirmCancelModal(null)}
            className="px-4 py-2.5 rounded-xl border border-white/10 hover:border-white/20 text-xs font-mono text-[#9DA1AD] hover:text-white transition disabled:opacity-50"
          >
            Pertahankan Sewa
          </button>
          <button
            type="button"
            disabled={isCancelling}
            onClick={() => executeCancelReservation(confirmCancelModal.rentalId, confirmCancelModal.code)}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#D90429] hover:bg-[#B00320] text-xs font-mono font-bold text-white shadow-[0_0_12px_rgba(217,4,41,0.4)] transition disabled:opacity-50 cursor-pointer"
          >
            {isCancelling ? 'Memproses...' : 'Ya, Batalkan'}
          </button>
        </div>
      </div>
    </div>
  )}
  ```
* **Definition of Done (DoD):**
  - [ ] Nol penggunaan `window.confirm()` pada codebase.
  - [ ] Modal muncul dengan transisi backdrop blur halus.
  - [ ] Berhasil memanggil `PUT /api/rentals/{id}/cancel` dan memperbarui status tabel secara reaktif.

---

### 📌 TASK-05 [FRONTEND FIX]: Dynamic Fleet Catalog di Customer Dashboard (`activeNav === 'fleet'`)
* **Pelaksana:** Astri
* **Berkas Target:** `frontend/src/pages/CustomerDashboard.jsx` (baris ~1110-1250)
* **Masalah:** Seksi katalog armada pada customer dashboard masih berpotensi menyajikan data mock jika API lambat atau menggunakan fallback statis yang tidak sesuai dengan database admin.
* **Perilaku yang Diharapkan:**
  1. Data armada di `fleetVehicles` bersumber 100% dari respons API `GET /api/vehicles`.
  2. Data kategori bersumber dinamis dari `GET /api/categories`.
  3. Filter kategori, pencarian teks, dan badge ketersediaan (`TERSEDIA` vs `DIRESERVASI`) bekerja secara akurat sesuai data riil.
* **Definition of Done (DoD):**
  - [ ] Menambahkan atau mengedit armada via Admin Dashboard langsung tercermin di katalog customer dashboard setelah refresh/fetch.

---

### 📌 TASK-06 [FULLSTACK FEATURE]: Seamless In-Dashboard Direct Reservation Flow
* **Pelaksana:** Astri (Frontend Modal & Form) & Goesde (Backend Integration)
* **Berkas Target:** `frontend/src/pages/CustomerDashboard.jsx`, `backend/app/Http/Controllers/RentalController.php`
* **Masalah:** Pada modal spesifikasi armada (`selectedFleetModal`) di customer dashboard, tombol aksi yang tersedia saat ini adalah `to="/#katalog"` (*"Sewa Unit Ini di Beranda"*) dan link WhatsApp. Hal ini merusak pengalaman pengguna (*broken continuous UX*) karena customer yang sudah login terlempar keluar dari dashboard kembali ke landing page.
* **Perilaku yang Diharapkan:**
  1. Tambahkan tombol **"Reservasi Sekarang"** langsung di dalam modal detail unit pada customer dashboard.
  2. Mengklik tombol ini akan membuka **In-Dashboard Direct Checkout Modal**:
     * Pemilihan tanggal mulai sewa (`start_date`) & tanggal selesai (`end_date`).
     * Kalkulasi otomatis total durasi hari, total biaya sewa, dan nominal DP 30%.
     * Pilihan metode transfer bank resmi (BCA, Mandiri, BNI, QRIS).
     * Input upload berkas bukti transfer DP 30% (`payment_proof`).
     * Kolom catatan khusus / instruksi pengantaran (`notes`).
  3. Form mengirim permintaan `multipart/form-data` ke `POST /api/rentals`.
  4. Backend mencatat kontrak rental baru dengan status `pending`, payment DP `pending`, dan mengaitkannya ke customer ID yang sedang login.
  5. Setelah sukses, modal tertutup, muncul notifikasi sukses, dan tampilan otomatis beralih ke tab `activeNav === 'ledger'` dengan data baru di baris teratas.
* **Definition of Done (DoD):**
  - [x] **[SELESAI (Backend Scope) - Goesde]** Normalisasi payload `POST /api/rentals` di `RentalController.php` siap menerima request direct booking flat (`vehicle_id`, `start_date`, `end_date`) maupun `items`.
  - [x] **[SELESAI (Backend Scope) - Goesde]** Validasi pencegahan bentrok tanggal sewa (*anti-overlapping check*) aktif di backend sebelum `DB::transaction`.
  - [ ] **[PENDING - Astri (Frontend Scope)]** Customer dapat mereservasi mobil langsung dari dalam modal spesifikasi di customer dashboard tanpa perlu pindah ke landing page.
  - [ ] **[PENDING - Astri & Parta]** Transaksi direct booking otomatis muncul di tabel ledger customer dan konsol admin.

---

### 📌 TASK-07 [REFACTOR]: Ledger & Navigation State Synchronization (`activeNav === 'ledger'`)
* **Pelaksana:** Astri & Parta
* **Berkas Target:** `frontend/src/pages/CustomerDashboard.jsx` (baris ~940-1080, ~1400+)
* **Masalah:** Tampilan riwayat reservasi pada tab ledger perlu diselaraskan dengan arsitektur Lifecycle 7A: penyaringan status (Semua, Menunggu DP, Bukti Ditolak, Terverifikasi, Aktif, Selesai, Dibatalkan), pencarian nomor booking, dan penataan tabel berdensitas tinggi (*Operate Mode*).
* **Perilaku yang Diharapkan:**
  1. Tab ledger menampilkan seluruh kontrak sewa dengan pemilahan jelas.
  2. Kolom tabel mencakup: Nomor Booking (`KK-...`), Unit Armada, Periode Sewa, Total Biaya & DP Terbayar, Status Transaksi, dan Tombol Tindakan Cepat (Detail Kontrak, Upload Ulang, atau Batalkan).
* **Definition of Done (DoD):**
  - [ ] Tab ledger menyajikan data bersih dan informatif tanpa kebingungan hierarki.

---

### 📌 TASK-08 [FRONTEND/UX FEATURE]: Multi-Quantity Fleet Booking Counter in Transaction Drawer
* **Pelaksana:** Goesde
* **Berkas Target:** `frontend/src/App.jsx` (`MultiItemCartDrawer`, `PaymentPreviewModal`, `handleAddToCart`, `handleUpdateQuantity`)
* **Masalah & Kebutuhan:** Sebelumnya pengguna hanya dapat menyewa 1 unit per item di keranjang. Jika rombongan pengguna membutuhkan lebih dari 1 unit untuk armada yang sama (misal: menyewa 2 unit MPV/Sedan untuk delegasi), pengguna tidak memiliki kontrol kuantitas dinamis di keranjang.
* **Perilaku yang Diharapkan:**
  1. Di sebelah tombol hapus (Trash) pada setiap kartu item di `MultiItemCartDrawer`, terdapat kontrol kuantitas ramping (*stepper counter*): tombol minus `[-]`, display angka kuantitas, dan tombol plus `[+]`.
  2. Nilai kuantitas minimal adalah 1. Tombol minus `[-]` otomatis dinonaktifkan (`disabled`) saat kuantitas berada di angka 1.
  3. Mengubah kuantitas otomatis melipatgandakan kalkulasi keuangan secara dinamis:
     * Tarif Dasar Armada = $\text{daily\_rate} \times \text{durasi hari} \times \text{quantity}$
     * Biaya Add-ons Terpilih = $\sum(\text{addon\_rate} \times \text{durasi hari}) \times \text{quantity}$
     * Diskon Durasi Bertingkat (≥3 hari 10%, ≥7 hari 20%) diterapkan proporsional.
     * Nominal DP 30% dan Pelunasan 70% dihitung ulang secara reaktif.
  4. Badge total unit di floating navbar dan judul header keranjang otomatis menghitung akumulasi total kuantitas armada (`cart.reduce((sum, item) => sum + (item.quantity || 1), 0)`).
  5. Pada saat checkout, payload `items` yang dikirim ke `POST /api/rentals` mengekspansi item sebanyak kuantitas yang dipilih agar tercatat akurat di database.
* **Definition of Done (DoD):**
  - [x] **[SELESAI - Goesde]** Counter `[-] [Qty] [+]` terpasang rapi di samping tombol hapus dengan gaya *Dark Luxury Obsidian* (`bg-[#141416] border border-white/10`).
  - [x] **[SELESAI - Goesde]** Klik `+` menambah kuantitas dan memperbarui total biaya, diskon, dan DP 30% secara real-time.
  - [x] **[SELESAI - Goesde]** Klik `-` mengurangi kuantitas dengan batas minimal 1.
  - [x] **[SELESAI - Goesde]** Badge jumlah armada di header keranjang dan navbar menghitung total akumulasi unit secara presisi.

---

### 4.2. SPRINT 2 (KLUSTER A): Verifikasi Legalitas & Identitas Penyewa (KYC & SIM Driver)

> **Latar Belakang Arsitektur:**  
> Dalam industri penyewaan kendaraan eksklusif (*Luxury & Supercar Rental*), verifikasi identitas penyewa adalah mitigasi risiko utama terhadap penggelapan unit, identitas palsu, dan pelanggaran hukum lalu lintas. Kluster A mengimplementasikan sistem *Zero-Trust KYC*: customer wajib melampirkan e-KTP fisik saat registrasi, dikurasi secara manual oleh Admin, pemesanan armada dikunci (*gated*) sampai diverifikasi, serta modul mandiri untuk pengelolaan lisensi mengemudi (SIM A & SIM C).

---

### 📌 TASK-A01 [BACKEND/DATABASE]: Skema Migrasi Database & User Model untuk KYC dan SIM Driver
* **Pelaksana:** Parta (Parto)
* **Berkas Target:** 
  * `backend/database/migrations/2026_11_16_000001_add_kyc_and_license_fields_to_users_table.php` (baru)
  * `backend/app/Models/User.php`
* **Masalah:** Tabel `users` saat ini hanya memiliki kolom string `id_card_number` tanpa penyimpanan foto e-KTP fisik, tanpa status verifikasi (`kyc_status`), dan tanpa pencatatan lisensi driver (SIM A & SIM C).
* **Perilaku yang Diharapkan:**
  1. Buat file migrasi baru untuk menambahkan kolom-kolom berikut pada tabel `users`:
     * `ktp_photo_path` (`string`, nullable): Lokasi file berkas foto KTP di storage lokal.
     * `kyc_status` (`enum: ['unverified', 'pending', 'verified', 'rejected']`, default: `'pending'`): Status verifikasi legalitas akun customer.
     * `kyc_rejected_reason` (`text`, nullable): Catatan alasan kurator jika verifikasi ditolak.
     * `kyc_verified_at` (`timestamp`, nullable): Waktu persetujuan oleh admin.
     * `kyc_verified_by` (`unsignedBigInteger`, nullable): ID admin yang menyetujui akun (`foreign key` ke `users.id`).
     * `sim_a_number` (`string`, nullable): Nomor Surat Izin Mengemudi A (Mobil).
     * `sim_a_photo_path` (`string`, nullable): Berkas foto SIM A di storage.
     * `sim_c_number` (`string`, nullable): Nomor Surat Izin Mengemudi C (Sepeda Motor).
     * `sim_c_photo_path` (`string`, nullable): Berkas foto SIM C di storage.
  2. Tambahkan kolom-kolom baru ke dalam array `$fillable` pada model `User.php`.
  3. Buat accessor/appends `$user->ktp_photo_url`, `$user->sim_a_photo_url`, dan `$user->sim_c_photo_url` yang otomatis menghasilkan URL `/storage/{path}` yang aman.
  4. Sediakan penanganan rollback pada fungsi `down()` migrasi secara bersih.
* **Definition of Done (DoD):**
  - [x] **[SELESAI - Parta]** Migrasi berhasil dieksekusi tanpa error (`php artisan migrate`).
  - [x] **[SELESAI - Parta]** Model `User.php` mengizinkan mass assignment untuk seluruh field KYC & SIM baru.
  - [x] **[SELESAI - Parta]** Seluruh data user existing memiliki `kyc_status` yang aman (dapat di-set `'verified'` via update query agar tidak memblokir data uji coba lama).

---

### 📌 TASK-A02 [BACKEND API]: Multipart Register Handler dengan Validasi Foto KTP (.jpg/.jpeg)
* **Pelaksana:** Goesde
* **Berkas Target:** `backend/app/Http/Controllers/AuthController.php` (`register()`)
* **Masalah:** Fungsi `register()` saat ini hanya menerima JSON teks biasa. Calon penyewa dapat memasukkan NIK palsu tanpa validasi visual.
* **Perilaku yang Diharapkan:**
  1. Perbarui `register(Request $request)` untuk mendukung payload `multipart/form-data`.
  2. Tambahkan aturan validasi ketat untuk berkas foto KTP:
     ```php
     'ktp_photo' => ['required', 'file', 'mimes:jpg,jpeg', 'max:5120'], // Khusus .jpg atau .jpeg, maks 5 MB
     'id_card_number' => ['required', 'string', 'max:30'],
     ```
  3. Berkas disimpan ke disk public pada folder `kyc/ktp`:
     ```php
     $ktpPath = $request->file('ktp_photo')->store('kyc/ktp', 'public');
     ```
  4. Simpan entitas User baru dengan `kyc_status = 'pending'`, `ktp_photo_path = $ktpPath`.
  5. Kembalikan data user lengkap dengan token autentikasi Sanctum dan status KYC `pending`.
* **Definition of Done (DoD):**
  - [x] **[SELESAI - Goesde]** Endpoint `POST /api/register` menolak registrasi jika `ktp_photo` tidak diunggah atau berformat selain `.jpg`/`.jpeg`.
  - [x] **[SELESAI - Goesde]** Berkas tersimpan rapi di direktori `storage/app/public/kyc/ktp/`.
  - [x] **[SELESAI - Goesde]** Respons registrasi menyertakan field `kyc_status: 'pending'` dan `ktp_photo_url`.
  - [x] **[SELESAI - Goesde]** Menyiapkan migrasi `add_kyc_and_license_fields_to_users_table.php` dan pembaruan mass-assignment serta accessor `User.php` (`TASK-A01` foundation).

---

### 📌 TASK-A03 [BACKEND API]: Modul Kurasi Anggota Admin (List, Verify, Reject Member KYC)
* **Pelaksana:** Parta (Parto)
* **Berkas Target:** `backend/app/Http/Controllers/AdminController.php`, `backend/routes/api.php`
* **Masalah:** Admin belum memiliki endpoint untuk meninjau data anggota terdaftar, memeriksa foto KTP, dan mengeksekusi status verifikasi akun.
* **Perilaku yang Diharapkan:**
  1. Tambahkan 3 endpoint terproteksi khusus role `'admin'` di `routes/api.php`:
     * `GET /api/admin/members` $\rightarrow$ Mengambil daftar seluruh anggota customer, mendukung filter `?status=pending|verified|rejected|all` dan `?search=`.
     * `PUT /api/admin/members/{id}/verify` $\rightarrow$ Menyetujui KYC akun anggota:
       * Mengubah `kyc_status = 'verified'`.
       * Mencatat `kyc_verified_at = now()`.
       * Mencatat `kyc_verified_by = auth()->id()`.
       * Mengosongkan `kyc_rejected_reason = null`.
     * `PUT /api/admin/members/{id}/reject` $\rightarrow$ Menolak verifikasi KYC:
       * Memvalidasi input `reason` (`required|string|max:500`).
       * Mengubah `kyc_status = 'rejected'`.
       * Menyimpan catatan kurator ke `kyc_rejected_reason`.
  2. Seluruh endpoint dilindungi oleh helper otorisasi `checkAdmin()` (mengembalikan 403 Forbidden jika bukan admin).
* **Definition of Done (DoD):**
  - [x] **[SELESAI - Parta]** Admin dapat mengambil daftar anggota dengan penghitungan total pending KYC secara real-time (`GET /api/admin/members`).
  - [x] **[SELESAI - Parta]** Eksekusi verifikasi berhasil mengubah status user menjadi `'verified'` (`PUT /api/admin/members/{id}/verify`).
  - [x] **[SELESAI - Parta]** Eksekusi penolakan mewajibkan alasan penolakan dan tersimpan di database (`PUT /api/admin/members/{id}/reject`).
  - [x] **[SELESAI - Parta]** Test suite otomatis lolos (`AdminMemberKycTest.php`, 5 tests, 31 assertions passed).

---

### 📌 TASK-A04 [BACKEND API]: Controller Profil Pelanggan & Lisensi Driver (SIM A & SIM C)
* **Pelaksana:** Goesde
* **Berkas Target:** 
  * `backend/app/Http/Controllers/CustomerProfileController.php` (baru)
  * `backend/routes/api.php`
* **Masalah:** Pelanggan tidak memiliki endpoint untuk memperbarui informasi kontak mandiri, mengganti kata sandi, mengunggah ulang KTP (jika ditolak), atau melampirkan lisensi SIM A / SIM C.
* **Perilaku yang Diharapkan:**
  1. Buat controller `CustomerProfileController` dengan method:
     * `show(Request $request)` $\rightarrow$ Mengembalikan profil user aktif, status KYC, nomor & URL foto KTP, nomor & URL foto SIM A, dan SIM C.
     * `update(Request $request)` $\rightarrow$ Memperbarui nama, telepon, email, serta fitur ganti kata sandi (wajib memvalidasi `current_password` yang cocok dengan database).
     * `uploadKtp(Request $request)` $\rightarrow$ Mengunggah ulang foto KTP:
       * **Aturan Proteksi Immutability:** Jika `kyc_status === 'verified'`, kembalikan status `403 Forbidden`: *"Dokumen e-KTP Anda telah terverifikasi resmi dan terkunci secara hukum."*
       * Jika status `rejected` atau `unverified`, terima file `.jpg, .jpeg`, simpan, dan ubah status kembali menjadi `'pending'`.
     * `uploadLicense(Request $request)` $\rightarrow$ Mengunggah SIM:
       * Menerima parameter `type` (`sim_a` atau `sim_c`), `license_number` (`string|required`), dan `license_photo` (`mimes:jpg,jpeg,png|max:5120`).
       * Menyimpan file ke `storage/app/public/kyc/sim/` dan memperbarui kolom user terkait.
  2. Daftarkan rute di `routes/api.php` di bawah middleware `auth:sanctum`.
* **Definition of Done (DoD):**
  - [x] **[SELESAI - Goesde]** Customer dapat mengubah data profil dan kata sandi dengan verifikasi password lama yang aman (`PUT /api/profile`).
  - [x] **[SELESAI - Goesde]** Dokumen KTP yang sudah berstatus `'verified'` ditolak dengan status 403 Forbidden jika dicoba diubah ulang (`POST /api/profile/upload-ktp`).
  - [x] **[SELESAI - Goesde]** Pengunggahan SIM A dan SIM C tersimpan permanen one-time di profil dengan URL file yang valid (`POST /api/profile/upload-license`), bebas bentrok dengan alur checkout rental.
  - [x] **[SELESAI - Goesde]** Endpoint `GET /api/profile` menyertakan computed clearance flags (`can_rent_car`, `can_rent_motorcycle`, `is_profile_complete`).

---

### 📌 TASK-A05 [FRONTEND UI/UX]: Form e-KTP Dropper & Validasi Format di Register Page
* **Pelaksana:** Goesde
* **Berkas Target:** `frontend/src/pages/RegisterPage.jsx` (baris ~50-180, ~420-460)
* **Masalah:** Form pendaftaran saat ini hanya berupa satu input teks NIK tanpa tombol atau drag-and-drop unggah berkas KTP.
* **Perilaku yang Diharapkan:**
  1. Di bawah input NIK (`idCardNumber`), tambahkan area unggah berkas foto KTP:
     * Tombol atau Dropzone bergaya *Dark Luxury Obsidian* (`bg-[#0B0C0E] border border-white/10 hover:border-[#D90429]`).
     * Ikon `<Upload size={16} />` dan label informatif: *"Unggah Foto Fisik e-KTP (Wajib)"*.
     * Keterangan format: *"Hanya format .JPG atau .JPEG (Maksimum 5 MB)"*.
  2. Validasi sisi klien (*client-side validation*):
     * Tolak file selain `image/jpeg` dan `image/jpg` dengan notifikasi kesalahan yang jelas.
     * Tolak ukuran file $> 5 \text{ MB}$.
  3. Pratinjau mikro instan (*micro-preview*):
     * Menampilkan thumbnail gambar KTP yang dipilih, nama file, ukuran file, dan tombol ganti/hapus sebelum formulir dikirim.
  4. Pengiriman formulir diubah dari payload JSON ke objek `FormData`:
     ```javascript
     const payload = new FormData()
     payload.append('name', formData.name)
     payload.append('email', formData.email)
     payload.append('phone', formData.phone)
     payload.append('id_card_number', formData.idCardNumber)
     payload.append('password', formData.password)
     payload.append('password_confirmation', formData.passwordConfirmation)
     payload.append('ktp_photo', formData.ktpPhotoFile)
     ```
* **Definition of Done (DoD):**
  - [x] **[SELESAI - Goesde]** Desain uploader menyatu mulus dengan estetika *Impeccable* (tanpa gradien ungu AI-slop).
  - [x] **[SELESAI - Goesde]** Validasi format `.jpg/.jpeg` berjalan akurat di browser sebelum request dikirim.
  - [x] **[SELESAI - Goesde]** Berhasil mendaftarkan akun baru dan menerima sesi dengan status `kyc_status = 'pending'`.

---

### 📌 TASK-A06 [FRONTEND UI/UX]: Tab 'Daftar Anggota' & Dossier Lightbox di Admin Dashboard
* **Pelaksana:** Astri
* **Berkas Target:** `frontend/src/pages/AdminDashboard.jsx` (baris ~220-250, ~750-815, ~1200+)
* **Masalah:** Admin belum memiliki antarmuka untuk melihat daftar pelanggan, memeriksa kesesuaian fisik KTP dengan NIK, dan memvalidasi keanggotaan penyewa.
* **Perilaku yang Diharapkan:**
  1. Pada *Tab Navigation Controller Bar* di `AdminDashboard.jsx`, tambahkan tab baru:
     * Tombol: `<Users size={14} /> Daftar Anggota`.
     * Badge notifikasi merah yang menampilkan jumlah anggota berstatus `pending` (`stats.pending_members > 0`).
  2. Tampilan *High-Density Ledger Table* untuk anggota:
     * Kolom: Avatar/Nama, Kontak WhatsApp & Email, Nomor NIK terdaftar, Status KYC (`VERIFIED` [emerald], `PENDING` [amber], `REJECTED` [rose]), Tanggal Bergabung, dan Tombol Aksi *"Tinjau Dossier"*.
  3. Modal *Dossier Lightbox KTP*:
     * **Panel Kiri:** Tampilan foto e-KTP resolusi tinggi dengan kursor zoom/inspeksi visual untuk memeriksa keaslian berkas.
     * **Panel Kanan:** Rincian teks identitas: NIK inputan vs foto, Nama, Telepon (dengan tombol direct WhatsApp untuk verifikasi cepat), dan Tanggal Pengajuan.
     * **Aksi Persetujuan:**
       * Tombol Hijau: `<Check size={14} /> Setujui Keanggotaan` $\rightarrow$ memanggil `PUT /api/admin/members/{id}/verify`.
       * Tombol Merah: `<X size={14} /> Tolak Verifikasi` $\rightarrow$ menampilkan textarea alasan penolakan sebelum mengeksekusi `PUT /api/admin/members/{id}/reject`.
* **Definition of Done (DoD):**
  - [x] **[SELESAI - Astri & Goesde]** Tab "Daftar Anggota" muncul di navbar admin lengkap dengan counter badge dinamis.
  - [x] **[SELESAI - Astri & Goesde]** Lightbox dossier menampilkan foto KTP dengan tajam dan responsif.
  - [x] **[SELESAI - Astri & Goesde]** Aksi Setujui dan Tolak berhasil memperbarui data di tabel dan memberikan notifikasi toast sukses.
  - [x] **[SELESAI - Goesde]** Segmented Document Switcher (e-KTP, SIM A Mobil, SIM C Motor) pada dossier lengkap dengan status ketersediaan berkas, zoom resolusi, dan fallback Obsidian empty state.
  - [x] **[SELESAI - Goesde]** Matriks Eligibilitas Unit Kemudi (Driving Clearance) dan nomor registrasi SIM A & C pada rincian legalitas dossier.
  - [x] **[SELESAI - Goesde]** Pill indikator mikro kelengkapan berkas KTP/SIM A/SIM C pada tabel ledger anggota.

---

### 📌 TASK-A07 [FRONTEND LOGIC]: Gated Booking Enforcement & Bespoke Verification Gate Modal
* **Pelaksana:** Astri
* **Berkas Target:** `frontend/src/pages/CustomerDashboard.jsx` (baris ~920-940, ~1980-2005)
* **Masalah:** Customer baru yang baru saja mendaftar saat ini dapat langsung menyewa armada meskipun identitas hukumnya belum divalidasi oleh pihak rental.
* **Perilaku yang Diharapkan:**
  1. Ambil status `kyc_status` dari state pengguna aktif (`activeUser`).
  2. Proteksi Tombol Katalog Armada (`activeNav === 'fleet'`):
     * Jika `kyc_status !== 'verified'`, mengklik tombol armada pada sidebar tidak membuka katalog, melainkan membuka dialog informatif elegan: **Bespoke Verification Gate Modal**.
     * **Kondisi 'pending':** *"Dossier KTP Anda Sedang Dikurasi. Tim kurator KendaraKu Atelier sedang memverifikasi identitas resmi Anda demi mematuhi standar hukum sewa armada mewah. Fitur pemilihan armada akan aktif otomatis dalam 1x24 jam."*
     * **Kondisi 'rejected':** *"Verifikasi KTP Belum Memenuhi Standar: [alasan dari kurator]. Silakan unggah ulang foto KTP yang jelas melalui menu Profil."*
     * **Kondisi 'unverified':** *"Silakan lengkapi berkas e-KTP Anda terlebih dahulu."*
  3. Proteksi Aksi Pemesanan Direct Booking:
     * Tombol *"Sewa Unit Ini"* atau direct checkout otomatis dinonaktifkan (`disabled`) atau dialihkan ke dialog proteksi jika status belum `verified`.
* **Definition of Done (DoD):**
  - [ ] Customer dengan status selain `verified` tidak dapat mengakses katalog armada atau membuat reservasi baru.
  - [ ] Dialog edukatif muncul secara visual mewah (*Dark Luxury Obsidian*) dengan tombol CTA cepat ke menu Profil.
  - [ ] Customer yang berstatus `verified` memiliki akses 100% penuh tanpa hambatan.

---

### 📌 TASK-A08 [FRONTEND UI/UX]: Modul 'Profil Saya & Dokumen Legalitas' di Customer Dashboard
* **Pelaksana:** Astri
* **Berkas Target:** `frontend/src/pages/CustomerDashboard.jsx`
* **Masalah:** Pelanggan tidak memiliki seksi khusus di dashboard untuk meninjau status akun, mengubah kontak pribadi, mengganti kata sandi, memeriksa keabsahan KTP, atau melampirkan SIM driver.
* **Perilaku yang Diharapkan:**
  1. Tambahkan item navigasi profil di floating sidebar customer (ikon `<ShieldCheck size={19} />`) dan tautan dari popup avatar akun.
  2. Susun antarmuka profil menggunakan tata letak berstandar *Atelier Minimalist*:
     * **Seksi 1: Kredensial Pribadi & Kata Sandi:** Form edit Nama, Telepon/WA, Email, serta formulir ganti password (kata sandi lama, kata sandi baru, konfirmasi).
     * **Seksi 2: Dossier e-KTP Utama:**
       * Nomor NIK dan foto KTP terunggah.
       * Jika status `verified`: Tampilkan badge hijau `TERVERIFIKASI` dengan ikon gembok `<Lock size={14} />`. Formulir KTP terkunci permanen (*immutable*) dengan keterangan: *"Data KTP telah disetujui kurator dan dilindungi secara hukum."*
       * Jika status `rejected`: Tampilkan badge merah `DITOLAK`, tampilkan alasan penolakan admin, dan sediakan tombol uploader baru untuk mengajukan ulang.
     * **Seksi 3: Dokumen Lisensi Driver (SIM A & SIM C):**
       * Kartu SIM A (Mobil / Supercar): Input nomor SIM A + uploader foto SIM A (.jpg, .jpeg, .png).
       * Kartu SIM C (Motor / Scooter): Input nomor SIM C + uploader foto SIM C (.jpg, .jpeg, .png).
       * Indikator status kelengkapan dokumen.
* **Definition of Done (DoD):**
  - [x] **[SELESAI - Astri]** Modul profil dapat diakses mulus dari sidebar atau dropdown user.
  - [x] **[SELESAI - Astri]** Pelanggan dapat mengganti password dan memperbarui kontak telepon WhatsApp.
  - [x] **[SELESAI - Astri]** KTP terverifikasi terkunci dari modifikasi manual.
  - [x] **[SELESAI - Astri]** Berkas SIM A dan SIM C dapat diunggah dan tersimpan rapi.

---

### 📌 TASK-G01 [BACKLOG PRIBADI GOESDE]: Zero-Trust Identity Document Vault & Interactive Privacy Redaction
* **Pelaksana:** Goesde
* **Status:** `[KEEP / PRD PENDING]`
* **Berkas Target:** 
  * `frontend/src/components/customer/views/CustomerProfileView.jsx`
  * `frontend/src/components/customer/customerUtils.js`
* **Latar Belakang & Kebutuhan:**
  1. Pengguna memerlukan keamanan ekstra pada dokumen identitas sensitif (e-KTP, SIM A, SIM C) yang ditarik dari storage backend Laravel sesuai mandat kepatuhan UU Perlindungan Data Pribadi (UU PDP).
  2. Implementasi `resolveStorageUrl()` terstandarisasi untuk memetakan path relatif `/storage/...` dari API backend ke URL absolut server backend (`http://localhost:8000/storage/...`).
  3. Fitur interaktif *Privacy Redaction Toggle*: Secara *default* foto fisik identitas disamarkan (*gaussian blur-xl*) dengan overlay edukatif privasi. Pengguna memiliki kendali penuh untuk men-toggle (*reveal / hide*) visibilitas dokumen e-KTP.
* **Definition of Done (DoD):**
  - [x] **[SELESAI - Goesde]** Resolver URL berkas statis `resolveStorageUrl()` aktif di `customerUtils.js` dan terhubung mulus ke route stream `/storage/{path}` Laravel.
  - [x] **[SELESAI - Goesde]** Komponen preview e-KTP di `CustomerProfileView.jsx` memiliki tombol toggle visibilitas dengan status default tersamarkan (*blurred*).
  - [ ] **[PRD PENDING]** Penyusunan Product Requirement Document (PRD) menyeluruh untuk spesifikasi *Zero-Trust Client-Side Redaction & Watermarking Vault*.

---

### 📌 TASK-G02 [FRONTEND REFACTOR]: Modularisasi Monolit AdminDashboard.jsx & Arsitektur Direktori Admin
* **Pelaksana:** Goesde
* **Status:** `[SELESAI]`
* **Berkas Target:** 
  * `frontend/src/pages/AdminDashboard.jsx` (Reduksi dari 3.138 baris menjadi ~530 baris)
  * `frontend/src/components/admin/adminUtils.js` (Shared utilities: format IDR, resolver URL, format WA, mask NIK)
  * `frontend/src/components/admin/modals/` (5 modal: PaymentProofModal, ReturnInspectionModal, VehicleCrudModal, RejectPaymentModal, MemberDossierModal)
  * `frontend/src/components/admin/views/` (6 view: AdminOverviewView, AdminPaymentsView, AdminRentalsView, AdminReturnsView, AdminFleetView, AdminMembersView)
* **Latar Belakang & Kebutuhan:**
  1. Monolit `AdminDashboard.jsx` sebelumnya berukuran 3.138 baris kode, menyulitkan pemeliharaan kode, isolasi bug, dan pengujian komponen.
  2. Dekomposisi struktural membagi tanggung jawab menjadi 3 lapisan terpisah: Pure Utilities, Standalone Context-Free Modals, dan Tab Views.
  3. Mengeliminasi *dead variables* linter (`apiError`, `statusFilter`, `res`, `revenue7DaysTotal`) dan mengisolasi kalkulasi metrik chart/funnel di dalam view overview.
* **Definition of Done (DoD):**
  - [x] **[SELESAI - Goesde]** Ekstraksi modul utilitas bersama di `adminUtils.js`.
  - [x] **[SELESAI - Goesde]** Pemisahan 5 komponen modal ke `frontend/src/components/admin/modals/`.
  - [x] **[SELESAI - Goesde]** Pemisahan 6 komponen view navigasi ke `frontend/src/components/admin/views/`.
  - [x] **[SELESAI - Goesde]** Refactor orchestrator `AdminDashboard.jsx` menjadi ~530 baris dengan reaktivitas prop murni.
  - [x] **[SELESAI - Goesde]** Validasi linting (`npm run lint` 0 error) dan kompilasi Vite (`npm run build` sukses).

---

### 📌 TASK-G03 [BACKEND QA & TESTING]: Automated Feature Tests untuk Direct Booking & Customer Profile
* **Pelaksana:** Goesde
* **Status:** `[SELESAI]`
* **Berkas Target:** 
  * `backend/tests/Feature/CustomerProfileTest.php` (10 skenario pengujian: role guard customer, matriks clearance, update kontak, ganti password, proteksi UU PDP KTP immutability 403, upload e-KTP, dan upload lisensi SIM A & SIM C)
  * `backend/tests/Feature/RentalControllerTest.php` (10 skenario pengujian: guest restriction 401, in-dashboard direct booking, kalkulasi diskon bertingkat 10%/20%, kalkulasi add-ons, FSM anti-overlapping collision guard, cancel pending, proteksi cancel active, reupload payment proof)
* **Latar Belakang & Kebutuhan:**
  1. Menjamin stabilitas logika transaksi sewa armada dan kepatuhan hukum privasi UU PDP secara otomatis tanpa risiko regresi.
  2. Mengisolasi pengujian menggunakan in-memory SQLite (`:memory:`) dan virtual storage mocking (`Storage::fake('public')`).
* **Definition of Done (DoD):**
  - [x] **[SELESAI - Goesde]** 10 automated feature tests di `CustomerProfileTest.php` lulus 100% (Green).
  - [x] **[SELESAI - Goesde]** 10 automated feature tests di `RentalControllerTest.php` lulus 100% (Green).
  - [x] **[SELESAI - Goesde]** Total 31 tests dan 169 assertions di seluruh test suite backend lulus sempurna (Green, exit code 0).

---

### 📌 TASK-G04 [FULLSTACK FEATURE]: Serah Terima Kunci (Handover Dispatch & BAST Digital) & Monitoring Sewa Aktif
* **Pelaksana:** Goesde
* **Status:** `[SELESAI]`
* **Berkas Target:** 
  * `backend/database/migrations/2026_11_19_000001_create_handovers_table.php` (Tabel BAST handovers ternormalisasi)
  * `backend/app/Models/Handover.php` & `RentalItem.php` (Model Handover & relasi)
  * `backend/app/Http/Controllers/AdminController.php` (Peningkatan `getRentals` dengan search & filter jatuh tempo, `handoverRental` dengan payload BAST & DB transaction, serta `getBast`)
  * `backend/routes/api.php` (Route `/admin/rentals/{id}/handover` match POST|PUT dan `/admin/rentals/{id}/bast`)
  * `backend/tests/Feature/AdminHandoverRentalTest.php` (Feature tests serah terima & BAST digital)
  * `frontend/src/components/admin/modals/HandoverInspectionModal.jsx` (Modal Dark Luxury BAST digital: KM Awal, BBM Awal, Checklist STNK/Kunci/Tools, Lokasi, Petugas, Foto ODO dengan layout fixed-header scrollable-body max-h-[88vh])
  * `frontend/src/components/admin/views/AdminRentalsView.jsx` (High-Density Ledger Table dengan expandable drawer master-detail, switcher mode Tabel/Kartu, quick search, dan interactive filter pills berpenghitung badge)
  * `frontend/src/pages/AdminDashboard.jsx` (Wiring modal BAST & eliminasi window.confirm)
* **Latar Belakang & Kebutuhan:**
  1. Mengganti `window.confirm` primitif dengan formulir Berita Acara Serah Terima (BAST) digital kelas luxury (*No AI Slop*).
  2. Mencegah sengketa kondisi armada saat pengembalian dengan mencatat angka odometer awal, level bahan bakar, checklist kelengkapan STNK asli, kunci cadangan, toolkit, dan dokumentasi foto fisik unit sebelum keluar garasi.
  3. Memperkuat monitoring sewa aktif di jalan raya dengan indikator jadwal real-time (*Jatuh Tempo Hari Ini*, *Overdue Keterlambatan*, *Sisa Hari*) dan hotline WhatsApp langsung ke penyewa.
  4. Optimalisasi screenview & viewport density: Menggantikan layout stacked card yang menuhin layar dengan High-Density Ledger Table (konsisten dengan AdminPaymentsView dan AdminMembersView), sehingga 8-10 transaksi sewa dapat dipantau sekaligus tanpa scrolling berlebihan.
* **Definition of Done (DoD):**
  - [x] **[SELESAI - Goesde]** Migrasi tabel `handovers` berhasil dieksekusi di database.
  - [x] **[SELESAI - Goesde]** Endpoint backend `handoverRental` berhasil memvalidasi payload BAST dan mengunci status kendaraan ke `'rented'`.
  - [x] **[SELESAI - Goesde]** Modal BAST `HandoverInspectionModal.jsx` teroptimasi dengan batas ketinggian viewport (max-h 88vh), internal scrolling, dan fixed footer actions.
  - [x] **[SELESAI - Goesde]** Tampilan `AdminRentalsView.jsx` disesuaikan menjadi High-Density Ledger Table yang efisien ruang dan proporsional untuk status 'siap handover' dan 'sewa aktif'.
  - [x] **[SELESAI - Goesde]** Seluruh 4 feature tests di `AdminHandoverRentalTest.php` lolos 100% green (Total 35 tests backend passed).
  - [x] **[SELESAI - Goesde]** Linter frontend 0 error dan build Vite sukses dengan exit code 0.

---

### 📌 TASK-G05 [FULLSTACK FEATURE]: Modul Ulasan & Rating Bintang (POST /api/reviews & ReviewModal)
* **Pelaksana:** Goesde
* **Status:** `[SELESAI]`
* **Berkas Target:** 
  * `backend/app/Http/Controllers/ReviewController.php` (baru)
  * `backend/routes/api.php` (`POST /api/reviews`)
  * `backend/app/Http/Controllers/VehicleController.php` (`withAvg('reviews', 'rating')` & `withCount('reviews')`)
  * `backend/app/Http/Controllers/RentalController.php` (eager load `items.review` dan `items.returnRecord`)
  * `backend/database/seeders/DatabaseSeeder.php` (seeder ulasan awal armada)
  * `backend/tests/Feature/ReviewTest.php` (feature tests lengkap)
  * `frontend/src/components/customer/modals/ReviewModal.jsx` (modal ulasan bintang 1-5 & komentar)
  * `frontend/src/components/customer/modals/ReservationDossierModal.jsx` (trigger review & badge ulasan terbit)
  * `frontend/src/components/customer/views/ReservationLedgerView.jsx` (indikator status review di baris ledger)
  * `frontend/src/components/customer/modals/FleetSpecificationModal.jsx` (display rating bintang riil & ulasan komunitas)
  * `frontend/src/App.jsx` (chip rating riil armada di katalog beranda)
* **Latar Belakang & Kebutuhan:**
  1. Memenuhi mandat Section 8 dan Rubrik Penilaian README.md (Modul Ulasan & Rating Bintang).
  2. Membatasi ulasan hanya bagi penyewa sah yang telah menyelesaikan sewa (unit berstatus `returned` atau rental `completed`).
  3. Mencegah duplikasi ulasan per unit armada sewa.
* **Definition of Done (DoD):**
  - [x] **[SELESAI - Goesde]** Endpoint `POST /api/reviews` berhasil memvalidasi payload dan menyimpan ke database.
  - [x] **[SELESAI - Goesde]** Controller armada menyajikan agregat rating bintang dan ulasan pelanggan nyata dari MySQL.
  - [x] **[SELESAI - Goesde]** DatabaseSeeder menyuntikkan data ulasan awal.
  - [x] **[SELESAI - Goesde]** Modal interaktif `ReviewModal.jsx` terpasang mulus di customer dashboard.
  - [x] **[SELESAI - Goesde]** Seluruh automated tests di `ReviewTest.php` lolos 100%.

---

### 📌 TASK-G06 [FULLSTACK FEATURE]: Endpoint Kalender Ketersediaan Tanggal (GET /api/vehicles/{id}/booked-dates)
* **Pelaksana:** Goesde
* **Status:** `[SELESAI]`
* **Berkas Target:** 
  * `backend/app/Http/Controllers/VehicleController.php` (`bookedDates()`)
  * `backend/routes/api.php` (`GET /api/vehicles/{id}/booked-dates`)
  * `backend/tests/Feature/BookedDatesTest.php` (feature test interval tanggal sewa)
  * `frontend/src/components/customer/modals/DirectReservationModal.jsx` (datepicker collision detection & visual badge)
* **Latar Belakang & Kebutuhan:**
  1. Memenuhi matriks kontrak Section 8 README.md: `GET /api/vehicles/{id}/booked-dates`.
  2. Menyajikan informasi rentang tanggal pemesanan aktif kepada antarmuka pemesanan agar pelanggan tidak memilih jadwal yang telah dipesan orang lain.
* **Definition of Done (DoD):**
  - [x] **[SELESAI - Goesde]** Endpoint `GET /api/vehicles/{id}/booked-dates` mengembalikan rentang tanggal sewa terkonfirmasi.
  - [x] **[SELESAI - Goesde]** Form direct reservation mendeteksi bentrok jadwal secara real-time dan menonaktifkan tombol submit.
  - [x] **[SELESAI - Goesde]** Automated test suite `BookedDatesTest.php` lolos 100%.

---

### 📌 TASK-G07 [FULLSTACK FEATURE]: Alur Pelunasan Sisa 70% & Pembayaran Denda (POST /api/payments)
* **Pelaksana:** Goesde
* **Status:** `[SELESAI]`
* **Berkas Target:** 
  * `backend/app/Http/Controllers/RentalController.php` (`storePayment()`)
  * `backend/app/Http/Controllers/AdminController.php` (`verifyPayment()` & `processReturn()`)
  * `backend/routes/api.php` (`POST /api/payments`)
  * `backend/tests/Feature/SettlementPaymentTest.php` (feature test pelunasan & denda)
  * `frontend/src/components/customer/modals/SettlementPaymentModal.jsx` (modal bayar pelunasan & denda)
  * `frontend/src/components/customer/modals/ReservationDossierModal.jsx` (tombol bayar pelunasan 70% & denda)
  * `frontend/src/pages/CustomerDashboard.jsx` (wiring state modal pelunasan)
* **Latar Belakang & Kebutuhan:**
  1. Memenuhi kontrak Section 8 README.md: `POST /api/payments` untuk penyerahan bukti pelunasan dan denda.
  2. Mewajibkan pelunasan sisa tagihan 70% diunggah sebelum atau saat unit armada diambil (status `approved`/`active`).
  3. Menjamin status transaksi hanya tuntas ke `'completed'` apabila seluruh armada dikembalikan dan seluruh tagihan denda fisik/keterlambatan telah diverifikasi lunas.
* **Definition of Done (DoD):**
  - [x] **[SELESAI - Goesde]** Endpoint `POST /api/payments` mendukung mutasi `settlement` dan `fine`.
  - [x] **[SELESAI - Goesde]** Logika verifikasi pembayaran admin memperbarui status transaksi secara akurat.
  - [x] **[SELESAI - Goesde]** Antarmuka pelanggan menyediakan akses cepat pelunasan dan penyelesaian denda.
  - [x] **[SELESAI - Goesde]** Automated test suite `SettlementPaymentTest.php` lolos 100%.

---

### 📌 TASK-G08 [FRONTEND FEATURE]: Poin Bonus — Cetak Nota / Invoice Resmi PDF
* **Pelaksana:** Goesde
* **Status:** `[SELESAI]`
* **Berkas Target:** 
  * `frontend/src/components/customer/modals/ReservationDossierModal.jsx` (tombol cetak & header faktur resmi)
  * `frontend/src/index.css` (aturan stylesheet `@media print` terisolasi)
* **Latar Belakang & Kebutuhan:**
  1. Memenuhi rubrik poin bonus Section 10 README.md: *"Ekspor Invoice PDF: Tombol cetak nota/invoice sewa multi-item ke format PDF"*.
  2. Menerapkan arsitektur zero-dependency tanpa menambah library eksternal (`ponytail` compliance) dengan memanfaatkan kemampuan print-to-PDF browser.
* **Definition of Done (DoD):**
  - [x] **[SELESAI - Goesde]** Tombol `Cetak Nota (PDF)` terpasang di modal rincian kontrak.
  - [x] **[SELESAI - Goesde]** Tampilan cetak menyajikan kop surat resmi PT KendaraKu Bali Atelier, rincian biaya, status DP & pelunasan, serta stempel keabsahan.
  - [x] **[SELESAI - Goesde]** Lolos uji kompilasi build Vite dan linter.

---

### 📌 TASK-G09 [BACKEND BONUS]: Notifikasi Email Persetujuan Sewa via Laravel Queue
* **Pelaksana:** Goesde
* **Status:** `[SELESAI]`
* **Berkas Target:** 
  * `backend/app/Mail/RentalApprovedMail.php` (Mailable asynchronous dengan kontrak ShouldQueue)
  * `backend/resources/views/emails/rental_approved.blade.php` (Template surel responsif Dark Luxury Atelier)
  * `backend/app/Http/Controllers/AdminController.php` (Integrasi dispatch antrean email saat verifikasi pembayaran DP)
  * `backend/tests/Feature/RentalApprovalEmailTest.php` (Automated feature test suite antrean email)
* **Latar Belakang & Kebutuhan:**
  1. Memenuhi rubrik poin bonus Section 10 README.md: *"Notifikasi Email: Pengiriman notifikasi persetujuan sewa ke email penyewa via Laravel Queue"*.
  2. Menjamin performa responsivitas admin API tetap cepat (non-blocking) dengan mendelegasikan pengiriman email ke queue worker melalui antrean tabel `jobs`.
* **Definition of Done (DoD):**
  - [x] **[SELESAI - Goesde]** Mailable `RentalApprovedMail` mengimplementasikan `ShouldQueue`.
  - [x] **[SELESAI - Goesde]** Template Blade email menyajikan kode booking, daftar armada, durasi sewa, rincian pembayaran DP & sisa tagihan 70%, serta panduan serah terima BAST.
  - [x] **[SELESAI - Goesde]** Email otomatis di-queue ke alamat email pemesan saat admin menyetujui DP.
  - [x] **[SELESAI - Goesde]** Automated test suite `RentalApprovalEmailTest` memverifikasi antrean mailable dan rendering template lulus 100%.

---

### 📌 TASK-G10 [DOCUMENTATION & POSTMAN]: Penyusunan Berkas Dokumentasi Resmi docs/
* **Pelaksana:** Goesde
* **Status:** `[SELESAI]`
* **Berkas Target:** 
  * `docs/ERD.md` (Diagram visual Mermaid 9 tabel relasional + kamus data lengkap)
  * `docs/api-contracts.md` (Spesifikasi kontrak lengkap 28 endpoint REST API)
  * `docs/KendaraKu.postman_collection.json` (Koleksi Postman v2.1.0 dengan otomatisasi Bearer token)
  * `docs/README.md` (Panduan pengujian dan impor koleksi bagi dosen/asisten lab)
* **Latar Belakang & Kebutuhan:**
  1. Memenuhi struktur folder monorepo Section 2 dan rubrik penilaian 10% Kolaborasi Git & Docs pada Section 10 README.md.
  2. Memfasilitasi dosen dan asisten lab dalam menguji 28 endpoint API backend secara mandiri melalui Postman tanpa hambatan otentikasi.
* **Definition of Done (DoD):**
  - [x] **[SELESAI - Goesde]** Diagram visual Mermaid ERD mencakup seluruh 9 tabel relasional normal dan tabel pendukung handovers.
  - [x] **[SELESAI - Goesde]** Spesifikasi kontrak memetakan 28 endpoint REST API secara komprehensif (header, request body, 200/201 response, dan 401/403/422 error cases).
  - [x] **[SELESAI - Goesde]** Koleksi Postman JSON v2.1.0 teruji valid dan otomatis menyimpan Bearer token setelah login.
  - [x] **[SELESAI - Goesde]** Berkas `docs/README.md` menyajikan panduan pengujian alur bisnis *End-to-End User Journey*.

### 📌 TASK-G11 [FRONTEND ENHANCEMENT]: Sinkronisasi 4 Kanal Pembayaran Cart, Integrasi Keranjang Customer Dashboard, & Cart Session Isolation Guard
* **Penanggung Jawab:** Goesde & Astri
* **Kategori:** *Frontend Architecture, Cart State Isolation, & Multi-Armada Workflow*
* **Berkas Terkait:**
  * `frontend/src/components/cart/cartUtils.js` (SSOT Payment channels, add-ons registry, scoped key resolver, normalizer)
  * `frontend/src/components/cart/MultiItemCartDrawer.jsx` (Slide-over drawer keranjang multi-armada modular)
  * `frontend/src/components/cart/PaymentPreviewModal.jsx` (Invoice checkout dengan 4 kanal bank resmi BCA, Mandiri, BNI, QRIS)
  * `frontend/src/components/cart/LogoutCartConfirmModal.jsx` (Modal konfirmasi pencegatan logout saat keranjang ada item)
  * `frontend/src/components/customer/views/FleetCatalogView.jsx` (Tombol aksi cepat "+ Keranjang" di setiap kartu kendaraan)
  * `frontend/src/components/customer/modals/FleetSpecificationModal.jsx` (Tombol "+ Keranjang" di samping "Reservasi Sekarang")
  * `frontend/src/pages/CustomerDashboard.jsx` (Pill button keranjang header, drawer & invoice modal, refresh ledger, & logout guard)
  * `frontend/src/App.jsx` (Integrasi cart modular, isolasi storage scoped key, migrasi guest cart, & logout guard)
* **Tujuan & Manfaat:**
  1. Menyelaraskan 4 kanal transfer bank resmi (BCA, Mandiri, BNI, QRIS) antara landing page dan customer dashboard lengkap dengan checkmark badge.
  2. Memungkinkan customer menyewa multi-armada, mengatur kuantitas, memilih add-on, dan checkout DP 30% langsung dari dalam dashboard tanpa harus kembali ke landing page.
  3. Mencegah kebocoran keranjang antar-akun pengguna di perangkat yang sama melalui penyimpanan user-scoped storage key (`kendaraku_cart_${userId}`) dan pencegatan logout via modal konfirmasi (`LogoutCartConfirmModal`).
* **Definition of Done (DoD):**
  - [x] **[SELESAI - Goesde]** 4 kanal transfer resmi (BCA, Mandiri, BNI, QRIS) tersinkronisasi sempurna di invoice checkout drawer dengan badge checkmark verifikasi.
  - [x] **[SELESAI - Goesde & Astri]** Tombol "+ Keranjang" terpasang di setiap kartu katalog armada `FleetCatalogView.jsx` dan modal spesifikasi teknis unit.
  - [x] **[SELESAI - Goesde & Astri]** Header `CustomerDashboard.jsx` memiliki pill button keranjang dengan badge counter unit yang membuka drawer transaksi multi-armada.
  - [x] **[SELESAI - Goesde]** Keranjang diisolasi per ID pengguna (`kendaraku_cart_${userId}`), mencegah pencampuran keranjang antar-akun di perangkat yang sama.
  - [x] **[SELESAI - Goesde]** Logout Interception Guard aktif: jika keranjang masih terisi (`cart.length > 0`), modal konfirmasi muncul dan mengharuskan pembersihan keranjang sebelum keluar.
  - [x] **[SELESAI - Goesde]** Kompilasi frontend lolos 100% tanpa error (`npm run build`, exit code 0).

---

### 📌 TASK-09 [FRONTEND/UX]: Real-Time Availability Checking & Anti-Collision Checkout Guarding (Shift-Left UX)
* **Pelaksana:** Goesde & Astri
* **Kategori:** *Customer Journey UX, Anti-Collision Safety Net, & Rental FSM Protection*
* **Berkas Terkait:**
  * `frontend/src/components/customer/views/FleetCatalogView.jsx` (Filter tanggal perjalanan, badge bebas jadwal, dan feedback empty state)
  * `frontend/src/pages/CustomerDashboard.jsx` (State filter jadwal, dynamic query `start_date` & `end_date`, inheritance tanggal ke keranjang)
  * `frontend/src/components/cart/MultiItemCartDrawer.jsx` (Lookup `booked-dates` otomatis, real-time collision detection, booked ranges tag pills, & circuit breaker tombol checkout)
  * `frontend/src/components/customer/modals/FleetSpecificationModal.jsx` (Strip jadwal terbooking unit langsung di dalam dossier teknis armada)
  * `frontend/src/components/customer/modals/DirectReservationModal.jsx` (Mewarisi `initialDates` dari filter katalog dashboard)
  * `frontend/src/components/cart/PaymentPreviewModal.jsx` (Pre-flight availability safety net sebelum proses transfer pembayaran)
* **Tujuan & Manfaat:**
  1. Mengeliminasi *Late Failure Anti-Pattern*: Customer tidak lagi mengalami penolakan HTTP 422 setelah mentransfer uang dan mengunggah berkas bukti pembayaran.
  2. Menyediakan *Trip Dates Bar* pada katalog armada sehingga customer dapat memfilter unit yang benar-benar bebas jadwal sebelum menyewa.
  3. Mengunci (*circuit breaker*) tombol checkout keranjang dan menampilkan peringatan visual merah jika tanggal sewa yang dipilih bentrok dengan reservasi pelanggan lain.
  4. Menyediakan *Pre-Flight Check* di modal invoice pembayaran untuk menangkal *race condition* sebelum transaksi dieksekusi.
* **Definition of Done (DoD):**
  - [x] **[SELESAI - Goesde]** *Trip Dates Filter Bar* terpasang di `FleetCatalogView.jsx` lengkap dengan kalkulasi durasi sewa, validasi min date, dan tombol reset jadwal.
  - [x] **[SELESAI - Goesde]** Integrasi ke endpoint backend `GET /api/vehicles?start_date=...&end_date=...` dengan badge contextual `✓ BEBAS JADWAL`.
  - [x] **[SELESAI - Goesde]** Sinkronisasi tanggal sewa dari filter katalog ke dalam item keranjang (`MultiItemCartDrawer`) dan direct booking modal.
  - [x] **[SELESAI - Goesde & Astri]** Real-time collision guard di `MultiItemCartDrawer.jsx`: input tanggal berwarna merah saat bentrok, muncul banner peringatan, dan tombol checkout dinonaktifkan.
  - [x] **[SELESAI - Goesde]** Menampilkan daftar tag tanggal sibuk (*Booked Dates Tag Pills*) di `MultiItemCartDrawer.jsx` dan `FleetSpecificationModal.jsx`.
  - [x] **[SELESAI - Goesde]** Pre-flight collision verification di `PaymentPreviewModal.jsx` sebelum user mengunggah bukti pembayaran.
  - [x] **[SELESAI - Goesde]** Verifikasi build frontend lolos 100% tanpa error (`npm run build`, exit code 0).

---

### 📌 TASK-10 [FRONTEND/UX]: Penyelarasan Status Ketersediaan Armada di App.jsx Sesuai Database Enum (available, rented, maintenance)
* **Pelaksana:** Goesde
* **Kategori:** *Data Integrity, SSOT Alignment, & Dark Luxury Obsidian Badges*
* **Berkas Terkait:**
  * `frontend/src/components/customer/customerUtils.js` (Helper `resolveVehicleStatus`)
  * `frontend/src/App.jsx` (Sinkronisasi status pill dan tombol sewa di `EditorialShowcasePoster`, `FleetCatalog`, dan `VehicleDetailModal`)
* **Tujuan & Manfaat:**
  1. Menghilangkan ambiguitas di mana armada berstatus `maintenance` (perawatan/servis bengkel) sebelumnya dicap secara keliru sebagai `DIRESERVASI`.
  2. Menyelaraskan status ketersediaan armada antara landing page (`App.jsx`) dan dashboard pelanggan (`FleetCatalogView.jsx`) agar 100% konsisten mengacu pada skema enum database (`available`, `rented`, `maintenance`).
  3. Memanfaatkan helper terpusat `getFleetAvailabilityLabel()` dan `resolveVehicleStatus()` untuk mematuhi prinsip Single Source of Truth (SSOT).
  4. Mendukung indikator kontekstual `✓ BEBAS JADWAL` saat pencarian rentang tanggal dari Hero Section aktif.
* **Definition of Done (DoD):**
  - [x] **[SELESAI - Goesde]** Fungsi `resolveVehicleStatus(car)` ditambahkan ke `customerUtils.js` untuk resolusi aman objek kendaraan dari REST API maupun fallback mockup.
  - [x] **[SELESAI - Goesde]** `mapApiVehicleData` di `App.jsx` mempertahankan nilai asli string enum database (`v.status`), tidak lagi memotongnya jadi boolean biner.
  - [x] **[SELESAI - Goesde]** Status pill dan tombol CTA di `EditorialShowcasePoster`, `FleetCatalog`, dan `VehicleDetailModal` mendukung 3 status warna (`available` hijau, `rented` kuning, `maintenance` abu-abu) dan `✓ BEBAS JADWAL`.
  - [x] **[SELESAI - Goesde]** Tombol `+ Sewa` dan modal detail dinonaktifkan secara presisi dengan title informatif jika unit dalam perawatan bengkel.
  - [x] **[SELESAI - Goesde]** Kompilasi frontend lolos 100% tanpa error (`npm run build`, exit code 0).

---

## 🧪 5. Protokol Pengujian & Jaminan Mutu (CI/CD Quality Assurance)

Setiap pengembang dan AI Agent wajib menjalankan verifikasi berikut sebelum melakukan komit atau membuat *Pull Request*:

### 5.1 Pengujian Frontend (Linter & Build Validation)
Pastikan tidak ada error kompilasi, peringatan syntax, atau missing imports:
```powershell
# Jalankan dari root direktori proyek
npm --prefix frontend run lint
npm --prefix frontend run build
```
*Kriteria Lolos:* Build menghasilkan output bundle di `frontend/dist` tanpa error `exit code 0`.

### 5.2 Pengujian Backend & Integritas Rute API
Pastikan endpoint API dan database berjalan aman:
```powershell
# Uji daftar rute API
php backend/artisan route:list --path=api

# Jalankan automated tests
php backend/artisan test
```

### 5.3 Pengujian End-to-End Otomatis (E2E Playwright Testing)
Untuk menguji seluruh perjalanan pengguna (User Journey) secara otomatis tanpa klik manual di browser:
```powershell
# Jalankan seluruh E2E spec (Headless)
npm --prefix frontend run test:e2e

# Jalankan E2E dengan antarmuka visual interaktif (UI Mode)
npm --prefix frontend run test:e2e:ui

# Tampilkan laporan hasil pengujian HTML Playwright
npm --prefix frontend run test:e2e:report
```

### 5.4 Otomasi CI/CD di GitHub Actions Cloud
Setiap kali pengembang melakukan `git push` ke cabang masing-masing (`goesde`, `astri`, `parta`, atau `main`), GitHub Actions di cloud otomatis menjalankan:
1. **Pull Request & Contributor CI (`.github/workflows/ci.yml`):**
   - Menjalankan seluruh **35 Feature & Unit Tests** backend Laravel via SQLite.
   - Mempublikasikan laporan visual test case langsung ke tab **Checks** GitHub via `dorny/test-reporter`.
   - Menjalankan linter `oxlint` dan verifikasi `npm run build` Vite.
2. **End-to-End Playwright Tests (`.github/workflows/e2e.yml`):**
   - Menjalankan browser Chromium headless untuk menguji alur onboarding pelanggan, katalog & keranjang sewa, serta konsol serah terima admin BAST.
   - Mengunggah rekaman video dan tangkapan layar saat ada kegagalan ke tab **Artifacts** GitHub Actions.
3. **Manual Trigger (`workflow_dispatch`):**
   - Pengembang dapat memicu pengujian kapan saja langsung dari browser melalui menu **Actions** di repositori GitHub tanpa harus membuat commit baru.

### 5.5 Skenario Uji Manual Terintegrasi (End-to-End Smoke Test)
1. **Skenario Deep-Link Chauffeur:** Buka `http://localhost:5173/`, klik *"Reservasi Chauffeur"* di seksi Layanan $\rightarrow$ Pastikan halaman bergeser ke `#katalog` dan filter terkunci pada *Executive Sedan*.
2. **Skenario Direct Booking Dashboard:** Login sebagai customer, buka tab armada di dashboard, klik *"Detail"* pada salah satu unit, klik *"Reservasi Sekarang"*, isi tanggal & upload bukti DP $\rightarrow$ Pastikan berpindah ke ledger dengan status `'MENUNGGU VERIFIKASI DP'`.
3. **Skenario Penolakan Admin & Tampilan Customer:** Login sebagai admin di tab browser lain, tolak pembayaran dengan alasan *"Bukti buram"*, kembali ke customer dashboard $\rightarrow$ Pastikan status berubah menjadi `'BUKTI DITOLAK'` berwarna merah, alasan terlihat, dan tombol upload ulang aktif.
4. **Skenario Pembatalan Reservasi:** Pada customer dashboard, klik *"Batalkan"* pada reservasi pending $\rightarrow$ Pastikan modal kustom muncul (bukan alert browser), klik konfirmasi $\rightarrow$ Status berubah menjadi `'DIBATALKAN'`.
5. **Skenario Registrasi & Validasi e-KTP (Kluster A):** Buka `/register`, coba pilih berkas `.png` atau `.pdf` $\rightarrow$ Pastikan sistem menolak dengan pesan error format harus `.jpg`/`.jpeg`. Pilih file `.jpg` $\le 5\text{MB}$ $\rightarrow$ Thumbnail mikro muncul, submit form $\rightarrow$ Akun tersimpan dengan `kyc_status = 'pending'`.
6. **Skenario Gated Booking Customer (Kluster A):** Login sebagai akun customer berstatus `pending` $\rightarrow$ Klik tab armada di sidebar $\rightarrow$ Muncul dialog *Bespoke Verification Gate* yang menginformasikan berkas sedang dikurasi tim kurator dan transaksi diblokir sementara.
7. **Skenario Kurasi Anggota Admin (Kluster A):** Login sebagai admin $\rightarrow$ Buka tab *"Daftar Anggota"* $\rightarrow$ Badge pending menampilkan antrean. Klik *"Tinjau Dossier"* $\rightarrow$ Foto KTP tampil tajam di Lightbox. Eksekusi Setujui atau Tolak (dengan alasan) $\rightarrow$ Status akun terupdate seketika.
8. **Skenario Profil & Upload Lisensi Driver (Kluster A):** Login sebagai customer terverifikasi $\rightarrow$ Buka menu *"Profil Saya"* $\rightarrow$ KTP berlabel `TERVERIFIKASI` dengan ikon gembok (terkunci dari perubahan). Lakukan perubahan nomor telepon dan upload berkas SIM A & SIM C $\rightarrow$ Berhasil tersimpan.

---

## 🌿 6. Aturan Git Workflow & Standar Komit Tim

1. **Cabang Pengembangan (*Branching Strategy*):**
   * Cabang utama: `main` (Production Ready).
   * Cabang per kontributor: `goesde`, `astri`, `parta`.
   * Penamaan cabang fitur/fix Sprint 1:
     * `feat/chauffeur-deep-link` (Goesde)
     * `fix/rejected-payment-badge` (Astri)
     * `feat/cancel-custom-modal` (Astri)
     * `feat/in-dashboard-direct-booking` (Astri & Goesde)
     * `refactor/dynamic-vehicle-specs` (Parta)
   * Penamaan cabang fitur Kluster A (Sprint 2):
     * `feat/kyc-migration-user-schema` (Parta - TASK-A01)
     * `feat/kyc-registration-upload` (Goesde - TASK-A02 & TASK-A05)
     * `feat/admin-member-kyc-curation` (Parta & Astri - TASK-A03 & TASK-A06)
     * `feat/customer-gated-booking` (Astri - TASK-A07)
     * `feat/customer-profile-license` (Goesde & Astri - TASK-A04 & TASK-A08)
2. **Format Pesan Komit (Conventional Commits Bahasa Indonesia / Inggris):**
   * `fix(dashboard): perbaiki status transaksi bukti ditolak dan integrasikan catatan admin`
   * `refactor(modal): ganti window.confirm dengan custom dark luxury confirmation modal`
   * `feat(catalog): tambahkan deep-link reservasi chauffeur ke filter executive sedan`
   * `feat(booking): implementasi direct reservation modal pada customer dashboard`
   * `feat(auth): implementasi upload e-ktp multipart pada registrasi dan validasi format jpg`
   * `feat(admin): buat tab daftar anggota dan modal dossier lightbox kurasi kyc`
   * `feat(dashboard): terapkan gated booking logic dan bespoke verification gate modal`
   * `feat(profile): sediakan modul profil mandiri, kunci ktp verified, dan upload sim a/c`
   * `docs(team): perbarui panduan pengembangan sprint dan pembagian tugas kontributor`

---

*Dokumen ini merupakan acuan resmi tunggal pengembangan KendaraKu Bali Atelier. Setiap kontributor dan AI coding agent terikat penuh pada standar yang tertuang di dalamnya.*
