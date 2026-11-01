# DESIGN SYSTEM SPECIFICATION: KENDARAKU
**Document:** DESIGN.md  
**Version:** 3.0.0 (High-End Automotive Atelier, 3D Kinetic Carousel & Gated Transactional System)  
**Target:** Frontend React (React 19 + Tailwind CSS v4 + React Router DOM + Laravel REST API)  
**Status:** Active Production Design System Specification  

---

## 1. DESIGN PHILOSOPHY & ART DIRECTION

KendaraKu dibangun dengan filosofi visual **Dark Luxury Minimalism** dipadukan dengan **Kinetic Automotive Atelier (Bali Atelier)**. Desain ini dirancang khusus untuk memproyeksikan wibawa, presisi mekanis berstandar pabrikan (OEM/APM), dan kenyamanan eksklusif di Pulau Dewata.

* **Unified Deep Obsidian Continuity (Anti-Slop Dark Mode):**  
  Seluruh kanvas utama menggunakan latar *deep obsidian* (`#0B0C0E`) dengan transisi halus ke *deepest atelier black* (`#07080A`) pada area footer. Bagian showcase armada tidak lagi menggunakan blok warna merah pekat yang menyilaukan, melainkan panggung gelap sinematik beraksen *crimson radial ambient depth* (`rgba(217, 4, 41, 0.14)`) dan watermark arsitektural masif `"KENDARAKU BESPOKE"`.
* **Intentional Breathing Space & Anti-Card Syndrome:**  
  Menolak keras tumpukan kotak di dalam kotak (*claustrophobic card-in-card syndrome*). Pemisahan zona konten mengandalkan proporsi *whitespace* yang lapang, sekat partisi *hairline borders* (`border-white/[0.08]` hingga `border-white/[0.12]`), serta kontras tipografi berbobot tinggi.
* **Cockpit Telemetry & Industrial Accents:**  
  Detail visual mengadopsi instrumen kokpit balap: indikator telemetri monospaced (`font-telemetry`), metrik HUD digital, pembatas pelat nomor resmi (`DK`), chip performa teknis (HP, 0-100 km/h, Top Speed), dan material kaca tembus pandang (*sculpted dark glassmorphism* `backdrop-blur-2xl`).
* **Surface Mode Awareness (Impeccable UI Framework):**
  * **Mode Persuade (Landing & Editorial Showcase):** Tipografi headline masif, panggung 3D Revolving Overslide Carousel dengan kedalaman perspektif, dan narasi editorial gaya hidup mewah.
  * **Mode Operate (Katalog, Drawer Keranjang, Modal Inspeksi & Checkout):** Tata letak densitas tinggi, efisien, kontrol formulir tanggal native yang presisi, kalkulasi instan, dan alur konfirmasi transaksi tanpa distraksi.
* **Gated Booking Flow with Intent Preservation:**  
  Sistem transaksi komersial terlindungi dengan aturan ketat: pemesanan dan checkout unit hanya dapat dilakukan oleh pengguna yang telah terautentikasi (`user.isLoggedIn`). Jika pengguna belum login, sistem secara cerdas mengalihkan ke `/register` atau `/login` dengan membawa payload unit yang diinginkan (`pendingVehicle`), sehingga reservasi otomatis berlanjut begitu akun terverifikasi.

---

## 2. COLOR PALETTE & DESIGN TOKENS

Semua warna dirancang dengan ketat untuk memenuhi dan melampaui rasio kontras **WCAG AA (minimum 4.5:1 untuk teks normal)** pada latar gelap.

