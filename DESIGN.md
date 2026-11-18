# DESIGN SYSTEM SPECIFICATION: KENDARAKU
**Document:** DESIGN.md  
**Version:** 4.0.0 (Living Adaptive Foundation — High-End Automotive Atelier, Enterprise Consoles & Multi-Page Transactional System)  
**Target:** Frontend React (React 19 + Tailwind CSS v4 + React Router DOM + Lucide Icons + Laravel REST API)  
**Status:** Active Production Design System & Foundation Guide  
**Governance Alignment:** [AGENTS.md](./AGENTS.md) (Kluster 1: `ponytail`, `superpowers`; Kluster 4: `impeccable`, `ui-ux-pro-max`, `a11y-standards`, `i18n-locale`)

---

## 🏛️ 1. ADAPTIVE DESIGN FOUNDATION & ART DIRECTION

KendaraKu dibangun dengan filosofi visual **Dark Luxury Minimalism** dipadukan dengan **Kinetic Automotive Atelier (Bali Atelier)**. Desain ini dirancang khusus untuk memproyeksikan wibawa, presisi mekanis berstandar pabrikan (OEM/APM), dan kenyamanan eksklusif di Pulau Dewata.

### 1.1 Fondasi Adaptif & Kebebasan Eksplorasi Kreatif (*Living Foundation Principle*)
Sistem desain ini dirancang sebagai **fondasi yang kokoh sekaligus adaptif (*living adaptive foundation*)**, bukan kurungan kaku yang membatasi inovasi.  
* **Kebebasan Eksplorasi Fitur Baru:** Pengembang dan desainer memiliki kebebasan penuh untuk mengeksplorasi tata letak baru (*bespoke views*), pola interaksi mikro yang segar, dan komponen kreatif saat membangun fitur baru di masa depan.
* **Ritme Desain yang Tetap Terjaga:** Seluruh eksplorasi kreatif wajib berakar dan selaras dengan ritme desain dasar KendaraKu:
  1. Kontinuitas kanvas *deep obsidian* (`#0B0C0E` base, `#141416` surface, `#07080A` depth).
  2. Aksen *brand racing crimson* (`#D90429` / `#B00320`).
  3. Hierarki tipografi terkurasi (*Syne* + *Space Grotesk* + *Plus Jakarta Sans* + *Instrument Serif*).
  4. Sekat partisi *hairline borders* (`border-white/[0.08]` hingga `border-white/[0.12]`) dan penolakan terhadap penumpukan kotak (*anti-card-in-card syndrome*).
  5. Kepatuhan mutlak terhadap aturan tata kelola di [`AGENTS.md`](./AGENTS.md) (`impeccable` & `ponytail`): tanpa *AI slop*, tanpa gradien ungu generik, kontras tinggi WCAG AA, dan nol ketergantungan library UI eksternal yang membengkakkan bundle.

### 1.2 Surface Mode Awareness (Impeccable UI Framework)
Antarmuka KendaraKu secara cerdas membedakan dua mode permukaan visual:
* **Mode Persuade (Landing Page, Editorial Showcase, Hero, Services):**  
  Menonjolkan tipografi headline raksasa, panggung 3D Revolving Overslide Carousel dengan kedalaman perspektif, ambient radial glow sinematik, dan narasi editorial gaya hidup mewah.
* **Mode Operate (Katalog, Dashboard Pelanggan, Konsol Admin, Formulir Auth, Drawer Keranjang, Modal Inspeksi):**  
  Mengedepankan densitas data yang tinggi, efisiensi navigasi, kontrol formulir yang presisi, kontrol kalender native, kalkulasi harga instan, dan alur konfirmasi transaksi tanpa distraksi.

### 1.3 Unified Deep Obsidian Continuity & Anti-Card Syndrome
* **Latar Gelap Murni (Zero Muddy Grays):** Seluruh kanvas utama menggunakan latar *deep obsidian* (`#0B0C0E`), dengan transisi halus ke `#141416` pada kartu operasional dan `#07080A` pada area footer.
* **Intentional Breathing Space:** Menolak keras sindrom tumpukan kotak di dalam kotak (*claustrophobic card-inside-card syndrome*). Pemisahan zona konten mengandalkan proporsi *whitespace* yang lapang, sekat partisi *hairline borders*, dan kontras tipografi berbobot tinggi.

### 1.4 Cockpit Telemetry & Industrial Accents
Detail visual mengadopsi instrumen kokpit balap: indikator telemetri monospaced (`font-telemetry`), metrik HUD digital, pembatas pelat nomor resmi (`DK`), chip performa teknis (HP, 0-100 km/h, Top Speed), dan material kaca tembus pandang (*sculpted dark glassmorphism* `backdrop-blur-2xl`).

