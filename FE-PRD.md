# PRODUCT REQUIREMENTS DOCUMENT (PRD)
**Project Name:** KendaraKu — High-End Automotive Rental & Single-Page Editorial Platform  
**Target File:** `frontend/src/App.jsx`  
**Tech Stack:** React 19 (Vite), Tailwind CSS v4 (`@tailwindcss/vite`), Lucide React (Icons)  
**Document Version:** 1.0.0 (Enterprise Single-Page Spec)  
**Document ID:** FE-PRD.md  

---

## 1. EXECUTIVE SUMMARY & OBJECTIVES

### 1.1 Product Vision
**KendaraKu** adalah aplikasi web *Single-Page Application* (SPA) rental otomotif mewah dan berperforma tinggi di Bali. Aplikasi ini menggabungkan identitas visual **Dark Luxury Minimalism** dan **Kinetic Racing Poster Editorial** dengan arsitektur transaksi komersial modern: pemilihan multi-armada dalam satu keranjang belanja (*Multi-Item Cart*), kustomisasi rentang tanggal dan *add-ons* per unit, gerbang autentikasi instan (*Inline Quick Auth*), serta kalkulasi pembayaran uang muka (**DP 30%**) beserta simulasi pengunggahan bukti bayar.

### 1.2 Non-Negotiable Requirements
* **Zero Backend Interference:** Seluruh fungsionalitas murni berjalan di sisi frontend (`frontend/src/`). Folder `backend/` **dilarang disentuh sama sekali**.
* **Single-Page Execution:** Seluruh alur pengguna berjalan mulus dalam satu halaman tanpa *page refresh* dan tanpa *multi-route dashboard* yang rumit. Alur operasional (keranjang, login ringkas, dan pembayaran DP) dieksekusi melalui *slide-over drawer* dan *modal dialogs*.
* **Visual Fidelity & Anti-AI-Slop:** Kepatuhan mutlak terhadap spesifikasi [DESIGN.md](file:///c:/Users/Acer/Documents/Universitas%20Udayana/Semester%203/Pemrograman%20Internet/Project%20UAS/DESIGN.md) (Kanvas Obsidian `#0B0C0E`, Permukaan Kartu `#141416`, Aksen Merah Balap `#D90429`, Teks Chalk `#F5F5F7`, dan Muted `#9DA1AD`).
* **Verified Real Images Only:** Seluruh armada wajib menggunakan tautan gambar CDN asli (Unsplash) beresolusi tinggi yang terverifikasi aktif pada `DESIGN.md`. Tidak diperbolehkan menggunakan placeholder rusak atau broken image.
* **Master-Detail Multi-Item Cart:** Pengguna dapat menyewa lebih dari satu kendaraan sekaligus dalam satu invoice dengan rentang tanggal dan layanan tambahan (*add-on*) yang independen per kendaraan.
* **State Management:** Seluruh status aplikasi dikelola secara mandiri menggunakan React Hooks bawaan (`useState`, `useMemo`, `useEffect`).

---

## 2. SYSTEM ARCHITECTURE & DATA STRUCTURE

```text
                                [ App.jsx State Root ]
                                           │
         ┌───────────────────┬─────────────┴─────────────┬───────────────────┐
         ▼                   ▼                           ▼                   ▼
 [ selectedCategory ]  [ selectedVehicle ]        [ cartItems ]       [ globalDates ]
 [ filterSearch ]      [ isDetailModalOpen ]      [ isCartDrawerOpen ][ isAuthModalOpen ]
 [ posterVehicleId ]                              [ isPaymentOpen ]   [ currentUser ]
         │                   │                           │                   │
         ▼                   ▼                           ▼                   ▼
 <CategoryFilter />   <VehicleDetailModal />      <CartDrawer />      <QuickAuthModal />
 <ShowcasePoster />                               <PaymentModal />
```

### 2.1 Core State Model
```javascript
// Inisialisasi state utama di dalam root komponen App.jsx
const [category, setCategory] = useState('all') // 'all' | 'hypercar' | 'sportscar' | 'sedan' | 'bike'
const [searchQuery, setSearchQuery] = useState('')
const [selectedVehicle, setSelectedVehicle] = useState(null) // Data objek untuk Detail Modal
const [posterIndex, setPosterIndex] = useState(0) // Indeks mobil untuk hero poster showcase
const [cart, setCart] = useState([]) // Array objek multi-item keranjang sewa
const [isCartOpen, setIsCartOpen] = useState(false)
const [isAuthOpen, setIsAuthOpen] = useState(false)
const [isPaymentOpen, setIsPaymentOpen] = useState(false)
const [toast, setToast] = useState('')
const [user, setUser] = useState({
  isLoggedIn: false,
  name: '',
  phone: '',
  email: '',
})
const [confirmedBooking, setConfirmedBooking] = useState(null) // Menyimpan payload invoice sukses
```

### 2.2 Schema Definitions

#### A. Kategori Armada
```javascript
export const CATEGORIES = [
  { id: 'all', name: 'Semua Armada', tag: 'Full Roster' },
  { id: 'hypercar', name: 'Hyper Car', tag: '1000+ HP Apex' },
  { id: 'sportscar', name: 'Sports Car', tag: 'Track & Sprint' },
  { id: 'sedan', name: 'Executive Sedan', tag: 'Chauffeur Class' },
  { id: 'bike', name: 'Superbike & Scooter', tag: 'Two-Wheel Thrill' },
]
```

#### B. Database Armada Terverifikasi (16 Unit CDN Aktif)
```javascript
export const FLEET_DATABASE = [
  // --- 1. HYPER CAR ---
  {
    id: 'hc-1',
    name: 'Bugatti Chiron Sport',
    brand: 'Bugatti',
    category: 'hypercar',
    dailyRate: 65000000,
    hp: '1.500 HP',
    acceleration: '2.4s (0-100)',
    topSpeed: '420 km/h',
    transmission: '7-Speed Dual-Clutch',
    fuel: 'Bensin (RON 98+)',
    seats: 2,
    plate: 'DK 1 CHR',
    available: true,
    image: 'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=1200&q=85',
    description: 'Puncak mahakarya otomotif dunia bertenaga W16 Quad-Turbo. Eksklusivitas tanpa kompromi untuk impresi puncak.',
    specs: [['Mesin', '8.0L W16 Quad-Turbo'], ['Akselerasi', '0-100 km/h dalam 2.4 detik'], ['Kapasitas', '2 Penumpang'], ['Transmisi', 'Otomatis Dual-Clutch']]
  },
  {
    id: 'hc-2',
    name: 'McLaren P1 GTR Track Edition',
    brand: 'McLaren',
    category: 'hypercar',
    dailyRate: 55000000,
    hp: '986 HP',
    acceleration: '2.8s (0-100)',
    topSpeed: '362 km/h',
    transmission: '7-Speed SSG',
    fuel: 'Hybrid / Petrol',
    seats: 2,
    plate: 'DK 986 P1',
    available: true,
    image: 'https://images.unsplash.com/photo-1544829099-b9a0c07fad1a?auto=format&fit=crop&w=1200&q=85',
    description: 'Kombinasi sasis serat karbon monokok dan teknologi aerodinamika Formula 1 untuk sensasi sirkuit legal jalan raya.',
    specs: [['Mesin', '3.8L Twin-Turbo V8 Hybrid'], ['Sasis', 'MonoCage Carbon Fibre'], ['Bobot Kering', '1.395 kg'], ['Aero', 'DRS Rear Wing']]
  },
  {
    id: 'hc-3',
    name: 'Porsche 918 Spyder Weissach',
    brand: 'Porsche',
    category: 'hypercar',
    dailyRate: 48000000,
    hp: '887 HP',
    acceleration: '2.6s (0-100)',
    topSpeed: '345 km/h',
    transmission: '7-Speed PDK',
    fuel: 'Plug-in Hybrid',
    seats: 2,
    plate: 'DK 918 PS',
    available: true,
    image: 'https://images.unsplash.com/photo-1621135802920-133df287f89c?auto=format&fit=crop&w=1200&q=85',
    description: 'Harmoni sempurna antara mesin naturally aspirated V8 4.6L dengan sepasang motor listrik bertenaga presisi.',
    specs: [['Mesin', '4.6L V8 + Dual Electric Motors'], ['Drive', 'All-Wheel Drive'], ['Paket', 'Weissach Lightweight'], ['Top Speed', '345 km/h']]
  },
  {
    id: 'hc-4',
    name: 'Koenigsegg Regera Carbon Package',
    brand: 'Koenigsegg',
    category: 'hypercar',
    dailyRate: 70000000,
    hp: '1.500+ HP',
    acceleration: '2.8s (0-100)',
    topSpeed: '410 km/h',
    transmission: 'DirectDrive (KDD)',
    fuel: 'E85 / Biofuel Ready',
    seats: 2,
    plate: 'DK 1 KNG',
    available: false,
    image: 'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=1200&q=85',
    description: 'Megacar mewah bertenaga hybrid revolusioner tanpa gearbox konvensional. Simbol kasta tertinggi kemewahan jalanan.',
    specs: [['Transmisi', 'Koenigsegg Direct Drive'], ['Torsi', '2.000 Nm'], ['Bahan Bodi', 'Pre-preg Carbon Fibre'], ['Status', 'Dalam Masa Reservasi']]
  },

  // --- 2. SPORTS CAR ---
  {
    id: 'sc-1',
    name: 'Ferrari 458 Italia GT2',
    brand: 'Ferrari',
    category: 'sportscar',
    dailyRate: 15000000,
    hp: '570 HP',
    acceleration: '3.4s (0-100)',
    topSpeed: '325 km/h',
    transmission: '7-Speed F1 Dual-Clutch',
    fuel: 'Bensin (RON 98)',
    seats: 2,
    plate: 'DK 458 IT',
    available: true,
    image: 'https://images.unsplash.com/photo-1583121274602-3e2820c69888?auto=format&fit=crop&w=1200&q=85',
    description: 'Armada ikonik poster showcase. Raungan mesin V8 naturally aspirated 9.000 RPM khas Maranello yang legendaris.',
    specs: [['Mesin', '4.5L Naturally Aspirated V8'], ['Redline', '9.000 RPM'], ['Knalpot', 'Triple Inconel Exhaust'], ['Sistem Rem', 'Brembo Carbon Ceramic']]
  },
  {
    id: 'sc-2',
    name: 'Porsche 911 GT3 RS (992)',
    brand: 'Porsche',
    category: 'sportscar',
    dailyRate: 17500000,
    hp: '525 HP',
    acceleration: '3.2s (0-100)',
    topSpeed: '296 km/h',
    transmission: '7-Speed PDK Sport',
    fuel: 'Bensin (RON 98)',
    seats: 2,
    plate: 'DK 992 RS',
    available: true,
    image: 'https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?auto=format&fit=crop&w=1200&q=85',
    description: 'Monster aerodinamika dengan active aero wing dan suspensi double-wishbone langsung dari ajang balap Le Mans.',
    specs: [['Mesin', '4.0L High-Rev Boxer 6'], ['Downforce', '860 kg @ 285 km/h'], ['Transmisi', 'Short-Ratio PDK'], ['Kabin', 'Clubsport Carbon Bucket']]
  },
  {
    id: 'sc-3',
    name: 'Nissan GT-R R35 Nismo Edition',
    brand: 'Nissan',
    category: 'sportscar',
    dailyRate: 11000000,
    hp: '600 HP',
    acceleration: '2.7s (0-100)',
    topSpeed: '330 km/h',
    transmission: '6-Speed Dual-Clutch AWD',
    fuel: 'Bensin (RON 98)',
    seats: 4,
    plate: 'DK 35 GTR',
    available: true,
    image: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=85',
    description: 'Julukan Godzilla bertenaga Twin-Turbo VR38DETT dengan sistem penggerak ATTESA E-TS teruji di sirkuit Nurburgring.',
    specs: [['Mesin', '3.8L Twin-Turbocharged V6'], ['Turbo', 'GT3-Spec Turbine'], ['Penggerak', 'All-Wheel Drive'], ['Kapasitas', '2+2 Penumpang']]
  },
  {
    id: 'sc-4',
    name: 'BMW M4 Competition Coupe M-xDrive',
    brand: 'BMW',
    category: 'sportscar',
    dailyRate: 8500000,
    hp: '510 HP',
    acceleration: '3.5s (0-100)',
    topSpeed: '290 km/h',
    transmission: '8-Speed M Steptronic',
    fuel: 'Bensin (RON 98)',
    seats: 4,
    plate: 'DK 444 BM',
    available: true,
    image: 'https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=1200&q=85',
    description: 'Performa coupe agresif beratap karbon dengan handling lincah khas divisi BMW Motorsport untuk rute Bali Selatan.',
    specs: [['Mesin', '3.0L S58 M TwinPower Turbo'], ['Sistem Penggerak', 'M xDrive AWD (2WD Mode)'], ['Atap', 'CFRP Carbon'], ['Audio', 'Harman Kardon Surround']]
  },

  // --- 3. SEDAN (EXECUTIVE & PERFORMANCE) ---
  {
    id: 'sd-1',
    name: 'Mercedes-AMG S63 E-Performance Long',
    brand: 'Mercedes-Benz',
    category: 'sedan',
    dailyRate: 14000000,
    hp: '802 HP',
    acceleration: '3.3s (0-100)',
    topSpeed: '290 km/h',
    transmission: '9-Speed AMG SPEEDSHIFT',
    fuel: 'Hybrid / Petrol',
    seats: 4,
    plate: 'DK 63 VIP',
    available: true,
    image: 'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?auto=format&fit=crop&w=1200&q=85',
    description: 'Kabin First-Class mewah dengan suspensi udara AIRMATIC dan performa buas V8 Bi-Turbo berteknologi Formula 1.',
    specs: [['Mesin', '4.0L V8 Bi-Turbo + Electric Motor'], ['Kabin', 'First-Class Chauffeur Suite'], ['Fitur', 'Burmester 4D High-End Sound'], ['Suspensi', 'Active Ride Control']]
  },
  {
    id: 'sd-2',
    name: 'Audi RS7 Sportback Carbon Black',
    brand: 'Audi',
    category: 'sedan',
    dailyRate: 10500000,
    hp: '600 HP',
    acceleration: '3.6s (0-100)',
    topSpeed: '305 km/h',
    transmission: '8-Speed Tiptronic Quattro',
    fuel: 'Bensin (RON 98)',
    seats: 5,
    plate: 'DK 777 RS',
    available: true,
    image: 'https://images.unsplash.com/photo-1603584173870-7f23fdae1b7a?auto=format&fit=crop&w=1200&q=85',
    description: 'Siluet fastback dramatis berpintu tanpa bingkai (frameless) yang menyatukan kepraktisan 5 pintu dan performa supercar.',
    specs: [['Mesin', '4.0L TFSI Twin-Turbo V8'], ['Penggerak', 'Permanent Quattro AWD'], ['Velg', '22-inch 5-V Spoke Carbon'], ['Lampu', 'HD Matrix LED Laser Light']]
  },
  {
    id: 'sd-3',
    name: 'BMW M5 Competition LCI',
    brand: 'BMW',
    category: 'sedan',
    dailyRate: 9500000,
    hp: '625 HP',
    acceleration: '3.3s (0-100)',
    topSpeed: '305 km/h',
    transmission: '8-Speed M Steptronic',
    fuel: 'Bensin (RON 98)',
    seats: 5,
    plate: 'DK 555 BM',
    available: true,
    image: 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=1200&q=85',
    description: 'Sedan bisnis bertenaga buas. Memberikan kenyamanan perjalanan jarak jauh Denpasar-Singaraja dengan stabilitas mutlak.',
    specs: [['Mesin', '4.4L M TwinPower Turbo V8'], ['Differential', 'Active M Differential'], ['Mode Drive', '4WD / 4WD Sport / 2WD RWD'], ['Kenyamanan', 'Ventilated M Multifunction Seats']]
  },
  {
    id: 'sd-4',
    name: 'Lexus LS 500 Executive Takumi',
    brand: 'Lexus',
    category: 'sedan',
    dailyRate: 7500000,
    hp: '415 HP',
    acceleration: '4.6s (0-100)',
    topSpeed: '250 km/h',
    transmission: '10-Speed Direct-Shift',
    fuel: 'Bensin (RON 95+)',
    seats: 4,
    plate: 'DK 500 LX',
    available: true,
    image: 'https://images.unsplash.com/photo-1502877338535-766e1452684a?auto=format&fit=crop&w=1200&q=85',
    description: 'Kesenian kerajinan tangan khas Jepang (*Takumi Craftsmanship*) dengan kabin senyap kedap suara dan kursi pijat Shiatsu.',
    specs: [['Kabin', 'Ottoman Reclining Seat with Shiatsu Massage'], ['Panel', 'Kiriko Cut Glass Trim'], ['Audio', 'Mark Levinson 23-Speaker'], ['Kenyamanan', 'Pneumatic Air Suspension']]
  },

  // --- 4. BIKE (SUPERBIKE & LUXURY SCOOTER) ---
  {
    id: 'bk-1',
    name: 'Ducati Panigale V4 S Corse',
    brand: 'Ducati',
    category: 'bike',
    dailyRate: 3500000,
    hp: '215 HP',
    acceleration: '3.1s (0-100)',
    topSpeed: '300+ km/h',
    transmission: '6-Speed Quick Shift EVO 2',
    fuel: 'Bensin (RON 98)',
    seats: 1,
    plate: 'DK 4444 DC',
    available: true,
    image: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=1200&q=85',
    description: 'Karakter murni motor balap MotoGP. Dilengkapi sayap aerodinamis winglet dan suspensi elektronik Öhlins Smart EC 2.0.',
    specs: [['Mesin', '1.103cc Desmosedici Stradale V4'], ['Suspensi', 'Öhlins Smart EC 2.0'], ['Bobot Basah', '195 kg'], ['Rem', 'Brembo Stylema Calipers']]
  },
  {
    id: 'bk-2',
    name: 'BMW S1000RR M-Package',
    brand: 'BMW Motorrad',
    category: 'bike',
    dailyRate: 3200000,
    hp: '207 HP',
    acceleration: '3.0s (0-100)',
    topSpeed: '303 km/h',
    transmission: '6-Speed Shift Assist Pro',
    fuel: 'Bensin (RON 98)',
    seats: 1,
    plate: 'DK 1000 RR',
    available: true,
    image: 'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=1200&q=85',
    description: 'Superbike Jerman berteknologi ShiftCam dengan velg karbon ringan M-Carbon. Penguasa jalur aspal cepat dan berliku.',
    specs: [['Mesin', '999cc 4-Silinder BMW ShiftCam'], ['Velg', 'M-Carbon Wheels'], ['Elektronik', 'DTC Traction Control 6-Axis'], ['Layar', '6.5-inch TFT Connectivity']]
  },
  {
    id: 'bk-3',
    name: 'Kawasaki Ninja H2 Supercharged Carbon',
    brand: 'Kawasaki',
    category: 'bike',
    dailyRate: 3800000,
    hp: '231 HP',
    acceleration: '2.9s (0-100)',
    topSpeed: '337 km/h',
    transmission: '6-Speed Dog-Ring',
    fuel: 'Bensin (RON 98)',
    seats: 1,
    plate: 'DK 2222 H2',
    available: true,
    image: 'https://images.unsplash.com/photo-1571188654249-7a9621147a46?auto=format&fit=crop&w=1200&q=85',
    description: 'Satu-satunya motor produksi massal di dunia dengan Supercharger induksi paksa. Akselerasi roket yang tiada tanding.',
    specs: [['Mesin', '998cc In-Line 4 Supercharged'], ['Supercharger', 'Kawasaki Aerospace Turbine'], ['Bodi', 'Carbon Upper Cowl'], ['Finishing', 'Mirror Coated Matte Spark']]
  },
  {
    id: 'bk-4',
    name: 'Vespa Sei Giorni 300 HPE Special Edition',
    brand: 'Vespa',
    category: 'bike',
    dailyRate: 950000,
    hp: '23.8 HP',
    acceleration: '7.8s (0-100)',
    topSpeed: '125 km/h',
    transmission: 'CVT Otomatis',
    fuel: 'Bensin (RON 92+)',
    seats: 2,
    plate: 'DK 6666 VS',
    available: true,
    image: 'https://images.unsplash.com/photo-1609630875171-b1321377ee65?auto=format&fit=crop&w=1200&q=85',
    description: 'Gaya retro legenda balap 6 hari Varese 1951 dipadu mesin modern HPE 300cc bertenaga lincah untuk menyusuri Canggu & Seminyak.',
    specs: [['Mesin', '278cc High Performance Engine (HPE)'], ['Gaya', 'Faro Basso (Headlamp Spakbor Depan)'], ['Pengereman', 'ABS Dual-Channel + ASR'], ['Kapasitas', '2 Penumpang Nyaman']]
  }
]
```

#### C. Registry Layanan Tambahan (Add-Ons)
```javascript
export const ADDONS_REGISTRY = [
  {
    id: 'addon-driver',
    name: 'Chauffeur VVIP Service',
    description: 'Pengemudi profesional tersertifikasi protokol privasi dan keamanan VVIP.',
    pricePerDay: 350000,
    applicableCategories: ['hypercar', 'sportscar', 'sedan']
  },
  {
    id: 'addon-gear',
    name: 'AGV Pista GP RR & Dainese Gear Set',
    description: 'Helm balap FIM homologated dan jaket protektor kulit premium.',
    pricePerDay: 75000,
    applicableCategories: ['bike']
  },
  {
    id: 'addon-waiver',
    name: 'Zero-Deductible Damage Waiver',
    description: 'Perlindungan komprehensif tanpa potongan klaim untuk bodi dan velg.',
    pricePerDay: 250000,
    applicableCategories: ['hypercar', 'sportscar', 'sedan', 'bike']
  }
]
```

---

## 3. COMPONENT FUNCTIONAL SPECIFICATIONS

### 3.1 `<FloatingNavbar />`
* **Container:** `sticky top-5 z-40 max-w-7xl mx-auto px-6`.
* **Surface:** Kapsul membulat `bg-[#0B0C0E]/80 backdrop-blur-2xl border border-white/10 rounded-full h-16`.
* **Brand Logo:** Monogram merah menyala bertuliskan **KendaraKu** dengan sub-teks huruf kecil `PRESTIGE FLEET`.
* **Nav Links:** Anchor navigasi halus (#hero, #showcase, #katalog, #layanan, #faq).
* **Cart Badge Pill:** Menampilkan ikon mobil/tas belanja + jumlah unit aktif di dalam keranjang (`badge bg-[#D90429]`).
* **Auth Status Indicator:** Menampilkan nama pengguna jika sudah login (*"Halo, [Nama]"*), atau tombol *"Masuk"* yang memicu `isAuthOpen`.

### 3.2 `<HeroSection />`
* **Headline Dual-Tone:**  
  `"Jalan Nyaman, "` (Putih Chalk `#F5F5F7`) + `"Bebas Tujuan."` (Merah Balap `#D90429`).
* **Lead Copy:** Deskripsi armada eksotis, performa tinggi, dan mobilitas eksekutif berstandar internasional di Pulau Bali.
* **Hero Visual:** Foto bodi samping supercar eksotis beresolusi tinggi dengan *ambient red spotlight glow*.
* **Interactive Quick Date Picker:**
  * Komponen panel melayang di sisi kanan hero.
  * Memungkinkan penentuan tanggal ambil dan kembali secara global untuk mengestimasi durasi sewa.
  * Tombol aksi *"Eksplorasi Armada"* yang otomatis menggulir layar ke showcase.

### 3.3 `<EditorialShowcasePoster />`
* **Konsep:** Implementasi kanvas merah masif *Racing Red* (`#D90429`) dengan teks watermark raksasa `"KENDARAKU SPEED"`.
* **Car Carousel:** Menampilkan unit terpilih (default: *Ferrari 458 Italia GT2*) dengan navigasi panah kiri/kanan untuk berganti unit eksotis.
* **Floating Glass Telemetry Badge:**
  * Box kaca hitam `bg-black/80 backdrop-blur-md rounded-2xl p-5 border border-white/15`.
  * Menampilkan harga harian, tenaga mesin (Horsepower), dan catatan waktu akselerasi 0-100 km/h.
  * Tombol *"Sewa Unit Ini"* yang langsung memasukkan mobil ke keranjang dan membuka *Cart Drawer*.

### 3.4 `<FleetCategoryFilterBar />`
* **Daftar Tab Kategori:** `Semua Armada`, `Hyper Car`, `Sports Car`, `Executive Sedan`, `Superbike & Scooter`.
* **Search Input:** Input pencarian cepat nama kendaraan atau merek dengan ikon `Search` dari Lucide React.
* **Active Style:** Tombol pill merah `bg-[#D90429] text-white shadow-lg shadow-[#D90429]/30`.
* **Inactive Style:** `bg-[#141416] border border-white/10 text-[#9DA1AD] hover:border-white/20`.

### 3.5 `<FleetGrid />` & `<VehicleCard />`
* **Grid Layout:** 1 kolom di mobile, 2 kolom di tablet, dan 3/4 kolom di desktop (`lg:grid-cols-3 xl:grid-cols-4`).
* **Card Anatomy:**
  * Gambar rasio `16:10` dengan hover zoom halus (`scale-105 transition-transform duration-500`).
  * Badge Kategori dan Status Ketersediaan (`Tersedia` hijau / `Disewa` kuning).
  * Brand Merek, Nama Model Bold, dan 3 chip telemetri mini (HP, Akselerasi, Transmisi).
  * Harga sewa per hari berformat Rupiah (`Rp XX.XXX.XXX / hari`).
  * Tombol *"Detail"* (membuka modal spesifikasi) & Tombol *"Sewa"* (menambah ke keranjang).

### 3.6 `<VehicleDetailModal />`
* **Dialog Overlay:** Modal layar penuh dengan latar belakang hitam redup kabut (`backdrop-blur-md`).
* **Spesifikasi Lengkap:** Menampilkan foto besar, paragraf deskripsi, tabel 4 spesifikasi teknis (mesin, sasis, torsi, fitur), dan kalkulator durasi sewa harian.
* **Aksi Modal:** Tombol *"Tambahkan ke Keranjang"* yang otomatis menutup modal dan membuka cart drawer.

### 3.7 `<MultiItemCartDrawer />` (Komponen Kritis Mode Operate)
* **Slide-Over Panel:** Muncul dari sisi kanan layar (`w-full max-w-lg bg-[#141416] border-l border-white/10 p-6 flex flex-col`).
* **Fitur Master-Detail:**
  * Menampilkan daftar semua unit armada yang dipilih.
  * **Independent Date Pickers:** Setiap unit di keranjang memiliki input tanggal ambil (`startDate`) dan tanggal kembali (`endDate`) sendiri.
  * Durasi hari terkalkulasi otomatis ($\ge 1$ hari).
  * **Add-On Checkbox Toggles:** Checkbox interaktif untuk mengaktifkan supir, gear motor, atau asuransi per kendaraan.
  * Tombol Hapus Unit (`Trash2` icon) per item.
* **Ringkasan Finansial:**
  * **Subtotal Sewa:** Penjumlahan tarif harian $\times$ durasi seluruh unit.
  * **Total Add-ons:** Penjumlahan biaya supir dan layanan ekstra.
  * **Diskon Durasi:** Potongan otomatis jika ada unit yang disewa $\ge 3$ hari.
  * **Grand Total Tagihan:** Total keseluruhan pembayaran.
  * **Kewajiban Pembayaran DP 30%:** Ditampilkan tebal dengan warna merah balap:
    $$\text{DP 30\%} = \text{Grand Total} \times 0.30$$
* **Tombol Konfirmasi Pemesanan:**
  * Jika `user.isLoggedIn === false`, memicu pembukaan `<QuickAuthModal />`.
  * Jika `user.isLoggedIn === true`, langsung memicu pembukaan `<PaymentPreviewModal />`.

### 3.8 `<QuickAuthModal />` (Gerbang Verifikasi Cepat)
* **Tujuan:** Menyederhanakan proses login/registrasi tanpa perlu berpindah ke halaman lain.
* **Form Sederhana:**
  * Nama Lengkap (sesuai KTP/SIM A).
  * Nomor WhatsApp Aktif (untuk koordinasi serah terima unit).
  * Alamat Email.
* **Aksi:** Menekan tombol *"Lanjut ke Pembayaran"* menyimpan state `user = { isLoggedIn: true, name, phone, email }` lalu otomatis menutup modal ini dan membuka `<PaymentPreviewModal />`.

### 3.9 `<PaymentPreviewModal />` (Simulasi Pembayaran DP 30%)
* **Kode Booking Unik:** Diterbitkan secara otomatis dengan format acak resmi: `KK-SP-202610-XXX`.
* **Detail Tagihan:** Menampilkan total invoice dan nominal transfer **DP 30%**.
* **Metode Bayar:** Pilihan radio button:
  1. Transfer Bank (BCA / Mandiri / BNI Virtual Account).
  2. QRIS Dinamis (menampilkan simulasi QR code).
* **Area Bukti Transfer:** Drag-and-drop / file selector placeholder untuk mengunggah berkas foto struk pembayaran.
* **Tombol Finalisasi:** Menyelesaikan pemesanan, mengosongkan keranjang sewa, dan menampilkan layar sukses berlatar centang hijau dengan rincian serah terima unit di Bali.

### 3.10 `<ServicesSection />`
* Menampilkan 3 kartu pilar layanan: *Lepas Kunci (Self-Drive)*, *Chauffeur VVIP Service*, dan *Track Day & Coastal Escapes* dengan tipografi editorial berkelas.

### 3.11 `<HeritageMetrics />`
* Metrik kepercayaan: `100% Armada Terawat`, `24/7 Roadside Concierge`, dan jaminan asuransi komprehensif.

### 3.12 `<HowToRentAndFAQ />`
* Panduan 3 langkah praktis sewa (`01. PILIH UNIT` &rarr; `02. VERIFIKASI & DP` &rarr; `03. SERAH TERIMA`).
* Accordion tanya-jawab seputar syarat sewa supercar, jaminan deposit, dan serah terima bandara.

### 3.13 `<Footer />`
* Identitas brand KendaraKu, tautan navigasi legalitas, dan tombol langsung terhubung ke WhatsApp Concierge.

---

## 4. UI/UX INTERACTION FLOWS

### Alur 1: Memilih Kendaraan & Mengatur Add-On di Keranjang
```text
[ Pengguna Menekan Tombol "Sewa" pada Kartu Ferrari 458 ]
                      │
                      ▼
        setCart([...cart, newVehicleItem])
        setIsCartOpen(true)
                      │
                      ▼
    [ CartDrawer Terbuka dari Sisi Kanan Layar ]
       ├── Pengguna Mengatur Tanggal: 2026-11-01 s/d 2026-11-04 (3 Hari)
       ├── Pengguna Mencengkeram Checkbox: "Chauffeur VVIP Service" (+Rp 350.000/hari)
       └── Subtotal, Total Add-ons, dan Nominal DP 30% Terkalkulasi Instan Secara Reaktif
```

### Alur 2: Checkout, Gerbang Login Cepat, & Pembayaran DP
```text
[ Pengguna Menekan "Konfirmasi Pemesanan" di CartDrawer ]
                      │
             ┌────────┴────────┐
             ▼                 ▼
   [ user.isLoggedIn? ]        │
     (Sudah Login)             │ (Belum Login)
             │                 ▼
             │         setIsAuthOpen(true)
             │         [ QuickAuthModal Muncul di Layar ]
             │         Pengguna Mengisi Nama, WA, & Email
             │         Menekan "Lanjut ke Pembayaran"
             │         setUser({ isLoggedIn: true, ... })
             │                 │
             └────────┬────────┘
                      ▼
          setIsPaymentOpen(true)
          [ PaymentPreviewModal Terbuka ]
          ├── Kode Booking Diterbitkan (e.g. KK-SP-202610-891)
          ├── Nominal DP 30% Ditampilkan Jelas
          ├── Pilihan Transfer Bank / QRIS
          └── Pengguna Mengunggah Bukti Bayar & Menekan "Kirim Bukti Pembayaran"
                      │
                      ▼
    [ State Keranjang Direset & Pesan Sukses Ditampilkan ]
```

---

## 5. NON-FUNCTIONAL REQUIREMENTS & VERIFICATION

### 5.1 Technical Constraints Checklist
* **Zero External CSS Framework Imports:** Seluruh tata letak menggunakan utilitas Tailwind CSS v4 bawaan.
* **Icon Set:** Menggunakan koleksi resmi dari `lucide-react` (`CarFront`, `CalendarDays`, `Check`, `ChevronRight`, `X`, `Trash2`, `Upload`, `ShieldCheck`, `Star`, `Users`, `Fuel`, `Sparkles`, `MapPin`, `Phone`, `ArrowRight`).
* **Responsive Breakpoints:**
  * **Desktop (`lg:` / `xl:`):** $\ge 1024\text{px}$ — Grid katalog 3–4 kolom, navigasi horizontal penuh, hero layout asimetris.
  * **Tablet (`md:`):** $768\text{px}$ — Grid katalog 2 kolom, slide-over drawer proporsional.
  * **Mobile (base):** $< 768\text{px}$ — Single column stack, navigasi burger/kapsul ringkas, tombol aksi mudah dijangkau jari.

### 5.2 Definition of Done (DoD) untuk Eksekusi Mockup Frontend
1. Kode di `frontend/src/App.jsx` berhasil di-build tanpa peringatan atau error kompilasi (`npm run build`).
2. Filter kategori (`Semua`, `Hyper Car`, `Sports Car`, `Sedan`, `Bike`) berhasil memfilter kartu armada secara instan dan reaktif.
3. Seluruh 16 unit armada menampilkan foto beresolusi tinggi asli dari Unsplash tanpa ada gambar yang patah (*broken link*).
4. Penambahan lebih dari 1 kendaraan ke keranjang berjalan lancar (*Multi-Item Cart*), di mana tanggal dan *add-on* per unit dapat diubah secara independen.
5. Kalkulasi diskon durasi dan **DP 30%** akurat sesuai rumus matematika transaksi.
6. Gerbang login cepat (`QuickAuthModal`) dan konfirmasi bukti bayar (`PaymentPreviewModal`) berfungsi interaktif tanpa me-refresh halaman.
7. Folder `backend/` tidak mengalami perubahan atau modifikasi apa pun.