### 2.1 Core Tokens
| Token Name | Hex Code | Tailwind Utility | Karakter & Penggunaan |
| :--- | :--- | :--- | :--- |
| `surface-canvas` | `#0B0C0E` | `bg-[#0B0C0E]` | Latar belakang global kanvas utama, hero, dan dark sections |
| `surface-card` | `#141416` | `bg-[#141416]` | Permukaan kartu armada, modal inspeksi teknis, dan drawer keranjang |
| `surface-footer` | `#07080A` | `bg-[#07080A]` | Latar terdalam penutup halaman pada footer atelier |
| `surface-glass` | `rgba(11, 12, 14, 0.65)` | `bg-[#0B0C0E]/65 backdrop-blur-2xl` | Floating capsule navbar, filter dock, dan overlay status |
| `surface-subtle` | `#1C1D21` | `bg-[#1C1D21]` | Hover states, pill badges, input borders, dan chip telemetri mini |
| `brand-racing-red`| `#D90429` | `bg-[#D90429]` / `text-[#D90429]` | Primary CTA, aksen brand monogram, status aktif, dan tombol aksi sewa |
| `brand-red-hover` | `#B00320` | `hover:bg-[#b00320]` | State interaksi hover pada tombol aksi utama |
| `brand-crimson-dark`| `#8D0801` | `bg-[#8D0801]` | Ambient glow radial backdrop, secondary gradient depth |
| `brand-red-glow`  | `rgba(217, 4, 41, 0.4)`| `shadow-[0_0_16px_rgba(217,4,41,0.4)]` | Glow ambient pada tombol, counter keranjang, dan monogram |
| `text-chalk` | `#F5F5F7` | `text-[#F5F5F7]` | Headline utama, harga sewa, judul modal, dan teks prioritas |
| `text-muted` | `#9DA1AD` | `text-[#9DA1AD]` | Subtitle teknis, spesifikasi mesin, deskripsi, dan metadata |
| `text-subtle` | `#636773` | `text-[#636773]` | Placeholder formulir, label sekunder, dan garis ikon redup |
| `border-hairline`| `rgba(255, 255, 255, 0.08)` | `border-white/[0.08]` | Garis sekat tipis antar-section, divider list, dan kartu |
| `border-subtle`  | `rgba(255, 255, 255, 0.12)` | `border-white/[0.12]` | Batas floating navbar, kartu showcase, dan input focus default |
| `border-accent`  | `rgba(217, 4, 41, 0.40)` | `border-[#D90429]/40` | Highlight kartu terpilih, focus state input aktif, ring peringatan |
| `status-available`| `#34D399` | `text-emerald-400 bg-emerald-500/20 border-emerald-500/30` | Indikator unit siap jalan (Tersedia) |
| `status-reserved` | `#FBBF24` | `text-amber-400 bg-amber-500/20 border-amber-500/30` | Indikator unit sedang dipesan / dalam perjalanan (Direservasi) |
| `status-whatsapp` | `#10B981` | `bg-emerald-500 hover:bg-emerald-400` | Floating action button direct WhatsApp VIP Concierge |

---

## 3. TYPOGRAPHY SYSTEM

Mengimplementasikan hierarki tipografi 4-tier berkarakter kuat tanpa ketergantungan pada font AI generik (*Anti-Inter Default*):

* **Display / Headline (`font-display`):**  
  **'Syne'**, sans-serif (Weights: 700, 800, 900).  
  Digunakan untuk identitas merek (*"KENDARAKU"*), judul hero raksasa, tajuk poster armada, dan header modal inspeksi.
* **Editorial Subheading & Accent (`font-editorial`):**  
  **'Instrument Serif'**, Georgia, serif (Italic, weight 400).  
  Memberikan sentuhan *high-fashion prestige* dan kurasi editorial, seperti pada tajuk *"sebuah standar pergerakan di setiap kilometer."* pada section layanan.
* **Telemetry & Numeric (`font-telemetry` & `font-mono`):**  
  **'Space Grotesk'**, monospace (Weights: 500, 600, 700).  
  Khusus untuk nominal rupiah (`formatRupiah`), output tenaga mesin (`1.500 HP`), akselerasi (`0-100: 2.4s`), durasi hari `[03 Hari]`, pelat kendaraan (`DK 1 CHR`), dan langkah `01 / 02 / 03`.
* **Body / System Text (`font-sans`):**  
  **'Plus Jakarta Sans'**, ui-sans-serif, system-ui (Weights: 400, 500, 600, 700, 800).  
  Keterbacaan optimal untuk paragraf deskripsi armada, formulir input, ringkasan transaksi, dan FAQ accordion.