### 1.5 Gated Booking Flow with Intent Preservation
Sistem transaksi komersial terlindungi dengan aturan ketat: pemesanan dan checkout unit hanya dapat dilakukan oleh pengguna yang telah terautentikasi (`user.isLoggedIn`). Jika pengguna belum login, sistem secara cerdas mengalihkan ke `/register` atau `/login` dengan membawa payload unit yang diinginkan (`pendingVehicle`), sehingga reservasi otomatis berlanjut begitu akun terverifikasi.

---

## 💎 2. BRAND IDENTITY & UNIFIED VECTOR LOGO

Identitas visual KendaraKu distandardkan menggunakan aset vektor resmi yang tersimpan di direktori publik:
**`/KendaraKu Logo SVG.svg`** (`frontend/public/KendaraKu Logo SVG.svg`).

```
[ EMBLEM VEKTOR RESMI ]  +  [ KENDARA<span text-[#D90429]>KU</span> ]
(/KendaraKu Logo SVG.svg)     [ BALI ATELIER (Space Grotesk 8.5px)  ]
```

### 2.1 Spesifikasi Teknis Logo
* **Aset Sumber:** File SVG vektor murni dengan *aspect ratio* bujur sangkar presisi (`viewBox="0 0 3061.5 3061.5"`).
* **Rendering Rule:** Wajib menggunakan elemen native `<img>` dengan `object-contain` untuk memastikan proporsi lambang tidak terdistorsi:
  ```jsx
  <img
    src="/KendaraKu Logo SVG.svg"
    alt="KendaraKu Logo"
    className="h-8 w-8 object-contain transition-transform duration-300 group-hover:scale-105"
  />
  ```
* **Skala Ukuran Standar Antar-Halaman:**
  * `h-7 w-auto` (28px): Sidebar Navigasi Kiri pada Portal Pelanggan (`CustomerDashboard.jsx`).
  * `h-8 w-8` (32px): Floating Navbar (`App.jsx`), Header Konsol Admin (`AdminDashboard.jsx`), Top Atelier Header pada Halaman Masuk (`LoginPage.jsx`) dan Halaman Registrasi (`RegisterPage.jsx`).
  * `h-9 w-9` (36px): Footer Utama Brand & Provenance (`App.jsx`).
* **Favicon Browser Tab:** Terhubung langsung pada `<link rel="icon" type="image/svg+xml" href="/KendaraKu Logo SVG.svg" />` di `frontend/index.html`.
* **Typographic Lockup:** Dipadukan dengan tipografi display:
  * Teks Utama: `font-display font-black tracking-tight text-[#F5F5F7]` dengan aksen merah `"KENDARA"<span className="text-[#D90429]">"KU"</span>`.
  * Micro-Tracking: `font-mono text-[8.5px] tracking-[0.25em] text-[#9DA1AD] uppercase` bertuliskan `"BALI ATELIER"`.

---

## 🎨 3. COLOR PALETTE & DESIGN TOKENS

Semua warna dirancang untuk memenuhi dan melampaui rasio kontras **WCAG AA (minimum 4.5:1 untuk teks normal dan 3:1 untuk teks besar/elemen UI)** pada latar gelap.

### 3.1 Core Surface Tokens
| Token Name | Hex Code / RGBA | Tailwind Utility Class | Karakter & Penggunaan |
| :--- | :--- | :--- | :--- |
| `surface-canvas` | `#0B0C0E` | `bg-[#0B0C0E]` | Latar belakang global kanvas utama, hero, dashboard, dan halaman login/register |
| `surface-card` | `#141416` | `bg-[#141416]` | Permukaan kartu armada, modal inspeksi, drawer keranjang, dan panel operasional admin |
| `surface-footer` | `#07080A` | `bg-[#07080A]` | Latar terdalam penutup halaman pada footer atelier |
| `surface-glass` | `rgba(11, 12, 14, 0.65)` | `bg-[#0B0C0E]/65 backdrop-blur-2xl` | Floating capsule navbar, filter dock, dan overlay status |
| `surface-subtle` | `#1C1D21` | `bg-[#1C1D21]` | Hover states, pill badges, input borders, scrollbar thumb, dan chip telemetri mini |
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

### 3.2 Multi-Sensory WCAG 2.2 AA Status Badges
Dalam mematuhi standar aksesibilitas non-diskriminasi warna (`a11y-standards`), seluruh badge status di aplikasi **WAJIB memadukan tiga elemen:** (1) Warna latar transparan dengan border senada, (2) Ikon pendamping yang representatif, dan (3) Teks label yang eksplisit.

