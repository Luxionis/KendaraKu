/**
 * =============================================================================
 * KENDARAKU — HIGH-END AUTOMOTIVE RENTAL PLATFORM (FRONTEND CLIENT)
 * =============================================================================
 * Platform Single-Page Application (SPA) untuk penyewaan mobil mewah & superbike di Bali.
 * Dibangun menggunakan React 19, Tailwind CSS v4, dan Lucide React.
 *
 * DAFTAR ISI FILE (TABLE OF CONTENTS):
 * -----------------------------------------------------------------------------
 * 1. DATA MASTER & REGISTRI STATIS
 *    - CATEGORIES       : Daftar kategori kendaraan untuk filter katalog
 *    - FLEET_DATABASE   : Koleksi 16 unit armada unggulan (akan diganti API GET /api/vehicles)
 *    - ADDONS_REGISTRY  : Opsi add-on layanan sewa tambahan (Chauffeur, Gear, Asuransi)
 *    - FAQS_DATA        : Data tanya jawab seputar syarat & ketentuan sewa
 *
 * 2. FUNGSI UTILITAS & HELPER
 *    - formatRupiah     : Format angka nominal ke mata uang Rupiah
 *    - dateString       : Format objek Date JS ke string ISO (YYYY-MM-DD)
 *    - today            : Mendapatkan tanggal hari ini (YYYY-MM-DD)
 *    - futureDate       : Menghitung tanggal di masa depan (n hari dari hari ini)
 *    - durationInDays   : Menghitung selisih durasi sewa dalam satuan hari
 *
 * 3. KOMPONEN UI INTERFACE:
 *    - 3.1 FloatingNavbar          : Navigasi kapsul melayang dengan counter keranjang
 *    - 3.2 HeroSection             : Banner pembuka dengan konsol reservasi instan
 *    - 3.3 EditorialShowcasePoster : 3D Revolving Overslide Carousel armada unggulan
 *    - 3.4 FleetCatalog            : Katalog lengkap armada dengan filter & live search
 *    - 3.5 VehicleDetailModal      : Modal dialog inspeksi spesifikasi teknis unit
 *    - 3.6 MultiItemCartDrawer     : Slide-over drawer keranjang sewa multi-armada
 *    - 3.7 QuickAuthModal          : Modal autentikasi/login cepat customer
 *    - 3.8 PaymentPreviewModal     : Modal invoice DP 30% dan simulasi pembayaran
 *    - 3.9 ServicesSection         : Pilar layanan gaya hidup eksklusif KendaraKu
 *    - 3.10 HeritageMetrics        : Metrik keunggulan operasional & standar APM
 *    - 3.11 HowToRentAndFAQ        : Panduan alur 4 tahap sewa dan accordion FAQ
 *    - 3.12 Footer                 : Footer atelier dengan banner callout concierge
 *
 * 4. KOMPONEN INDUK APLIKASI:
 *    - App (default export)        : State orchestrator (Cart, Auth, Filter, Toast)
 * =============================================================================
 */

import { useEffect, useMemo, useState } from 'react'
import { Link, Route, Routes, useNavigate } from 'react-router-dom'
import api from './api/axios'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import CustomerDashboard from './pages/CustomerDashboard'
import AdminDashboard from './pages/AdminDashboard'
import {
  ArrowRight,
  CalendarDays,
  CarFront,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock3,
  Info,
  Lock,
  MapPin,
  Menu,
  MessageCircle,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  Trash2,
  Upload,
  X,
} from 'lucide-react'

// =============================================================================
// 1. DATA MASTER & REGISTRI STATIS
// Catatan untuk Contributor:
// CATEGORIES & FLEET_DATABASE di bawah ini adalah DATA FALLBACK (hardcode).
// Saat koneksi ke backend Laravel berhasil, data ini digantikan oleh respons API:
//   GET /api/categories  →  mengisi tab filter kategori
//   GET /api/vehicles    →  mengisi katalog armada
// Field enrichment (hp, acceleration, topSpeed, dll.) tetap dari data lokal ini
// karena field tersebut belum ada di schema tabel vehicles backend.
// =============================================================================

/* Registri kategori armada untuk tab filter katalog (FALLBACK — diganti oleh GET /api/categories) */
export const CATEGORIES = [
  { id: 'all', name: 'Semua Armada', tag: 'Full Roster' },
  { id: 'hypercar', name: 'Hyper Car', tag: '1000+ HP Apex' },
  { id: 'sportscar', name: 'Sports Car', tag: 'Track & Sprint' },
  { id: 'sedan', name: 'Executive Sedan', tag: 'Chauffeur Class' },
  { id: 'bike', name: 'Superbike & Scooter', tag: 'Two-Wheel Thrill' },
  { id: 'mpv', name: 'MPV', tag: 'Family Comfort' },
  { id: 'suv', name: 'SUV', tag: 'Adventure Ready' },
  { id: 'city-car', name: 'City Car', tag: 'Urban Explorer' },
  { id: 'suv-premium', name: 'SUV Premium', tag: 'Prestige Class' },
  { id: 'minibus', name: 'Minibus', tag: 'Group Travel' },
]

/* Database armada kendaraan utama KendaraKu */
export const FLEET_DATABASE = [
  // --- 1. HYPER CAR ---
  {
    id: 'hc-1',
    name: 'Bugatti Chiron Sport',
    brand: 'Bugatti',
    category: 'hypercar',
    available: true,
    dailyRate: 65000000,
    hp: '1.500 HP',
    acceleration: '2.4s (0-100)',
    topSpeed: '420 km/h',
    transmission: '7-Speed Dual-Clutch',
    fuel: 'Bensin (RON 98+)',
    seats: 2,
    plate: 'DK 1 CHR',
    image: 'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=1200&q=85',
    description: 'Puncak mahakarya otomotif dunia bertenaga W16 Quad-Turbo. Eksklusivitas tanpa kompromi untuk impresi puncak di Bali.',
    specs: [['Mesin', '8.0L W16 Quad-Turbo'], ['Akselerasi', '0-100 km/h dalam 2.4 detik'], ['Kapasitas', '2 Penumpang'], ['Transmisi', 'Otomatis Dual-Clutch']],
  },
  {
    id: 'hc-2',
    name: 'McLaren P1 GTR Track Edition',
    brand: 'McLaren',
    category: 'hypercar',
    available: true,
    dailyRate: 55000000,
    hp: '986 HP',
    acceleration: '2.8s (0-100)',
    topSpeed: '362 km/h',
    transmission: '7-Speed SSG',
    fuel: 'Hybrid / Petrol',
    seats: 2,
    plate: 'DK 986 P1',
    image: 'https://images.unsplash.com/photo-1544829099-b9a0c07fad1a?auto=format&fit=crop&w=1200&q=85',
    description: 'Kombinasi sasis serat karbon monokok dan aerodinamika Formula 1 untuk sensasi berkendara sirkuit di jalan raya.',
    specs: [['Mesin', '3.8L Twin-Turbo V8 Hybrid'], ['Sasis', 'MonoCage Carbon Fibre'], ['Bobot Kering', '1.395 kg'], ['Aero', 'DRS Active Rear Wing']],
  },
  {
    id: 'hc-3',
    name: 'Porsche 918 Spyder Weissach',
    brand: 'Porsche',
    category: 'hypercar',
    available: true,
    dailyRate: 48000000,
    hp: '887 HP',
    acceleration: '2.6s (0-100)',
    topSpeed: '345 km/h',
    transmission: '7-Speed PDK',
    fuel: 'Plug-in Hybrid',
    seats: 2,
    plate: 'DK 918 PS',
    image: 'https://images.unsplash.com/photo-1621135802920-133df287f89c?auto=format&fit=crop&w=1200&q=85',
    description: 'Harmoni presisi antara mesin naturally aspirated V8 4.6L dengan sepasang motor listrik bertenaga buas.',
    specs: [['Mesin', '4.6L V8 + Dual Electric Motors'], ['Penggerak', 'All-Wheel Drive'], ['Paket', 'Weissach Lightweight Carbon'], ['Top Speed', '345 km/h']],
  },
  {
    id: 'hc-4',
    name: 'Koenigsegg Regera Carbon Package',
    brand: 'Koenigsegg',
    category: 'hypercar',
    available: false,
    dailyRate: 70000000,
    hp: '1.500+ HP',
    acceleration: '2.8s (0-100)',
    topSpeed: '410 km/h',
    transmission: 'DirectDrive (KDD)',
    fuel: 'E85 / Biofuel Ready',
    seats: 2,
    plate: 'DK 1 KNG',
    image: 'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=1200&q=85',
    description: 'Megacar revolusioner berteknologi DirectDrive tanpa girboks konvensional. Simbol kasta tertinggi kemewahan jalanan.',
    specs: [['Transmisi', 'Koenigsegg Direct Drive'], ['Torsi Maksimal', '2.000 Nm'], ['Bahan Bodi', 'Pre-preg Carbon Fibre'], ['Status', 'Dalam Masa Reservasi']],
  },

  // --- 2. SPORTS CAR ---
  {
    id: 'sc-1',
    name: 'Ferrari 458 Italia GT2',
    brand: 'Ferrari',
    category: 'sportscar',
    available: true,
    dailyRate: 15000000,
    hp: '570 HP',
    acceleration: '3.4s (0-100)',
    topSpeed: '325 km/h',
    transmission: '7-Speed F1 Dual-Clutch',
    fuel: 'Bensin (RON 98)',
    seats: 2,
    plate: 'DK 458 IT',
    image: 'https://images.unsplash.com/photo-1583121274602-3e2820c69888?auto=format&fit=crop&w=1200&q=85',
    description: 'Armada ikonik poster showcase. Raungan mesin naturally aspirated V8 9.000 RPM khas Maranello yang legendaris.',
    specs: [['Mesin', '4.5L Naturally Aspirated V8'], ['Redline', '9.000 RPM'], ['Knalpot', 'Triple Inconel Exhaust'], ['Sistem Rem', 'Brembo Carbon Ceramic']],
  },
  {
    id: 'sc-2',
    name: 'Porsche 911 GT3 RS (992)',
    brand: 'Porsche',
    category: 'sportscar',
    available: true,
    dailyRate: 17500000,
    hp: '525 HP',
    acceleration: '3.2s (0-100)',
    topSpeed: '296 km/h',
    transmission: '7-Speed PDK Sport',
    fuel: 'Bensin (RON 98)',
    seats: 2,
    plate: 'DK 992 RS',
    image: 'https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?auto=format&fit=crop&w=1200&q=85',
    description: 'Monster sirkuit berlisensi jalan raya dengan sayap active aero dan suspensi double-wishbone berteknologi balap Le Mans.',
    specs: [['Mesin', '4.0L High-Rev Boxer 6'], ['Downforce', '860 kg @ 285 km/h'], ['Transmisi', 'Short-Ratio PDK'], ['Kabin', 'Clubsport Carbon Bucket']],
  },
  {
    id: 'sc-3',
    name: 'Nissan GT-R R35 Nismo Edition',
    brand: 'Nissan',
    category: 'sportscar',
    available: true,
    dailyRate: 11000000,
    hp: '600 HP',
    acceleration: '2.7s (0-100)',
    topSpeed: '330 km/h',
    transmission: '6-Speed Dual-Clutch AWD',
    fuel: 'Bensin (RON 98)',
    seats: 4,
    plate: 'DK 35 GTR',
    image: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=85',
    description: 'Julukan Godzilla bertenaga Twin-Turbo VR38DETT dengan sistem penggerak cerdas ATTESA E-TS teruji di Nürburgring.',
    specs: [['Mesin', '3.8L Twin-Turbocharged V6'], ['Turbocharger', 'GT3-Spec Turbine'], ['Penggerak', 'All-Wheel Drive'], ['Kapasitas', '2+2 Penumpang']],
  },
  {
    id: 'sc-4',
    name: 'BMW M4 Competition Coupe M-xDrive',
    brand: 'BMW',
    category: 'sportscar',
    available: true,
    dailyRate: 8500000,
    hp: '510 HP',
    acceleration: '3.5s (0-100)',
    topSpeed: '290 km/h',
    transmission: '8-Speed M Steptronic',
    fuel: 'Bensin (RON 98)',
    seats: 4,
    plate: 'DK 444 BM',
    image: 'https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=1200&q=85',
    description: 'Performa coupe agresif beratap karbon dengan handling lincah khas divisi BMW Motorsport untuk rute pesisir Bali.',
    specs: [['Mesin', '3.0L S58 M TwinPower Turbo'], ['Penggerak', 'M xDrive (2WD RWD Mode)'], ['Atap', 'CFRP Carbon'], ['Audio', 'Harman Kardon Surround']],
  },

  // --- 3. SEDAN (EXECUTIVE & PERFORMANCE) ---
  {
    id: 'sd-1',
    name: 'Mercedes-AMG S63 E-Performance Long',
    brand: 'Mercedes-Benz',
    category: 'sedan',
    available: true,
    dailyRate: 14000000,
    hp: '802 HP',
    acceleration: '3.3s (0-100)',
    topSpeed: '290 km/h',
    transmission: '9-Speed AMG SPEEDSHIFT',
    fuel: 'Hybrid / Petrol',
    seats: 4,
    plate: 'DK 63 VIP',
    image: 'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?auto=format&fit=crop&w=1200&q=85',
    description: 'Kabin First-Class mewah dengan suspensi udara AIRMATIC dan performa buas V8 Bi-Turbo Formula 1.',
    specs: [['Mesin', '4.0L V8 Bi-Turbo + Electric Motor'], ['Kabin', 'First-Class Chauffeur Suite'], ['Audio', 'Burmester 4D High-End Sound'], ['Suspensi', 'Active Ride Control']],
  },
  {
    id: 'sd-2',
    name: 'Audi RS7 Sportback Carbon Black',
    brand: 'Audi',
    category: 'sedan',
    available: true,
    dailyRate: 10500000,
    hp: '600 HP',
    acceleration: '3.6s (0-100)',
    topSpeed: '305 km/h',
    transmission: '8-Speed Tiptronic Quattro',
    fuel: 'Bensin (RON 98)',
    seats: 5,
    plate: 'DK 777 RS',
    image: 'https://images.unsplash.com/photo-1603584173870-7f23fdae1b7a?auto=format&fit=crop&w=1200&q=85',
    description: 'Siluet fastback dramatis berpintu frameless yang menyatukan kepraktisan 5 pintu dengan daya pacu supercar.',
    specs: [['Mesin', '4.0L TFSI Twin-Turbo V8'], ['Penggerak', 'Permanent Quattro AWD'], ['Velg', '22-inch 5-V Spoke Carbon'], ['Lampu', 'HD Matrix LED Laser Light']],
  },
  {
    id: 'sd-3',
    name: 'BMW M5 Competition LCI',
    brand: 'BMW',
    category: 'sedan',
    available: true,
    dailyRate: 9500000,
    hp: '625 HP',
    acceleration: '3.3s (0-100)',
    topSpeed: '305 km/h',
    transmission: '8-Speed M Steptronic',
    fuel: 'Bensin (RON 98)',
    seats: 5,
    plate: 'DK 555 BM',
    image: 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=1200&q=85',
    description: 'Sedan bisnis bertenaga buas. Memberikan kenyamanan perjalanan jarak jauh dengan stabilitas mutlak.',
    specs: [['Mesin', '4.4L M TwinPower Turbo V8'], ['Differential', 'Active M Differential'], ['Mode Drive', '4WD / 4WD Sport / 2WD RWD'], ['Kenyamanan', 'Ventilated M Multifunction Seats']],
  },
  {
    id: 'sd-4',
    name: 'Lexus LS 500 Executive Takumi',
    brand: 'Lexus',
    category: 'sedan',
    available: true,
    dailyRate: 7500000,
    hp: '415 HP',
    acceleration: '4.6s (0-100)',
    topSpeed: '250 km/h',
    transmission: '10-Speed Direct-Shift',
    fuel: 'Bensin (RON 95+)',
    seats: 4,
    plate: 'DK 500 LX',
    image: 'https://images.unsplash.com/photo-1502877338535-766e1452684a?auto=format&fit=crop&w=1200&q=85',
    description: 'Kesenian kerajinan tangan khas Jepang (Takumi Craftsmanship) dengan kabin senyap kedap suara dan kursi pijat Shiatsu.',
    specs: [['Kabin', 'Ottoman Reclining Seat with Shiatsu'], ['Panel', 'Kiriko Cut Glass Trim'], ['Audio', 'Mark Levinson 23-Speaker'], ['Kenyamanan', 'Pneumatic Air Suspension']],
  },

  // --- 4. BIKE (SUPERBIKE & LUXURY SCOOTER) ---
  {
    id: 'bk-1',
    name: 'Ducati Panigale V4 S Corse',
    brand: 'Ducati',
    category: 'bike',
    available: true,
    dailyRate: 3500000,
    hp: '215 HP',
    acceleration: '3.1s (0-100)',
    topSpeed: '300+ km/h',
    transmission: '6-Speed Quick Shift EVO 2',
    fuel: 'Bensin (RON 98)',
    seats: 1,
    plate: 'DK 4444 DC',
    image: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=1200&q=85',
    description: 'Karakter murni motor balap MotoGP. Dilengkapi winglet aerodinamis dan suspensi elektronik Öhlins Smart EC 2.0.',
    specs: [['Mesin', '1.103cc Desmosedici Stradale V4'], ['Suspensi', 'Öhlins Smart EC 2.0'], ['Bobot Basah', '195 kg'], ['Pengereman', 'Brembo Stylema Calipers']],
  },
  {
    id: 'bk-2',
    name: 'BMW S1000RR M-Package',
    brand: 'BMW Motorrad',
    category: 'bike',
    available: true,
    dailyRate: 3200000,
    hp: '207 HP',
    acceleration: '3.0s (0-100)',
    topSpeed: '303 km/h',
    transmission: '6-Speed Shift Assist Pro',
    fuel: 'Bensin (RON 98)',
    seats: 1,
    plate: 'DK 1000 RR',
    image: 'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=1200&q=85',
    description: 'Superbike Jerman berteknologi ShiftCam dengan velg karbon M-Carbon. Penguasa jalur aspal cepat dan berliku.',
    specs: [['Mesin', '999cc 4-Silinder BMW ShiftCam'], ['Velg', 'M-Carbon Wheels'], ['Elektronik', 'DTC Traction Control 6-Axis'], ['Layar', '6.5-inch TFT Connectivity']],
  },
  {
    id: 'bk-3',
    name: 'Kawasaki Ninja H2 Supercharged Carbon',
    brand: 'Kawasaki',
    category: 'bike',
    available: true,
    dailyRate: 3800000,
    hp: '231 HP',
    acceleration: '2.9s (0-100)',
    topSpeed: '337 km/h',
    transmission: '6-Speed Dog-Ring',
    fuel: 'Bensin (RON 98)',
    seats: 1,
    plate: 'DK 2222 H2',
    image: 'https://images.unsplash.com/photo-1571188654249-7a9621147a46?auto=format&fit=crop&w=1200&q=85',
    description: 'Satu-satunya motor produksi massal di dunia dengan Supercharger induksi paksa untuk akselerasi tak tertandingi.',
    specs: [['Mesin', '998cc In-Line 4 Supercharged'], ['Turbin', 'Kawasaki Aerospace Turbine'], ['Bodi', 'Carbon Upper Cowl'], ['Finishing', 'Mirror Coated Matte Spark']],
  },
  {
    id: 'bk-4',
    name: 'Vespa Sei Giorni 300 HPE Special Edition',
    brand: 'Vespa',
    category: 'bike',
    available: true,
    dailyRate: 950000,
    hp: '23.8 HP',
    acceleration: '7.8s (0-100)',
    topSpeed: '125 km/h',
    transmission: 'CVT Otomatis',
    fuel: 'Bensin (RON 92+)',
    seats: 2,
    plate: 'DK 6666 VS',
    image: 'https://images.unsplash.com/photo-1609630875171-b1321377ee65?auto=format&fit=crop&w=1200&q=85',
    description: 'Gaya retro legenda balap 6 hari Varese 1951 dipadu mesin modern HPE 300cc lincah untuk menyusuri Canggu & Seminyak.',
    specs: [['Mesin', '278cc High Performance Engine (HPE)'], ['Gaya', 'Faro Basso (Headlamp Spakbor)'], ['Pengereman', 'ABS Dual-Channel + ASR'], ['Kapasitas', '2 Penumpang Nyaman']],
  },
]