### Typographic Hierarchy Scale
| Level | Font Family | Size / Leading | Utility Classes | Penerapan |
| :--- | :--- | :--- | :--- | :--- |
| **Watermark Ghost** | Syne | `text-[13vw]` / - | `font-display font-black uppercase text-white/[0.02]` | Latar belakang panggung showcase |
| **Hero Title (H1)** | Syne | `text-4xl` - `text-7xl` / `1.05` | `font-display font-black tracking-tight text-[#F5F5F7]` | Headline utama beranda |
| **Section Masthead (H2)**| Syne | `text-3xl` - `text-6xl` / `1.04` | `font-display font-black tracking-tight text-[#F5F5F7]` | Header section showcase, katalog, FAQ |
| **Editorial Italic Accent**| Instrument Serif | `text-2xl` - `text-5xl` | `font-editorial italic font-normal text-white/45` | Sub-tajuk puitis section layanan |
| **Card / Modal Title (H3)**| Syne | `text-lg` - `text-2xl` | `font-display font-bold text-[#F5F5F7]` | Nama unit armada dan judul modal |
| **Price & Telemetry Hero**| Space Grotesk | `text-base` - `text-3xl` | `font-telemetry font-black text-white` | Nominal tarif harian & DP 30% |
| **Technical Label & Meta**| Space Grotesk | `text-[9.5px]` - `text-xs` | `font-mono uppercase tracking-widest text-[#9DA1AD]` | Label spesifikasi OEM, durasi, plat |
| **Body Paragraph** | Plus Jakarta Sans | `text-xs` - `text-sm` / `1.6` | `font-sans text-[#9DA1AD] leading-relaxed` | Penjelasan layanan, FAQ, kebijakan |

---

## 4. FLEET CATEGORY & DATA ARCHITECTURE

Sistem data mendukung *hybrid dual-mode*: memuat data dinamis dari REST API Laravel (`GET /api/categories` & `GET /api/vehicles?all=true`) dengan fallback instan ke registri statis lokal 16 unit jika backend offline.

### 4.1 Filter Categories (10 Roster)
1. **Semua Armada (`all`):** Full Roster (Menampilkan seluruh unit)
2. **Hyper Car (`hypercar`):** 1000+ HP Apex
3. **Sports Car (`sportscar`):** Track & Sprint
4. **Executive Sedan (`sedan`):** Chauffeur Class
5. **Superbike & Scooter (`bike`):** Two-Wheel Thrill
6. **MPV (`mpv`):** Family Comfort
7. **SUV (`suv`):** Adventure Ready
8. **City Car (`city-car`):** Urban Explorer
9. **SUV Premium (`suv-premium`):** Prestige Class
10. **Minibus (`minibus`):** Group Travel

### 4.2 Add-ons Registry (`ADDONS_REGISTRY`)
* **Chauffeur VVIP Service (`addon-driver`):** `Rp 350.000 / hari` (Kategori: Hypercar, Sportscar, Sedan)
* **AGV Pista GP RR & Dainese Gear Set (`addon-gear`):** `Rp 75.000 / hari` (Kategori: Bike)
* **Zero-Deductible Damage Waiver (`addon-waiver`):** `Rp 250.000 / hari` (Semua kategori)

