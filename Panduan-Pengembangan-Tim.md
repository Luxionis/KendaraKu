# 📘 Panduan Pengembangan Sistem Rental (Sprint Refinement & Feature Roadmap)
**Mata Kuliah:** Pemrograman Internet (26STIE05X020) — Program Studi Sarjana Teknologi Informasi, Fakultas Teknik, Universitas Udayana  
**Arsitektur Proyek:** Decoupled Fullstack Monorepo (Laravel 11 REST API + React 19 Vite + Tailwind CSS v4)  
**Dokumen Acuan Kontributor:** Goesde (Lead), Astri, Parta (Parto)  
**Status Sprint:** *Active Refinement & Task Alignment (Eliminasi Mock, Sinkronisasi Status Transaksi, & Seamless In-Dashboard Booking)*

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

```mermaid
flowchart TD
    subgraph "Landing Page (App.jsx)"
        A["Hero & Services Section"] -- "Klik: Reservasi Chauffeur (TASK-01)" --> B["Fleet Catalog (#katalog) [Filter Auto Sedan]"]
        B -- "Detail Modal / Add to Cart" --> C["MultiItemCartDrawer & Checkout DP 30%"]
    end

    subgraph "Backend API (Laravel 11 & MySQL)"
        D[("Database: vehicles, categories, rentals, payments")]
        E["GET /api/vehicles & /api/categories (TASK-02 & TASK-05)"]
        F["PUT /api/admin/payments/{id}/reject"]
        G["GET /api/rentals/my-rentals (TASK-03)"]
        H["PUT /api/rentals/{id}/cancel (TASK-04)"]
        I["POST /api/rentals (Direct Rent TASK-06)"]
        D <--> E & F & G & H & I
    end

    subgraph "Customer Dashboard (CustomerDashboard.jsx)"
        J["Ledger & Overview (TASK-07)"]
        K{"Status Bukti DP"}
        G --> J
        J --> K
        K -- "Admin Reject" --> L["Badge: BUKTI DITOLAK + Alasan + Form Re-Upload (TASK-03)"]
        J -- "Klik Batalkan" --> M["Custom Luxury Modal Konfirmasi (TASK-04)"]
        M -- "Konfirmasi" --> H
        N["In-Dashboard Fleet Catalog (TASK-05)"]
        E --> N
        N -- "Klik Sewa Langsung" --> O["Direct Reservation Modal (TASK-06)"]
        O --> I
    end
```

---

## ⚠️ 2. Instruksi Wajib untuk Seluruh Kontributor & AI Coding Agent

Setiap pengembang (**Goesde, Astri, Parta**) dan **AI Coding Agent** masing-masing (Antigravity, Cursor, Claude Code, GitHub Copilot, dsb.) **WAJIB MEMATUHI ATURAN INI SECARA MUTLAK**:

### 2.1 Wajib Membaca Dokumen Inti Proyek
Sebelum menulis atau mengedit baris kode apa pun, AI Agent dan pengembang wajib membaca dokumen berikut di *root directory*:
1. [`AGENTS.md`]: Pedoman arsitektur dan dua pilar pengembangan (*Ponytail* & *Impeccable*).
2. [`AGENTS/ponytail.md`]: Aturan disiplin kode minimalis (*Anti-Overengineering*, YAGNI, utamakan standard library JS/React 19 & PHP built-ins, dilarang menambah package npm/composer baru tanpa izin).
3. [`AGENTS/impeccable.md`]: Aturan desain kelas tinggi (*Anti-AI-Slop*, palet warna *Dark Luxury Obsidian* `#0B0C0E` / `#141416` / `#D90429`, tipografi terkurasi *Syne* + *Space Grotesk*, WCAG AA high contrast, dilarang membuat *card-inside-card syndrome*).
4. [`DESIGN.md`]: Spesifikasi lengkap token desain, palet warna, tipografi, dan mode permukaan (*Operate* vs *Persuade*).
5. [`README.md`]: Spesifikasi tugas besar, arsitektur decoupled monorepo, dan alur setup lokal.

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
| **Goesde** | **Lead Fullstack & Core Transactions** | `backend/app/Http/Controllers/RentalController.php`<br>`backend/routes/api.php`<br>`frontend/src/App.jsx` (Integrasi Root) | - **TASK-01:** Deep linking & filter category Chauffeur di `App.jsx` **[SELESAI]**.<br>- **TASK-02 (FE):** Dynamic specs & audit mock data `App.jsx` **[SELESAI]**.<br>- **TASK-06 (BE):** Direct booking API payload normalizer & anti-overlapping **[SELESAI]**.<br>- Koordinasi arsitektur, security token Sanctum, dan code review PR. |
| **Astri** | **Frontend Specialist & UX Craft** | `frontend/src/pages/CustomerDashboard.jsx`<br>`frontend/src/components/` (Modals) | - **TASK-03:** Badge status `'BUKTI DITOLAK'` & integrasi alasan reject.<br>- **TASK-04:** Custom luxury confirmation modal pembatalan sewa.<br>- **TASK-05:** Dynamic catalog view pada customer dashboard.<br>- **TASK-06 (Frontend):** In-Dashboard direct reservation modal & form.<br>- **TASK-07:** Sinkronisasi state ledger tab navigation. |
| **Parta (Parto)** | **Backend & Database Specialist + Admin Sync** | `backend/app/Http/Controllers/AdminController.php`<br>`backend/app/Http/Controllers/VehicleController.php`<br>`backend/database/seeders/` | - **TASK-02 (BE):** Standardisasi payload dinamis `/api/vehicles` (hapus mock specs).<br>- Sinkronisasi alasan reject pembayaran di `AdminController.php` ke `rentals.notes`.<br>- Seeder armada realistis & pengujian automated test (`php artisan test`). |