| Status Sistem | Ikon Lucide | Tailwind Utility Classes | Label Teks Standar | Penggunaan |
| :--- | :---: | :--- | :--- | :--- |
| **Available / Verified / Approved** | `CheckCircle2` / `Check` | `text-emerald-400 bg-emerald-500/10 border-emerald-500/20` | `TERSEDIA` / `Terverifikasi` / `Disetujui` | Unit siap disewa, identitas KYC lolos kurasi, pembayaran terverifikasi |
| **Pending / In Review / Reserved** | `Clock3` / `AlertCircle` | `text-amber-400 bg-amber-500/10 border-amber-500/20` | `DIRESERVASI` / `Menunggu Verifikasi` | Unit dipesan pengguna lain, mutasi bank menunggu verifikasi admin |
| **Active / In Use** | `CarFront` | `text-cyan-400 bg-cyan-500/10 border-cyan-500/20` | `Sedang Disewa` / `Aktif` | Kendaraan telah serah terima dan sedang digunakan di jalan |
| **Returned / Inspection** | `ArrowRight` / `RotateCcw` | `text-indigo-400 bg-indigo-500/10 border-indigo-500/20` | `Dikembalikan` / `Inspeksi Selesai` | Kendaraan kembali ke pool atelier, pemeriksaan fisik & deposit |
| **Rejected / Cancelled** | `X` / `AlertCircle` | `text-[#D90429] bg-[#D90429]/10 border-[#D90429]/20` | `Ditolak` / `Dibatalkan` | Pembayaran tidak valid, penyewaan dibatalkan pengguna/admin |

---

## 🔤 4. TYPOGRAPHY SYSTEM

Mengimplementasikan hierarki tipografi 4-tier berkarakter kuat tanpa ketergantungan pada font default generik:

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
  Keterbacaan optimal untuk paragraf deskripsi armada, formulir input, ringkasan transaksi, tabel admin, dan FAQ accordion.

### 4.1 Typographic Hierarchy Scale Matrix
| Level Hierarki | Font Family | Rentang Ukuran & Leading | Tailwind Utility Classes | Penerapan Utama |
| :--- | :--- | :--- | :--- | :--- |
| **Watermark Ghost** | Syne | `text-[13vw]` / Leading tight | `font-display font-black uppercase text-white/[0.02]` | Latar belakang panggung showcase |
| **Hero Title (H1)** | Syne | `text-4xl` - `text-7xl` / `1.05` | `font-display font-black tracking-tight text-[#F5F5F7]` | Headline utama beranda |
| **Section Masthead (H2)**| Syne | `text-3xl` - `text-6xl` / `1.04` | `font-display font-black tracking-tight text-[#F5F5F7]` | Header section showcase, katalog, FAQ |
| **Editorial Italic Accent**| Instrument Serif | `text-2xl` - `text-5xl` | `font-editorial italic font-normal text-white/45` | Sub-tajuk puitis section layanan |
| **Card / Modal Title (H3)**| Syne | `text-lg` - `text-2xl` | `font-display font-bold text-[#F5F5F7]` | Nama unit armada dan judul modal dialog |
| **Price & Telemetry Hero**| Space Grotesk | `text-base` - `text-3xl` | `font-telemetry font-black text-white` | Nominal tarif harian, total invoice, dan DP 30% |
| **Technical Label & Meta**| Space Grotesk | `text-[9.5px]` - `text-xs` | `font-mono uppercase tracking-widest text-[#9DA1AD]` | Label spesifikasi OEM, durasi, plat DK |
| **Body Paragraph** | Plus Jakarta Sans | `text-xs` - `text-sm` / `1.6` | `font-sans text-[#9DA1AD] leading-relaxed` | Penjelasan layanan, FAQ, kebijakan sewa |

---

## 🗺️ 5. MULTI-PAGE APPLICATION ARCHITECTURE & ROUTING

Aplikasi KendaraKu mengadopsi arsitektur multi-halaman berbasis React Router v7 dengan pembagian peran yang ketat:

```
[ PENGUNJUNG PUBLIK ] ──► / (Landing Page & Fleet Atelier: App.jsx)
        │
        ├─► Belum Punya Akun ──► /register (RegisterPage.jsx: Multipart KYC Dropper)
        ├─► Sudah Punya Akun ──► /login (LoginPage.jsx: Split-Canvas Auth)
        │
[ PENGGUNA TERAUTENTIKASI ]
        │
        ├─► Role: 'customer' ──► /dashboard (CustomerDashboard.jsx: Ledger, Fleet, Overview)
        └─► Role: 'admin'    ──► /admin atau /admin/dashboard (AdminDashboard.jsx: Ops Console)
```

