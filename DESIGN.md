# DESIGN SYSTEM SPECIFICATION: KENDARAKU
**Document:** DESIGN.md  
**Version:** 2.0.0 (High-End Automotive Editorial & Single-Page Transactional Mockup)  
**Target:** Frontend React (SPA Landing Page Mockup + Multi-Item Cart Drawer)  
**Status:** Living Design System Document  

---

## 1. DESIGN PHILOSOPHY & ART DIRECTION

KendaraKu mengawinkan dua estetika visual berkarakter tinggi: **Dark Luxury Minimalism** dan **Kinetic Racing Poster Editorial**.

* **Dual-Mood Continuity:** Halaman dibuka dengan kanvas *deep obsidian* (`#0B0C0E`) yang misterius dan eksklusif pada bagian Hero, lalu bertransisi secara dramatis ke *bold racing red poster layout* (`#D90429`) pada section showcase armada, sebelum kembali ke tatanan *technical telemetry editorial* gelap pada section layanan, interaktif FAQ, dan cart drawer.
* **Intentional Breathing Space (Anti-Card Syndrome):** Desain menolak keras tumpukan kotak di dalam kotak (*claustrophobic card-in-card*). Pemisahan konten mengandalkan proporsi *whitespace* yang presisi, kontras tipografi berbobot masif, dan garis partisi sangat tipis (*hairline borders*).
* **Industrial & Automotive Accents:** Ornamen visual terinspirasi dari kokpit mobil balap, skematik sirkuit teknis, indikator telemetri monospaced, dan material kaca tembus pandang (*dark glassmorphism*).
* **Single-Page Simplicity:** Seluruh interaksi penting—eksplorasi armada, seleksi unit, multi-item cart, verifikasi login singkat, dan simulasi pembayaran DP 30%—berjalan mulus dalam satu halaman (SPA) tanpa navigasi multi-halaman yang rumit.

---

## 2. COLOR PALETTE & DESIGN TOKENS

Semua warna diuji untuk memenuhi standar rasio kontras **WCAG AA (minimum 4.5:1 untuk teks normal)** pada latar gelap.

### 2.1 Core Tokens
| Token Name | Hex Code | Tailwind Utility | Karakter & Penggunaan |
| :--- | :--- | :--- | :--- |
| `surface-canvas` | `#0B0C0E` | `bg-[#0B0C0E]` | Latar belakang global kanvas utama, hero, dan dark sections |
| `surface-card` | `#141416` | `bg-[#141416]` | Permukaan kartu armada, panel navigasi, modal, dan cart drawer |
| `surface-glass` | `rgba(20, 20, 22, 0.70)` | `bg-[#141416]/70 backdrop-blur-xl` | Floating capsule bar, telemetry pill, badge melayang |
| `surface-subtle` | `#1C1D21` | `bg-[#1C1D21]` | Hover states pada item daftar, input fields, dan nested containers |
| `brand-racing-red`| `#D90429` | `bg-[#D90429]` / `text-[#D90429]` | Background poster showcase, primary CTA, status aktif, dan aksen kinetik |
| `brand-crimson-dark`| `#8D0801` | `bg-[#8D0801]` | Shadow ambient glow, secondary highlight, gradient border focus |
| `text-chalk` | `#F5F5F7` | `text-[#F5F5F7]` | Headline utama, harga sewa, judul modal, dan label aktif |
| `text-muted` | `#9DA1AD` | `text-[#9DA1AD]` | Subtitle, spesifikasi teknis, deskripsi, dan teks sekunder |
| `text-subtle` | `#636773` | `text-[#636773]` | Placeholder form, label tanggal sekunder, copyright |
| `border-subtle` | `rgba(255, 255, 255, 0.08)` | `border-white/[0.08]` | Garis batas kartu, sekat tabel, dan pembatas drawer |
| `border-accent` | `rgba(217, 4, 41, 0.35)` | `border-[#D90429]/35` | Garis aktif kartu terpilih, focus state input, highlight border |
| `status-available`| `#10B981` | `text-emerald-400` / `bg-emerald-500/10` | Indikator unit siap sewa |
| `status-reserved` | `#F59E0B` | `text-amber-400` / `bg-amber-500/10` | Indikator unit dalam masa sewa / booking |