/* Registri opsi layanan tambahan (Add-ons) yang dapat dipilih di keranjang sewa */
export const ADDONS_REGISTRY = [
  {
    id: 'addon-driver',
    name: 'Chauffeur VVIP Service',
    description: 'Pengemudi profesional tersertifikasi protokol privasi dan keselamatan VVIP.',
    pricePerDay: 350000,
    applicableCategories: ['hypercar', 'sportscar', 'sedan'],
  },
  {
    id: 'addon-gear',
    name: 'AGV Pista GP RR & Dainese Gear Set',
    description: 'Helm balap FIM homologated dan jaket protektor kulit premium.',
    pricePerDay: 75000,
    applicableCategories: ['bike'],
  },
  {
    id: 'addon-waiver',
    name: 'Zero-Deductible Damage Waiver',
    description: 'Perlindungan komprehensif tanpa potongan klaim untuk bodi, kaca, dan velg.',
    pricePerDay: 250000,
    applicableCategories: ['hypercar', 'sportscar', 'sedan', 'bike'],
  },
]

/* Registri data tanya jawab FAQ seputar persyaratan & alur sewa KendaraKu */
export const FAQS_DATA = [
  ['Apa syarat utama untuk menyewa supercar / motor performa tinggi di KendaraKu?', 'Penyewa wajib memiliki SIM A / SIM C aktif, identitas diri resmi (KTP / Paspor), serta menyelesaikan proses verifikasi identitas instan dan penempatan deposit jaminan sebelum serah terima unit.'],
  ['Bagaimana skema pembayaran uang muka (DP 30%) dan pelunasannya?', 'Untuk mengamankan jadwal sewa, Anda cukup membayar Down Payment (DP) sebesar 30% dari total nilai transaksi. Pelunasan sisa 70% dapat dilakukan saat unit diserahterimakan di lokasi penjemputan.'],
  ['Apakah kendaraan dilindungi oleh asuransi komprehensif?', 'Seluruh armada KendaraKu dilindungi asuransi dasar komprehensif. Anda juga dapat memilih layanan proteksi Zero-Deductible Damage Waiver pada keranjang sewa untuk ketenangan pikiran maksimal tanpa klausul tersembunyi.'],
  ['Bagaimana mekanisme serah terima armada di Bali?', 'Kami menyediakan layanan antar-jemput armada langsung ke Bandara Internasional I Gusti Ngurah Rai, hotel bintang lima, maupun private villa Anda di kawasan Denpasar, Badung, Gianyar, dan sekitarnya.'],
  ['Apakah armada dapat disewa untuk kebutuhan photoshoot atau produksi video komersial?', 'Tentu saja. Armada Hyper Car dan Sports Car kami sering digunakan untuk kebutuhan visual production, pernikahan mewah, serta peluncuran brand eksklusif. Hubungi VIP Concierge kami untuk kebutuhan khusus ini.'],
]

// =============================================================================
// 2. HELPER UTILITIES (FUNGSI PENDUKUNG MATEMATIKA & FORMATTING TANGGAL)
// =============================================================================

/* Function formatRupiah:
 * Mengonversi angka integer nominal menjadi format mata uang Rupiah Indonesia (IDR).
 * Contoh: 65000000 -> "Rp 65.000.000"
 */
export const formatRupiah = (amount) => `Rp ${new Intl.NumberFormat('id-ID').format(amount)}`

/* Function dateString:
 * Mengonversi objek Date bawaan JavaScript menjadi string ISO tanggal "YYYY-MM-DD".
 */