### 5.1 Route Registry
| Path URL | Komponen Halaman | Surface Mode | Deskripsi & Hak Akses |
| :--- | :--- | :--- | :--- |
| `/` | `App.jsx` | Persuade & Operate | Beranda publik, panggung 3D carousel, katalog armada, trip planner, drawer keranjang, dan checkout |
| `/login` | `LoginPage.jsx` | Split-Canvas (Persuade/Operate) | Portal masuk anggota & administrator dengan kredensial cepat demo |
| `/register` | `RegisterPage.jsx` | Split-Canvas (Persuade/Operate) | Pendaftaran anggota baru dengan upload e-KTP validasi multipart |
| `/dashboard` | `CustomerDashboard.jsx` | Operate | Portal privat pelanggan: manajemen reservasi, katalog mandiri, profil, dan unggah ulang bukti |
| `/admin` | `AdminDashboard.jsx` | Operate | Konsol operasional enterprise: verifikasi pembayaran, approval mutasi, pengembalian, dan CRUD armada |

### 5.2 Role Guard & Session Discipline
* **Customer Guard:** Jika user dengan role `admin` mencoba mengakses `/dashboard`, sistem secara otomatis mengalihkannya ke `/admin`.
* **Admin Guard:** Jika user non-admin atau pengunjung anonim mencoba mengakses `/admin`, sistem menampilkan *Access Guard View* dengan opsi login administrator atau tombol kembali ke beranda.
* **Storage Parity:** Sesi disimpan secara aman di `localStorage` melalui key `kendaraku_token` (Sanctum Bearer) dan `kendaraku_user` (JSON metadata profil).

---

## 🚀 6. COMPONENT BLUEPRINTS — PUBLIC LANDING (App.jsx)

### 6.1 Floating Capsule Navbar (`FloatingNavbar`)
* **Layout:** Menempel di bagian atas layar (*sticky top-5 z-40*), berpusat horizontal (`max-w-6xl mx-auto px-4 sm:px-6`).
* **Surface Styling:** `bg-[#0B0C0E]/65 backdrop-blur-2xl backdrop-saturate-150 border border-white/[0.12] rounded-full h-14 shadow-[0_16px_40px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.18)]`.
* **Elemen Navigasi:**
  * **Brand Monogram:** Elemen `<img src="/KendaraKu Logo SVG.svg" className="h-8 w-8 object-contain" />` + teks `"KENDARA"<span text-[#D90429]>"KU"</span>` dan subtitle `"BALI ATELIER"`.
  * **Desktop Anchor Links:** Tautan halus ke `#showcase`, `#katalog`, `#layanan`, `#keunggulan`, dan `#faq` dengan efek dot indicator merah.
  * **Cart Trigger Pill:** Tombol pill transparan dengan ikon `CarFront` merah + badge counter dinamis berlatar merah `#D90429`.
  * **Auth Multi-State:**
    * *Unauthenticated:* Tombol pill *"Masuk"* (`/login`) dan *"Daftar"* (`/register`) berlatar merah `#D90429`.
    * *Authenticated:* Pill status emerald `bg-emerald-500/10 text-emerald-300 border-emerald-500/30` menampilkan nama pengguna + tautan langsung ke `/dashboard`.

### 6.2 Hero Section (`#hero`) & Trip Planner Console
* **Background:** Obsidian `#0B0C0E` dengan aksen dual *radial ambient glow* (`ellipse_at_70%_20%` warna merah `#D90429` 14% opacity dan `ellipse_at_20%_80%` warna crimson `#8D0801` 10% opacity).
* **Asymmetric Split Grid:**
  * Sisi Kiri (Narasi Filosofis): H1 Display *"Jalan Nyaman, Bebas Tujuan"* + Tombol Aksi *"Eksplorasi Koleksi"* & *"Tentang KendaraKu"*.
  * Sisi Kanan (Trip Planner Console): Panel kaca melayang (`bg-[#141416]/90 border border-white/10 rounded-3xl p-6 sm:p-8 backdrop-blur-2xl shadow-2xl`), input tanggal native HTML5 `<input type="date">` berfitur `[color-scheme:dark]`, quick category selector chips, durasi sewa kalkulasi otomatis, dan tombol scroll langsung ke katalog.

### 6.3 3D Revolving Overslide Carousel (`#showcase`)
* **Watermark Ghost:** Huruf raksasa `"KENDARAKU BESPOKE"` (13vw) berlatar gelap pekat.
* **3D Multi-Card Stage:** Menampilkan unit apex (Ferrari 458 Italia GT2, Bugatti Chiron Sport, Porsche 911 GT3 RS, Ducati Panigale V4 S).
* **Logika Transformasi Sirkular:**
  * Active (`diff === 0`): `scale-100 z-30 opacity-100` dengan vignette hitam sinematik.
  * Right (`diff === 1`): `translate-x-[56%] scale-[0.84] z-10 opacity-45 brightness-75`.
  * Left (`diff === -1`): `-translate-x-[56%] scale-[0.84] z-10 opacity-45 brightness-75`.