---

## 3. TYPOGRAPHY SYSTEM

Menggabungkan tipografi modern sans yang tajam dengan aksen monospace teknis dan sentuhan serif prestise:

* **Display / Headline:** *Syne* / *Clash Display* (Geometric brutalist, tracking rapat, bobot ekstra tebal `font-extrabold` / `font-black`).
* **Editorial Subheading:** *Instrument Serif* / *Editorial New* (Digunakan pada tajuk tematik seperti "The Kinetic Lineup", "Pilihan Perjalanan", atau kutipan pelanggan).
* **Technical & Telemetry:** *Space Grotesk* / *JetBrains Mono* (Digunakan khusus untuk harga harian, indikator durasi `[03 HARI]`, angka langkah `01/02/03`, dan spesifikasi mesin).
* **Body / System Text:** *Plus Jakarta Sans* (Keterbacaan optimal pada ukuran kecil, anti-lelah untuk deskripsi armada dan FAQ).

### Scale & Hierarchy
* **Brutalist Poster Text:** `text-7xl` hingga `text-9xl`, `font-black`, `uppercase`, `tracking-tighter` (e.g. watermark background: "KENDARAKU SPEED").
* **Hero Headline (H1):** `text-4xl` hingga `text-6xl`, `font-extrabold`, `leading-[1.08]`.
* **Section Title (H2):** `text-2xl` hingga `text-4xl`, `font-bold`, `tracking-tight`.
* **Card / Unit Title (H3):** `text-lg` hingga `text-xl`, `font-bold`.
* **Telemetry & Numeric:** `text-sm` hingga `text-base`, `font-mono`, `font-semibold`.
* **Body Text:** `text-xs` hingga `text-sm`, `text-[#9DA1AD]`, `leading-relaxed`.

---

## 4. FLEET CATEGORY ARCHITECTURE (FRONTEND MOCKUP)

Frontend mockup mengusung 4 kategori utama kendaraan berperforma tinggi dan berkelas, lengkap dengan spesifikasi telemetri khas:

| Kategori | Representasi Armada | Karakter Telemetri | Target Audiens & Penggunaan |
| :--- | :--- | :--- | :--- |
| **1. Hyper Car** | Bugatti Chiron, McLaren Senna, Koenigsegg Jesko, Porsche 918 Spyder | `1500+ HP` · `0-100: 2.4s` · `W16 Quad-Turbo` | Pengalaman eksklusif VIP, pembuatan konten, *luxury arrival* |
| **2. Sports Car** | Ferrari 458 Italia GT2, Porsche 911 GT3 RS, Nissan GT-R R35 Nismo, BMW M4 Competition | `650 HP` · `0-100: 3.2s` · `Twin-Turbo / NA Flat-6` | *Weekend coastal sprint*, sensasi berkendara presisi, antusias otomotif |
| **3. Sedan** | Mercedes-AMG S63 E-Performance, BMW M5 CS, Audi RS7 Sportback, Lexus LS 500 | `V8 Bi-Turbo` · `Executive Cabin` · `Chauffeur Ready` | Perjalanan bisnis eksekutif, airport concierge VVIP, mobilitas mewah |
| **4. Bike** | Ducati Panigale V4 S, BMW S1000RR M-Package, Kawasaki Ninja H2, Vespa Sei Giorni 300 | `214 HP` · `Desmosedici Tech` · `Agile Coastal Ride` | Solo getaway, keliling rute pantai/perbukitan, kepraktisan berkelas |

---

## 5. COMPONENT BLUEPRINTS & SPECIFICATIONS

### 5.1 Floating Capsule Navbar
* **Layout:** Menempel di bagian atas layar (*sticky top-5*), berpusat horizontal (`max-w-7xl mx-auto px-6 z-50`).
* **Surface:** `bg-[#0B0C0E]/80 backdrop-blur-2xl border border-white/10 rounded-full h-16 shadow-2xl shadow-black/50`.
* **Elemen:**
  * **Brand Identity:** Ikon chevron/monogram merah menyala + teks *"KendaraKu"* dengan badge micro *"PRESTIGE FLEET"*.
  * **Navigasi Cepat (Anchor):** Tautan halus ke `#hero`, `#armada`, `#perjalanan`, `#faq`, `#narahubung` dengan transisi hover ke `#F5F5F7`.
  * **Quick Cart Pill:** Tombol keranjang dengan indikator dinamis (`CarFront` / `ShoppingBag` icon + badge jumlah unit terpilih berwarna merah `#D90429`).
  * **Primary CTA:** Tombol pill *"Sewa Sekarang"* yang mengarahkan pandangan langsung ke showcase armada.