### 📊 3.1 Graphical Chart Progress Tim (Sprint Tracking)

```mermaid
flowchart TD
    classDef done fill:#10B981,stroke:#059669,stroke-width:2px,color:#ffffff;
    classDef pending fill:#1F2937,stroke:#4B5563,stroke-width:1.5px,color:#9CA3AF;

    subgraph Goesde["👑 Goesde (Lead Fullstack & Core Transactions)"]
        G1["TASK-01: Chauffeur Deep-Link & Filter"]:::done
        G2["TASK-02 (FE): Dynamic Specs in App.jsx"]:::done
        G3["TASK-06 (BE): Direct Booking API Support"]:::done
    end

    subgraph Astri["💎 Astri (Frontend Specialist & UX Craft)"]
        A1["TASK-03: Badge BUKTI DITOLAK"]:::pending
        A2["TASK-04: Custom Cancel Confirmation Modal"]:::pending
        A3["TASK-05: Dynamic Dashboard Fleet Catalog"]:::pending
        A4["TASK-06 (FE): In-Dashboard Direct Rent Modal"]:::pending
        A5["TASK-07: Ledger State Sync"]:::pending
    end

    subgraph Parta["⚙️ Parta (Backend & Database Specialist)"]
        P1["TASK-02 (BE): Clean /api/vehicles Payload"]:::pending
        P2["Admin Reject Reason Sync to rentals.notes"]:::pending
        P3["Vehicle Seeder & Automated PHPUnit Tests"]:::pending
    end

    G1 --> G2
    G2 -.-> A3
    G3 -.-> A4
    P1 -.-> G2
```

**Ringkasan Pencapaian Tim:**
* ✅ **Selesai (Completed):** 3 Sub-Item (TASK-01, TASK-02 FE, TASK-06 BE) — **Tugas Inti Goesde Rampung 100%**
* ⏳ **Dalam Antrean (Pending):** 8 Sub-Item (TASK-03 s/d TASK-07 FE Astri, TASK-02 BE & Tests Parta)

---

## 🛠️ 4. Spesifikasi Backlog Teknis & Rencana Implementasi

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

### 5.3 Skenario Uji Manual Terintegrasi (End-to-End Smoke Test)
1. **Skenario Deep-Link Chauffeur:** Buka `http://localhost:5173/`, klik *"Reservasi Chauffeur"* di seksi Layanan $\rightarrow$ Pastikan halaman bergeser ke `#katalog` dan filter terkunci pada *Executive Sedan*.
2. **Skenario Direct Booking Dashboard:** Login sebagai customer, buka tab armada di dashboard, klik *"Detail"* pada salah satu unit, klik *"Reservasi Sekarang"*, isi tanggal & upload bukti DP $\rightarrow$ Pastikan berpindah ke ledger dengan status `'MENUNGGU VERIFIKASI DP'`.
3. **Skenario Penolakan Admin & Tampilan Customer:** Login sebagai admin di tab browser lain, tolak pembayaran dengan alasan *"Bukti buram"*, kembali ke customer dashboard $\rightarrow$ Pastikan status berubah menjadi `'BUKTI DITOLAK'` berwarna merah, alasan terlihat, dan tombol upload ulang aktif.
4. **Skenario Pembatalan Reservasi:** Pada customer dashboard, klik *"Batalkan"* pada reservasi pending $\rightarrow$ Pastikan modal kustom muncul (bukan alert browser), klik konfirmasi $\rightarrow$ Status berubah menjadi `'DIBATALKAN'`.

---

## 🌿 6. Aturan Git Workflow & Standar Komit Tim

1. **Cabang Pengembangan (*Branching Strategy*):**
   * Cabang utama: `main` (Production Ready).
   * Cabang per kontributor: `goesde`, `astri`, `parta`.
   * Penamaan cabang fitur/fix:
     * `feat/chauffeur-deep-link` (Goesde)
     * `fix/rejected-payment-badge` (Astri)
     * `feat/cancel-custom-modal` (Astri)
     * `feat/in-dashboard-direct-booking` (Astri & Goesde)
     * `refactor/dynamic-vehicle-specs` (Parta)
2. **Format Pesan Komit (Conventional Commits Bahasa Indonesia / Inggris):**
   * `fix(dashboard): perbaiki status transaksi bukti ditolak dan integrasikan catatan admin`
   * `refactor(modal): ganti window.confirm dengan custom dark luxury confirmation modal`
   * `feat(catalog): tambahkan deep-link reservasi chauffeur ke filter executive sedan`
   * `feat(booking): implementasi direct reservation modal pada customer dashboard`
   * `docs(team): perbarui panduan pengembangan sprint dan pembagian tugas kontributor`

---

*Dokumen ini merupakan acuan resmi tunggal pengembangan KendaraKu Bali Atelier. Setiap kontributor dan AI coding agent terikat penuh pada standar yang tertuang di dalamnya.*