* **Integrated Telemetry HUD:** Panel data langsung pada kanvas slide: HP, Akselerasi 0-100 km/h, Top Speed, dan Transmisi + Tombol *"Detail Spesifikasi"* & *"Sewa Unit"*.

### 6.4 Fleet Catalog Grid (`#katalog`)
* **Category Tabs Dock:** Scroll bar horizontal dengan status tab aktif berlatar `#D90429`.
* **Live Instant Search:** Input pencarian dengan ikon `Search` untuk filter nama model atau merk secara instan tanpa reload.
* **Vehicle Card Specifications:**
  * Kontainer: `bg-[#141416] border border-white/10 rounded-2xl hover:border-[#D90429]/50 hover:-translate-y-1 transition duration-300`.
  * Gambar rasio 16/10 dengan efek hover zoom halus (`scale-105`).
  * Floating Badges: Pill kategori di kiri atas dan status ketersediaan di kanan atas (`TERSEDIA` emerald / `DIRESERVASI` amber).
  * Mini Telemetry Chips: Kotak kecil monospaced berlatar `#1C1D21` (HP, Akselerasi, Jumlah Kursi).
  * Card Footer: Tarif harian tebal monospaced + Tombol ganda: *"Detail"* dan *"Sewa"*.

### 6.5 Multi-Item Cart Drawer & Payment Modal
* **MultiItemCartDrawer:** Slide-over panel sisi kanan (`max-w-lg w-full bg-[#141416] border-l border-white/10 shadow-2xl`), modifikasi tanggal mandiri per unit, daftar add-on opsional (Chauffeur VVIP, Gear Balap, Zero-Deductible Damage Waiver), kalkulasi diskon otomatis $\ge 3$ hari (10%) dan $\ge 7$ hari (20%), serta highlight wajib uang muka **DP 30%**.
* **PaymentPreviewModal:** Dialog modal pembayaran dengan generator kode reservasi `KK-SP-YYYYMM-XXX`, nomor rekening BCA Virtual Account & Bank Mandiri Escrow, dropzone upload bukti transfer, dan status konfirmasi VIP Concierge.

---

## 🛡️ 7. COMPONENT BLUEPRINTS — CUSTOMER PORTAL (CustomerDashboard.jsx)

Portal pelanggan dirancang sebagai kokpit pribadi mewah (*personal atelier console*) dengan Surface Mode: **Operate**.

### 7.1 Atelier Left Navigation Rail
* **Struktur:** Menetap di sisi kiri layar pada desktop (`w-20 bg-[#0B0C0E] border-r border-white/10 py-6 flex flex-col items-center justify-between`).
* **Logo Header:** `<Link to="/"><img src="/KendaraKu Logo SVG.svg" className="h-7 w-auto object-contain" /></Link>`.
* **Navigasi Ikon Vertikal:**
  * Tombol 1: *Dashboard Overview* (`LayoutDashboard`).
  * Tombol 2: *Koleksi Armada* (`CarFront`).
  * Tombol 3: *Riwayat Reservasi* (`Clock3`).
  * Efek Hover: Tooltip melayang aksen hitam kaca dengan panah penunjuk halus.
* **User Avatar Dock:** Bulatan avatar pengguna dengan popover melayang saat di-hover: menampilkan nama lengkap, alamat email, status KYC, dan tombol aksi *"Keluar / Logout"*.

### 7.2 View 1: In-Dashboard Fleet Catalog
* Memungkinkan pelanggan menyewa unit tambahan langsung dari dalam dashboard tanpa perlu kembali ke landing page publik.
* Dilengkapi live search bar dan category selector pills.
* Setiap kartu armada memiliki tombol *"Sewa Langsung"* yang memicu `DirectReservationModal`.

### 7.3 View 2: Dedicated Reservation Ledger
* Tabel densitas tinggi yang mencatat seluruh mutasi dan riwayat reservasi pelanggan.
* **Kolom Informasi:**
  * Kode Reservasi (`font-mono text-xs text-[#F5F5F7]`).
  * Detail Kendaraan (Thumbnail foto, nama mobil/motor, pelat nomor DK).
  * Jadwal Sewa (Rentang tanggal, durasi hari).
  * Nilai Kontrak (Total sewa, DP 30% yang disetor, sisa pelunasan saat serah terima).
  * Status Multi-Sensori: Badge dengan ikon dan warna sesuai standar Section 3.2.
  * Aksi Operasional: Tombol *"Detail Dossier"* dan tombol *"Batalkan"* (jika status masih pending).