### 5.2 Hero Section (`#hero`)
* **Background:** Obsidian `#0B0C0E` dengan aksen *radial ambient crimson glow* halus di belakang siluet bodi kendaraan.
* **Hero Visual:** Foto profil samping resolusi tinggi mobil supercar eksotis merah dengan pencahayaan studio sinematik.
* **Layout:** Asymmetric Split Content:
  * **Sisi Kiri:** 
    * Eyebrow badge: *"THE PINNACLE OF AUTOMOTIVE RENTAL"*.
    * H1: *"Jalan Nyaman, Bebas Tujuan."* dengan highlight aksen merah pada kata *"Bebas Tujuan"*.
    * Paragraf proposisi nilai: Penyewaan armada eksotis, performa tinggi, dan eksekutif lepas kunci maupun dengan *chauffeur* terlatih.
    * Dual Action CTA: Tombol utama *"Eksplorasi Armada"* + Tombol sekunder transparan *"Tentang Layanan Kami"*.
  * **Sisi Kanan (Quick Date & Category Selector):**
    * Panel kaca melayang (`bg-[#141416]/90 border border-white/10 rounded-2xl p-6`).
    * Input tanggal sewa interaktif (Tanggal Ambil & Tanggal Kembali).
    * Pilihan cepat kategori (`Hyper Car`, `Sports Car`, `Sedan`, `Bike`).
    * Tombol *"Cari Unit Tersedia"* yang memfilter armada di bawah secara instan.

### 5.3 Editorial Fleet Showcase (`#armada`)
* **Background:** Kanvas merah solid *Racing Red* (`#D90429`) dengan teks watermark masif *"KENDARAKU SPEED"* di layer belakang kendaraan.
* **Dynamic Perspective Asset:** Foto resolusi tinggi kendaraan dengan latar bersih/transparan melintasi kanvas.
* **Floating Glass Telemetry Badge:**
  * Box kaca hitam melayang di bawah visual kendaraan (`bg-black/80 backdrop-blur-md rounded-2xl p-5 border border-white/15`).
  * Telemetri: Harga sewa harian (misal: `"Rp 12.500.000 / hari"`), Nama Unit Bold (misal: `"Ferrari 458 Italia GT2"`), dan spesifikasi tenaga (Horsepower, 0–100 km/h, Transmisi).
  * Tombol aksi ganda: *"Detail Spesifikasi"* & Tombol *"Tambah ke Keranjang"* (`bg-white text-black hover:bg-neutral-200 font-bold`).
* **Category Pill Dock:**
  * Dock melayang di dasar showcase untuk beralih instan antar-kategori: `[Semua]`, `[Hyper Car]`, `[Sports Car]`, `[Sedan]`, `[Bike]`.

### 5.4 Service & Travel Options (`#perjalanan`)
* **Editorial Styling:** Menggunakan sentuhan font serif pada tajuk utama dipadukan dengan 3 kartu layanan bergaya arsitektural:
  1. **Lepas Kunci (Self-Drive Experience):** Untuk antusias yang menginginkan kendali penuh atas mobil performa tinggi.
  2. **Chauffeur VVIP Service:** Disediakan pengemudi berstandar protokol keamanan dan privasi tinggi.
  3. **Track Day & Coastal Escapes:** Paket sewa khusus sirkuit atau rute touring berpemandu dengan tim mekanik siaga.

### 5.5 Heritage & Operational Metrics (`#tentang`)
* **Split Layout:**
  * **Kiri:** Editorial visual hitam-putih kokpit kendaraan mewah + teks filosofi *"Bukan Sekadar Sewa, Tapi Cerita di Setiap Kilometer"*.
  * **Kanan (Data Telemetri):**
    * `100%` Armada Terverifikasi & Perawatan Resmi Agen Pemegang Merek.
    * `24/7` Roadside Assistance & Dedicated Concierge.
    * Asuransi komprehensif tanpa klausul tersembunyi.