### 4.3 Verified Local Fleet Registry (16 Units)
| ID | Nama Kendaraan | Brand | Kategori | Tarif Harian | Output Tenaga | 0-100 km/h | Top Speed | Transmisi |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `hc-1` | Bugatti Chiron Sport | Bugatti | hypercar | Rp 65.000.000 | 1.500 HP | 2.4s | 420 km/h | 7-Speed Dual-Clutch |
| `hc-2` | McLaren P1 GTR Track Edition | McLaren | hypercar | Rp 55.000.000 | 986 HP | 2.8s | 362 km/h | 7-Speed SSG |
| `hc-3` | Porsche 918 Spyder Weissach | Porsche | hypercar | Rp 48.000.000 | 887 HP | 2.6s | 345 km/h | 7-Speed PDK |
| `hc-4` | Koenigsegg Regera Carbon Package | Koenigsegg | hypercar | Rp 70.000.000 | 1.500+ HP | 2.8s | 410 km/h | DirectDrive (KDD) |
| `sc-1` | Ferrari 458 Italia GT2 | Ferrari | sportscar | Rp 15.000.000 | 570 HP | 3.4s | 325 km/h | 7-Speed F1 Dual-Clutch |
| `sc-2` | Porsche 911 GT3 RS (992) | Porsche | sportscar | Rp 17.500.000 | 525 HP | 3.2s | 296 km/h | 7-Speed PDK Sport |
| `sc-3` | Nissan GT-R R35 Nismo Edition | Nissan | sportscar | Rp 11.000.000 | 600 HP | 2.7s | 330 km/h | 6-Speed Dual-Clutch |
| `sc-4` | BMW M4 Competition Coupe M-xDrive | BMW | sportscar | Rp 8.500.000 | 510 HP | 3.5s | 290 km/h | 8-Speed M Steptronic |
| `sd-1` | Mercedes-AMG S63 E-Performance Long | Mercedes-Benz | sedan | Rp 14.000.000 | 802 HP | 3.3s | 290 km/h | 9-Speed AMG SPEEDSHIFT |
| `sd-2` | Audi RS7 Sportback Carbon Black | Audi | sedan | Rp 10.500.000 | 600 HP | 3.6s | 305 km/h | 8-Speed Tiptronic |
| `sd-3` | BMW M5 Competition LCI | BMW | sedan | Rp 9.500.000 | 625 HP | 3.3s | 305 km/h | 8-Speed M Steptronic |
| `sd-4` | Lexus LS 500 Executive Takumi | Lexus | sedan | Rp 7.500.000 | 415 HP | 4.6s | 250 km/h | 10-Speed Direct-Shift |
| `bk-1` | Ducati Panigale V4 S Corse | Ducati | bike | Rp 3.500.000 | 215 HP | 3.1s | 300+ km/h | 6-Speed Quick Shift |
| `bk-2` | BMW S1000RR M-Package | BMW Motorrad | bike | Rp 3.200.000 | 207 HP | 3.0s | 303 km/h | 6-Speed Shift Assist |
| `bk-3` | Kawasaki Ninja H2 Supercharged Carbon | Kawasaki | bike | Rp 3.800.000 | 231 HP | 2.9s | 337 km/h | 6-Speed Dog-Ring |
| `bk-4` | Vespa Sei Giorni 300 HPE Special Edition | Vespa | bike | Rp 950.000 | 23.8 HP | 7.8s | 125 km/h | CVT Otomatis |

---

## 5. COMPONENT BLUEPRINTS & VISUAL SPECIFICATIONS