### 7.4 View 3: Dashboard Overview & Hero Active Vehicle Countdown
* **Executive Metrics Cards:** 3 kartu ringkasan di bagian atas (Total Sewa Selesai, Unit Aktif Berjalan, Estimasi Sisa Tagihan).
* **Hero Active Vehicle Spotlight:**
  * Menampilkan unit kendaraan yang saat ini sedang aktif disewa oleh pelanggan dalam format kartu besar sinematik.
  * Dilengkapi countdown durasi sewa, tanggal serah terima, dan kontak langsung WhatsApp mekanik siaga 24/7.
* **Quick Ledger Snippet:** Tabel ringkas 3 transaksi terakhir dengan tombol shortcut menuju Ledger penuh.

### 7.5 Specialized Modal Blueprints
* **Fleet Specification Modal:** Dialog detail spesifikasi mesin, galeri foto, tarif harian, dan tautan booking instan WhatsApp VIP Concierge.
* **Official Reservation Dossier & Invoice Modal:** Dialog faktur resmi yang membedah rincian biaya dasar, add-ons, potongan diskon, catatan penolakan mutasi (jika ada), ID transaksi, dan tombol aksi pembatalan sewa.
* **Modal Unggah Ulang Bukti Transfer:** Dropzone khusus yang muncul jika admin menolak bukti transfer sebelumnya, memungkinkan pelanggan mengunggah struk baru tanpa membuat ulang reservasi dari awal.

---

## ⚙️ 8. COMPONENT BLUEPRINTS — ADMIN OPERATIONS CONSOLE (AdminDashboard.jsx)

Konsol operasional terpadu tingkat enterprise untuk Administrator KendaraKu.

### 8.1 Sticky Operations Header & Synchronization Controller
* **Sticky Header:** `bg-[#0B0C0E]/90 backdrop-blur-xl border-b border-white/10 px-6 py-4`.
* **Brand Lockup:** `<img src="/KendaraKu Logo SVG.svg" className="h-8 w-8" />` + `KENDARAKU ADMIN`.
* **Sync Button:** Tombol aksi cepat dengan ikon `RefreshCw` yang berputar (*animate-spin*) saat sinkronisasi data real-time dengan backend Laravel berjalan.
* **Admin Profile Badge:** Indikator administrator aktif dengan opsi satu klik keluar sesi.

### 8.2 Top Metric Indicator Bar (KPI Executive Cards)
4 kartu metrik utama di bagian atas konsol:
1. **Total Omset Diterima:** Total akumulasi pembayaran terverifikasi dalam format Rupiah ringkas (`Rp 15jt`, `Rp 850rb`).
2. **Sewa Aktif Berjalan:** Jumlah unit kendaraan yang sedang mengaspal di jalan.
3. **Verifikasi Pending:** Badge peringatan merah/kuning jika ada mutasi bukti transfer yang membutuhkan verifikasi admin.
4. **Tingkat Utilisasi Armada:** Persentase armada yang sedang tersewa dibandingkan total inventaris.

### 8.3 Native SVG Visual Analytics (Zero Dependency)
Sesuai prinsip `ponytail` (nol library chart pihak ketiga):
* **7-Day Revenue Area Chart Canvas:**
  * Tag `<svg viewBox="0 0 700 300" className="w-full h-full">`.
  * Gradients: `revenueAreaGrad` (Crimson `#D90429` 32% opacity ke 0% transparan) dan `revenueLineGrad` (`#EF233C` ke `#D90429`).
  * Hover Telemetry Tooltip: Menampilkan tanggal dan angka pendapatan harian saat kursor diarahkan ke titik grafik.
* **Fleet Utilization Radial Donut Chart Gauge:**
  * Tag `<svg viewBox="0 0 200 200" className="-rotate-90">`.
  * Menggambar busur lingkaran (*stroke-dasharray*) dinamis: Busur Emerald (Armada Siap Jalan), Busur Amber (Armada Direservasi/Aktif), dan Busur Abu-Abu (Armada Perawatan).

### 8.4 Lima Tab Operasional Utama
1. **Tab 1: Overview:** Ringkasan KPI, Area Chart Omset 7 Hari, dan Radial Donut Gauge Utilisasi Armada.
2. **Tab 2: Verifikasi Pembayaran:** Antrian mutasi pembayaran pelanggan. Dilengkapi Lightbox Struk Transfer (mendukung gambar JPG/PNG dan file PDF), tombol aksi *"Setujui Pembayaran"*, dan tombol *"Tolak Pembayaran"* (dengan input alasan penolakan).
3. **Tab 3: Monitor Sewa & Penjemputan:** Daftar seluruh transaksi sewa aktif dengan alur transisi status resmi (*Booked* $\to$ *Active* $\to$ *Returned* $\to$ *Completed*).
4. **Tab 4: Pengembalian & Status Fisik:** Form inspeksi pengembalian unit: pencatatan kilometer odometer, kondisi bahan bakar, denda keterlambatan / kerusakan fisik, dan rilis deposit jaminan.
5. **Tab 5: Inventaris Master Armada (Fleet CRUD):** Manajemen katalog kendaraan: tambah unit baru, edit tarif/spesifikasi, ubah status ketersediaan, dan hapus unit armada.