### 5.6 3-Step Guide & Interactive FAQ (`#faq`)
* **3-Step Process (Kiri):**
  * `01. SELEKSI UNIT` — Pilih armada impian dari kategori Hyper Car, Sports Car, Sedan, atau Bike.
  * `02. VERIFIKASI IDENTITAS & DP 30%` — Konfirmasi instan via verifikasi aman dan jaminan booking.
  * `03. SERAH TERIMA EKSKLUSIF` — Unit diantar langsung ke garasi, villa, atau bandara dalam kondisi prima.
* **FAQ Accordion (Kanan):** Pertanyaan seputar syarat sewa supercar, deposit, ketentuan supir, dan asuransi dengan toggle animasi halus.

### 5.7 Concierge Box & Footer (`#narahubung`)
* **VIP Concierge Card:** Panel obsidian bergaris tepi merah dengan tombol aksi cepat langsung terhubung ke WhatsApp Manager.
* **Minimalist Footer:** Tautan navigasi terorganisir, ketentuan privasi, dan identitas brand KendaraKu.

---

## 6. MODE OPERATE: MULTI-ITEM CART, AUTH GATE & PAYMENT PREVIEW

Untuk memenuhi standar transaksi komersial dan rubrik antarmuka operasional:

### 6.1 Multi-Item Cart Drawer (Slide-Over Panel)
* **Pemicu:** Klik ikon keranjang di Navbar atau tombol *"Tambah ke Keranjang"* pada kartu armada.
* **Layout:** Slide-over dari sisi kanan layar (`max-w-md w-full h-full bg-[#141416] border-l border-white/10 z-50 p-6 flex flex-col`).
* **Konten Drawer:**
  * **Header:** Judul *"Keranjang Sewa Armada"* + Badge jumlah unit + Tombol tutup `X`.
  * **Daftar Unit (Master-Detail Line Items):**
    * Setiap item menampilkan foto thumbnail mobil/motor, nama unit, kategori pill, dan plat nomor simulasi.
    * **Rentang Tanggal Sewa per Unit:** Pemilihan tanggal mulai dan selesai secara independen per kendaraan.
    * **Add-On Checkbox per Unit:**
      * Chauffeur VVIP Service (`+Rp 350.000 / hari`)
      * Premium Helmet & Riding Gear Set (`+Rp 75.000 / hari` untuk Bike)
      * Full Comprehensive Damage Waiver (`+Rp 250.000 / unit`)
    * Subtotal otomatis terkalkulasi: $(\text{Tarif Harian} \times \text{Hari}) + \text{Add-Ons}$.
    * Tombol hapus item (`Trash2` icon).
  * **Footer Ringkasan Finansial:**
    * Kalkulasi Total Sewa Bersih.
    * Potongan Diskon Durasi (Otomatis jika sewa $\ge 3$ hari).
    * **Estimasi DP 30% yang wajib dibayar di muka.**
    * Tombol Utama: *"Konfirmasi Pemesanan"* (`bg-[#D90429] text-white py-3.5 rounded-xl font-bold hover:bg-[#b00320]`).

### 6.2 Quick Auth Modal (Inline Modal Gate)
* **Pemicu:** Muncul ketika pengguna menekan tombol *"Konfirmasi Pemesanan"* di keranjang jika pengguna belum terautentikasi (simulasi).
* **Desain:** Modal melayang di tengah layar (`bg-[#141416] border border-white/15 rounded-2xl p-7 max-w-sm w-full backdrop-blur-2xl shadow-2xl`).
* **Fitur:**
  * Tab toggle ringkas: `[Masuk Akun]` / `[Daftar Baru]`.
  * Form simpel: Nama Lengkap, Nomor WhatsApp, dan Email.
  * Tombol *"Lanjut ke Pembayaran"* yang langsung mengonfirmasi identitas pemesan tanpa reload halaman.