export const dateString = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`

/* Function today:
 * Mengambil tanggal hari ini dalam format string "YYYY-MM-DD".
 */
export const today = () => dateString(new Date())

/* Function futureDate:
 * Menghitung tanggal di masa depan (hari ini + n hari).
 * Berguna untuk menetapkan default tanggal sewa di form pemesanan instan.
 */
export const futureDate = (days) => {
  const date = new Date()
  date.setDate(date.getDate() + days)
  return dateString(date)
}

/* Function durationInDays:
 * Menghitung selisih durasi sewa antara tanggal mulai (start) dan selesai (end) dalam satuan hari.
 * Logic: Selisih timestamp milidetik dibagi 86.400.000 (1 hari), dibulatkan ke atas (Math.ceil),
 * dan diproteksi minimal bernilai 1 hari (Math.max).
 */
export const durationInDays = (start, end) => Math.max(1, Math.ceil((new Date(`${end}T00:00:00`) - new Date(`${start}T00:00:00`)) / 86400000))

// =============================================================================
// 3. IMPLEMENTASI KOMPONEN UI ANTARMUKA
// =============================================================================

/* =============================================================================
 * 3.1 FLOATING NAVBAR (NAVIGASI KAPSUL MELAYANG)
 * Komponen ini untuk: Header navigasi utama bertema luxury glassmorphism (sticky).
 * Berisi identitas brand KendaraKu, tautan anchor scroll halus, indikator counter
 * keranjang armada, dan tombol pembuka modal login/status pengguna.
 * ============================================================================= */
function FloatingNavbar({ cartCount, onOpenCart, user }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const links = [
    ['Showcase', 'showcase'],
    ['Katalog', 'katalog'],
    ['Layanan', 'layanan'],
    ['Keunggulan', 'keunggulan'],
    ['FAQ', 'faq'],
  ]

  /* Function scrollTo:
   * Melakukan scroll halus (smooth scroll) ke elemen section target berdasarkan ID,
   * serta otomatis menutup menu drawer mobile jika sedang dalam keadaan terbuka.
   */
  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
    setMobileMenuOpen(false)
  }

  return (
    <header className="sticky top-5 z-40 px-4 sm:px-6">
      <nav
        aria-label="Navigasi Utama"
        className="mx-auto flex h-14 max-w-6xl items-center justify-between rounded-full border border-white/[0.12] bg-[#0B0C0E]/65 px-4 backdrop-blur-2xl backdrop-saturate-150 shadow-[0_16px_40px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.18)] transition-all duration-300 hover:border-white/[0.22] hover:bg-[#0B0C0E]/75 sm:px-6"
      >
        {/* Brand Monogram: Minimalist High-Craft Typography */}
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="group flex items-center gap-3 text-left focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#D90429] rounded-full py-1 pr-3 transition duration-200"
        >
          <img
            src="/KendaraKu Logo SVG.svg"
            alt="KendaraKu Logo"
            className="h-8 w-8 object-contain transition-transform duration-300 group-hover:scale-105"
          />
          <div className="flex flex-col">
            <span className="text-sm sm:text-base font-black tracking-tight text-[#F5F5F7] font-display leading-tight">
              KENDARA<span className="text-[#D90429]">KU</span>
            </span>
            <span className="text-[8.5px] font-mono tracking-[0.25em] text-[#9DA1AD] uppercase -mt-0.5">
              BALI ATELIER
            </span>
          </div>
        </button>

        {/* Desktop Nav Links: Pure Typographic Restraint (No Nested Card Bloat) */}
        <div className="hidden items-center gap-8 md:flex">
          {links.map(([label, id]) => (
            <button
              key={id}
              onClick={() => scrollTo(id)}
              className="group relative py-1 text-[11px] font-mono font-medium tracking-[0.18em] uppercase text-[#9DA1AD] transition-colors duration-200 hover:text-white focus-visible:outline-none"
            >
              <span>{label}</span>
              {/* Understated Minimalist Hairline Hover Dot */}
              <span className="absolute -bottom-1 left-1/2 h-0.5 w-0 -translate-x-1/2 rounded-full bg-[#D90429] transition-all duration-300 group-hover:w-3" />
            </button>
          ))}
        </div>

        {/* Action Controls: Machined Precision Pills */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          {/* Cart Trigger */}
          <button
            onClick={onOpenCart}
            aria-label={`Buka keranjang sewa (${cartCount} unit)`}
            className="group relative flex items-center gap-2.5 rounded-full border border-white/[0.12] bg-white/[0.04] px-3.5 py-1.5 text-xs font-mono font-semibold tracking-wider text-[#F5F5F7] backdrop-blur-md transition-all duration-200 hover:border-[#D90429]/60 hover:bg-[#D90429]/10 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#D90429]"
          >
            <CarFront size={15} className="text-[#D90429] transition-transform duration-200 group-hover:-translate-y-0.5" />
            <span className="hidden sm:inline text-[11px] uppercase">Armada</span>
            {cartCount > 0 ? (
              <span className="grid h-4.5 min-w-4.5 place-items-center rounded-full bg-[#D90429] px-1 text-[9.5px] font-extrabold text-white font-mono shadow-[0_0_10px_rgba(217,4,41,0.5)]">
                {cartCount}
              </span>
            ) : (
              <span className="text-white/30 text-[10px]">0</span>
            )}
          </button>

          {/* User Auth Controls: Multipage Routing (Dashboard Link) */}
          {user.isLoggedIn ? (
            <div className="hidden sm:flex items-center">
              <Link
                to={user.role === 'admin' ? '/admin' : '/dashboard'}
                title={user.role === 'admin' ? 'Buka Konsol Administrasi' : 'Buka Dashboard Pelanggan'}
                className="group inline-flex items-center gap-1.5 rounded-full border border-white/[0.12] bg-white/[0.04] px-3.5 py-1.5 font-mono text-xs font-semibold tracking-wider text-[#F5F5F7] transition-all duration-200 hover:border-white/30 hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white"
              >
                <span className="text-[11px] uppercase tracking-wider">Dashboard</span>
                <ArrowRight
                  size={13}
                  className="text-[#9DA1AD] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-white"
                />
              </Link>
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-2">
              <Link
                to="/login"
                className="rounded-full border border-white/[0.12] bg-white/[0.04] px-3.5 py-1.5 text-xs font-mono font-semibold tracking-wider text-[#F5F5F7] transition-all duration-200 hover:border-white/30 hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white"
              >
                <span className="text-[11px] uppercase">Masuk</span>
              </Link>
              <Link
                to="/register"
                className="rounded-full bg-[#D90429] px-4 py-1.5 text-xs font-mono font-bold tracking-wider text-white shadow-[0_0_12px_rgba(217,4,41,0.4)] transition-all duration-200 hover:bg-[#b00320] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#D90429]"
              >
                <span className="text-[11px] uppercase">Daftar</span>
              </Link>
            </div>
          )}

          {/* Mobile Hamburger Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Menu"
            className="grid h-8 w-8 place-items-center rounded-full border border-white/[0.12] bg-white/[0.04] text-[#F5F5F7] transition duration-200 hover:bg-white/[0.1] md:hidden"
          >
            {mobileMenuOpen ? <X size={16} /> : <Menu size={16} />}
          </button>
        </div>
      </nav>

      {/* Mobile Dropdown Menu: Sculpted Minimalist Panel */}
      {mobileMenuOpen && (
        <div className="mx-auto mt-2 max-w-6xl rounded-2xl border border-white/[0.12] bg-[#0B0C0E]/90 p-4 backdrop-blur-2xl shadow-[0_20px_40px_rgba(0,0,0,0.8),inset_0_1px_0_rgba(255,255,255,0.12)] md:hidden animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="flex flex-col gap-1">
            {links.map(([label, id]) => (
              <button
                key={id}
                onClick={() => scrollTo(id)}
                className="w-full rounded-xl px-4 py-2.5 text-left font-mono text-xs font-semibold tracking-wider uppercase text-[#CBD0DC] transition hover:bg-white/[0.06] hover:text-white"
              >
                {label}
              </button>
            ))}
            {user.isLoggedIn ? (
              <div className="mt-3 pt-3 border-t border-white/10">
                <Link
                  to={user.role === 'admin' ? '/admin' : '/dashboard'}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex w-full items-center justify-between rounded-xl border border-white/[0.12] bg-white/[0.04] px-4 py-2.5 font-mono text-xs font-bold tracking-wider uppercase text-[#F5F5F7] transition hover:bg-white/[0.08] hover:border-white/25"
                >
                  <span className="text-[11px] uppercase tracking-wider">Dashboard</span>
                  <ArrowRight size={14} className="text-[#9DA1AD]" />
                </Link>
              </div>
            ) : (
              <div className="mt-3 pt-3 border-t border-white/10 flex items-center gap-2">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 rounded-xl border border-white/10 bg-white/[0.04] py-2.5 text-center font-mono text-xs font-bold tracking-wider text-white uppercase transition hover:bg-white/[0.08]"
                >
                  Masuk
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 rounded-xl bg-[#D90429] py-2.5 text-center font-mono text-xs font-bold tracking-wider text-white uppercase shadow-[0_0_12px_rgba(217,4,41,0.4)] transition hover:bg-[#b00320]"
                >
                  Daftar
                </Link>
              </div>
            )}  
          </div>
        </div>
      )}
    </header>
  )
}

/* =============================================================================
 * 3.2 HERO SECTION (BANNER UTAMA & KONSOL RESERVASI CEPAT)
 * Komponen ini untuk: Bagian visual pembuka berisikan headline filosofi brand,
 * ringkasan penawaran, serta panel formulir reservasi instan untuk memilih
 * tanggal pengambilan/pengembalian armada dan filter kategori cepat.
 * Terintegrasi dinamis dengan backend untuk filter anti-overlapping armada
 * dan menerapkan gating durasi sewa > 7 hari bagi pengunjung tanpa akun.
 * ============================================================================= */
function HeroSection({
  globalDates,
  setGlobalDates,
  onSearchCategory,
  onSearchAvailability,
  categories = CATEGORIES,
  user,
  onRequireAuth,
}) {
  const [selectedCat, setSelectedCat] = useState('all')

  /* Logic duration & isOverGuestLimit:
   * Menghitung total durasi hari sewa dan memeriksa apakah pengunjung (tamu belum login)
   * melebihi batas kebijakan sewa tanpa akun (maksimal 7 hari).
   */
  const duration = durationInDays(globalDates.start, globalDates.end)
  const isOverGuestLimit = !user?.isLoggedIn && duration > 7

  /* Function handleSubmitSearch:
   * Menangani pengiriman formulir pencarian ketersediaan armada.
   * Jika pengunjung memilih durasi > 7 hari tanpa login, picu callback onRequireAuth.
   * Jika valid, picu filter kategori dan pembaruan armada dinamis ke backend lalu gulir ke katalog.
   */
  const handleSubmitSearch = () => {
    if (isOverGuestLimit) {
      onRequireAuth?.(
        `Penyewaan dengan durasi ${duration} hari memerlukan akun terdaftar. Silakan masuk atau buat akun KendaraKu.`
      )
      return
    }

    onSearchCategory(selectedCat)
    onSearchAvailability?.(globalDates.start, globalDates.end, selectedCat)
    document.getElementById('katalog')?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <section id="hero" className="relative overflow-hidden pt-8 pb-16 sm:pt-14 sm:pb-24 lg:pt-20 lg:pb-28">
      {/* Ambient Crimson Glow Backdrop */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_70%_20%,rgba(217,4,41,0.14),transparent_50%),radial-gradient(ellipse_at_20%_80%,rgba(141,8,1,0.1),transparent_50%)]" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-5 lg:grid-cols-[1.1fr_0.9fr] lg:px-8">
        {/* Left Column: Vision & Brand Narrative */}
        <div>
          <h1 className="text-4xl font-black tracking-tight text-[#F5F5F7] font-display sm:text-6xl lg:text-7xl leading-[1.05]">
            Jalan Nyaman,
            <br />
            <span className="text-[#D90429]">Bebas Tujuan.</span>
          </h1>

          <p className="mt-6 max-w-xl text-xs sm:text-sm leading-relaxed text-[#9DA1AD]">
            Rasakan impresi berkendara armada eksotis, performa tinggi, dan sedan eksekutif di Pulau Dewata. Layanan sewa lepas kunci maupun dengan sopir berstandar VVIP dengan harga transparan tanpa kompromi.
          </p>

          {/* Dual Action Buttons */}
          <div className="mt-8 flex flex-wrap gap-4">
            <button
              onClick={() => document.getElementById('showcase')?.scrollIntoView({ behavior: 'smooth' })}
              className="flex items-center gap-2 rounded-full bg-[#D90429] px-7 py-3.5 text-xs font-extrabold tracking-widest text-white shadow-xl shadow-[#D90429]/30 transition hover:bg-[#b00320] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D90429]"
            >
              Eksplorasi Koleksi KendaraKu <ArrowRight size={15} />
            </button>
            <button
              onClick={() => document.getElementById('layanan')?.scrollIntoView({ behavior: 'smooth' })}
              className="flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-7 py-3.5 text-xs font-bold tracking-widest text-[#F5F5F7] transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              Tentang KendaraKu
            </button>
          </div>

        </div>

        {/* Right Column: Quick Trip Planner Panel */}
        <div className="relative rounded-3xl border border-white/10 bg-[#141416]/90 p-6 backdrop-blur-2xl shadow-2xl shadow-black/80 sm:p-8">
          <div className="mb-6 flex items-start justify-between border-b border-white/10 pb-5">
            <div>
              <h2 className="mt-1 text-xl font-bold tracking-tight text-[#F5F5F7] font-display">
                Jadwalkan Perjalanan Anda
              </h2>
            </div>
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-[#D90429]/10 text-[#D90429]">
              <CalendarDays size={20} />
            </span>
          </div>

          <div className="space-y-4">
            {/* Date Pickers */}
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="text-[11px] font-mono uppercase tracking-wider text-[#9DA1AD]">
                  Tanggal Ambil Unit
                </span>
                <input
                  type="date"
                  min={today()}
                  value={globalDates.start}
                  onChange={(e) =>
                    setGlobalDates({
                      ...globalDates,
                      start: e.target.value,
                      end: e.target.value >= globalDates.end ? futureDate(durationInDays(today(), e.target.value) + 1) : globalDates.end,
                    })
                  }
                  className="mt-2 w-full rounded-xl border border-white/10 bg-[#0B0C0E] px-3.5 py-3 text-xs font-mono text-[#F5F5F7] [color-scheme:dark] focus:border-[#D90429] focus:outline-none focus:ring-1 focus:ring-[#D90429]"
                />
              </label>

              <label className="block">
                <span className="text-[11px] font-mono uppercase tracking-wider text-[#9DA1AD]">
                  Tanggal Pengembalian
                </span>
                <input
                  type="date"
                  min={globalDates.start}
                  value={globalDates.end}
                  onChange={(e) => setGlobalDates({ ...globalDates, end: e.target.value })}
                  className="mt-2 w-full rounded-xl border border-white/10 bg-[#0B0C0E] px-3.5 py-3 text-xs font-mono text-[#F5F5F7] [color-scheme:dark] focus:border-[#D90429] focus:outline-none focus:ring-1 focus:ring-[#D90429]"
                />
              </label>
            </div>

            {/* Quick Category Filter Selector */}
            <div>
              <span className="text-[11px] font-mono uppercase tracking-wider text-[#9DA1AD]">
                Kategori Pilihan
              </span>
              <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4 max-h-40 overflow-y-auto pr-1">
                {categories.filter((c) => c.id !== 'all').map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCat(cat.id)}
                    className={`rounded-xl border py-2.5 px-2 text-center text-[10px] font-bold uppercase transition ${
                      selectedCat === cat.id
                        ? 'border-[#D90429] bg-[#D90429]/20 text-[#F5F5F7]'
                        : 'border-white/10 bg-[#0B0C0E] text-[#9DA1AD] hover:border-white/20'
                    }`}
                  >
                    {cat.name.split(' ')[0]}
                  </button>
                ))}
              </div>
            </div>

            {/* Duration Summary Pill */}
            <div
              className={`flex items-center justify-between rounded-xl border px-4 py-3 text-xs font-mono transition-colors ${
                isOverGuestLimit
                  ? 'border-amber-500/40 bg-amber-500/10 text-amber-200'
                  : 'border-white/10 bg-[#0B0C0E] text-[#9DA1AD]'
              }`}
            >
              <span className="flex items-center gap-1.5">
                {isOverGuestLimit && <Lock size={13} className="text-amber-400" />}
                <span>Estimasi Durasi Sewa:</span>
              </span>
              <span className={`font-bold ${isOverGuestLimit ? 'text-amber-400' : 'text-[#D90429]'}`}>
                {duration} Hari {isOverGuestLimit && '• Batas Tamu 1–7 Hari'}
              </span>
            </div>

            {/* Contextual Notice untuk Pengunjung dengan Durasi > 7 Hari */}
            {isOverGuestLimit && (
              <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-3 text-[11px] leading-relaxed text-amber-200/90 font-sans">
                <span className="font-bold text-amber-300">Pemberitahuan Reservasi:</span> Untuk durasi sewa lebih dari 7 hari, silakan masuk atau daftarkan akun KendaraKu untuk mengonfirmasi ketersediaan armada jangka panjang.
              </div>
            )}

            {/* Submit Action: Otomatis beradaptasi antara Cari Unit atau Masuk Akun */}
            {isOverGuestLimit ? (
              <button
                type="button"
                onClick={handleSubmitSearch}
                className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-amber-500 hover:bg-amber-400 py-4 text-xs font-extrabold uppercase tracking-widest text-black shadow-xl shadow-amber-500/20 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
              >
                <Lock size={15} /> Masuk Akun untuk Sewa {duration} Hari
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmitSearch}
                className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-[#D90429] py-4 text-xs font-extrabold uppercase tracking-widest text-white shadow-xl shadow-[#D90429]/40 transition hover:bg-[#b00320] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D90429]"
              >
                Cari Unit Tersedia <ArrowRight size={16} />
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

/* =============================================================================
 * 3.3 EDITORIAL SHOWCASE POSTER (REVOLVING OVERSLIDE 3D CAROUSEL)
 * Komponen ini untuk: Panggung interaktif showcase armada unggulan (flagship) dengan
 * efek Revolving Overslide 3D multi-card carousel dan kontrol tombol overlay kiri-kanan.
 * Menampilkan 4 unit mahakarya dari masing-masing kategori disiplin.
 * ============================================================================= */
function EditorialShowcasePoster({ onSelectVehicle, onAddToCart, vehicles = [] }) {
  /* Logic posterUnits:
   * Mengambil hingga 4 unit armada representatif teratas dari database/API backend.
   */
  const posterUnits = useMemo(() => {
    if (!vehicles || vehicles.length === 0) return []
    return vehicles.slice(0, 4)
  }, [vehicles])

  const [currentIndex, setCurrentIndex] = useState(0)

  const total = posterUnits.length

  if (total === 0) return null

  /* Function nextCar & prevCar:
   * Menggeser index kartu aktif secara sirkular berulang (loop modulo)
   * ke arah maju (next) atau mundur (prev).
   */
  const nextCar = () => setCurrentIndex((prev) => (prev + 1) % total)
  const prevCar = () => setCurrentIndex((prev) => (prev - 1 + total) % total)

  /* Function getOffset:
   * Menghitung posisi jarak relatif sirkular antara kartu index ke-idx dengan unit aktif.
   * Nilai offset:
   *   0  -> Kartu utama (posisi tengah, skala 100%, z-index 30, opacity penuh)
   *   1  -> Kartu kanan (geser ke kanan, skala 84%, z-index 10, opacity 45%)
   *  -1  -> Kartu kiri (geser ke kiri, skala 84%, z-index 10, opacity 45%)
   *  >=2 -> Kartu belakang (tersembunyi)
   */
  const getOffset = (idx) => {
    let diff = (idx - currentIndex) % total
    if (diff > total / 2) diff -= total
    if (diff < -total / 2) diff += total
    return diff
  }

  return (
    <section id="showcase" className="relative overflow-hidden bg-[#0B0C0E] py-20 sm:py-28 text-white border-y border-white/[0.08]">
      {/* Ambient Radial Depth & Architectural Watermark */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_50%_0%,rgba(217,4,41,0.14),transparent_70%)]" />
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden">
        <span className="select-none font-display text-[13vw] font-black uppercase tracking-tight text-white/[0.02] whitespace-nowrap">
          KENDARAKU BESPOKE
        </span>
      </div>

      <div className="relative mx-auto max-w-7xl px-5 lg:px-8">
        {/* Section Masthead: Centered Editorial Stance */}
        <div className="text-center border-b border-white/[0.08] pb-8">
          <h2 className="mt-3 text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-[#F5F5F7] font-display leading-[1.04]">
            Puncak Performa, <br />
            <span className="text-[#D90429]">Diberikan oleh KendaraKu.</span>
          </h2>
         </div>

        {/* Revolving Overslide Stage (Overlapping 3D Multi-Card Carousel with Embedded Stage Overlay Controls) */}
        <div className="mt-10 relative h-[480px] sm:h-[540px] lg:h-[600px] w-full flex items-center justify-center overflow-hidden">
          {/* Floating Stage Overlay Left Arrow */}
          <button
            onClick={prevCar}
            aria-label="Armada sebelumnya"
            className="absolute left-3 sm:left-6 lg:left-8 z-40 top-1/2 -translate-y-1/2 grid h-12 w-12 sm:h-14 sm:w-14 place-items-center rounded-full border border-white/20 bg-black/60 text-white backdrop-blur-xl shadow-[0_8px_24px_rgba(0,0,0,0.7),inset_0_1px_1px_rgba(255,255,255,0.3)] transition-all duration-300 hover:border-white/40 hover:bg-[#D90429] hover:scale-105 active:scale-95 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D90429]"
          >
            <ChevronLeft size={22} className="transition-transform duration-200 group-hover:-translate-x-0.5" />
          </button>

          {/* Floating Stage Overlay Right Arrow */}
          <button
            onClick={nextCar}
            aria-label="Armada berikutnya"
            className="absolute right-3 sm:right-6 lg:right-8 z-40 top-1/2 -translate-y-1/2 grid h-12 w-12 sm:h-14 sm:w-14 place-items-center rounded-full border border-white/20 bg-black/60 text-white backdrop-blur-xl shadow-[0_8px_24px_rgba(0,0,0,0.7),inset_0_1px_1px_rgba(255,255,255,0.3)] transition-all duration-300 hover:border-white/40 hover:bg-[#D90429] hover:scale-105 active:scale-95 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D90429]"
          >
            <ChevronRight size={22} className="transition-transform duration-200 group-hover:translate-x-0.5" />
          </button>
          {posterUnits.map((car, idx) => {
            const diff = getOffset(idx)
            const isActive = diff === 0
            const isRight = diff === 1
            const isLeft = diff === -1

            // Positional classes based on circular offset
            let positionClasses = 'scale-[0.7] opacity-0 pointer-events-none z-0'
            if (isActive) {
              positionClasses = 'translate-x-0 scale-100 z-30 opacity-100 pointer-events-auto shadow-[0_30px_70px_rgba(0,0,0,0.9),inset_0_1px_1.5px_rgba(255,255,255,0.25)] border-white/20'
            } else if (isRight) {
              positionClasses = 'translate-x-[48%] sm:translate-x-[56%] lg:translate-x-[64%] scale-[0.84] z-10 opacity-45 hover:opacity-80 cursor-pointer border-white/10 brightness-75 hover:brightness-100'
            } else if (isLeft) {
              positionClasses = '-translate-x-[48%] sm:-translate-x-[56%] lg:-translate-x-[64%] scale-[0.84] z-10 opacity-45 hover:opacity-80 cursor-pointer border-white/10 brightness-75 hover:brightness-100'
            }

            return (
              <div
                key={car.id}
                onClick={() => {
                  if (!isActive) setCurrentIndex(idx)
                }}
                className={`absolute w-[92%] sm:w-[84%] lg:w-[74%] max-w-5xl h-full rounded-3xl overflow-hidden border bg-[#141416] transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${positionClasses}`}
              >
                {/* Vehicle Background Photograph */}
                <img
                  src={car.image}
                  alt={car.name}
                  className="absolute inset-0 h-full w-full object-cover"
                />

                {/* Cinematic Vignette Overlays */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B0C0E] via-[#0B0C0E]/50 to-transparent" />
                <div className="absolute inset-0 bg-gradient-to-r from-[#0B0C0E]/90 via-[#0B0C0E]/20 to-transparent" />

                {/* Peeking Slide Header & Quick Rotator Prompt */}
                {!isActive && (
                  <div className="absolute inset-0 z-20 flex flex-col justify-between p-6 sm:p-8 bg-black/40 backdrop-blur-[2px]">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold text-[#D90429] uppercase tracking-wider">
                        0{idx + 1} // {car.category.toUpperCase()}
                      </span>
                      <span className="font-mono text-[10px] text-white/60">
                        {isRight ? 'KLIK ROTASI KE KANAN →' : '← KLIK ROTASI KE KIRI'}
                      </span>
                    </div>
                    <div>
                      <h4 className="text-xl sm:text-2xl font-black text-white font-display">
                        {car.name}
                      </h4>
                      <p className="mt-1 font-telemetry text-sm text-[#9DA1AD]">
                        {formatRupiah(car.dailyRate)} / hari
                      </p>
                    </div>
                  </div>
                )}

                {/* Active Slide Full Telemetry & Interactive Control Suite */}
                {isActive && (
                  <>
                    {/* Bottom Stage Overlay: Vehicle Name, Integrated Specs, and Action Dock */}
                    <div className="absolute inset-x-0 bottom-0 z-10 p-6 sm:p-8 lg:p-10 flex flex-col justify-end">
                      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
                        <div>
                          <span className="font-mono text-xs font-bold uppercase tracking-widest text-[#D90429]">
                            {car.categoryName || car.category}
                          </span>
                          <h3 className="mt-1 text-2xl sm:text-4xl lg:text-5xl font-black tracking-tight text-white font-display leading-[1.05]">
                            {car.name}
                          </h3>
                          <p className="mt-2 text-xs sm:text-sm text-[#9DA1AD] max-w-lg line-clamp-2">
                            {car.categoryDescription || 'Unit armada resmi terawat berkala dengan standar kenyamanan, performa, dan kebersihan prima untuk perjalanan di Bali.'}
                          </p>

                          {/* Authentic DB Metadata Strip (Tarif, Plat, Kategori, Status) */}
                          <div className="mt-5 flex flex-wrap items-center gap-4 sm:gap-6 border-t border-white/10 pt-4 font-mono text-xs">
                            <div>
                              <span className="block text-[9.5px] uppercase tracking-wider text-[#9DA1AD]">Tarif Harian</span>
                              <span className="font-telemetry text-sm sm:text-base font-bold text-white flex items-center gap-1">
                                {formatRupiah(car.dailyRate)} <span className="text-[10px] font-normal text-[#9DA1AD]">/hari</span>
                              </span>
                            </div>
                            <div className="h-6 w-px bg-white/10" />
                            <div>
                              <span className="block text-[9.5px] uppercase tracking-wider text-[#9DA1AD]">Plat Nomor</span>
                              <span className="font-telemetry text-sm sm:text-base font-bold text-white flex items-center gap-1">
                                <CarFront size={14} className="text-[#D90429]" /> {car.plate}
                              </span>
                            </div>
                            <div className="h-6 w-px bg-white/10" />
                            <div>
                              <span className="block text-[9.5px] uppercase tracking-wider text-[#9DA1AD]">Kategori</span>
                              <span className="font-telemetry text-sm sm:text-base font-bold text-white">
                                {car.categoryName || car.category}
                              </span>
                            </div>
                            <div className="h-6 w-px bg-white/10 hidden sm:block" />
                            <div className="hidden sm:block">
                              <span className="block text-[9.5px] uppercase tracking-wider text-[#9DA1AD]">Status Unit</span>
                              <span className={`font-telemetry text-sm sm:text-base font-bold ${car.available ? 'text-emerald-400' : 'text-amber-400'}`}>
                                {car.available ? 'TERSEDIA' : 'DIRESERVASI'}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Action Buttons Dock */}
                        <div className="flex flex-col sm:flex-row items-center gap-3 lg:justify-end">
                          <button
                            onClick={(e) => {
                              e.stopPropagation()
                              onSelectVehicle(car)
                            }}
                            className="w-full sm:w-auto rounded-full border border-white/20 bg-white/10 hover:bg-white/20 px-6 py-3 font-mono text-xs font-bold uppercase tracking-wider text-white backdrop-blur-md transition-all duration-200 active:scale-95 text-center"
                          >
                            Detail Spesifikasi
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation()
                              onAddToCart(car)
                            }}
                            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-[#D90429] hover:bg-[#b00320] px-7 py-3 font-mono text-xs font-bold uppercase tracking-wider text-white shadow-[0_0_24px_rgba(217,4,41,0.5)] transition-all duration-200 active:scale-95"
                          >
                            <ShoppingBag size={14} /> Sewa Unit
                          </button>
                        </div>
                      </div>
                    </div>
                  </>
                )}
              </div>
            )
          })}
        </div>

      </div>
    </section>
  )
}

/* =============================================================================
 * 3.4 FLEET CATALOG GRID (KATALOG LENGKAP & PENCARIAN REAL-TIME)
 * Komponen ini untuk: Menampilkan seluruh daftar armada kendaraan yang dapat disewa.
 * Dilengkapi fitur:
 * - Filter kategori armada (Semua, Hypercar, Sportscar, Sedan, Bike).
 * - Live search pencarian instan nama model atau merk kendaraan.
 * - Kartu spesifikasi teknis (output HP, akselerasi, top speed, transmisi).
 * - Indikator ketersediaan unit ("TERSEDIA" / "DIRESERVASI").
 * - Aksi sewa instan langsung ke keranjang atau buka modal detail teknis.
 * ============================================================================= */