---

## 🔐 9. COMPONENT BLUEPRINTS — SPLIT-CANVAS AUTHENTICATION (LoginPage & RegisterPage)

Antarmuka autentikasi berstandar editorial luxury otomotif yang mengusung tata letak *Split-Canvas*:

```
┌───────────────────────────────────────────────┬───────────────────────────────────────────────┐
│              SISI KIRI (PERSUADE)             │              SISI KANAN (OPERATE)             │
│  - Bugatti Chiron Sport Artwork (Vignette)    │  - Top Atelier Header (/KendaraKu Logo)       │
│  - Ambient Crimson Radial Glow                │  - High-Density Form Console                  │
│  - Telemetry Tags (ShieldCheck / Concierge)   │  - Float Labels & Accessible Input Fields     │
│  - Nilai Eksklusivitas Anggota Atelier        │  - Multipart e-KTP Dropper Zone (Register)    │
│                                               │  - Quick Demo Credentials Cards               │
└───────────────────────────────────────────────┴───────────────────────────────────────────────┘
```

### 9.1 Sisi Kiri: Editorial Showcase Visual (Persuade Mode)
* Kontainer panggung sinematik (`lg:col-span-6 xl:col-span-7 bg-[#141416] border border-white/[0.08] rounded-3xl p-8 xl:p-10 relative overflow-hidden`).
* Aksen dual ambient glow: `#D90429`/15 di kiri atas dan `#8D0801`/20 di kanan bawah.
* Background Artwork Bugatti Chiron Sport beresolusi tinggi dengan vignette gradien hitam pekat.
* Top Tag Telemetry: Badge kapsul berlatar kaca hitam buram dengan ikon `ShieldCheck` merah bertuliskan *"ENCRYPTED TRANSACTION GUARANTEE"*.
* Editorial Manifesto: Tajuk display Syne *"KENDARAAN EKSOTIK. PRIVILESE MUTLAK."* dipadukan dengan poin keunggulan anggota (inspeksi APM 120-titik, asuransi komprehensif, serah terima helipad/villa).

### 9.2 Sisi Kanan: High-Density Form Console (Operate Mode)
* Kontainer formulir ramping berlatar `#0B0C0E` dengan padding lapang.
* **Top Atelier Header:**
  * Logo SVG resmi `/KendaraKu Logo SVG.svg` (`h-8 w-8`) + Typographic lockup `KENDARAKU BALI ATELIER`.
  * Tombol navigasi balik berlatar kapsul transparan: *"Kembali ke Beranda"*.
* **Formulir Fields & Float Labels:**
  * Input text, email, dan password berlatar `#0B0C0E` dengan border `white/10` dan focus ring merah `#D90429`.
  * Tombol toggle intip kata sandi (`Eye` / `EyeOff`) yang dapat diakses dengan keyboard.
* **Kartu Demo Cepat (Quick Demo Credentials):**
  * Opsi satu klik untuk memasang kredensial uji coba:
    * Akun Administrator: `admin@kendaraku.com` / `password123`.
    * Akun Pelanggan VVIP: `customer@kendaraku.com` / `password123`.

### 9.3 Multipart e-KTP Dropper Zone (`RegisterPage.jsx`)
* Mengumpulkan berkas identitas resmi sesuai kepatuhan hukum persewaan kendaraan bermotor di Indonesia.
* **Area Dropzone:** Kotak putus-putus (`border-dashed border-white/20 bg-white/[0.02] rounded-2xl p-6 text-center hover:border-[#D90429]/50 transition`).
* **Validasi Berkas:** Format JPG, JPEG, PNG dengan batasan ukuran maksimal 5 MB.
* **Live Preview Lightbox:** Begitu berkas dipilih, preview foto KTP muncul seketika lengkap dengan nama berkas, ukuran, dan tombol tong sampah (`Trash2`) merah untuk mereset/mengganti foto.

---

## 📐 10. TRANSACTIONAL & BUSINESS RULES ARCHITECTURE

### 10.1 Durasi & Diskon Bertingkat (Duration Discount Tiers)
Perhitungan durasi dihitung dari selisih hari kalender antara tanggal mulai dan selesai:
$$\text{Durasi Hari} = \max\left(1, \left\lfloor\frac{\text{Tanggal Selesai} - \text{Tanggal Mulai}}{86.400.000}\right\rfloor\right)$$