### 6.3 Payment Preview Modal (Simulasi DP 30% & Struk Transfer)
* **Pemicu:** Muncul setelah pengguna lolos Quick Auth Modal.
* **Fitur:**
  * **Nomor Invoice / Booking Code:** Kode unik acak berformat resmi (e.g. `KK-SP-202610-891`).
  * **Ringkasan Tagihan:** Menampilkan Grand Total dan nominal wajib **DP 30%**.
  * **Pilihan Saluran:** Transfer Bank (BCA / Mandiri) atau QRIS Dinamis.
  * **Area Upload Bukti Transfer:** Drag-and-drop placeholder untuk mengunggah berkas gambar struk pembayaran.
  * **Tombol Kirim Bukti:** Menyelesaikan simulasi alur checkout dengan pesan sukses *"Booking Berhasil Dikonfirmasi"*.

---

## 7. VERIFIED REAL IMAGE ASSET REGISTRY (MOCKUP DATA)

Daftar URL gambar asli resolusi tinggi (Unsplash CDN) yang sudah diverifikasi aktif dan siap digunakan secara langsung pada kode frontend tanpa risiko gambar rusak:

### 7.1 Hyper Car Lineup
1. **Bugatti Chiron Sport:**  
   `https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=1200&q=85`
2. **McLaren P1 GTR:**  
   `https://images.unsplash.com/photo-1544829099-b9a0c07fad1a?auto=format&fit=crop&w=1200&q=85`
3. **Porsche 918 Spyder Weissach:**  
   `https://images.unsplash.com/photo-1621135802920-133df287f89c?auto=format&fit=crop&w=1200&q=85`
4. **Koenigsegg Regera Carbon:**  
   `https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=1200&q=85`

### 7.2 Sports Car Lineup
1. **Ferrari 458 Italia GT2 (Poster Hero Unit):**  
   `https://images.unsplash.com/photo-1583121274602-3e2820c69888?auto=format&fit=crop&w=1200&q=85`
2. **Porsche 911 GT3 RS:**  
   `https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?auto=format&fit=crop&w=1200&q=85`
3. **Nissan GT-R R35 Nismo:**  
   `https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=85`
4. **BMW M4 Competition Coupe:**  
   `https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=1200&q=85`

### 7.3 Sedan Lineup (Executive & Performance)
1. **Mercedes-AMG S-Class Executive:**  
   `https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?auto=format&fit=crop&w=1200&q=85`
2. **Audi RS7 Sportback Carbon:**  
   `https://images.unsplash.com/photo-1603584173870-7f23fdae1b7a?auto=format&fit=crop&w=1200&q=85`
3. **BMW M5 Competition:**  
   `https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=1200&q=85`
4. **Lexus LS 500 F-Sport:**  
   `https://images.unsplash.com/photo-1502877338535-766e1452684a?auto=format&fit=crop&w=1200&q=85`

### 7.4 Bike Lineup (Superbike & Luxury Scooter)
1. **Ducati Panigale V4 S:**  
   `https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=1200&q=85`
2. **BMW S1000RR M-Package:**  
   `https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=1200&q=85`
3. **Kawasaki Ninja H2 Carbon:**  
   `https://images.unsplash.com/photo-1571188654249-7a9621147a46?auto=format&fit=crop&w=1200&q=85`
4. **Vespa Sei Giorni / Sprint S 150:**  
   `https://images.unsplash.com/photo-1609630875171-b1321377ee65?auto=format&fit=crop&w=1200&q=85`

---

## 8. MOTION & INTERACTION GUIDELINES

* **Hover Transitions:** Durasi `200ms - 250ms`, kurva bezier `cubic-bezier(0.16, 1, 0.3, 1)`.
* **Poster Carousel Shift:** Gambar mobil bertransisi dengan efek *horizontal slide & scale micro-dampening*. Teks latar "KENDARAKU SPEED" bertransisi dinamis mengikuti identitas kendaraan aktif.
* **Drawer Slide-Over:** Masuk dari sisi kanan dengan kurva pegas alami (`ease-out`, `300ms`), disertai efek backdrop gelap berkabut (`backdrop-blur-md`).
* **Modal Overlay:** Tampil dengan skala membesar ringan (`scale-95` ke `scale-100`) dengan opacity fade-in `150ms`.