function FleetCatalog({
  activeCategory,
  onCategoryChange,
  searchQuery,
  onSearchChange,
  onSelectVehicle,
  onAddToCart,
  vehicles,
  categories,
  isLoading,
  apiError,
  activeDates,
  onResetDates,
}) {
  /* Logic filteredVehicles:
   * Melakukan penyaringan ganda terhadap daftar armada (dari API atau fallback lokal) berdasarkan:
   * 1. Kategori aktif (activeCategory === 'all' atau cocok dengan car.category/slug).
   * 2. Kata kunci pencarian nama atau brand kendaraan secara case-insensitive.
   */
  const filteredVehicles = useMemo(() => {
    return vehicles.filter((car) => {
      const matchCat = activeCategory === 'all' || car.category === activeCategory
      const matchQuery =
        searchQuery.trim() === '' ||
        car.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (car.brand || '').toLowerCase().includes(searchQuery.toLowerCase())
      return matchCat && matchQuery
    })
  }, [vehicles, activeCategory, searchQuery])

  /* State visibleCount:
   * Mengatur jumlah kuota unit kendaraan yang ditampilkan secara bertahap (ekspansi per 10 unit).
   * Nilai awal ditetapkan 10 armada sesuai spesifikasi.
   */
  const [visibleCount, setVisibleCount] = useState(10)

  /* useEffect resetVisibleCount:
   * Mengembalikan kuota tampilan armada ke 10 unit awal setiap kali pengguna mengubah
   * kategori, kata kunci pencarian, atau filter rentang tanggal.
   */
  useEffect(() => {
    setVisibleCount(10)
  }, [activeCategory, searchQuery, activeDates])

  /* Logic displayedVehicles:
   * Mengambil potongan array armada sebanyak visibleCount (default: 10 unit awal),
   * untuk mendukung fitur ekspansi dinamis "Lihat Lebih Banyak".
   */
  const displayedVehicles = useMemo(() => {
    return filteredVehicles.slice(0, visibleCount)
  }, [filteredVehicles, visibleCount])

  return (
    <section id="katalog" className="scroll-mt-24 py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        {/* Section Title */}
        <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
          <div>
            <h2 className="mt-1 text-3xl font-black tracking-tight text-[#F5F5F7] font-display sm:text-5xl">
              Koleksi Eksklusif KendaraKu
            </h2>
          </div>

          <p className="max-w-md text-xs leading-6 text-[#9DA1AD] font-sans">
            Seluruh kendaraan berplat resmi yang terdaftar resmi di Indonesia dengan perawatan berkala dan kondisi prima siap jalan untuk pengalaman berkendara tak terlupakan.
          </p>
        </div>

        {/* Filter Bar & Search Input */}
        <div className="mt-8 flex flex-col gap-4 border-y border-white/10 py-5 sm:flex-row sm:items-center sm:justify-between">
          {/* Category Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 sm:pb-0">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => onCategoryChange(cat.id)}
                className={`whitespace-nowrap rounded-full px-4 py-2 text-xs font-bold uppercase transition ${
                  activeCategory === cat.id
                    ? 'bg-[#D90429] text-white shadow-lg shadow-[#D90429]/30'
                    : 'border border-white/10 bg-[#141416] text-[#9DA1AD] hover:border-white/20 hover:text-white'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          {/* Search Box */}
          <div className="relative min-w-[260px]">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9DA1AD]" />
            <input
              type="text"
              placeholder="Cari armada atau brand..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full rounded-full border border-white/10 bg-[#141416] pl-9 pr-4 py-2 text-xs text-[#F5F5F7] placeholder-[#636773] focus:border-[#D90429] focus:outline-none focus:ring-1 focus:ring-[#D90429]"
            />
          </div>
        </div>

        {/* Active Schedule Availability Filter Pill */}
        {activeDates && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#D90429]/30 bg-[#D90429]/5 px-4 py-3 text-xs font-mono">
            <div className="flex items-center gap-2 text-[#F5F5F7]">
              <CalendarDays size={15} className="text-[#D90429]" />
              <span>
                Menampilkan armada tersedia untuk tanggal:{' '}
                <strong className="text-white font-bold">{activeDates.start} s/d {activeDates.end}</strong>{' '}
                <span className="text-[#9DA1AD]">({durationInDays(activeDates.start, activeDates.end)} Hari)</span>
              </span>
            </div>
            {onResetDates && (
              <button
                type="button"
                onClick={onResetDates}
                className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-[11px] font-bold text-[#F5F5F7] transition hover:bg-white/10 hover:text-white"
              >
                <X size={13} /> Reset Jadwal (Semua Armada)
              </button>
            )}
          </div>
        )}

        {/* Fleet Grid */}
        <div className="mt-8">
          {/* Banner fallback jika API tidak tersedia */}
          {apiError && (
            <div className="mb-6 flex items-center gap-3 rounded-xl border border-amber-500/20 bg-amber-500/10 px-4 py-3 text-xs text-amber-400">
              <Info size={15} />
              <span>{apiError} Data akan diperbarui saat server aktif.</span>
            </div>
          )}

          {/* Skeleton loading */}
          {isLoading ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="h-80 animate-pulse rounded-2xl border border-white/5 bg-[#141416]" />
              ))}
            </div>
          ) : displayedVehicles.length > 0 ? (
            <>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {displayedVehicles.map((car) => (
                  <article
                    key={car.id}
                    className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-[#141416] transition duration-300 hover:-translate-y-1 hover:border-[#D90429]/50 hover:shadow-2xl hover:shadow-black"
                  >
                    {/* Vehicle Image Container */}
                    <div className="relative aspect-[16/10] overflow-hidden bg-[#0B0C0E]">
                      <img
                        src={car.image}
                        alt={car.name}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />

                      {/* Category Pill */}
                      <span className="absolute top-3 left-3 rounded-full bg-black/80 px-2.5 py-1 text-[10px] font-mono font-bold uppercase tracking-wider text-white backdrop-blur">
                        {car.category}
                      </span>

                      {/* Status Pill */}
                      <span
                        className={`absolute top-3 right-3 rounded-full px-2.5 py-1 text-[10px] font-mono font-bold ${
                          car.available
                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                            : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                        }`}
                      >
                        {car.available ? 'TERSEDIA' : 'DIRESERVASI'}
                      </span>
                    </div>

                    {/* Card Content */}
                    <div className="flex flex-1 flex-col justify-between p-5">
                      <div>
                        <div className="flex items-center justify-between text-[11px] font-mono text-[#9DA1AD]">
                          <span className="uppercase tracking-widest text-[#D90429] font-bold">
                            {car.categoryName || car.category}
                          </span>
                          <span>{car.plate}</span>
                        </div>

                        <h3 className="mt-1.5 text-base font-extrabold text-[#F5F5F7] font-display line-clamp-1">
                          {car.name}
                        </h3>

                        {/* Authentic DB Metadata Chips (Plat, Kategori, & Rating Bintang) */}
                        <div className="mt-3 flex flex-wrap items-center gap-2 text-[10px] font-mono text-[#9DA1AD]">
                          <span className="rounded-md border border-white/5 bg-[#1C1D21] px-2.5 py-1 text-[#F5F5F7]">
                            {car.plate}
                          </span>
                          <span className="rounded-md border border-white/5 bg-[#1C1D21] px-2.5 py-1 text-[#9DA1AD]">
                            {car.categoryName || car.category}
                          </span>
                          {car.rating && (
                            <span className="rounded-md border border-amber-500/20 bg-amber-500/10 px-2 py-1 text-amber-300 font-bold flex items-center gap-1">
                              ⭐ {car.rating}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Pricing & CTA Buttons */}
                      <div className="mt-5 border-t border-white/10 pt-4">
                        <div className="mb-3">
                          <span className="block text-[10px] font-mono uppercase text-[#9DA1AD]">
                            Harga Sewa
                          </span>
                          <span className="text-base font-black font-telemetry text-[#F5F5F7]">
                            {formatRupiah(car.dailyRate)}
                            <span className="text-[10px] font-normal text-[#9DA1AD]"> / hari</span>
                          </span>
                        </div>

                        <div className="grid grid-cols-[0.8fr_1.2fr] gap-2">
                          <button
                            onClick={() => onSelectVehicle(car)}
                            className="rounded-xl border border-white/15 bg-white/5 py-2.5 text-center text-xs font-bold text-[#F5F5F7] transition hover:bg-white/10"
                          >
                            Detail
                          </button>
                          <button
                            onClick={() => onAddToCart(car)}
                            disabled={!car.available}
                            className="flex items-center justify-center gap-1.5 rounded-xl bg-[#D90429] py-2.5 text-xs font-extrabold uppercase tracking-wider text-white shadow-md shadow-[#D90429]/30 transition hover:bg-[#b00320] disabled:cursor-not-allowed disabled:bg-[#1C1D21] disabled:text-[#636773]"
                          >
                            <Plus size={14} /> Sewa
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
              </div>

              {/* Dynamic Expansion Controller Buttons ("Lihat Lebih Banyak" vs "Tutup Seluruh Koleksi") */}
              {filteredVehicles.length > 10 && (
                <div className="mt-12 flex flex-col items-center justify-center gap-3 border-t border-white/10 pt-8">
                  {visibleCount < filteredVehicles.length ? (
                    <button
                      type="button"
                      onClick={() => setVisibleCount((prev) => prev + 10)}
                      className="group flex items-center gap-2.5 rounded-full border border-white/20 bg-white/5 px-8 py-3.5 text-xs font-extrabold uppercase tracking-widest text-[#F5F5F7] transition hover:border-[#D90429] hover:bg-[#D90429]/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D90429]"
                    >
                      <span>Lihat Lebih Banyak</span>
                      <span className="rounded-full bg-[#D90429]/20 px-2.5 py-0.5 text-[10px] font-mono font-bold text-[#D90429] group-hover:bg-[#D90429] group-hover:text-white">
                        +{Math.min(10, filteredVehicles.length - visibleCount)}
                      </span>
                      <ChevronDown size={15} className="transition group-hover:translate-y-0.5" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setVisibleCount(10)
                        document.getElementById('katalog')?.scrollIntoView({ behavior: 'smooth' })
                      }}
                      className="group flex items-center gap-2.5 rounded-full border border-[#D90429]/30 bg-[#D90429]/10 px-8 py-3.5 text-xs font-extrabold uppercase tracking-widest text-[#F5F5F7] transition hover:bg-[#D90429] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D90429]"
                    >
                      <span>Tutup Seluruh Koleksi</span>
                      <ChevronUp size={15} className="transition group-hover:-translate-y-0.5" />
                    </button>
                  )}

                  <p className="text-[11px] font-mono text-[#9DA1AD]">
                    Menampilkan <span className="font-bold text-[#F5F5F7]">{displayedVehicles.length}</span> dari <span className="font-bold text-[#F5F5F7]">{filteredVehicles.length}</span> unit armada
                  </p>
                </div>
              )}
            </>
          ) : (
            <div className="rounded-3xl border border-dashed border-white/10 py-16 text-center">
              <Search size={32} className="mx-auto text-[#636773]" />
              <p className="mt-3 text-sm font-bold text-[#F5F5F7]">Armada tidak ditemukan</p>
              <p className="mt-1 text-xs text-[#9DA1AD]">Coba ubah kata kunci pencarian atau pilih kategori lain.</p>
              <button
                onClick={() => {
                  onCategoryChange('all')
                  onSearchChange('')
                }}
                className="mt-4 text-xs font-bold text-[#D90429] uppercase tracking-wider hover:underline"
              >
                Reset Filter
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

/* =============================================================================
 * 3.5 VEHICLE DETAIL MODAL (INSPEKSI SPESIFIKASI MENDALAM)
 * Komponen ini untuk: Modal dialog rincian teknis unit armada yang dipilih pengguna.
 * Fitur & Informasi:
 * - Pratinjau foto resolusi tinggi.
 * - Chip metrik performa (Tenaga Puncak HP & Akselerasi 0-100 km/h).
 * - Matriks teknis OEM dari APM resmi (mesin, transmisi, knalpot, sasis).
 * - Panduan diskon durasi sewa bertingkat (>= 3 hari 10%, >= 7 hari 20%).
 * - Tombol aksi tambah unit ke keranjang belanja armada.
 * ============================================================================= */
function VehicleDetailModal({ vehicle, onClose, onAddToCart }) {
  if (!vehicle) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Spesifikasi ${vehicle.name}`}
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/80 p-4 backdrop-blur-md"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="relative my-6 w-full max-w-4xl overflow-hidden rounded-3xl border border-white/15 bg-[#141416] shadow-2xl">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
          <div>
            <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#D90429]">
              DETAILED SPECIFICATION
            </span>
            <h3 className="text-lg font-bold text-[#F5F5F7] font-display">{vehicle.name}</h3>
          </div>
          <button
            onClick={onClose}
            aria-label="Tutup modal"
            className="rounded-full p-2 text-[#9DA1AD] hover:bg-white/10 hover:text-white"
          >
            <X size={18} />
          </button>
        </div>

        {/* Modal Body */}
        <div className="grid gap-6 p-6 md:grid-cols-2 md:p-8">
          {/* Left: Image & Fast Chips */}
          <div>
            <img
              src={vehicle.image}
              alt={vehicle.name}
              className="aspect-[16/10] w-full rounded-2xl object-cover shadow-lg"
            />
            <div className="mt-4 grid grid-cols-2 gap-2 font-mono text-xs">
              <div className="rounded-xl border border-white/10 bg-[#0B0C0E] p-3 text-center">
                <span className="text-[10px] text-[#9DA1AD] uppercase block">Plat Registrasi</span>
                <span className="font-extrabold text-[#F5F5F7] mt-0.5 block">{vehicle.plate}</span>
              </div>
              <div className="rounded-xl border border-white/10 bg-[#0B0C0E] p-3 text-center">
                <span className="text-[10px] text-[#9DA1AD] uppercase block">Kategori Armada</span>
                <span className="font-extrabold text-[#F5F5F7] mt-0.5 block">{vehicle.categoryName || vehicle.category}</span>
              </div>
            </div>
          </div>

          {/* Right: Description & Database Attributes */}
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-[#D90429]/20 px-3 py-1 font-mono text-[10px] font-bold uppercase text-[#D90429]">
                {vehicle.categoryName || vehicle.category}
              </span>
              <span className="rounded-full border border-white/10 bg-[#0B0C0E] px-3 py-1 font-mono text-[10px] font-bold text-[#F5F5F7]">
                {vehicle.plate}
              </span>
              <span
                className={`rounded-full px-3 py-1 font-mono text-[10px] font-bold ${
                  vehicle.available
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                    : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                }`}
              >
                {vehicle.available ? 'TERSEDIA' : 'DIRESERVASI'}
              </span>
            </div>

            <p className="mt-4 text-xs leading-6 text-[#9DA1AD]">
              {vehicle.categoryDescription || 'Unit armada resmi terawat berkala dengan standar kenyamanan, performa, dan kebersihan prima untuk perjalanan di Bali.'}
            </p>

            <h4 className="mt-6 text-xs font-mono font-bold uppercase tracking-wider text-[#F5F5F7]">
              Rincian Legalitas & Kesiapan Unit
            </h4>
            <div className="mt-2 space-y-2">
              <div className="flex items-center justify-between rounded-xl border border-white/5 bg-[#0B0C0E] px-3.5 py-2.5 text-xs font-mono">
                <span className="text-[#9DA1AD]">Status Registrasi</span>
                <span className="font-semibold text-emerald-400">Plat Hitam Resmi (Samsat Bali)</span>
              </div>
              <div className="flex items-center justify-between rounded-xl border border-white/5 bg-[#0B0C0E] px-3.5 py-2.5 text-xs font-mono">
                <span className="text-[#9DA1AD]">Kondisi Fisik</span>
                <span className="font-semibold text-[#F5F5F7]">Inspeksi Berkala & Bebas Asap Rokok</span>
              </div>
              <div className="flex items-center justify-between rounded-xl border border-white/5 bg-[#0B0C0E] px-3.5 py-2.5 text-xs font-mono">
                <span className="text-[#9DA1AD]">Opsi Pengambilan</span>
                <span className="font-semibold text-[#F5F5F7]">Atelier Utama / Bandara Ngurah Rai</span>
              </div>
            </div>

            {/* Duration Discounts Table */}
            <div className="mt-5 rounded-xl border border-white/10 bg-[#0B0C0E] p-3">
              <div className="flex items-center gap-2 text-xs font-mono text-[#D90429]">
                <Info size={14} />
                <span className="font-bold">Keuntungan Sewa Berdurasi:</span>
              </div>
              <p className="mt-1 text-[11px] text-[#9DA1AD]">
                Sewa ≥ 3 hari mendapatkan diskon 10%, dan sewa ≥ 7 hari mendapatkan diskon spesial 20% langsung di keranjang.
              </p>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between border-t border-white/10 bg-[#0B0C0E] px-6 py-4">
          <div>
            <span className="text-[10px] font-mono uppercase text-[#9DA1AD]">Tarif Harian</span>
            <p className="text-xl font-black font-telemetry text-[#F5F5F7]">
              {formatRupiah(vehicle.dailyRate)}
              <span className="text-xs font-normal text-[#9DA1AD]"> / hari</span>
            </p>
          </div>

          <button
            disabled={!vehicle.available}
            onClick={() => {
              onAddToCart(vehicle)
              onClose()
            }}
            className="flex items-center gap-2 rounded-xl bg-[#D90429] px-6 py-3 text-xs font-extrabold uppercase tracking-wider text-white shadow-lg shadow-[#D90429]/40 transition hover:bg-[#b00320] disabled:bg-neutral-800 disabled:text-neutral-500"
          >
            <ShoppingBag size={15} /> Tambah ke Keranjang
          </button>
        </div>
      </div>
    </div>
  )
}

/* =============================================================================
 * 3.6 MULTI-ITEM CART DRAWER (DRAWER KERANJANG MULTI-ARMADA)
 * Komponen ini untuk: Panel geser (slide-over) sisi kanan yang menampilkan daftar
 * armada sewa yang dipilih oleh customer beserta kalkulasi keuangan instan.
 * Kemampuan Utama:
 * - Menampilkan seluruh unit yang dipilih dalam satu invoice terpadu.
 * - Modifikasi tanggal sewa (start & end date) per kendaraan secara mandiri.
 * - Pemilihan add-on layanan opsional (Chauffeur VVIP, Gear Set Balap, Zero Waiver).
 * - Perhitungan otomatis diskon durasi (10% jika >= 3 hari, 20% jika >= 7 hari).
 * - Kalkulasi Down Payment (DP 30%) dan sisa pelunasan 70%.
 * ============================================================================= */
function MultiItemCartDrawer({
  isOpen,
  onClose,
  cart,
  onUpdateItemDates,
  onUpdateQuantity,
  onToggleAddon,
  onRemoveItem,
  onCheckout,
}) {
  if (!isOpen) return null

  // Akumulasi total kuantitas seluruh armada fisik di dalam keranjang
  const totalCartUnits = cart.reduce((sum, item) => sum + (item.quantity || 1), 0)

  /* Logic Kalkulasi Finansial Keranjang:
   * Menghitung subtotal tarif dasar (dailyRate * days * quantity),
   * total diskon durasi bertingkat, serta total add-on per hari dikalikan kuantitas.
   */
  const { subtotal, addonsTotal, discountTotal } = cart.reduce(
    (acc, item) => {
      const days = durationInDays(item.startDate, item.endDate)
      const qty = item.quantity || 1
      const basePrice = item.vehicle.dailyRate * days * qty
      // Diskon otomatis: 10% untuk sewa >= 3 hari, 20% untuk sewa >= 7 hari
      const discount = days >= 7 ? basePrice * 0.2 : days >= 3 ? basePrice * 0.1 : 0

      // Akumulasi harga layanan tambahan yang dipilih per unit dikalikan kuantitas
      const itemAddons = item.selectedAddons.reduce((sum, addonId) => {
        const addon = ADDONS_REGISTRY.find((a) => a.id === addonId)
        return sum + (addon ? addon.pricePerDay * days * qty : 0)
      }, 0)

      acc.subtotal += basePrice
      acc.discountTotal += discount
      acc.addonsTotal += itemAddons
      return acc
    },
    { subtotal: 0, addonsTotal: 0, discountTotal: 0 },
  )

  // Total akhir yang harus dibayar (tidak boleh negatif)
  const finalGrandTotal = Math.max(0, subtotal - discountTotal + addonsTotal)
  // Uang muka wajib 30% dari grand total transaksi
  const finalDp = Math.round(finalGrandTotal * 0.3)

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Keranjang Sewa Multi-Armada"
      className="fixed inset-0 z-50 overflow-hidden bg-black/75 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="absolute right-0 top-0 flex h-full w-full max-w-lg flex-col border-l border-white/10 bg-[#141416] shadow-2xl">
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
          <div>
            <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#D90429]">
              TRANSACTION DRAWER
            </span>
            <h3 className="text-lg font-bold text-[#F5F5F7] font-display">
              Keranjang Sewa ({totalCartUnits} Unit)
            </h3>
          </div>
          <button
            onClick={onClose}
            aria-label="Tutup keranjang"
            className="rounded-full p-2 text-[#9DA1AD] hover:bg-white/10 hover:text-white"
          >
            <X size={18} />
          </button>
        </div>

        {/* Drawer Item List */}
        <div className="flex-1 space-y-4 overflow-y-auto p-6">
          {cart.length === 0 ? (
            <div className="flex h-full min-h-[300px] flex-col items-center justify-center text-center">
              <span className="grid h-16 w-16 place-items-center rounded-full bg-[#1C1D21] text-[#636773]">
                <CarFront size={28} />
              </span>
              <p className="mt-4 font-bold text-[#F5F5F7] font-display">Keranjang Masih Kosong</p>
              <p className="mt-1 text-xs text-[#9DA1AD] max-w-xs">
                Pilih armada dari katalog atau showcase untuk menyusun perjalanan eksklusif Anda di Bali.
              </p>
              <button
                onClick={() => {
                  onClose()
                  document.getElementById('katalog')?.scrollIntoView({ behavior: 'smooth' })
                }}
                className="mt-5 rounded-full bg-[#D90429] px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-md shadow-[#D90429]/30"
              >
                Eksplorasi Armada
              </button>
            </div>
          ) : (
            cart.map((item) => {
              const days = durationInDays(item.startDate, item.endDate)
              const applicableAddons = ADDONS_REGISTRY.filter((a) =>
                a.applicableCategories.includes(item.vehicle.category),
              )

              return (
                <div
                  key={item.cartItemId}
                  className="rounded-2xl border border-white/10 bg-[#0B0C0E] p-4 shadow-lg"
                >
                  {/* Top Bar: Vehicle Info & Remove Button */}
                  <div className="flex items-start justify-between gap-3 border-b border-white/5 pb-3">
                    <div className="flex gap-3">
                      <img
                        src={item.vehicle.image}
                        alt={item.vehicle.name}
                        className="h-16 w-20 rounded-xl object-cover"
                      />
                      <div>
                        <span className="font-mono text-[9px] uppercase tracking-wider text-[#D90429]">
                          {item.vehicle.category} · {item.vehicle.plate}
                        </span>
                        <h4 className="text-sm font-bold text-[#F5F5F7] font-display">
                          {item.vehicle.name}
                        </h4>
                        <p className="mt-0.5 font-mono text-xs font-bold text-[#F5F5F7]">
                          {formatRupiah(item.vehicle.dailyRate)}
                          <span className="text-[10px] font-normal text-[#9DA1AD]"> / hari</span>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {/* Stepper Counter Kuantitas Multi-Armada (TASK-08) */}
                      <div className="flex items-center rounded-lg border border-white/10 bg-[#141416] p-0.5 shadow-inner">
                        <button
                          type="button"
                          disabled={(item.quantity || 1) <= 1}
                          onClick={() => onUpdateQuantity && onUpdateQuantity(item.cartItemId, (item.quantity || 1) - 1)}
                          aria-label={`Kurangi kuantitas ${item.vehicle.name}`}
                          className="flex h-6 w-6 items-center justify-center rounded-md text-[#9DA1AD] transition hover:bg-white/10 hover:text-white disabled:opacity-25 disabled:hover:bg-transparent disabled:cursor-not-allowed cursor-pointer"
                        >
                          <Minus size={12} />
                        </button>

                        <span className="min-w-6 px-1 text-center font-mono text-xs font-bold text-[#F5F5F7]">
                          {item.quantity || 1}
                        </span>

                        <button
                          type="button"
                          onClick={() => onUpdateQuantity && onUpdateQuantity(item.cartItemId, (item.quantity || 1) + 1)}
                          aria-label={`Tambah kuantitas ${item.vehicle.name}`}
                          className="flex h-6 w-6 items-center justify-center rounded-md text-[#9DA1AD] transition hover:bg-white/10 hover:text-white cursor-pointer"
                        >
                          <Plus size={12} />
                        </button>
                      </div>

                      {/* Tombol Hapus Item */}
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.cartItemId)}
                        aria-label={`Hapus ${item.vehicle.name}`}
                        className="rounded-lg p-1.5 text-[#636773] transition hover:bg-white/5 hover:text-red-400 cursor-pointer"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>

                  {/* Independent Date Picker per Unit */}
                  <div className="mt-3 grid grid-cols-2 gap-2 text-xs font-mono">
                    <label className="block">
                      <span className="text-[9px] text-[#9DA1AD] uppercase">Ambil</span>
                      <input
                        type="date"
                        min={today()}
                        value={item.startDate}
                        onChange={(e) =>
                          onUpdateItemDates(
                            item.cartItemId,
                            e.target.value,
                            e.target.value >= item.endDate ? futureDate(durationInDays(today(), e.target.value) + 1) : item.endDate,
                          )
                        }
                        className="mt-1 w-full rounded-lg border border-white/10 bg-[#141416] px-2.5 py-1.5 text-[11px] text-[#F5F5F7] [color-scheme:dark] focus:border-[#D90429] focus:outline-none"
                      />
                    </label>

                    <label className="block">
                      <span className="text-[9px] text-[#9DA1AD] uppercase">Kembali</span>
                      <input
                        type="date"
                        min={item.startDate}
                        value={item.endDate}
                        onChange={(e) => onUpdateItemDates(item.cartItemId, item.startDate, e.target.value)}
                        className="mt-1 w-full rounded-lg border border-white/10 bg-[#141416] px-2.5 py-1.5 text-[11px] text-[#F5F5F7] [color-scheme:dark] focus:border-[#D90429] focus:outline-none"
                      />
                    </label>
                  </div>

                  {/* Add-on Toggles for this specific Unit */}
                  {applicableAddons.length > 0 && (
                    <div className="mt-3 border-t border-white/5 pt-3">
                      <span className="block text-[10px] font-mono uppercase tracking-wider text-[#9DA1AD] mb-1.5">
                        Layanan Tambahan (Add-On):
                      </span>
                      <div className="space-y-1.5">
                        {applicableAddons.map((addon) => {
                          const isChecked = item.selectedAddons.includes(addon.id)
                          return (
                            <label
                              key={addon.id}
                              className={`flex cursor-pointer items-center justify-between rounded-lg border p-2 text-[11px] transition ${
                                isChecked
                                  ? 'border-[#D90429]/40 bg-[#D90429]/10 text-white'
                                  : 'border-white/5 bg-[#141416] text-[#9DA1AD] hover:border-white/15'
                              }`}
                            >
                              <div className="flex items-center gap-2">
                                <input
                                  type="checkbox"
                                  checked={isChecked}
                                  onChange={() => onToggleAddon(item.cartItemId, addon.id)}
                                  className="accent-[#D90429] rounded"
                                />
                                <span>{addon.name}</span>
                              </div>
                              <span className="font-mono text-[10px] text-[#F5F5F7]">
                                +{formatRupiah(addon.pricePerDay)}/hari
                              </span>
                            </label>
                          )
                        })}
                      </div>
                    </div>
                  )}

                  {/* Unit Line Total */}
                  <div className="mt-3 flex items-center justify-between border-t border-white/5 pt-2 font-mono text-xs">
                    <span className="text-[#9DA1AD]">
                      Total ({days} Hari × {item.quantity || 1} Unit):
                    </span>
                    <span className="font-bold text-[#F5F5F7]">
                      {formatRupiah(
                        (item.vehicle.dailyRate * days +
                          item.selectedAddons.reduce((sum, id) => {
                            const a = ADDONS_REGISTRY.find((x) => x.id === id)
                            return sum + (a ? a.pricePerDay * days : 0)
                          }, 0)) *
                          (item.quantity || 1),
                      )}
                    </span>
                  </div>
                </div>
              )
            })
          )}
        </div>

        {/* Drawer Footer: Grand Total & DP 30% Breakdown */}
        {cart.length > 0 && (
          <div className="border-t border-white/10 bg-[#0B0C0E] p-6">
            <div className="space-y-2 font-mono text-xs">
              <div className="flex justify-between text-[#9DA1AD]">
                <span>Total Sewa Armada</span>
                <span>{formatRupiah(subtotal)}</span>
              </div>

              {addonsTotal > 0 && (
                <div className="flex justify-between text-[#9DA1AD]">
                  <span>Total Layanan Tambahan</span>
                  <span>+{formatRupiah(addonsTotal)}</span>
                </div>
              )}

              {discountTotal > 0 && (
                <div className="flex justify-between text-emerald-400">
                  <span>Diskon Durasi Terpasang</span>
                  <span>−{formatRupiah(discountTotal)}</span>
                </div>
              )}

              <div className="flex justify-between border-t border-white/10 pt-2 text-sm font-bold text-[#F5F5F7]">
                <span>Grand Total Transaksi</span>
                <span className="font-telemetry">{formatRupiah(finalGrandTotal)}</span>
              </div>

              {/* DP 30% Mandatory Highlight */}
              <div className="mt-2 flex items-center justify-between rounded-xl border border-[#D90429]/40 bg-[#D90429]/10 p-3 text-sm">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[#D90429] block">
                    Uang Muka Wajib (DP 30%)
                  </span>
                  <span className="text-xs text-[#9DA1AD]">Pelunasan saat serah terima</span>
                </div>
                <span className="font-telemetry font-black text-lg text-white">
                  {formatRupiah(finalDp)}
                </span>
              </div>
            </div>

            {/* Checkout Action Button */}
            <button
              onClick={onCheckout}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#D90429] py-3.5 text-xs font-extrabold uppercase tracking-widest text-white shadow-xl shadow-[#D90429]/40 transition hover:bg-[#b00320] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D90429]"
            >
              Konfirmasi Pemesanan <ArrowRight size={15} />
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

/* =============================================================================
 * 3.7 QUICK AUTH MODAL (MODAL IDENTITAS PEMESAN CEPAT)
 * Komponen ini untuk: Formulir input identitas penyewa (nama, WhatsApp, email).
 * Digunakan sebagai gate sebelum pembayaran jika user belum login,
 * sehingga transaksi dapat tercatat atas nama customer yang valid.
 * ============================================================================= */
function QuickAuthModal({ isOpen, onClose, onAuthSuccess }) {
  const [form, setForm] = useState({ name: '', phone: '', email: '' })
  const [error, setError] = useState('')

  if (!isOpen) return null

  /* Function handleSubmit:
   * Memvalidasi input formulir (nama tidak boleh kosong, no HP diawali 08, format email).
   * Jika valid, memicu callback onAuthSuccess untuk memperbarui state user di root App.
   */
  const handleSubmit = (e) => {
    e.preventDefault()
    setError('')

    if (!form.name.trim()) {
      setError('Nama lengkap pemesan wajib diisi.')
      return
    }
    if (!/^08\d{8,12}$/.test(form.phone.replace(/[\s-]/g, ''))) {
      setError('Nomor WhatsApp aktif wajib valid (diawali 08, 10-14 digit).')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setError('Alamat email aktif wajib valid.')
      return
    }

    onAuthSuccess({
      name: form.name.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      isLoggedIn: true,
    })
    onClose()
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Verifikasi Akun Pemesan"
      className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-black/80 p-4 backdrop-blur-md"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-3xl border border-white/15 bg-[#141416] p-7 shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div>
            <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#D90429]">
              AUTHENTICATION GATE
            </span>
            <h3 className="text-xl font-bold text-[#F5F5F7] font-display">Identitas Pemesan</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup form"
            className="rounded-full p-2 text-[#9DA1AD] hover:bg-white/10 hover:text-white"
          >
            <X size={18} />
          </button>
        </div>

        <p className="mt-3 text-xs leading-5 text-[#9DA1AD]">
          Sebelum memfinalisasi invoice dan pembayaran DP 30%, mohon lengkapi identitas Anda untuk koordinasi serah terima armada.
        </p>

        {error && (
          <div className="mt-3 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-400">
            {error}
          </div>
        )}

        <div className="mt-4 space-y-3 font-sans text-xs">
          <label className="block">
            <span className="text-[11px] font-mono uppercase text-[#9DA1AD]">Nama Lengkap (KTP / SIM)</span>
            <input
              type="text"
              placeholder="Contoh: Goesde Raditya"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#0B0C0E] px-3.5 py-3 text-xs text-[#F5F5F7] focus:border-[#D90429] focus:outline-none"
            />
          </label>

          <label className="block">
            <span className="text-[11px] font-mono uppercase text-[#9DA1AD]">Nomor WhatsApp Aktif</span>
            <input
              type="tel"
              placeholder="081234567890"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#0B0C0E] px-3.5 py-3 text-xs text-[#F5F5F7] focus:border-[#D90429] focus:outline-none"
            />
          </label>

          <label className="block">
            <span className="text-[11px] font-mono uppercase text-[#9DA1AD]">Alamat Email</span>
            <input
              type="email"
              placeholder="nama@email.com"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#0B0C0E] px-3.5 py-3 text-xs text-[#F5F5F7] focus:border-[#D90429] focus:outline-none"
            />
          </label>
        </div>

        <button
          type="submit"
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#D90429] py-3.5 text-xs font-extrabold uppercase tracking-widest text-white shadow-xl shadow-[#D90429]/40 transition hover:bg-[#b00320]"
        >
          Lanjut ke Pembayaran <ArrowRight size={15} />
        </button>

        <div className="mt-4 pt-3 border-t border-white/10 text-center text-[11px] text-[#9DA1AD]">
          Atau akses portal akun penuh:{' '}
          <Link
            to="/login"
            onClick={onClose}
            className="text-white hover:text-[#D90429] font-bold underline decoration-white/20"
          >
            Masuk
          </Link>{' '}
          atau{' '}
          <Link
            to="/register"
            onClick={onClose}
            className="text-white hover:text-[#D90429] font-bold underline decoration-white/20"
          >
            Daftar
          </Link>
        </div>
      </form>
    </div>
  )
}

/* =============================================================================
 * 3.8 PAYMENT PREVIEW MODAL (INVOICE DP 30% & INSTRUKSI PEMBAYARAN)
 * Komponen ini untuk: Modal faktur tagihan dan konfirmasi uang muka pemesanan.
 * Alur Proses:
 * - Menampilkan rincian tagihan dinamis dan uang muka DP 30% wajib.
 * - Kanal transfer bank resmi: BCA & BNI dummy a/n PT KendaraKu Bali Atelier.
 * - Validasi wajib unggah berkas bukti struk transfer fisik (JPG, PNG, PDF maks 5MB).
 * - Mengirim data sewa multi-armada dan berkas struk ke backend POST /api/rentals.
 * ============================================================================= */
function PaymentPreviewModal({ isOpen, onClose, cart, user, onPaymentSuccess }) {
  const [method, setMethod] = useState('bca')
  const [proofFile, setProofFile] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [bookingResult, setBookingResult] = useState(null)

  // Akumulasi total kuantitas unit fisik di keranjang
  const totalUnits = cart.reduce((sum, item) => sum + (item.quantity || 1), 0)

  // Perhitungan Grand Total & DP 30% Multi-Kuantitas (TASK-08)
  const { subtotal, addonsTotal, discountTotal } = cart.reduce(
    (acc, item) => {
      const days = durationInDays(item.startDate, item.endDate)
      const qty = item.quantity || 1
      const basePrice = item.vehicle.dailyRate * days * qty
      const discount = days >= 7 ? basePrice * 0.2 : days >= 3 ? basePrice * 0.1 : 0
      const itemAddons = item.selectedAddons.reduce((sum, addonId) => {
        const addon = ADDONS_REGISTRY.find((a) => a.id === addonId)
        return sum + (addon ? addon.pricePerDay * days * qty : 0)
      }, 0)
      acc.subtotal += basePrice
      acc.discountTotal += discount
      acc.addonsTotal += itemAddons
      return acc
    },
    { subtotal: 0, addonsTotal: 0, discountTotal: 0 },
  )

  const grandTotal = Math.max(0, subtotal - discountTotal + addonsTotal)
  const dpAmount = Math.round(grandTotal * 0.3)

  if (!isOpen) return null

  /* Function handleConfirmPayment:
   * Menangani submit pembayaran DP secara riil ke REST API backend Laravel.
   * Validasi wajib melampirkan berkas bukti struk sebelum pengiriman.
   */
  const handleConfirmPayment = async (e) => {
    e.preventDefault()
    setSubmitError('')

    if (!proofFile) {
      setSubmitError('Bukti transfer pembayaran (struk) wajib diunggah untuk verifikasi admin.')
      return
    }

    setIsSubmitting(true)

    try {
      // Serialisasi multi-kuantitas: ekspansi array sesuai kuantitas unit yang dipilih (TASK-08)
      const itemsPayload = cart.flatMap((item) => {
        const qty = item.quantity || 1
        const singleItem = {
          vehicle_id: item.vehicle.id,
          start_date: item.startDate,
          end_date: item.endDate,
          addons: item.selectedAddons.map((addonId) => {
            const a = ADDONS_REGISTRY.find((x) => x.id === addonId)
            return {
              id: addonId,
              name: a ? a.name : addonId,
              pricePerDay: a ? a.pricePerDay : 0,
            }
          }),
        }
        return Array.from({ length: qty }, () => singleItem)
      })

      const formData = new FormData()
      formData.append('items', JSON.stringify(itemsPayload))
      formData.append('payment_method', method)
      formData.append('payment_proof', proofFile)

      const res = await api.post('/rentals', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      })

      const createdRental = res.data.rental
      const result = {
        bookingCode: createdRental.booking_code,
        grandTotal: Number(createdRental.grand_total),
        dpAmount: createdRental.payments?.[0]?.amount
          ? Number(createdRental.payments[0].amount)
          : dpAmount,
        user,
        itemsCount: createdRental.items?.length || totalUnits,
        method: method.toUpperCase(),
        paidAt: new Date().toLocaleString('id-ID'),
      }

      setBookingResult(result)
      onPaymentSuccess(createdRental)
    } catch (err) {
      const errorMsg =
        err.response?.data?.message ||
        err.response?.data?.errors?.payment_proof?.[0] ||
        'Gagal memproses transaksi reservasi. Pastikan koneksi server aktif dan coba lagi.'
      setSubmitError(errorMsg)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Pembayaran DP 30%"
      className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-black/85 p-4 backdrop-blur-md"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !isSubmitting) onClose()
      }}
    >
      <div className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-white/15 bg-[#141416] p-7 shadow-2xl">
        {bookingResult ? (
          // Success State
          <div className="py-6 text-center">
            <span className="grid h-16 w-16 place-items-center rounded-full bg-emerald-500/10 text-emerald-400 mx-auto">
              <CheckCircle2 size={36} />
            </span>

            <h3 className="mt-4 text-2xl font-black font-display text-[#F5F5F7]">
              Pemesanan Berhasil Dicatat!
            </h3>
            <p className="mt-2 text-xs text-[#9DA1AD] max-w-sm mx-auto leading-relaxed">
              Bukti transfer Down Payment (DP 30%) telah kami terima dan masuk ke antrean verifikasi admin. Anda dapat memantau status persetujuan di Portal Dashboard Pelanggan.
            </p>

            <div className="mt-6 rounded-2xl border border-white/10 bg-[#0B0C0E] p-4 font-mono text-xs text-left space-y-2">
              <div className="flex justify-between border-b border-white/5 pb-2">
                <span className="text-[#9DA1AD]">Nomor Booking</span>
                <span className="font-extrabold text-[#D90429]">{bookingResult.bookingCode}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#9DA1AD]">Nama Penyewa</span>
                <span className="text-white font-bold">{bookingResult.user.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#9DA1AD]">Jumlah Unit</span>
                <span className="text-white">{bookingResult.itemsCount} Kendaraan</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#9DA1AD]">Uang Muka (DP 30%)</span>
                <span className="text-emerald-400 font-bold">{formatRupiah(bookingResult.dpAmount)}</span>
              </div>
              <div className="flex justify-between border-t border-white/5 pt-2">
                <span className="text-[#9DA1AD]">Kanal Transfer</span>
                <span className="text-white">{bookingResult.method}</span>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-2">
              <Link
                to="/dashboard"
                onClick={onClose}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#D90429] py-3 text-xs font-bold uppercase tracking-wider text-white shadow-xl shadow-[#D90429]/40 hover:bg-[#b00320] transition"
              >
                Pantau di Dashboard Saya <ArrowRight size={14} />
              </Link>
              <button
                onClick={onClose}
                className="w-full rounded-xl border border-white/10 bg-white/5 py-2.5 text-xs font-mono text-[#9DA1AD] hover:bg-white/10 hover:text-white transition"
              >
                Tutup & Kembali ke Beranda
              </button>
            </div>
          </div>
        ) : (
          // Payment Form State
          <form onSubmit={handleConfirmPayment}>
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#D90429]">
                  INVOICE CHECKOUT
                </span>
                <h3 className="text-xl font-bold text-[#F5F5F7] font-display">Pembayaran DP 30%</h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup pembayaran"
                className="rounded-full p-2 text-[#9DA1AD] hover:bg-white/10 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            {submitError && (
              <div className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-400 font-sans">
                {submitError}
              </div>
            )}

            {/* Invoice Summary */}
            <div className="mt-4 rounded-2xl border border-white/10 bg-[#0B0C0E] p-4 font-mono text-xs">
              <div className="flex justify-between text-[#9DA1AD] mb-1">
                <span>Total Tagihan ({totalUnits} Unit):</span>
                <span>{formatRupiah(grandTotal)}</span>
              </div>
              {discountTotal > 0 && (
                <div className="flex justify-between text-emerald-400 mb-1">
                  <span>Diskon Durasi Terpasang:</span>
                  <span>−{formatRupiah(discountTotal)}</span>
                </div>
              )}
              {addonsTotal > 0 && (
                <div className="flex justify-between text-[#9DA1AD] mb-1">
                  <span>Total Layanan Tambahan:</span>
                  <span>+{formatRupiah(addonsTotal)}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-white/10 pt-2 text-sm font-bold">
                <span className="text-white">Nominal DP 30% Wajib:</span>
                <span className="text-[#D90429] font-telemetry text-base">{formatRupiah(dpAmount)}</span>
              </div>
            </div>

            {/* Payment Method Selector */}
            <div className="mt-5">
              <span className="block text-[11px] font-mono uppercase tracking-wider text-[#9DA1AD] mb-2">
                Pilih Rekening Transfer Tujuan
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-mono">
                {[
                  ['bca', 'Bank BCA', '7720-9182-33', 'a/n PT KendaraKu Bali Atelier'],
                  ['bni', 'Bank BNI', '0829-1029-384', 'a/n PT KendaraKu Bali Atelier'],
                ].map(([id, label, acc, holder]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setMethod(id)}
                    className={`rounded-xl border p-3 text-left transition ${
                      method === id
                        ? 'border-[#D90429] bg-[#D90429]/10 text-white'
                        : 'border-white/10 bg-[#0B0C0E] text-[#9DA1AD] hover:border-white/20'
                    }`}
                  >
                    <span className="block font-bold text-[#F5F5F7]">{label}</span>
                    <span className="mt-1 block font-mono text-xs font-semibold text-[#D90429]">{acc}</span>
                    <span className="text-[10px] text-[#9DA1AD]">{holder}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Receipt Upload Dropzone */}
            <div className="mt-5">
              <span className="block text-[11px] font-mono uppercase tracking-wider text-[#9DA1AD] mb-2">
                Unggah Bukti Struk Transfer <span className="text-[#D90429]">*Wajib</span>
              </span>
              <label className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed p-5 text-center transition ${
                proofFile
                  ? 'border-emerald-500/50 bg-emerald-500/5'
                  : 'border-white/20 bg-[#0B0C0E] hover:border-[#D90429]/60'
              }`}>
                <Upload size={22} className={proofFile ? 'text-emerald-400' : 'text-[#D90429]'} />
                <span className="mt-2 text-xs font-bold text-[#F5F5F7]">
                  {proofFile ? proofFile.name : 'Pilih Berkas Struk Pembayaran'}
                </span>
                <span className="mt-0.5 text-[10px] text-[#9DA1AD]">
                  JPG, PNG, atau PDF · Maksimal 5 MB
                </span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/jpg,application/pdf"
                  onChange={(e) => {
                    const f = e.target.files?.[0] || null
                    setProofFile(f)
                    if (f) setSubmitError('')
                  }}
                  className="sr-only"
                />
              </label>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#D90429] py-3.5 text-xs font-extrabold uppercase tracking-widest text-white shadow-xl shadow-[#D90429]/40 transition hover:bg-[#b00320] disabled:bg-[#1C1D21] disabled:text-[#636773]"
            >
              {isSubmitting ? 'Mengirim Transaksi & Berkas...' : <><Check size={16} /> Konfirmasi Pembayaran DP 30%</>}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}

/* =============================================================================
 * 3.9 SERVICES SECTION (PILAR LAYANAN & PENGALAMAN EKSKLUSIF)
 * Komponen ini untuk: Menampilkan 3 disiplin layanan utama KendaraKu:
 * 1. Lepas Kunci (Self-Drive Experience): Inspeksi 120-titik, unlimited coastal.
 * 2. Chauffeur VVIP Concierge: Sopir protokoler, NDA kerahasiaan, rute bebas macet.
 * 3. Track Day & Coastal Touring: Rute panorama Uluwatu/Kintamani & mekanik siaga.
 * Mendukung interaksi deep-link: Mengarahkan langsung ke kategori tertentu di katalog.
 * ============================================================================= */
function ServicesSection({ categories = [], onSelectCategory }) {
  /* Function handleServiceAction:
   * Menangani navigasi interaktif dari tombol CTA pada masing-masing pilar layanan:
   * 1. Aksi 'Reservasi Chauffeur': Mencari kategori 'Executive Sedan' pada daftar kategori
   *    (berdasarkan slug 'sedan' atau nama yang memuat 'sedan'), memicu perubahan kategori aktif
   *    pada katalog armada, dan melakukan smooth scroll ke section #katalog.
   * 2. Aksi 'Lihat Armada Lepas Kunci': Mereset kategori aktif ke 'all' (Semua Armada)
   *    dan melakukan smooth scroll ke #katalog.
   * 3. Fallback: Mengarahkan viewport ke target section menggunakan native scrollIntoView.
   */
  const handleServiceAction = (chapter) => {
    if (chapter.actionLabel === 'Reservasi Chauffeur' && onSelectCategory) {
      // Temukan entitas kategori Executive Sedan baik dari respons API maupun fallback
      const sedanCategory = categories.find(
        (c) =>
          c.slug === 'sedan' ||
          c.id === 'sedan' ||
          c.name?.toLowerCase().includes('sedan')
      )

      if (sedanCategory) {
        onSelectCategory(sedanCategory.id || sedanCategory.slug)
        return
      }
    } else if (chapter.actionLabel === 'Lihat Armada Lepas Kunci' && onSelectCategory) {
      onSelectCategory('all')
      return
    }

    // Navigasi scroll native ke ID target section
    document.getElementById(chapter.actionTarget)?.scrollIntoView({ behavior: 'smooth' })
  }

  const chapters = [
    {
      title: 'Lepas Kunci (Self-Drive Experience)',
      lead: 'Bagi antusias yang menginginkan kendali mutlak atas performa mesin.',
      description:
        'Seluruh armada diserahkan dalam kondisi siap lintasan: tangki bahan bakar penuh, tekanan ban performa terkalibrasi, dan inspeksi mekanik 120-titik. Bebas menjelajahi pesisir selatan hingga dataran tinggi Bali dengan rasa percaya diri penuh.',
      image:
        'https://images.unsplash.com/photo-1583121274602-3e2820c69888?auto=format&fit=crop&w=1200&q=85',
      metrics: [
        ['Inspeksi Pra-Sewa', '120-Point APM'],
        ['Jarak Tempuh', 'Unlimited Coastal Selama Masa Sewa'],
        ['Dukungan Teknis', '24/7 Roadside Concierge'],
      ],
      rate: 'Mulai Rp 950.000 / hari',
      actionLabel: 'Lihat Armada Lepas Kunci',
      actionTarget: 'katalog',
    },
    {
      title: 'Chauffeur VVIP Concierge',
      lead: 'Kenyamanan kelas satu di kabin belakang yang kedap dan terlindungi.',
      description:
        'Pengemudi kami dilatih dengan standar protokoler diplomatik, menguasai rute bebas hambatan Bali, serta terikat pakta kerahasiaan non-disclosure penuh. Layanan mencakup penjemputan langsung di gerbang kedatangan VIP Bandara Ngurah Rai.',
      image:
        'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?auto=format&fit=crop&w=1200&q=85',
      metrics: [
        ['Protokol Privasi', 'Full Non-Disclosure (NDA)'],
        ['Standar Supir', 'Bilingual Diplomatic Attire'],
        ['Airport Service', 'VIP Airside Clearance'],
      ],
      rate: 'Mulai Rp 7.500.000 / hari',
      actionLabel: 'Reservasi Chauffeur',
      actionTarget: 'katalog',
    },
    {
      title: 'Track Day & Coastal Escapes',
      lead: 'Ekspedisi berpemandu melintasi rute paling sinematik di Pulau Dewata.',
      description:
        'Bukan sekadar menyewa mobil, melainkan program berkendara eksklusif: menyusuri tebing Uluwatu saat senja, menembus kabut kaldera Kintamani, atau sesi track day sirkuit tertutup. Didampingi mobil pendamping mekanik siaga dan tim dokumentasi visual sinematik.',
      image:
        'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=1600&q=85',
      metrics: [
        ['Rute Pilihan', 'Uluwatu Sunset · Kintamani Caldera'],
        ['Tim Pendamping', 'Mechanic Van & Spare Parts'],
        ['Dokumentasi', 'Cinema-Grade 4K Video Drone'],
      ],
      rate: 'Paket Sesuai Reservasi',
      actionLabel: 'Inquiry Ekspedisi Khusus',
      actionUrl:
        'https://wa.me/6281234567890?text=Halo%20KendaraKu,%20saya%20tertarik%20dengan%20ekspedisi%20Track%20Day%20%26%20Coastal%20Escapes.',
    },
  ]

  return (
    <section id="layanan" className="scroll-mt-24 border-t border-white/[0.08] bg-[#0B0C0E] py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        {/* Section Masthead: High-Impact Editorial Typographic Wall */}
        <div className="border-b border-white/[0.08] pb-14">
          {/* Massive Typographic Poster Wall: Brutalist Display + Sensual Editorial Serif */}
          <div className="mt-8">
            <h2 className="text-4xl sm:text-6xl lg:text-8xl font-black uppercase tracking-tighter text-[#F5F5F7] font-display leading-[0.94]">
              Bukan Sekadar <span className="text-[#D90429]">Kunci.</span>
            </h2>
            <p className="mt-2 text-2xl sm:text-4xl lg:text-5xl font-editorial italic text-white/45 tracking-tight font-normal">
              sebuah standar pergerakan di setiap kilometer.
            </p>
          </div>
        </div>

        {/* Editorial Chapters List: Clean Hairline Structure (Zero Card-in-Card Bloat) */}
        <div className="divide-y divide-white/[0.08]">
          {chapters.map((ch, idx) => (
            <article
              key={ch.title}
              className="group py-16 sm:py-20 grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center"
            >
              {/* Visual Column */}
              <div
                className={`relative overflow-hidden rounded-2xl bg-[#141416] aspect-[16/10] ${
                  idx % 2 === 1 ? 'lg:order-2' : 'lg:order-1'
                }`}
              >
                <img
                  src={ch.image}
                  alt={ch.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B0C0E]/70 via-transparent to-transparent" />

                <span className="absolute bottom-4 left-4 font-telemetry text-4xl sm:text-5xl font-black text-white/30 backdrop-blur-xs select-none">
                  {ch.index}
                </span>
              </div>

              {/* Typography & Content Column */}
              <div className={`flex flex-col justify-between ${idx % 2 === 1 ? 'lg:order-1' : 'lg:order-2'}`}>
                <div>
                  <span className="font-mono text-xs font-bold uppercase tracking-widest text-[#D90429]">
                    {ch.tag}
                  </span>

                  <h3 className="mt-2 text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#F5F5F7] font-display tracking-tight">
                    {ch.title}
                  </h3>

                  <p className="mt-3 text-sm font-medium text-[#F5F5F7] leading-relaxed">
                    {ch.lead}
                  </p>

                  <p className="mt-2 text-xs leading-relaxed text-[#9DA1AD]">
                    {ch.description}
                  </p>

                  {/* Clean Telemetry Metrics Strip (No nested bordered cards) */}
                  <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-white/[0.08] pt-5">
                    {ch.metrics.map(([label, val]) => (
                      <div key={label}>
                        <span className="block font-mono text-[10px] uppercase tracking-wider text-[#9DA1AD]">
                          {label}
                        </span>
                        <span className="mt-0.5 block font-mono text-xs font-bold text-[#F5F5F7]">
                          {val}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Footer Row: Rate & Action */}
                <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] pt-5">
                  <div>
                    <span className="block font-mono text-[10px] uppercase text-[#9DA1AD]">Standar Tarif</span>
                    <span className="font-telemetry text-base font-black text-white">{ch.rate}</span>
                  </div>

                  {ch.actionUrl ? (
                    <a
                      href={ch.actionUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 rounded-full bg-[#D90429] px-6 py-3 text-xs font-extrabold uppercase tracking-widest text-white shadow-xl shadow-[#D90429]/30 transition hover:bg-[#b00320]"
                    >
                      {ch.actionLabel} <ArrowRight size={14} />
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleServiceAction(ch)}
                      className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-6 py-3 text-xs font-bold uppercase tracking-widest text-white transition hover:border-[#D90429] hover:bg-[#D90429] cursor-pointer"
                    >
                      {ch.actionLabel} <ArrowRight size={14} />
                    </button>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

/* =============================================================================
 * 3.10 HERITAGE METRICS & OPERATIONAL TELEMETRY (STANDAR APM & KREDIBILITAS)
 * Komponen ini untuk: Menampilkan metrik jaminan operasional armada di Bali:
 * - 100% Sertifikasi resmi APM (zero cannibalized parts).
 * - 24/7 Bali Rapid Squad (unit servis mobile darurat & towing hidrolik).
 * - 15 Menit respon darurat di wilayah Denpasar/Badung.
 * - Tab switcher interaktif untuk membaca spesifikasi telemetri diagnostik.
 * ============================================================================= */
function HeritageMetrics() {
  const [activeMetric, setActiveMetric] = useState(0)

  const metricsData = [
    {
      id: 0,
      stat: '100%',
      title: 'Armada Bersertifikasi Resmi APM',
      desc: 'Setiap mobil dan motor menjalani uji mekanik komprehensif sebelum dan sesudah disewa. Tidak ada kanibalisasi suku cadang, tidak ada modifikasi abu-abu—hanya performa murni sesuai cetak biru pabrikan.',
      image: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=85',
      imageAlt: 'Porsche Performance Engineering Cockpit',
      specs: [
        { label: 'OBD-II DIAGNOSTIC', val: 'PASS (0 ERRORS)' },
        { label: 'TIRE TREAD HEALTH', val: '>85% OEM SPEC' },
        { label: 'ENGINE FLUIDS', val: 'MOTUL 300V RACING' },
        { label: 'CABIN STERILIZATION', val: 'UV-C MEDICAL GRADE' },
      ],
    },
    {
      id: 1,
      stat: '24 / 7',
      unit: 'BALI RAPID SQUAD',
      desc: 'Dukungan unit servis mobile darurat dan armada towing hidrolik flat-bed bersuspensi udara khusus supercar. Siaga penuh dari jalanan Seminyak, lintasan tol Mandara, hingga ketinggian perbukitan Kintamani.',
      image: 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1200&q=85',
      imageAlt: 'Bali Midnight Motoring Concierge',
      specs: [
        { label: 'AVG DISPATCH TIME', val: '< 18 MENIT' },
        { label: 'TOWING PROTOCOL', val: 'AIR-RIDE FLATBED' },
        { label: 'ISLAND RADAR', val: '9 REGENCIES COVERED' },
        { label: 'BACKUP GUARANTEE', val: 'SAME-TIER SWAP' },
      ],
    },
    {
      id: 2,
      stat: 'DP 30%',
      unit: 'ESCROW INTEGRITY',
      title: 'Reservasi Transparan & Bebas Khawatir',
      desc: 'Cukup amankan unit dengan uang muka 30%. Sisa pelunasan diselesaikan saat serah terima fisik setelah Anda puas memeriksa kondisi eksterior, interior, dan kelengkapan dokumen resmi kendaraan.',
      image: 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=1200&q=85',
      imageAlt: 'Handover & Escrow Verification',
      specs: [
        { label: 'CANCELLATION POLICY', val: 'REFUNDABLE >48H' },
        { label: 'FUEL CHARGE', val: 'FAIR FULL-TO-FULL' },
        { label: 'CONTRACT FORMAT', val: 'ENCRYPTED E-SIGN' },
        { label: 'SURCHARGE POLICY', val: 'ZERO HIDDEN FEES' },
      ],
    },
  ]

  const activeData = metricsData[activeMetric]

  return (
    <section id="keunggulan" className="scroll-mt-24 border-t border-white/[0.08] bg-[#0B0C0E] py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        {/* Section Header */}
        <div className="border-b border-white/[0.08] pb-10">
          <div className="flex flex-wrap items-center justify-between gap-4 font-mono text-[11px] uppercase tracking-widest text-[#9DA1AD]">
          </div>

          <div className="mt-4 grid gap-6 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
            <div>
              <h2 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-[#F5F5F7] font-display leading-[1.04]">
                Standar Integritas <br />
                <span className="text-[#D90429]">Tanpa Kompromi.</span>
              </h2>
            </div>
            <div>
              <p className="text-xs sm:text-sm leading-relaxed text-[#9DA1AD]">
                Di dunia persewaan kendaraan eksotis, ketenangan pikiran adalah kemewahan tertinggi. Kami menggantikan janji pemasaran dengan toleransi mekanis terukur dan transparansi total.
              </p>
            </div>
          </div>
        </div>

        {/* Main Interactive Stage: Telemetry Cockpit on Left, Interactive Protocol Selector on Right */}
        <div className="mt-12 grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-stretch">
          {/* Left: Dynamic Cinematic Visual Stage with HUD Overlays */}
          <div className="relative flex flex-col justify-between overflow-hidden rounded-3xl border border-white/[0.1] bg-[#141416] p-6 sm:p-8 min-h-[460px] sm:min-h-[520px]">
            {/* Background Photographic Layer with Smooth Opacity/Transition */}
            <img
              key={activeData.image}
              src={activeData.image}
              alt={activeData.imageAlt}
              className="absolute inset-0 h-full w-full object-cover transition-all duration-700 ease-out"
            />
            {/* Dark Obsidian Luxury Vignette */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B0C0E] via-[#0B0C0E]/60 to-[#0B0C0E]/40" />

            {/* Center Crosshair Aesthetics (Impeccable Precision Craft) */}
            <div className="relative z-10 pointer-events-none my-auto hidden sm:block">
              <div className="flex items-center justify-between text-white/20 font-mono text-xs">
                <span>+</span>
                <span>+</span>
              </div>
            </div>

          </div>

          {/* Right: Interactive Protocol Stack (Zero Nested Box AI-Slop) */}
          <div className="flex flex-col justify-between divide-y divide-white/[0.08] border-y border-white/[0.08] lg:border-t-0">
            {metricsData.map((item, idx) => {
              const isActive = activeMetric === idx
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveMetric(idx)}
                  className={`group relative text-left py-7 sm:py-8 transition-all duration-300 w-full focus:outline-none ${
                    isActive ? 'opacity-100' : 'opacity-60 hover:opacity-100'
                  }`}
                >
                  {/* Left Active Accent Pill */}
                  {isActive && (
                    <span className="absolute -left-5 top-8 bottom-8 w-1 bg-[#D90429] rounded-r hidden lg:block" />
                  )}

                  <div className="flex items-start gap-6">
                    {/* Telemetry Stat Identifier */}
                    <div className="shrink-0 w-28 sm:w-32">
                      <div className="font-telemetry text-4xl sm:text-5xl font-black tracking-tighter transition-colors duration-300 text-[#D90429]">
                        {item.stat}
                      </div>
                      <div className="mt-1 font-mono text-[10px] uppercase tracking-widest text-[#9DA1AD]">
                        {item.unit}
                      </div>
                    </div>

                    {/* Content Column */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#D90429]/80">
                          {item.code}
                        </span>
                        <span className="text-white/20">•</span>
                        <span className="font-mono text-[10px] uppercase tracking-wider text-white/50">
                          {item.tagline}
                        </span>
                      </div>

                      <h3 className="mt-1.5 text-lg sm:text-xl font-bold text-[#F5F5F7] font-display">
                        {item.title}
                      </h3>

                      <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[#9DA1AD]">
                        {item.desc}
                      </p>

                    </div>
                  </div>
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}

/* =============================================================================
 * 3.11 HOW TO RENT & FAQ (ALUR SEWA PROTOKOLER & TANYA JAWAB)
 * Komponen ini untuk: Panduan 4 tahap mudah penyewaan armada:
 * 1. Pilih & Kurasi Armada Impian
 * 2. Verifikasi Identitas & DP 30%
 * 3. Inspeksi Serah Terima Unit di Lokasi
 * 4. Pengembalian Fleksibel & Pelepasan Deposit
 * Serta dilengkapi accordion interaktif untuk menjawab pertanyaan seputar SIM & asuransi.
 * ============================================================================= */
function HowToRentAndFAQ() {
  const [openFaq, setOpenFaq] = useState(0)

  /* Function toggleFaq:
   * Membuka atau menutup accordion pertanyaan ke-idx.
   * Jika index yang sama diklik kembali, accordion akan ditutup (-1).
   */
  const toggleFaq = (idx) => {
    setOpenFaq((prev) => (prev === idx ? -1 : idx))
  }

  const steps = [
    {
      num: '01',
      title: 'Pilih & Kurasi Armada Impian',
      desc: 'Eksplorasi koleksi Hyper Car, Sports Car, Sedan Eksekutif, atau Superbike. Tentukan durasi serta add-on pendukung sesuai agenda Anda.',
      detail: 'Konfirmasi ketersediaan unit real-time via katalog interaktif.',
    },
    {
      num: '02',
      title: 'Verifikasi Identitas & DP 30%',
      desc: 'Unggah identitas resmi (KTP/Paspor & SIM A/C). Amankan slot reservasi armada dengan transfer uang muka 30% ke rekening escrow resmi.',
      detail: 'Perjanjian sewa digital diterbitkan instan dalam format PDF terenkripsi.',
    },
    {
      num: '03',
      title: 'Serah Terima VVIP On-Location',
      desc: 'Concierge mengantarkan armada bersih steril langsung ke lobi Bandara Ngurah Rai, villa, atau resort pilihan Anda di Bali.',
      detail: 'Inspeksi fisik 5 menit bersama staf, pelunasan sisa 70%, kunci di tangan.',
    },
  ]

  return (
    <section id="faq" className="scroll-mt-24 border-t border-white/[0.08] bg-[#0B0C0E] py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <div className="grid gap-16 lg:grid-cols-[1fr_1.15fr]">
          {/* Left: Procedural Timeline (Editorial Architecture) */}
          <div>
            <h2 className="mt-4 text-3xl sm:text-5xl font-black tracking-tight text-[#F5F5F7] font-display leading-[1.04]">
              Tiga Langkah Menuju <br />
              <span className="text-[#D90429]">Kokpit Anda.</span>
            </h2>
            <p className="mt-4 text-xs sm:text-sm leading-relaxed text-[#9DA1AD]">
              Kami memangkas friksi birokrasi penyewaan konvensional. Tanpa antrean panjang di loket, tanpa formulir kertas berbelit.
            </p>

            {/* Architectural Timeline Rail */}
            <div className="mt-10 relative pl-8 border-l border-white/[0.12] space-y-10">
              {steps.map((st, i) => (
                <div key={st.num} className="group relative">
                  {/* Timeline Node */}
                  <span className="absolute -left-[41px] top-1 flex h-6 w-6 items-center justify-center rounded-full bg-[#141416] border border-white/20 text-[#D90429] font-mono text-xs font-bold group-hover:border-[#D90429] group-hover:bg-[#D90429] group-hover:text-white transition duration-300">
                    {i + 1}
                  </span>

                  <div className="flex items-baseline gap-3">
                    <span className="font-telemetry text-2xl font-black text-[#D90429]">
                      {st.num}
                    </span>
                    <h3 className="text-base sm:text-lg font-bold text-[#F5F5F7] font-display">
                      {st.title}
                    </h3>
                  </div>

                  <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[#9DA1AD]">
                    {st.desc}
                  </p>

                  <div className="mt-2.5 font-mono text-[11px] text-white/50 flex items-center gap-2">
                    <span className="text-[#D90429]">↳</span>
                    <span>{st.detail}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Editorial Hairline Accordion (Zero AI-Slop Boxes) */}
          <div>
            <h3 className="mt-4 text-2xl sm:text-4xl font-bold tracking-tight text-[#F5F5F7] font-display">
              Klarifikasi & Transparansi
            </h3>
            <p className="mt-2 text-xs sm:text-sm text-[#9DA1AD]">
              Segala hal teknis yang perlu Anda ketahui sebelum menyalakan mesin.
            </p>

            {/* Hairline Accordion List */}
            <div className="mt-8 divide-y divide-white/[0.08] border-y border-white/[0.08]">
              {FAQS_DATA.map(([question, answer], index) => {
                const isOpen = openFaq === index
                return (
                  <div key={question} className="py-5 sm:py-6 transition duration-200">
                    <button
                      onClick={() => toggleFaq(index)}
                      className="group flex w-full items-start justify-between gap-4 text-left focus:outline-none"
                    >
                      <span className={`text-sm sm:text-base font-bold font-display transition-colors duration-200 ${
                        isOpen ? 'text-[#D90429]' : 'text-[#F5F5F7] group-hover:text-white'
                      }`}>
                        {question}
                      </span>
                      <span className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/10 transition-transform duration-300 ${
                        isOpen ? 'rotate-180 border-[#D90429] bg-[#D90429]/10 text-[#D90429]' : 'text-white/40 group-hover:border-white/30'
                      }`}>
                        <ChevronDown size={14} />
                      </span>
                    </button>

                    {isOpen && (
                      <div className="pt-3 pr-8 text-xs sm:text-sm leading-relaxed text-[#9DA1AD] animate-in fade-in duration-300">
                        {answer}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>

            {/* Live WhatsApp Callout Pill */}
            <div className="mt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-white/[0.08] bg-[#141416]/50 p-4 sm:p-5">
              <div>
                <p className="text-xs font-bold text-white font-display">
                  Punya pertanyaan khusus seputar track day atau rute pegunungan?
                </p>
                <p className="text-[11px] text-[#9DA1AD] mt-0.5">
                  Tim fleet concierge kami siap berdiskusi 24/7 via WhatsApp.
                </p>
              </div>
              <a
                href="https://wa.me/6281234567890"
                target="_blank"
                rel="noreferrer"
                className="shrink-0 inline-flex items-center justify-center gap-2 rounded-xl bg-white/10 hover:bg-[#D90429] border border-white/15 px-4 py-2.5 text-xs font-bold text-white transition duration-200"
              >
                <MessageCircle size={15} /> Hubungi Concierge
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/* =============================================================================
 * 3.12 FOOTER ATELIER (BESPOKE FINALE)
 * Komponen ini untuk: Bagian footer penutup halaman yang memuat:
 * - VIP Concierge Dispatch Callout Banner (penjadwalan villa/bandara).
 * - Kolom brand atelier & status operasional bandara.
 * - Tautan navigasi armada, legal compliance, dan hak cipta.
 * ============================================================================= */
function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-white/[0.08] bg-[#07080A] pt-20 pb-12 text-[#9DA1AD]">
      {/* Subtle Ambient Radial Lighting */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_50%_40%_at_50%_0%,rgba(217,4,41,0.08),transparent_70%)]" />

      <div className="relative mx-auto max-w-7xl px-5 lg:px-8">
        {/* Top VIP Concierge Dispatch Callout Banner */}
        <div className="relative overflow-hidden rounded-3xl border border-white/[0.1] bg-gradient-to-r from-[#141416] via-[#101114] to-[#141416] p-8 sm:p-12 mb-20 shadow-2xl">
          <div className="grid gap-8 lg:grid-cols-[1.3fr_0.7fr] lg:items-center">
            <div>
              <h3 className="mt-3 text-2xl sm:text-4xl font-black tracking-tight text-[#F5F5F7] font-display leading-tight">
                Butuh Penjadwalan Khusus atau <br />
                <span className="text-[#D90429]">Pengantaran Langsung ke Tempat Anda?</span>
              </h3>
              <p className="mt-3 text-xs sm:text-sm leading-relaxed text-[#9DA1AD] max-w-xl">
                Tim VIP Concierge kami siaga melayani permintaan serah terima langsung di lobi Bandara Ngurah Rai, villa privat, helipad, hingga marina yacht di seluruh 9 wilayah Bali.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-stretch sm:items-center lg:items-end xl:items-center gap-4 justify-end">
              <a
                href="https://wa.me/6281234567890"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2.5 rounded-full bg-[#D90429] hover:bg-[#b00020] px-8 py-3.5 font-mono text-xs font-bold uppercase tracking-wider text-white shadow-[0_0_24px_rgba(217,4,41,0.4)] transition-all duration-200 active:scale-95"
              >
                <MessageCircle size={16} />
                <span>Hubungi Concierge 24/7</span>
              </a>
            </div>
          </div>
        </div>

        {/* 4 Main Architectural Columns */}
        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-4 pb-16 border-b border-white/[0.08]">
          {/* Brand & Provenance */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <img
                src="/KendaraKu Logo SVG.svg"
                alt="KendaraKu Logo"
                className="h-9 w-9 object-contain"
              />
              <div>
                <span className="block text-base font-black tracking-tight text-[#F5F5F7] font-display">
                  KENDARA<span className="text-[#D90429]">KU</span>
                </span>
                <span className="block text-[8.5px] font-mono tracking-[0.25em] text-[#9DA1AD] uppercase -mt-0.5">
                  BALI ATELIER
                </span>
              </div>
            </div>

            <p className="text-xs leading-relaxed text-[#9DA1AD]">
              Kurasi armada otomotif eksotis dan performa tinggi terkemuka di Pulau Dewata. Menghubungkan standar keandalan mekanik pabrikan dengan kebebasan menjelajah tanpa batas.
            </p>

          </div>

          {/* Curated Lineup Links */}
          <div>
            <h4 className="font-mono text-xs font-bold uppercase tracking-widest text-[#F5F5F7] pb-3 border-b border-white/[0.08]">
              Koleksi Pilihan
            </h4>
            <ul className="mt-4 space-y-2.5 font-mono text-xs">
              <li>
                <a href="#katalog" className="transition hover:text-white hover:translate-x-1 inline-block">
                  Hyper Car Series (Chiron, 765LT)
                </a>
              </li>
              <li>
                <a href="#katalog" className="transition hover:text-white hover:translate-x-1 inline-block">
                  Sports Car Apex (Porsche, Ferrari)
                </a>
              </li>
              <li>
                <a href="#katalog" className="transition hover:text-white hover:translate-x-1 inline-block">
                  Executive Sedan (BMW 7, S-Class)
                </a>
              </li>
              <li>
                <a href="#katalog" className="transition hover:text-white hover:translate-x-1 inline-block">
                  Superbike & Coastal (Panigale, Vespa)
                </a>
              </li>
            </ul>
          </div>

          {/* Protocols & Assurances */}
          <div>
            <h4 className="font-mono text-xs font-bold uppercase tracking-widest text-[#F5F5F7] pb-3 border-b border-white/[0.08]">
              Protokol Layanan
            </h4>
            <ul className="mt-4 space-y-2.5 font-mono text-xs">
              <li>
                <a href="#layanan" className="transition hover:text-white hover:translate-x-1 inline-block">
                  Lepas Kunci (Self-Drive Experience)
                </a>
              </li>
              <li>
                <a href="#layanan" className="transition hover:text-white hover:translate-x-1 inline-block">
                  Chauffeur VVIP Service
                </a>
              </li>
              <li>
                <a href="#keunggulan" className="transition hover:text-white hover:translate-x-1 inline-block">
                  Inspeksi APM 120-Titik
                </a>
              </li>
              <li>
                <a href="#faq" className="transition hover:text-white hover:translate-x-1 inline-block">
                  Ketentuan Uang Muka DP 30%
                </a>
              </li>
            </ul>
          </div>

          {/* Atelier Hub Locations */}
          <div>
            <h4 className="font-mono text-xs font-bold uppercase tracking-widest text-[#F5F5F7] pb-3 border-b border-white/[0.08]">
              Atelier & Hub
            </h4>
            <div className="mt-4 space-y-3 text-xs leading-relaxed">
              <div className="flex items-start gap-2.5">
                <MapPin size={14} className="text-[#D90429] shrink-0 mt-0.5" />
                <div>
                  <span className="block font-bold text-[#F5F5F7]">Main Atelier</span>
                  <span className="text-[#9DA1AD]">Jl. Sunset Road No. 88, Seminyak, Bali</span>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Clock3 size={14} className="text-[#D90429] shrink-0 mt-0.5" />
                <div>
                  <span className="block font-bold text-[#F5F5F7]">Airport Concierge</span>
                  <span className="text-[#9DA1AD]">Kedatangan Internasional Ngurah Rai (DPS)</span>
                </div>
              </div>
            </div>
          </div>
        </div>
        
      </div>
    </footer>
  )
}

/* =============================================================================
 * 4. MAIN APP ROOT COMPONENT (ORCHESTRATOR UTAMA SISTEM)
 * Komponen ini untuk: Induk aplikasi yang mengelola seluruh state reaktif, alur data,
 * komunikasi antar-modal, serta render komponen hierarkis halaman.
 * State yang Dikelola:
 * - Filter & Search : category, searchQuery, globalDates
 * - Keranjang Sewa  : cart (array item sewa multi-armada), isCartOpen
 * - Modal Terbuka   : selectedVehicle (detail), isAuthOpen (login), isPaymentOpen (bayar)
 * - Sesi Pengguna   : user (isLoggedIn, name, phone, email)
 * - Notifikasi Toast: toast (pesan feedback mengambang)
 * ============================================================================= */
export default function App() {
  const navigate = useNavigate()

  // State Filter & Pencarian
  const [category, setCategory] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [globalDates, setGlobalDates] = useState({
    start: futureDate(1),
    end: futureDate(3),
  })
  const [activeScheduleFilter, setActiveScheduleFilter] = useState(null)

  // State Data API (Kategori & Armada dari Backend Laravel)
  const [apiCategories, setApiCategories] = useState([])
  const [apiVehicles, setApiVehicles] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [apiError, setApiError] = useState(null)

  // State Modal & Panel Drawer
  const [selectedVehicle, setSelectedVehicle] = useState(null)
  const [cart, setCart] = useState([])
  const [isCartOpen, setIsCartOpen] = useState(false)
  const [isAuthOpen, setIsAuthOpen] = useState(false)
  const [isPaymentOpen, setIsPaymentOpen] = useState(false)

  // Akumulasi total kuantitas seluruh armada fisik di keranjang (TASK-08)
  const totalCartUnits = useMemo(
    () => cart.reduce((sum, item) => sum + (item.quantity || 1), 0),
    [cart],
  )

  // State Pengguna (Customer Session)
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('kendaraku_user')
      return saved
        ? JSON.parse(saved)
        : { isLoggedIn: false, name: '', phone: '', email: '', role: 'customer' }
    } catch {
      return { isLoggedIn: false, name: '', phone: '', email: '', role: 'customer' }
    }
  })

  /* Sinkronisasi Sesi Global: Tangkap pembaruan localStorage antar-tab/modal */
  useEffect(() => {
    const syncUser = () => {
      try {
        const saved = localStorage.getItem('kendaraku_user')
        if (saved) {
          setUser(JSON.parse(saved))
        } else {
          setUser({ isLoggedIn: false, name: '', phone: '', email: '', role: 'customer' })
        }
      } catch {
        // ignore
      }
    }
    window.addEventListener('storage', syncUser)
    return () => window.removeEventListener('storage', syncUser)
  }, [])

  // State Feedback Notifikasi Toast
  const [toast, setToast] = useState('')

  /* Function mapApiVehicleData:
   * Mengonversi objek armada dari respons REST API Laravel (tabel vehicles & relasi categories)
   * ke struktur data seragam state frontend, 100% murni dari database tanpa enrichment statis.
   */
  const mapApiVehicleData = (rawList) => {
    return rawList.map((v) => ({
      id: String(v.id),
      name: v.name,
      category: v.category?.slug || '',
      categoryName: v.category?.name || 'Armada',
      categoryDescription: v.category?.description || '',
      available: v.status === 'available',
      dailyRate: parseFloat(v.daily_rate),
      plate: v.license_plate,
      image: v.image_url || 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=1200&q=85',
      rating: v.reviews_avg_rating ? parseFloat(v.reviews_avg_rating).toFixed(1) : '5.0',
      reviewCount: v.reviews_count || 0,
      reviews: v.reviews || [],
    }))
  }

  /* useEffect fetchData:
   * Mengambil data kategori dan semua kendaraan dari backend Laravel saat komponen App pertama kali dimuat.
   * Kedua request dijalankan paralel menggunakan Promise.all untuk efisiensi.
   * Jika API tidak tersedia (server mati / CORS), aplikasi tetap berfungsi menggunakan FLEET_DATABASE lokal.
   */
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [catRes, vehicleRes] = await Promise.all([
          api.get('/categories'),
          api.get('/vehicles', { params: { all: 'true' } }),
        ])

        /* Bangun daftar kategori dari API + tambahkan tab "Semua Armada" di depan */
        const cats = [
          { id: 'all', name: 'Semua Armada', tag: 'Full Roster' },
          ...catRes.data.map((c) => ({
            id: c.slug,
            name: c.name,
            tag: c.description?.split(' ').slice(0, 2).join(' ') || c.name,
          })),
        ]
        setApiCategories(cats)

        /* Map setiap vehicle dari API ke shape yang digunakan komponen FE */
        const vehicles = mapApiVehicleData(vehicleRes.data)
        setApiVehicles(vehicles)
      } catch {
        /* Jika API gagal, aplikasi tetap jalan dengan data FLEET_DATABASE lokal */
        setApiError('Backend tidak tersedia. Menampilkan data lokal.')
      } finally {
        setIsLoading(false)
      }
    }

    fetchData()
  }, [])

  /* Function handleSearchAvailability:
   * Mengambil ketersediaan armada kendaraan secara dinamis dari backend Laravel
   * berdasarkan rentang tanggal ambil & kembali (start_date, end_date) serta kategori terpilih.
   * Memeriksa validasi durasi sewa > 7 hari bagi pengunjung tanpa akun (Sanctum auth check).
   * Memperbarui state apiVehicles dengan armada yang tidak bertabrakan dengan jadwal rental lain.
   */
  const handleSearchAvailability = async (startDate, endDate, cat = category) => {
    const duration = durationInDays(startDate, endDate)

    /* Guardrail: Jika visitor belum login dan meminta durasi > 7 hari */
    if (duration > 7 && !user.isLoggedIn) {
      triggerToast(`Durasi sewa ${duration} hari memerlukan akun terdaftar. Silakan masuk atau buat akun KendaraKu.`)
      setIsAuthOpen(true)
      return
    }

    setIsLoading(true)
    setApiError(null)

    try {
      const params = {
        start_date: startDate,
        end_date: endDate,
      }
      if (cat && cat !== 'all') {
        params.category = cat
      }

      const res = await api.get('/vehicles', { params })
      const mapped = mapApiVehicleData(res.data)
      setApiVehicles(mapped)
      setActiveScheduleFilter({ start: startDate, end: endDate })
      triggerToast(`Ditemukan ${mapped.length} unit armada tersedia untuk rentang ${duration} hari!`)
    } catch (err) {
      if (err.response?.status === 403 && err.response?.data?.require_auth) {
        triggerToast(err.response.data.message)
        setIsAuthOpen(true)
      } else {
        setApiError('Pengecekan server tidak dapat dihubungi. Menampilkan data armada lokal.')
        triggerToast('Gagal memverifikasi jadwal ke server. Menampilkan armada cadangan.')
      }
    } finally {
      setIsLoading(false)
    }
  }

  /* Function handleResetAvailability:
   * Menghapus filter jadwal rentang tanggal dan mengambil kembali seluruh katalog armada dari backend.
   */
  const handleResetAvailability = async () => {
    setActiveScheduleFilter(null)
    setIsLoading(true)
    setApiError(null)

    try {
      const res = await api.get('/vehicles', { params: { all: 'true' } })
      const mapped = mapApiVehicleData(res.data)
      setApiVehicles(mapped)
      triggerToast('Filter jadwal dibatalkan. Menampilkan seluruh koleksi armada.')
    } catch {
      setApiError('Backend tidak tersedia. Menampilkan data lokal.')
    } finally {
      setIsLoading(false)
    }
  }

  /* Function triggerToast:
   * Memunculkan pesan notifikasi mengambang (toast) yang akan hilang otomatis setelah 3 detik.
   */
  const triggerToast = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(''), 3000)
  }

  /* Function handleAddToCart:
   * Menambahkan unit armada yang dipilih ke dalam keranjang sewa.
   * Gated Booking Rule:
   * Pengguna hanya bisa menyewa/memesan armada JIKA DAN HANYA JIKA sudah masuk (user.isLoggedIn).
   * Jika belum masuk, pengguna dialihkan ke halaman /register dengan membawa data unit (Intent Preservation).
   */
  const handleAddToCart = (vehicle) => {
    if (!user.isLoggedIn) {
      setSelectedVehicle(null)
      triggerToast(`Daftarkan akun anggota untuk menyewa ${vehicle.name}`)
      navigate('/register', {
        state: {
          pendingVehicle: vehicle,
          message: `Selesaikan pendaftaran akun untuk mengamankan reservasi ${vehicle.name}.`,
        },
      })
      return
    }

    setCart((prev) => {
      // Cek apakah kendaraan ini sudah ada di keranjang
      const existing = prev.find((item) => item.vehicle.id === vehicle.id)
      if (existing) {
        triggerToast(`Kuantitas ${vehicle.name} bertambah (+1) di keranjang!`)
        return prev.map((item) =>
          item.vehicle.id === vehicle.id
            ? { ...item, quantity: (item.quantity || 1) + 1 }
            : item,
        )
      }

      const newItem = {
        cartItemId: `${vehicle.id}-${Date.now()}`,
        vehicle,
        startDate: globalDates.start,
        endDate: globalDates.end,
        selectedAddons: [],
        quantity: 1,
      }

      triggerToast(`${vehicle.name} ditambahkan ke keranjang!`)
      return [...prev, newItem]
    })
    setIsCartOpen(true)
  }

  /* Function handleUpdateQuantity:
   * Memperbarui kuantitas unit sewa untuk item armada tertentu di dalam keranjang (TASK-08).
   * Nilai kuantitas minimal dibatasi 1.
   */
  const handleUpdateQuantity = (cartItemId, newQty) => {
    if (newQty < 1) return
    setCart((prev) =>
      prev.map((item) =>
        item.cartItemId === cartItemId ? { ...item, quantity: Math.max(1, newQty) } : item,
      ),
    )
  }

  /* Function handleUpdateItemDates:
   * Memperbarui tanggal sewa (start date & end date) untuk item spesifik di dalam keranjang.
   */
  const handleUpdateItemDates = (cartItemId, startDate, endDate) => {
    setCart((prev) =>
      prev.map((item) =>
        item.cartItemId === cartItemId ? { ...item, startDate, endDate } : item,
      ),
    )
  }

  /* Function handleToggleAddon:
   * Menambah atau menghapus (toggle) add-on layanan pada armada tertentu di dalam keranjang.
   */
  const handleToggleAddon = (cartItemId, addonId) => {
    setCart((prev) =>
      prev.map((item) => {
        if (item.cartItemId !== cartItemId) return item
        const exists = item.selectedAddons.includes(addonId)
        return {
          ...item,
          selectedAddons: exists
            ? item.selectedAddons.filter((id) => id !== addonId)
            : [...item.selectedAddons, addonId],
        }
      }),
    )
  }

  /* Function handleRemoveItem:
   * Menghapus satu item armada tertentu dari keranjang sewa berdasarkan cartItemId.
   */
  const handleRemoveItem = (cartItemId) => {
    setCart((prev) => prev.filter((item) => item.cartItemId !== cartItemId))
  }

  /* Function handleProceedCheckout:
   * Memulai alur checkout dari keranjang.
   * Gated Checkout Rule:
   * Memeriksa apakah customer sudah masuk (isLoggedIn). Jika belum, mengarahkan ke /register.
   * Jika sudah, langsung membuka PaymentPreviewModal untuk pembayaran DP 30%.
   */
  const handleProceedCheckout = () => {
    if (!user.isLoggedIn) {
      setIsCartOpen(false)
      triggerToast('Silakan masuk atau buat akun untuk melanjutkan pembayaran')
      navigate('/register', {
        state: {
          message: 'Silakan buat akun untuk memproses pembayaran invoice sewa armada.',
        },
      })
      return
    }
    setIsPaymentOpen(true)
  }

  /* Function handleAuthSuccess:
   * Menerima payload data pengguna dari form login/register atau QuickAuthModal.
   * Memperbarui sesi pengguna (isLoggedIn = true), dan jika ada pendingVehicle dari proses redirect,
   * otomatis memasukkan unit tersebut ke keranjang sewa dan membuka drawer keranjang.
   */
  const handleAuthSuccess = (userData, pendingVehicle = null) => {
    setUser(userData)
    try {
      localStorage.setItem('kendaraku_user', JSON.stringify(userData))
    } catch {
      // ignore
    }
    triggerToast(`Selamat datang, ${userData.name}!`)

    if (pendingVehicle) {
      setCart((prev) => {
        const existing = prev.find((item) => item.vehicle.id === pendingVehicle.id)
        if (existing) {
          return prev.map((item) =>
            item.vehicle.id === pendingVehicle.id
              ? { ...item, quantity: (item.quantity || 1) + 1 }
              : item,
          )
        }
        return [
          ...prev,
          {
            cartItemId: `${pendingVehicle.id}-${Date.now()}`,
            vehicle: pendingVehicle,
            startDate: globalDates.start,
            endDate: globalDates.end,
            selectedAddons: [],
            quantity: 1,
          },
        ]
      })
      setIsCartOpen(true)
      triggerToast(`${pendingVehicle.name} berhasil diamankan ke keranjang!`)
    } else if (cart.length > 0) {
      setIsPaymentOpen(true)
    }
  }

  /* Function handlePaymentSuccess:
   * Callback ketika pembayaran DP 30% telah berhasil disubmit oleh penyewa.
   * Mengosongkan keranjang sewa dan memunculkan notifikasi sukses.
   */
  const handlePaymentSuccess = () => {
    setCart([])
    triggerToast('Pemesanan sukses! Berkas bukti transfer DP 30% sedang ditinjau admin.')
  }

  return (
    <div className="min-h-screen bg-[#0B0C0E] text-[#F5F5F7] font-sans selection:bg-[#D90429] selection:text-white">
      <Routes>
        {/* Route Utama: Landing Page & Katalog Lengkap */}
        <Route
          path="/"
          element={
            <>
              {/* 1. Floating Capsule Navbar */}
              <FloatingNavbar
                cartCount={totalCartUnits}
                onOpenCart={() => setIsCartOpen(true)}
                user={user}
              />

              {/* Main Content Area */}
              <main>
                {/* 2. Hero Section */}
                <HeroSection
                  globalDates={globalDates}
                  setGlobalDates={setGlobalDates}
                  onSearchCategory={(cat) => setCategory(cat)}
                  onSearchAvailability={handleSearchAvailability}
                  categories={apiCategories.length > 0 ? apiCategories : CATEGORIES}
                  user={user}
                  onRequireAuth={(msg) => {
                    triggerToast(msg)
                    setIsAuthOpen(true)
                  }}
                />

                {/* 3. Kinetic Showcase Poster */}
                <EditorialShowcasePoster
                  onSelectVehicle={setSelectedVehicle}
                  onAddToCart={handleAddToCart}
                  vehicles={apiVehicles.length > 0 ? apiVehicles : FLEET_DATABASE}
                />

                {/* 4. Complete Fleet Catalog */}
                <FleetCatalog
                  activeCategory={category}
                  onCategoryChange={setCategory}
                  searchQuery={searchQuery}
                  onSearchChange={setSearchQuery}
                  onSelectVehicle={setSelectedVehicle}
                  onAddToCart={handleAddToCart}
                  vehicles={apiVehicles.length > 0 ? apiVehicles : FLEET_DATABASE}
                  categories={apiCategories.length > 0 ? apiCategories : CATEGORIES}
                  isLoading={isLoading}
                  apiError={apiError}
                  activeDates={activeScheduleFilter}
                  onResetDates={handleResetAvailability}
                />

                {/* ================================================================= */}
                {/* 5. SERVICES SECTION (Pilar Layanan Gaya Hidup & Chauffeur VVIP)   */}
                {/* Meneruskan daftar kategori dinamis & handler deep-link auto-filter */}
                {/* ================================================================= */}
                <ServicesSection
                  categories={apiCategories.length > 0 ? apiCategories : CATEGORIES}
                  onSelectCategory={(catId) => {
                    setCategory(catId)
                    document.getElementById('katalog')?.scrollIntoView({ behavior: 'smooth' })
                  }}
                />

                {/* 6. Heritage Metrics & Trust */}
                <HeritageMetrics />

                {/* 7. How to Rent & FAQ */}
                <HowToRentAndFAQ />
              </main>

              {/* 8. Footer */}
              <Footer />

              {/* Modals & Slide-Over Drawers */}
              <VehicleDetailModal
                vehicle={selectedVehicle}
                onClose={() => setSelectedVehicle(null)}
                onAddToCart={handleAddToCart}
              />

              <MultiItemCartDrawer
                isOpen={isCartOpen}
                onClose={() => setIsCartOpen(false)}
                cart={cart}
                onUpdateItemDates={handleUpdateItemDates}
                onUpdateQuantity={handleUpdateQuantity}
                onToggleAddon={handleToggleAddon}
                onRemoveItem={handleRemoveItem}
                onCheckout={handleProceedCheckout}
              />

              <QuickAuthModal
                isOpen={isAuthOpen}
                onClose={() => setIsAuthOpen(false)}
                onAuthSuccess={handleAuthSuccess}
              />

              <PaymentPreviewModal
                isOpen={isPaymentOpen}
                onClose={() => setIsPaymentOpen(false)}
                cart={cart}
                user={user}
                onPaymentSuccess={handlePaymentSuccess}
              />

              {/* Floating WhatsApp Quick Action Button */}
              <a
                href="https://wa.me/6281234567890"
                target="_blank"
                rel="noreferrer"
                aria-label="Hubungi VIP Concierge melalui WhatsApp"
                className="fixed bottom-6 right-6 z-30 grid h-13 w-13 place-items-center rounded-full bg-emerald-500 text-white shadow-2xl shadow-emerald-950/80 transition duration-300 hover:scale-110 hover:bg-emerald-400"
              >
                <MessageCircle size={24} />
              </a>
            </>
          }
        />

        {/* Route Multipage: Halaman Login Anggota & Admin */}
        <Route
          path="/login"
          element={<LoginPage onLoginSuccess={handleAuthSuccess} />}
        />

        {/* Route Multipage: Halaman Registrasi Anggota Baru */}
        <Route
          path="/register"
          element={<RegisterPage onRegisterSuccess={handleAuthSuccess} />}
        />

        {/* Route Multipage: Customer Dashboard Portal */}
        <Route
          path="/dashboard"
          element={
            <CustomerDashboard
              user={user}
              onLogout={() => {
                setUser({ isLoggedIn: false, name: '', phone: '', email: '', role: 'customer' })
                try {
                  localStorage.removeItem('kendaraku_user')
                  localStorage.removeItem('kendaraku_token')
                } catch {
                  // ignore
                }
                triggerToast('Sesi akun Anda telah diakhiri.')
                navigate('/')
              }}
            />
          }
        />

        {/* Route Multipage: Admin Operational Console */}
        <Route
          path="/admin"
          element={
            <AdminDashboard
              user={user}
              onLogout={() => {
                setUser({ isLoggedIn: false, name: '', phone: '', email: '', role: 'customer' })
                try {
                  localStorage.removeItem('kendaraku_user')
                  localStorage.removeItem('kendaraku_token')
                } catch {
                  // ignore
                }
                triggerToast('Sesi administrator telah diakhiri.')
                navigate('/')
              }}
            />
          }
        />
      </Routes>

      {/* Toast Feedback Notification (Global di seluruh rute halaman) */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-6 left-1/2 z-[80] flex -translate-x-1/2 items-center gap-2.5 whitespace-nowrap rounded-full border border-white/20 bg-[#141416] px-5 py-3 text-xs font-bold text-white shadow-2xl backdrop-blur-xl animate-fade-in"
        >
          <span className="grid h-5 w-5 place-items-center rounded-full bg-[#D90429] text-white">
            <Check size={13} />
          </span>
          {toast}
        </div>
      )}
    </div>
  )
}