Diskon otomatis diterapkan pada tarif dasar sewa kendaraan (*base rental rate*):
* **Sewa $\ge 3$ Hari:** Diskon 10% dari tarif dasar sewa.
* **Sewa $\ge 7$ Hari:** Diskon 20% dari tarif dasar sewa.
* Add-ons dihitung flat per hari tanpa pemotongan diskon:
$$\text{Addons Total} = \sum (\text{Tarif Add-on per Hari} \times \text{Durasi Hari})$$
$$\text{Grand Total} = \max(0, (\text{Tarif Dasar} \times \text{Durasi}) - \text{Diskon} + \text{Addons Total})$$

### 10.2 Skema Uang Muka DP 30% & Pelunasan 70%
* **Uang Muka Wajib (DP):** $30\%$ dari Grand Total transaksi, dibulatkan ke kelipatan Rupiah terdekat:
$$\text{DP 30\%} = \operatorname{round}(\text{Grand Total} \times 0.3)$$
* **Sisa Pelunasan (70%):** Diselesaikan saat inspeksi fisik dan serah terima kendaraan di lokasi (Bandara Ngurah Rai atau Villa).

### 10.3 State Transition Matrix (Rental Lifecycle FSM)
Mengikuti pedoman keandalan state machine pada skill `fsm-rental`:
```
[ DRAFT / CHECKOUT ]
        │
        ▼ (Submit order + upload bukti DP 30%)
[ PENDING ] ── (Admin tolak transfer / batas waktu habis) ──► [ CANCELLED ]
        │
        ▼ (Admin setujui transfer)
[ BOOKED (Confirmed) ] ── (Pelanggan batalkan sebelum H-1) ──► [ CANCELLED ]
        │
        ▼ (Serah terima fisik di bandara/villa + catat Odometer & BBM)
[ ACTIVE (In Use) ]
        │
        ▼ (Unit kembali ke pool + inspeksi kelayakan fisik)
[ RETURNED ]
        │
        ▼ (Admin tutup invoice + rilis deposit jaminan)
[ COMPLETED ]
```

---

## ⚡ 11. MOTION, ACCESSIBILITY & ARCHITECTURAL DISCIPLINE

### 11.1 Motion, Micro-Interactions & Transitions
* **Hover & Micro-Interactions:** Durasi `200ms - 250ms`, kurva bezier alami `cubic-bezier(0.16, 1, 0.3, 1)`.
* **3D Carousel Rotation:** Transisi perpindahan slide menggunakan durasi `700ms` dengan kurva `cubic-bezier(0.16, 1, 0.3, 1)` untuk pergerakan halus bebas sentakan (*zero jitter*).
* **Slide-Over Panel (Cart Drawer):** Masuk dari sisi kanan layar secara proporsional dengan latar belakang gelap kabut (*backdrop blur*).
* **Modal Dialog:** Muncul di tengah viewport dengan transisi skala ringan (`scale-95` ke `scale-100`) dan opacity `150ms`.

### 11.2 WCAG 2.2 AA Accessibility Mandates
* **Keyboard Focus Rings:** Dilarang menggunakan `outline-none` tanpa pengganti. Seluruh elemen interaktif wajib menyertakan ring fokus kontras tinggi:
  `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D90429] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B0C0E]`.
* **Accessible Dialog Semantics:** Seluruh modal dialog wajib memiliki `role="dialog"`, `aria-modal="true"`, dan `aria-label` / `aria-labelledby`.
* **Alternative Text:** Seluruh tag `<img>` wajib memiliki atribut `alt` deskriptif (misal: `alt="KendaraKu Logo"`, `alt="Foto e-KTP Pemohon"`).

### 11.3 Codebase Harmony & Minimalist Discipline (Ponytail + Impeccable)
1. **Reusabilitas Maksimal Tanpa Bloat UI:** Seluruh komponen visual memanfaatkan utility standar Tailwind CSS v4, ikon Lucide React, dan state native React 19 tanpa library UI pihak ketiga yang membengkakkan bundle.
2. **Native Platform First:** Pemanfaatan elemen native HTML5 seperti `<input type="date">` dengan styling dark mode `[color-scheme:dark]` menggantikan plugin datepicker eksternal yang berat.
3. **Graceful Fallback:** Integrasi API Laravel (`/api/categories`, `/api/vehicles`, `/api/rentals`) dirancang agar tidak pernah menyebabkan tampilan *crash* jika server backend sedang tidak aktif.
4. **Clean Code Annotations:** Setiap komponen dan fungsi wajib mematuhi standar komentar Section 2.2 [`Panduan-Pengembangan-Tim.md`](./Panduan-Pengembangan-Tim.md) (Fungsi, Tujuan, Logika).