### 5.1 Floating Capsule Navbar (`FloatingNavbar`)
* **Layout:** Menempel di bagian atas layar (*sticky top-5 z-40*), berpusat horizontal (`max-w-6xl mx-auto px-4 sm:px-6`).
* **Surface Styling:** `bg-[#0B0C0E]/65 backdrop-blur-2xl backdrop-saturate-150 border border-white/[0.12] rounded-full h-14 shadow-[0_16px_40px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.18)]`.
* **Elemen Navigasi:**
  * **Brand Monogram:** Bulatan merah `#D90429` dengan ikon `Zap` warna putih + teks *"KENDARA<span className="text-[#D90429]">KU</span>"* dengan micro-tracking *"BALI ATELIER"*.
  * **Desktop Anchor Links:** Tautan cepat ke `#showcase`, `#katalog`, `#layanan`, `#keunggulan`, dan `#faq` dengan efek *hairline red dot indicator* saat hover.
  * **Cart Trigger Pill:** Tombol pill transparan dengan ikon `CarFront` merah + badge counter dinamis berlatar merah `#D90429`.
  * **User Auth States (Multipage Link):**
    * **Jika Belum Login:** Tombol pill *"Masuk"* (`/login`) dan *"Daftar"* (`/register`) berlatar merah `#D90429`.
    * **Jika Sudah Login:** Pill status emerald `bg-emerald-500/10 text-emerald-300 border-emerald-500/30` menampilkan nama panggilan customer + tautan ke portal `/dashboard`.
  * **Mobile Menu:** Drawer dropdown minimalis berlatar kaca `bg-[#0B0C0E]/90 backdrop-blur-2xl` dengan transisi mulus.

### 5.2 Hero Section (`#hero`)
* **Background:** Obsidian `#0B0C0E` dengan aksen dual *radial ambient glow* (`ellipse_at_70%_20%` warna merah `#D90429` 14% opacity dan `ellipse_at_20%_80%` warna crimson `#8D0801` 10% opacity).
* **Grid Layout:** Asymmetric Split Content (`lg:grid-cols-[1.1fr_0.9fr]`):
  * **Sisi Kiri (Narasi Filosofis):**
    * H1 Display: *"Jalan Nyaman, <br /><span className="text-[#D90429]">Bebas Tujuan.</span>"*
    * Paragraf proposisi nilai sewa armada eksotis, performa tinggi, dan sedan eksekutif di Bali.
    * Dual Action Buttons: Tombol utama *"Eksplorasi Koleksi KendaraKu"* (`bg-[#D90429]`) + Tombol sekunder *"Tentang KendaraKu"* (`bg-white/5 border-white/20`).
  * **Sisi Kanan (Trip Planner Console):**
    * Panel kaca melayang (`bg-[#141416]/90 border border-white/10 rounded-3xl p-6 sm:p-8 backdrop-blur-2xl shadow-2xl`).
    * Input tanggal native HTML5 `<input type="date">` (Tanggal Ambil Unit & Tanggal Pengembalian) dengan styling `[color-scheme:dark]`.
    * Quick Category Selector: Grid chip mini untuk memfilter kategori instan.
    * Duration Summary Pill: Kalkulasi otomatis estimasi hari sewa dengan aksen teks merah `#D90429`.
    * Tombol Utama *"Cari Unit Tersedia"* yang otomatis melakukan *smooth scroll* ke katalog.

### 5.3 Editorial Showcase Poster (`#showcase`)
* **Panggung:** Panggung interaktif gelap (`bg-[#0B0C0E] border-y border-white/[0.08]`) dengan watermark tipografi arsitektural masif `"KENDARAKU BESPOKE"` (13vw) dan radial depth.
* **3D Revolving Overslide Multi-Card Carousel:**
  * Menampilkan 4 unit mahakarya: Ferrari 458 Italia GT2 (`sc-1`), Bugatti Chiron Sport (`hc-1`), Porsche 911 GT3 RS (`sc-2`), dan Ducati Panigale V4 S (`bk-1`).
  * **Logika Sirkular Offset (`getOffset`):**
    * `diff === 0` (Active): Posisi tengah, `scale-100`, `z-30`, `opacity-100`, bayangan panggung penuh.
    * `diff === 1` (Right): Posisi kanan, `translate-x-[48%]` hingga `translate-x-[64%]`, `scale-[0.84]`, `z-10`, `opacity-45`, `brightness-75`.
    * `diff === -1` (Left): Posisi kiri, `-translate-x-[48%]` hingga `-translate-x-[64%]`, `scale-[0.84]`, `z-10`, `opacity-45`, `brightness-75`.
  * **Floating Glass Stage Controls:** Tombol panah kiri dan kanan (`ChevronLeft` / `ChevronRight`) melayang dengan styling `bg-black/60 text-white backdrop-blur-xl border border-white/20 hover:bg-[#D90429]`.
  * **Active Slide Telemetry HUD:**
    * Lapisan vignette sinematik hitam di bagian bawah.
    * Telemetri terintegrasi langsung pada kanvas: Output Tenaga (`car.hp`), Akselerasi 0-100 (`car.acceleration`), Top Speed (`car.topSpeed`), dan Transmisi.
    * Action Controls Dock: Tombol *"Detail Spesifikasi"* (buka modal) dan tombol *"Sewa Unit"* (tambah ke keranjang).

### 5.4 Fleet Catalog Grid (`#katalog`)
* **Search & Filter Bar:**
  * Category Tabs: Horizontal scroll bar berisikan seluruh tab kategori dengan status aktif berlatar `#D90429`.
  * Live Search Box: Input pencarian dengan ikon `Search` untuk filter nama model atau merk secara instan.
  * API Error Fallback Alert: Banner amber informatif yang memberitahukan transisi otomatis ke data lokal jika koneksi backend tidak tersedia.
* **Vehicle Card Specifications:**
  * Kontainer kartu: `bg-[#141416] border border-white/10 rounded-2xl hover:border-[#D90429]/50 hover:-translate-y-1`.
  * Gambar rasio `16/10` dengan hover zoom ringan (`scale-105`).
  * Floating Badges: Pill kategori di kiri atas dan status ketersediaan di kanan atas (`TERSEDIA` dalam hijau emerald / `DIRESERVASI` dalam kuning amber).
  * Brand monogram & pelat nomor resmi di atas judul kendaraan.
  * Mini Telemetry Chips: Kotak kecil monospaced berlatar `#1C1D21` (HP, Akselerasi, Jumlah Kursi).
  * Footer Kartu: Tarif harian tebal monospaced + Tombol ganda: *"Detail"* dan *"Sewa"*.

### 5.5 Vehicle Detail Modal (`VehicleDetailModal`)
* **Layout:** Dialog tengah layar (`max-w-4xl bg-[#141416] border border-white/15 rounded-3xl`) dengan backdrop blur pekat `bg-black/80 backdrop-blur-md`.
* **Komponen Rincian:**
  * Foto kendaraan resolusi tinggi + Dual Chip Tenaga Puncak & Akselerasi 0-100.
  * Matriks Teknis Pabrikan: Daftar sekat teknis (Mesin, Sasis, Kapasitas, Transmisi).
  * Callout Keuntungan Sewa Berdurasi: Informasi diskon otomatis (sewa $\ge 3$ hari diskon 10%, $\ge 7$ hari diskon 20%).
  * Modal Footer: Tarif harian + Tombol aksi *"Tambah ke Keranjang"* (`bg-[#D90429]`).

### 5.6 Multi-Item Cart Drawer (`MultiItemCartDrawer`)
* **Layout:** Slide-over panel dari sisi kanan layar (`max-w-lg w-full h-full bg-[#141416] border-l border-white/10 shadow-2xl`).
* **Fitur & Mekanisme:**
  * Menampilkan seluruh unit yang dipilih dalam satu keranjang terpadu.
  * **Modifikasi Tanggal Mandiri per Unit:** Setiap kendaraan memiliki date picker ambil dan kembali masing-masing.
  * **Add-On Checkbox List:** Opsi supir Chauffeur VVIP (`Rp 350.000/hari`), perlengkapan balap helm/gear (`Rp 75.000/hari`), dan proteksi Zero-Deductible Waiver (`Rp 250.000/hari`).
  * **Financial Breakdown:**
    * Subtotal tarif dasar harian.
    * Akumulasi add-on.
    * Diskon durasi bertingkat (otomatis terpotong berwarna hijau emerald jika $\ge 3$ hari).
    * Grand Total Transaksi.
    * **Highlight Uang Muka Wajib (DP 30%):** Kotak bergaris tepi merah `#D90429` yang menegaskan nominal DP yang wajib disetorkan di muka.
  * Tombol *"Konfirmasi Pemesanan"* yang memicu alur verifikasi login/pembayaran.

### 5.7 Quick Auth Modal & Gated Booking Interceptor
* **Mekanisme Gated Booking:**
  * Pengguna yang belum login tidak dapat menambahkan unit ke keranjang atau melanjutkan checkout.
  * Sistem mengalihkan pengguna ke `/register` dengan state `{ pendingVehicle: vehicle }` (*Intent Preservation*).
  * Begitu registrasi atau login berhasil, unit tersebut langsung otomatis dimasukkan ke keranjang dan drawer terbuka.
* **QuickAuthModal (Inline Fallback Gate):**
  * Modal dialog verifikasi ringkas jika checkout dibuka: input Nama Lengkap (KTP/SIM), Nomor WhatsApp aktif (format valid 08xx), dan Email.
  * Tautan langsung ke portal penuh: `/login` dan `/register`.

### 5.8 Payment Preview Modal (`PaymentPreviewModal`)
* **Fitur Tagihan & Pembayaran:**
  * Generate otomatis kode reservasi resmi berformat `KK-SP-YYYYMM-XXX`.
  * Rekapitulasi nominal Grand Total dan nominal wajib **DP 30%**.
  * Selector Kanal Pembayaran: BCA Virtual Account (`8271 0812 3456 7890`) atau Mandiri Escrow (`1420 0012 3456 7890`).
  * Drag-and-drop dropzone untuk mengunggah bukti struk transfer (JPG, PNG, PDF maks 5 MB).
  * State Sukses: Tampilan konfirmasi dengan ikon `CheckCircle2` hijau emerald, rekap data pemesan, dan instruksi koordinasi dengan VIP Concierge via WhatsApp.

### 5.9 Services Section (`#layanan`)
* **Brutalist Poster Masthead:**
  * Display raksasa: *"Bukan Sekadar <span className="text-[#D90429]">Kunci.</span>"* dipadukan dengan tipografi serif italic *"sebuah standar pergerakan di setiap kilometer."*.
* **3 Disiplin Layanan Utama:**
  1. **Lepas Kunci (Self-Drive Experience):** Inspeksi 120-titik APM, unlimited coastal drive, 24/7 roadside assistance.
  2. **Chauffeur VVIP Concierge:** Protokol diplomatik, pakta kerahasiaan non-disclosure (NDA), penjemputan khusus gerbang VIP Bandara Ngurah Rai.
  3. **Track Day & Coastal Escapes:** Rute panorama Uluwatu Sunset dan Kintamani Caldera, mobil pendamping mekanik siaga, dokumentasi drone sinematik 4K.
* Sekat partisi bersih antar-layanan menggunakan *hairline dividers* (`divide-white/[0.08]`) tanpa kotak bertingkat.

### 5.10 Heritage Metrics & Operational Telemetry (`#keunggulan`)
* **Interactive Telemetry Cockpit:**
  * Sisi kiri: Kanvas foto sinematik dinamis dengan aksen HUD crosshair target (`+` dan `+`) yang berganti gambar secara dinamis sesuai pilihan.
  * Sisi kanan: Stack protokol interaktif dengan angka telemetri masif (`100%`, `24 / 7`, `DP 30%`) berwarna merah `#D90429`.
  * Tab interaktif untuk memeriksa toleransi mekanis: diagnosa OBD-II (0 error), ketebalan ban OEM (>85%), respon evakuasi darurat flat-bed (<18 menit), dan garansi transparansi uang muka.

### 5.11 How to Rent & Interactive FAQ (`#faq`)
* **Sisi Kiri (Tiga Langkah Menuju Kokpit):**
  * Jalur rel arsitektural vertikal (*architectural timeline rail*) dengan node nomor `01`, `02`, dan `03`.
  * Penjelasan tahap: Seleksi Armada & Durasi, Verifikasi Identitas & DP 30%, serta Serah Terima VVIP di Lokasi (Bandara / Villa).
* **Sisi Kanan (Hairline Accordion FAQ):**
  * Daftar pertanyaan seputar syarat sewa, mekanisme DP 30%, asuransi komprehensif, dan photoshoot komersial.
  * Transisi buka-tutup halus dengan rotasi ikon `ChevronDown` dan aksen warna merah `#D90429` pada pertanyaan yang sedang aktif.
  * Live Concierge Callout Pill: Banner ringkas dengan tombol aksi cepat langsung terhubung ke WhatsApp.

### 5.12 Footer Atelier (`Footer`)
* **Latar:** Deepest Obsidian `#07080A` dengan ambient radial glow merah lembut di bagian atas.
* **VIP Concierge Dispatch Banner:**
  * Kartu panjang melengkung (`bg-gradient-to-r from-[#141416] via-[#101114] to-[#141416] border border-white/[0.1]`) yang memuat callout layanan serah terima langsung di helipad, yacht marina, villa, dan Bandara DPS.
  * Tombol CTA: *"Hubungi Concierge 24/7"* (`bg-[#D90429]`).
* **4 Kolom Arsitektural:**
  1. **Brand & Provenance:** Monogram KendaraKu, micro-badge *BALI ATELIER*, dan ikhtisar standar mekanik.
  2. **Koleksi Pilihan:** Tautan filter cepat ke seri Hyper Car, Sports Car, Executive Sedan, dan Superbike.
  3. **Protokol Layanan:** Tautan ke Lepas Kunci, Chauffeur VVIP, Inspeksi 120-titik, dan Ketentuan DP 30%.
  4. **Atelier & Hub:** Lokasi fisik *Main Atelier* (Jl. Sunset Road No. 88, Seminyak) dan *Airport Concierge* (Kedatangan Internasional DPS).

### 5.13 Global Feedback & Floating WhatsApp
* **Floating WhatsApp Button:** Tombol aksi mengambang di pojok kanan bawah (`bottom-6 right-6 z-30`) berwarna hijau emerald cerah (`bg-emerald-500 hover:bg-emerald-400 hover:scale-110`) dengan bayangan pekat.
* **Global Toast Pill:** Kapsul notifikasi mengambang di tengah bawah layar (`bottom-6 left-1/2 -translate-x-1/2 z-[80]`) berlatar `#141416` dengan border `white/20`, ikon centang merah, dan durasi auto-dismiss 3 detik.

---

## 6. TRANSACTIONAL & BUSINESS RULES ARCHITECTURE

### 6.1 Durasi & Diskon Bertingkat (Duration Discount Tiers)
Perhitungan durasi dihitung dari selisih hari antara tanggal mulai dan selesai:
$$\text{Durasi} = \max\left(1, \left\lfloor\frac{\text{Tanggal Selesai} - \text{Tanggal Mulai}}{86.400.000}\right\rfloor\right)$$

Diskon otomatis diterapkan pada tarif dasar sewa kendaraan (*base rental rate*):
* **Sewa $\ge 3$ Hari:** Diskon 10% dari tarif dasar sewa.
* **Sewa $\ge 7$ Hari:** Diskon 20% dari tarif dasar sewa.
* Add-ons dihitung flat per hari tanpa pemotongan diskon:
$$\text{Addons Total} = \sum (\text{Tarif Add-on per Hari} \times \text{Durasi Hari})$$
$$\text{Grand Total} = \max(0, (\text{Tarif Dasar} \times \text{Durasi}) - \text{Diskon} + \text{Addons Total})$$

### 6.2 Skema Uang Muka DP 30% & Pelunasan 70%
* **Uang Muka Wajib (DP):** $30\%$ dari Grand Total transaksi, dibulatkan ke kelipatan Rupiah terdekat:
$$\text{DP 30\%} = \operatorname{round}(\text{Grand Total} \times 0.3)$$
* **Sisa Pelunasan (70%):** Diselesaikan saat inspeksi fisik dan serah terima kendaraan di lokasi (Bandara Ngurah Rai atau Villa).

### 6.3 Gated Reservation & Intent Preservation Flow
```
User clicks "Sewa Unit" or "Tambah ke Keranjang"
   │
   ├─► user.isLoggedIn === true?
   │     ├─► Yes: Masukkan unit ke state `cart`, buka MultiItemCartDrawer
   │     └─► No:  Simpan unit ke state router `{ pendingVehicle: vehicle }`
   │              Trigger toast notifikasi pendaftaran
   │              Redirect pengguna ke `/register` (atau `/login`)
   │
Setelah registrasi/login berhasil:
   │
   └─► Callback `handleAuthSuccess(userData, pendingVehicle)`:
         ├─► Set user state (`isLoggedIn: true`, nama, kontak)
         ├─► Masukkan `pendingVehicle` otomatis ke dalam keranjang
         └─► Buka `MultiItemCartDrawer` secara otomatis tanpa input ulang
```

---

## 7. MOTION, TRANSITION & INTERACTION GUIDELINES

* **Hover & Micro-Interactions:** Durasi `200ms - 250ms`, kurva bezier alami `cubic-bezier(0.16, 1, 0.3, 1)`.
* **3D Carousel Rotation:** Transisi perpindahan slide menggunakan durasi `700ms` dengan kurva `cubic-bezier(0.16, 1, 0.3, 1)` untuk pergerakan halus bebas sentakan (*zero jitter*).
* **Slide-Over Panel (Cart Drawer):** Masuk dari sisi kanan layar secara proporsional dengan latar belakang gelap kabut (*backdrop blur*).
* **Modal Dialog:** Muncul di tengah viewport dengan transisi skala ringan (`scale-95` ke `scale-100`) dan opacity `150ms`.
* **Interactive Protocol Selector:** Pergantian gambar pada section keunggulan mengusung fade transition dengan durasi `700ms ease-out`.

---

## 8. CODEBASE HARMONY & ARCHITECTURAL DISCIPLINE

Sesuai dengan aturan **Ponytail** dan **Impeccable**:
1. **Reusabilitas Maksimal:** Seluruh komponen visual memanfaatkan utility standar Tailwind CSS v4, ikon Lucide React, dan state native React 19 tanpa library UI pihak ketiga yang membengkakkan bundle.
2. **Native Platform First:** Pemanfaatan elemen native HTML5 seperti `<input type="date">` dengan styling dark mode yang rapi menggantikan plugin datepicker eksternal yang berat.
3. **Graceful Fallback:** Integrasi API Laravel (`/api/categories` & `/api/vehicles`) dirancang agar tidak pernah menyebabkan tampilan *crash* jika server backend sedang tidak aktif.
4. **Accessible Semantics:** Setiap tombol interaktif memiliki `aria-label`, dialog menggunakan `role="dialog"` dan `aria-modal="true"`, serta elemen gambar memiliki atribut `alt` deskriptif.
