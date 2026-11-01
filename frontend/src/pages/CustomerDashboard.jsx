/**
 * =============================================================================
 * KENDARAKU BALI ATELIER — BESPOKE CUSTOMER PORTAL DASHBOARD
 * =============================================================================
 * Production-grade, ultra-luxury digital atelier interface for KendaraKu.
 * Adheres strictly to DESIGN.md and AGENTS.md (Ponytail + Impeccable):
 * - Visual Direction: "Dark Luxury Minimalism" + "Kinetic Automotive Atelier"
 * - Deep obsidian continuity (#0B0C0E), hairline borders, sculpted glassmorphism
 * - Typographic hierarchy: Syne (Display), Space Grotesk (Telemetry / Mono)
 * - Strict Anti-Slop: Zero purple SaaS gradients, no nested card bloat, no icon soup
 * =============================================================================
 */

import { useState, useMemo, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import {
  LayoutDashboard,
  Home,
  CarFront,
  Zap,
  Clock3,
  ShieldCheck,
  Search,
  Bell,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Copy,
  Check,
  X,
  MapPin,
  MessageCircle,
  QrCode,
  LogOut,
} from 'lucide-react'

// Master Formatter Rupiah Standar Monospace
const formatIDR = (val) => `Rp ${new Intl.NumberFormat('id-ID').format(val)}`

// Database Master Reservasi Dummi Otomotif Mewah
const INITIAL_RESERVATIONS = [
  {
    id: 'res-1',
    code: 'KK-SP-202610-8821',
    unitTitle: 'Bugatti Chiron Sport GT',
    telemetryPlate: 'DK 1 A',
    specsSubtitle: 'Matte Stealth Black Carbon | W16 Quad-Turbo 1500HP | Quad-Exhaust',
    engine: '8.0L Quad-Turbo W16',
    power: '1,500 HP',
    fuelType: '98 RON',
    tirePressure: '2.9 bar',
    image: 'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=1200&q=85',
    duration: '3 Hari',
    durationDetail: '3 Hari (DK 1 A)',
    rentalPeriod: '24 – 28 Mei 2026',
    activeBookingDays: [24, 25, 26, 27, 28],
    activeMonthIndex: 4, // Mei (0-indexed)
    countdownNotice: 'Berakhir pada tanggal 1 November 2026',
    status: 'berlangsung',
    statusLabel: 'TERVERIFIKASI (DP 30%)',
    statusTheme: 'emerald',
    remarks: 'Serah terima DPS Airport',
    location: 'Bandara Internasional I Gusti Ngurah Rai (DPS) — Pick-up Zone VVIP Terminal Domestik',
    picName: 'Wayan Hendra',
    picRole: 'Airport Concierge Lead',
    picPhone: '+62 812-3456-7890',
    passcode: 'DPS-8821-VIP',
    dailyRate: 65000000,
    totalPrice: 195000000,
    dpPaid: 58500000,
    balanceDue: 136500000,
  },
  {
    id: 'res-2',
    code: 'KK-SP-202610-4492',
    unitTitle: 'Porsche 911 GT3 RS',
    telemetryPlate: 'DK 992 RS',
    specsSubtitle: 'Weissach Package | 4.0L Flat-6 NA 525HP | PDK Carbon Aero Body',
    engine: '4.0L Naturally Aspirated Flat-6',
    power: '525 HP',
    fuelType: '98 RON',
    tirePressure: '2.5 bar',
    image: 'https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?auto=format&fit=crop&w=1200&q=85',
    duration: '5 Hari',
    durationDetail: '5 Hari (DK 992 RS)',
    rentalPeriod: '10 – 15 Juni 2026',
    activeBookingDays: [10, 11, 12, 13, 14, 15],
    activeMonthIndex: 5, // Juni
    countdownNotice: 'Berakhir pada tanggal 15 Juni 2026',
    status: 'berlangsung',
    statusLabel: 'DIRESERVASI',
    statusTheme: 'amber',
    remarks: 'Menunggu pelunasan 70%',
    location: 'Garasi KendaraKu Atelier Seminyak — Private Suite',
    picName: 'Kadek Mahendra',
    picRole: 'Fleet Dispatcher Lead',
    picPhone: '+62 813-9876-5432',
    passcode: 'DPS-4492-VIP',
    dailyRate: 17500000,
    totalPrice: 87500000,
    dpPaid: 26250000,
    balanceDue: 61250000,
  },
  {
    id: 'res-3',
    code: 'KK-SP-202609-1204',
    unitTitle: 'Ferrari 458 Italia GT2',
    telemetryPlate: 'DK 458 IT',
    specsSubtitle: 'Rosso Corsa Aerokit • 4.5L V8 Screamer 570HP F1 Dual-Clutch APM',
    engine: '4.5L Naturally Aspirated V8',
    power: '570 HP',
    fuelType: '98 RON',
    tirePressure: '2.3 / 2.4 bar',
    image: 'https://images.unsplash.com/photo-1583121274602-3e2820c69888?auto=format&fit=crop&w=1200&q=85',
    duration: '2 Hari',
    durationDetail: '2 Hari (DK 458 IT)',
    rentalPeriod: '12 – 14 Sep 2026',
    activeBookingDays: [12, 13, 14],
    activeMonthIndex: 8, // September
    countdownNotice: 'Selesai pada tanggal 14 September 2026',
    status: 'selesai',
    statusLabel: 'SELESAI',
    statusTheme: 'gray',
    remarks: 'Deposit jaminan telah direfund',
    location: 'The Mulia Resort Nusa Dua — Private Villa Delivery',
    picName: 'Gede Arya',
    picRole: 'VIP Chauffeur Lead',
    picPhone: '+62 811-2345-6789',
    passcode: 'DPS-1204-VIP',
    dailyRate: 15000000,
    totalPrice: 30000000,
    dpPaid: 9000000,
    balanceDue: 0,
  },
]

// Bulan Standar Atelier 2026
const MONTH_NAMES = [
  'Januari 2026',
  'Februari 2026',
  'Maret 2026',
  'April 2026',
  'Mei 2026',
  'Juni 2026',
  'Juli 2026',
  'Agustus 2026',
  'September 2026',
  'Oktober 2026',
  'November 2026',
  'Desember 2026',
]

// Matriks Hari untuk Mei 2026 (1 Mei 2026 = Jumat; Index hari Sen=0..Min=6)
// Jum = index 4, jadi ada 4 slot kosong di awal
const MONTH_DATA = {
  4: {
    name: 'Mei 2026',
    startOffset: 4, // Sen(0), Sel(1), Rab(2), Kam(3) kosong, mulai Jum(4)
    totalDays: 31,
    activeRange: [24, 25, 26, 27, 28],
  },
  5: {
    name: 'Juni 2026',
    startOffset: 0, // 1 Juni 2026 = Senin
    totalDays: 30,
    activeRange: [10, 11, 12, 13, 14, 15],
  },
  3: {
    name: 'April 2026',
    startOffset: 2, // 1 April 2026 = Rabu
    totalDays: 30,
    activeRange: [],
  },
}

export default function CustomerDashboard({ user, onLogout }) {
  // Navigation & Filter States
  const [activeNav, setActiveNav] = useState('dashboard') // 'dashboard' | 'fleet' | 'telemetry' | 'ledger' | 'escrow'
  const [statusFilter, setStatusFilter] = useState('Semua') // 'Semua' | 'Berlangsung' | 'Selesai'
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedVehicle, setSelectedVehicle] = useState(INITIAL_RESERVATIONS[0])
  const [calendarMonth, setCalendarMonth] = useState(4) // Default Mei 2026
  const [activeModalReservation, setActiveModalReservation] = useState(null)
  const [toastMessage, setToastMessage] = useState('')
  const [copiedCode, setCopiedCode] = useState(false)

  const searchInputRef = useRef(null)

  // Koleksi armada yang statusnya sedang 'berlangsung' disewa (Active Rented Fleet)
  const activeVehicles = useMemo(() => {
    return INITIAL_RESERVATIONS.filter((item) => item.status === 'berlangsung')
  }, [])

  // Index posisi armada aktif terpilih
  const activeVehicleIndex = useMemo(() => {
    const idx = activeVehicles.findIndex((v) => v.id === selectedVehicle.id)
    return idx >= 0 ? idx : 0
  }, [activeVehicles, selectedVehicle])

  // Navigasi armada aktif berikutnya
  const nextCar = () => {
    if (activeVehicles.length === 0) return
    const nextIdx = (activeVehicleIndex + 1) % activeVehicles.length
    const nextVeh = activeVehicles[nextIdx]
    setSelectedVehicle(nextVeh)
    if (nextVeh.activeMonthIndex !== undefined) {
      setCalendarMonth(nextVeh.activeMonthIndex)
    }
    showToast(`Menampilkan armada aktif: ${nextVeh.unitTitle}`)
  }

  // Navigasi armada aktif sebelumnya
  const prevCar = () => {
    if (activeVehicles.length === 0) return
    const prevIdx = (activeVehicleIndex - 1 + activeVehicles.length) % activeVehicles.length
    const prevVeh = activeVehicles[prevIdx]
    setSelectedVehicle(prevVeh)
    if (prevVeh.activeMonthIndex !== undefined) {
      setCalendarMonth(prevVeh.activeMonthIndex)
    }
    showToast(`Menampilkan armada aktif: ${prevVeh.unitTitle}`)
  }

  // Feedback Toast Helper
  const showToast = (msg) => {
    setToastMessage(msg)
    setTimeout(() => setToastMessage(''), 3000)
  }

  // Keyboard shortcut [Ctrl + K] listener
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        searchInputRef.current?.focus()
      }
      if (e.key === 'Escape') {
        setActiveModalReservation(null)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  // Filtered reservations based on status tab and search input
  const filteredReservations = useMemo(() => {
    return INITIAL_RESERVATIONS.filter((item) => {
      // Tab filter
      const matchesTab =
        statusFilter === 'Semua' ||
        (statusFilter === 'Berlangsung' && item.status === 'berlangsung') ||
        (statusFilter === 'Selesai' && item.status === 'selesai')

      // Query filter
      const q = searchQuery.toLowerCase().trim()
      if (!q) return matchesTab

      const matchesSearch =
        item.code.toLowerCase().includes(q) ||
        item.telemetryPlate.toLowerCase().includes(q) ||
        item.plateBadge.toLowerCase().includes(q) ||
        item.unitTitle.toLowerCase().includes(q) ||
        item.remarks.toLowerCase().includes(q)

      return matchesTab && matchesSearch
    })
  }, [statusFilter, searchQuery])

  // Calendar matrix calculation
  const currentMonthData = useMemo(() => {
    const base = MONTH_DATA[calendarMonth] || {
      name: MONTH_NAMES[calendarMonth] || 'Mei 2026',
      startOffset: 0,
      totalDays: 31,
      activeRange: [],
    }

    if (selectedVehicle.activeMonthIndex === calendarMonth) {
      return {
        ...base,
        activeRange: selectedVehicle.activeBookingDays || [],
      }
    }

    return {
      ...base,
      activeRange: [],
    }
  }, [calendarMonth, selectedVehicle])

  const prevMonth = () => {
    setCalendarMonth((prev) => (prev > 0 ? prev - 1 : 11))
  }

  const nextMonth = () => {
    setCalendarMonth((prev) => (prev < 11 ? prev + 1 : 0))
  }

  const copyPasscode = (text) => {
    navigator.clipboard?.writeText(text)
    setCopiedCode(true)
    showToast(`Passcode ${text} berhasil disalin ke clipboard.`)
    setTimeout(() => setCopiedCode(false), 2000)
  }

  return (
    <div className="min-h-screen bg-[#0B0C0E] text-[#F5F5F7] font-sans selection:bg-[#D90429] selection:text-white relative overflow-x-hidden flex">
      {/* ===================================================================== */}
      {/* AMBIENT BACKDROP LIGHTING (DARK LUXURY RADIAL DEPTH)                  */}
      {/* ===================================================================== */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-1/2 -translate-x-1/2 w-[1100px] h-[500px] bg-[radial-gradient(ellipse_60%_50%_at_50%_0%,rgba(217,4,41,0.12),transparent_70%)] z-0"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed bottom-0 right-0 w-[600px] h-[400px] bg-[radial-gradient(ellipse_50%_50%_at_100%_100%,rgba(217,4,41,0.06),transparent_70%)] z-0"
      />

      {/* ===================================================================== */}
      {/* 4.A FLOATING SLIM RAIL NAVIGATION (LEFT SIDEBAR)                      */}
      {/* ===================================================================== */}
      <aside
        aria-label="Navigasi Atelier Rail"
        className="fixed top-0 left-0 bottom-0 z-40 w-16 sm:w-20 min-h-screen border-r border-white/[0.08] bg-[#0B0C0E]/90 backdrop-blur-2xl flex flex-col items-center justify-between py-6 select-none"
      >
        {/* Top: Official Brand Logo SVG */}
        <div className="flex flex-col items-center">
          <Link
            to="/"
            title="Kembali ke Showcase Atelier KendaraKu"
            className="group relative flex items-center justify-center p-2 rounded-xl hover:bg-white/[0.04] transition-all duration-200"
          >
            <img
              src="/KendaraKu Logo SVG.svg"
              alt="KendaraKu Bali Atelier"
              className="h-7 w-auto object-contain transition-transform duration-300 group-hover:scale-105"
            />
            <span className="sr-only">KendaraKu Bali Atelier</span>
          </Link>
        </div>

        {/* Center: Vertical Icon Button Stack */}
        <nav className="flex flex-col items-center gap-3.5 my-auto">
          {/* Active Item: Dashboard Overview */}
          <button
            type="button"
            onClick={() => setActiveNav('dashboard')}
            title="Dashboard Overview"
            aria-label="Dashboard Overview"
            className={`relative p-3 rounded-xl transition-all duration-200 ease-out ${
              activeNav === 'dashboard'
                ? 'bg-[#D90429] text-white shadow-[0_0_12px_rgba(217,4,41,0.5)]'
                : 'text-[#9DA1AD] hover:text-[#F5F5F7] hover:bg-white/[0.04]'
            }`}
          >
            <LayoutDashboard size={19} className="stroke-[2.2]" />
          </button>

          {/* Inactive Item: Fleet Catalog */}
          <Link
            to="/#katalog"
            title="Katalog Armada Lengkap"
            aria-label="Katalog Armada Lengkap"
            className="p-3 rounded-xl text-[#9DA1AD] hover:text-[#F5F5F7] hover:bg-white/[0.04] transition-all duration-200 ease-out"
          >
            <CarFront size={19} className="stroke-[1.8]" />
          </Link>

          {/* Inactive Item: Active Telemetry */}
          <button
            type="button"
            onClick={() => {
              setActiveNav('telemetry')
              const el = document.getElementById('cockpit-telemetry-section')
              el?.scrollIntoView({ behavior: 'smooth' })
            }}
            title="Active Telemetry Kokpit"
            aria-label="Active Telemetry Kokpit"
            className={`p-3 rounded-xl transition-all duration-200 ease-out ${
              activeNav === 'telemetry'
                ? 'bg-[#D90429] text-white shadow-[0_0_12px_rgba(217,4,41,0.5)]'
                : 'text-[#9DA1AD] hover:text-[#F5F5F7] hover:bg-white/[0.04]'
            }`}
          >
            <Zap size={19} className="stroke-[1.8]" />
          </button>

          {/* Inactive Item: Reservation Ledger */}
          <button
            type="button"
            onClick={() => {
              setActiveNav('ledger')
              const el = document.getElementById('reservation-ledger-section')
              el?.scrollIntoView({ behavior: 'smooth' })
            }}
            title="Log Reservasi & Ledger"
            aria-label="Log Reservasi & Ledger"
            className={`p-3 rounded-xl transition-all duration-200 ease-out ${
              activeNav === 'ledger'
                ? 'bg-[#D90429] text-white shadow-[0_0_12px_rgba(217,4,41,0.5)]'
                : 'text-[#9DA1AD] hover:text-[#F5F5F7] hover:bg-white/[0.04]'
            }`}
          >
            <Clock3 size={19} className="stroke-[1.8]" />
          </button>

          {/* Inactive Item: Escrow Contracts */}
          <button
            type="button"
            onClick={() => {
              setActiveNav('escrow')
              showToast('Perjanjian Escrow & Comprehensive Damage Waiver: Terproteksi 100%.')
            }}
            title="Escrow & Polis Asuransi APM"
            aria-label="Escrow & Polis Asuransi APM"
            className={`p-3 rounded-xl transition-all duration-200 ease-out ${
              activeNav === 'escrow'
                ? 'bg-[#D90429] text-white shadow-[0_0_12px_rgba(217,4,41,0.5)]'
                : 'text-[#9DA1AD] hover:text-[#F5F5F7] hover:bg-white/[0.04]'
            }`}
          >
            <ShieldCheck size={19} className="stroke-[1.8]" />
          </button>
        </nav>

        {/* Bottom: Return to Homepage & User Avatar */}
        <div className="flex flex-col items-center gap-4">
          {/* Clickable button to return to homepage (App.jsx) */}
          <Link
            to="/"
            title="Kembali ke Beranda Utama"
            aria-label="Kembali ke Beranda Utama"
            className="group relative p-2.5 rounded-xl border border-white/[0.08] bg-[#141416]/50 text-[#9DA1AD] hover:text-[#F5F5F7] hover:border-white/20 hover:bg-white/[0.06] transition-all duration-200 ease-out shadow-sm"
          >
            <Home size={18} className="stroke-[1.8]" />
          </Link>

          {/* Minimal circular user avatar with online pulse dot */}
          <div className="relative group">
            <div
              title={`Akun: ${user?.name || 'Customer VIP'}`}
              className="h-9 w-9 rounded-full bg-[#1C1D21] border border-white/20 flex items-center justify-center font-mono text-xs font-bold text-[#F5F5F7] hover:border-[#D90429] transition-all cursor-pointer"
            >
              {user?.name ? user.name.slice(0, 2).toUpperCase() : 'CU'}
            </div>
            {/* Online Pulse Dot */}
            <span
              className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-[#0B0C0E] animate-pulse"
              aria-label="Status Online"
            />

            {/* Quick dropdown / logout tooltip on hover */}
            <div className="absolute left-full bottom-0 ml-3 hidden group-hover:flex flex-col bg-[#141416] border border-white/10 rounded-xl p-2.5 shadow-2xl min-w-[140px] z-50">
              <span className="text-[11px] font-mono text-[#F5F5F7] font-semibold truncate">
                {user?.name || 'Customer VIP'}
              </span>
              <span className="text-[9.5px] font-mono text-[#9DA1AD] uppercase mt-0.5">
                Black Obsidian Tier
              </span>
              {onLogout && (
                <button
                  type="button"
                  onClick={onLogout}
                  className="mt-2 pt-2 border-t border-white/[0.08] flex items-center gap-1.5 text-[11px] font-mono text-[#D90429] hover:underline"
                >
                  <LogOut size={12} />
                  <span>Akhiri Sesi</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </aside>

      {/* ===================================================================== */}
      {/* MAIN WORKSPACE / CANVAS                                               */}
      {/* ===================================================================== */}
      <main className="flex-1 min-h-screen pl-16 sm:pl-20 flex flex-col z-10">
        {/* =================================================================== */}
        {/* 4.B TOP PRECISION HEADER                                            */}
        {/* =================================================================== */}
        <header className="sticky top-0 z-30 px-6 sm:px-10 py-3.5 bg-[#0B0C0E]/85 backdrop-blur-2xl border-b border-white/[0.08] flex items-center justify-between gap-4">
          {/* Command Search Bar */}
          <div className="relative flex-1 max-w-xl">
            <Search
              size={15}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#636773] pointer-events-none"
            />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nomor booking KK-SP-..., plat DK, atau armada..."
              className="w-full h-10 pl-9 pr-20 bg-[#141416] border border-white/[0.08] focus:border-[#D90429]/50 focus:ring-1 focus:ring-[#D90429]/40 rounded-xl text-xs text-[#F5F5F7] placeholder-[#636773] font-sans transition-all outline-none"
            />
            {/* Integrated shortcut hint pill */}
            <span
              className="absolute right-2.5 top-1/2 -translate-y-1/2 px-2 py-0.5 rounded bg-[#1C1D21] border border-white/[0.08] text-[10px] font-mono text-[#9DA1AD] select-none pointer-events-none"
              title="Shortcut Keyboard: Tekan Ctrl + K"
            >
              Ctrl + K
            </span>
          </div>

          {/* Right Header: Notification Indicator & Quick Status */}
          <div className="flex items-center gap-4">
            {/* Garage Status Pill */}
            <div className="hidden md:flex items-center gap-2 px-3 py-1 rounded-full bg-[#141416] border border-white/[0.08] text-[11px] font-mono text-[#9DA1AD]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#34D399] animate-pulse" />
              <span>GARASI VIP DPS: SIAP DISPATCH</span>
            </div>

            {/* Notification Bell with micro crimson ping */}
            <button
              type="button"
              onClick={() => showToast('Semua pembaruan telemetri & logistik serah terima telah tersinkronisasi.')}
              aria-label="Pemberitahuan Sistem"
              title="Pemberitahuan Sistem KendaraKu"
              className="relative p-2.5 rounded-xl bg-[#141416] border border-white/[0.08] text-[#9DA1AD] hover:text-[#F5F5F7] hover:border-white/20 transition-all duration-200"
            >
              <Bell size={16} />
              {/* Micro crimson ping */}
              <span className="absolute top-2 right-2 flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#D90429] opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#D90429]" />
              </span>
            </button>
          </div>
        </header>

        {/* =================================================================== */}
        {/* DASHBOARD CONTENT BODY                                              */}
        {/* =================================================================== */}
        <div className="px-6 sm:px-10 py-8 space-y-8 max-w-7xl w-full mx-auto">
          {/* ================================================================= */}
          {/* 4.C EDITORIAL WELCOME BANNER                                      */}
          {/* ================================================================= */}
          <section aria-label="Welcome Banner" className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h1 className="text-5xl font-bold font-display text-[#F5F5F7] tracking-tight">
                Halo, {user?.name || 'Customer'}
              </h1>
              <p className="text-xs text-[#9DA1AD] mt-1 font-sans">
                Dashboard Pengelolaan Armada KendaraKu khusus untuk Anda.
              </p>
            </div>
          </section>

          {/* ================================================================= */}
          {/* 4.D ACTIVE VEHICLE COCKPIT & MINI CALENDAR (TIER 1 BENTO GRID)     */}
          {/* ================================================================= */}
          <section
            id="cockpit-telemetry-section"
            role="region"
            aria-label="Active Vehicle Cockpit & Mini Calendar"
            className="grid grid-cols-1 lg:grid-cols-12 gap-6"
          >
            {/* Left Column: Active Vehicle Telemetry Card */}
            <div className="lg:col-span-8 bg-[#141416] border border-white/[0.08] rounded-2xl p-6 relative overflow-hidden flex flex-col justify-between group hover:border-white/[0.12] transition-all duration-300">
              {/* Subtle Ambient Radial Crimson Depth */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-20 -right-20 w-80 h-80 bg-[radial-gradient(circle,rgba(217,4,41,0.14),transparent_70%)]"
              />

              {/* Unit Title, Micro-badge, and Specs Subtitle */}
              <div className="relative z-10">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <h2 className="text-xl sm:text-2xl font-bold font-display text-[#F5F5F7] tracking-tight">
                      {selectedVehicle.unitTitle}
                    </h2>
                  </div>
                </div>

                <p className="text-[11px] font-mono text-[#9DA1AD] mt-1 tracking-tight">
                  {selectedVehicle.specsSubtitle}
                </p>
              </div>

              {/* Vehicle Stage Visual (Studio cinematic dark-room shot with Revolving Overslide Controls) */}
              <div className="relative my-5 rounded-xl overflow-hidden border border-white/[0.06] bg-[#0B0C0E]/60 aspect-[16/7] sm:aspect-[21/8] flex items-center justify-center group/stage">
                {/* Floating Stage Overlay Left Arrow */}
                <button
                  type="button"
                  onClick={prevCar}
                  aria-label="Armada aktif sebelumnya"
                  title="Armada aktif sebelumnya"
                  className="absolute left-2.5 sm:left-4 z-30 top-1/2 -translate-y-1/2 grid h-9 w-9 sm:h-10 sm:w-10 place-items-center rounded-full border border-white/20 bg-black/60 text-white backdrop-blur-xl shadow-[0_8px_24px_rgba(0,0,0,0.7),inset_0_1px_1px_rgba(255,255,255,0.3)] transition-all duration-300 hover:border-white/40 hover:bg-[#D90429] hover:scale-105 active:scale-95 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D90429]"
                >
                  <ChevronLeft size={18} className="transition-transform duration-200 group-hover:-translate-x-0.5" />
                </button>

                {/* Floating Stage Overlay Right Arrow */}
                <button
                  type="button"
                  onClick={nextCar}
                  aria-label="Armada aktif berikutnya"
                  title="Armada aktif berikutnya"
                  className="absolute right-2.5 sm:right-4 z-30 top-1/2 -translate-y-1/2 grid h-9 w-9 sm:h-10 sm:w-10 place-items-center rounded-full border border-white/20 bg-black/60 text-white backdrop-blur-xl shadow-[0_8px_24px_rgba(0,0,0,0.7),inset_0_1px_1px_rgba(255,255,255,0.3)] transition-all duration-300 hover:border-white/40 hover:bg-[#D90429] hover:scale-105 active:scale-95 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D90429]"
                >
                  <ChevronRight size={18} className="transition-transform duration-200 group-hover:translate-x-0.5" />
                </button>

                <img
                  key={selectedVehicle.id}
                  src={selectedVehicle.image}
                  alt={selectedVehicle.unitTitle}
                  className="w-full h-full object-cover object-center filter brightness-95 contrast-105 transition-all duration-500 group-hover:scale-[1.02]"
                />
                {/* Cinematic Vignette Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#141416] via-transparent to-transparent opacity-80 pointer-events-none" />
                <div className="absolute inset-0 bg-gradient-to-r from-[#141416]/40 via-transparent to-[#141416]/40 pointer-events-none" />
              </div>

              {/* Integrated Telemetry Strip (Horizontal Pill Metrics, zero nested card bloat) */}
              <div className="relative z-10 flex flex-wrap items-center gap-2 sm:gap-3 py-3 px-3.5 rounded-xl bg-[#1C1D21]/80 border border-white/[0.06]">
                {/* License Plate */}
                <div className="flex items-center gap-2 px-3 py-1 rounded-lg bg-[#141416] border border-white/[0.08]">
                  <span className="text-[10px] font-mono uppercase text-[#636773]">Plat:</span>
                  <span className="font-mono font-bold text-xs text-[#F5F5F7] tracking-wider">
                    {selectedVehicle.telemetryPlate}
                  </span>
                </div>

                {/* Fuel Type */}
                <div className="flex items-center gap-2 px-3 py-1 rounded-lg bg-[#141416] border border-white/[0.08]">
                  <span className="text-[10px] font-mono uppercase text-[#636773]">Bahan Bakar:</span>
                  <span className="font-mono font-bold text-xs text-[#D90429]">
                    {selectedVehicle.fuelType}
                  </span>
                </div>

                {/* Tire Pressure */}
                <div className="flex items-center gap-2 px-3 py-1 rounded-lg bg-[#141416] border border-white/[0.08]">
                  <span className="text-[10px] font-mono uppercase text-[#636773]">Tekanan Ban Maksimal:</span>
                  <span className="font-mono font-bold text-xs text-[#F5F5F7]">
                    {selectedVehicle.tirePressure}
                  </span>
                </div>
              </div>

              {/* Card Footer: Monospaced rental countdown notice */}
              <div className="mt-4 pt-3.5 border-t border-white/[0.08] flex items-center justify-between text-xs font-mono text-[#9DA1AD]">
                <div className="flex items-center gap-2">
                  <Clock3 size={13} className="text-[#D90429]" />
                  <span>{selectedVehicle.countdownNotice}</span>
                </div>  
              </div>
            </div>

            {/* Right Column: Dark Luxury Interactive Mini Calendar */}
            <div className="lg:col-span-4 w-full bg-[#141416] border border-white/[0.08] rounded-2xl p-6 flex flex-col justify-between hover:border-white/[0.12] transition-all duration-300">
              {/* Month Header with hairline chevron buttons */}
              <div className="flex items-center justify-between pb-4 border-b border-white/[0.08]">
                <h3 className="font-display font-bold text-base text-[#F5F5F7] tracking-tight">
                  {currentMonthData.name}
                </h3>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={prevMonth}
                    title="Bulan Sebelumnya"
                    aria-label="Bulan Sebelumnya"
                    className="p-1.5 rounded-lg border border-white/[0.08] text-[#9DA1AD] hover:text-[#F5F5F7] hover:bg-white/[0.04] transition-all"
                  >
                    <ChevronLeft size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={nextMonth}
                    title="Bulan Berikutnya"
                    aria-label="Bulan Berikutnya"
                    className="p-1.5 rounded-lg border border-white/[0.08] text-[#9DA1AD] hover:text-[#F5F5F7] hover:bg-white/[0.04] transition-all"
                  >
                    <ChevronRight size={15} />
                  </button>
                </div>
              </div>

              {/* Calendar Days Matrix */}
              <div className="my-4">
                {/* Day Names Header */}
                <div className="grid grid-cols-7 text-center font-mono text-[11px] text-[#636773] font-semibold mb-2.5">
                  <span>Sen</span>
                  <span>Sel</span>
                  <span>Rab</span>
                  <span>Kam</span>
                  <span>Jum</span>
                  <span>Sab</span>
                  <span>Min</span>
                </div>

                {/* Days Grid */}
                <div className="grid grid-cols-7 gap-1 text-center font-mono text-xs">
                  {/* Empty offset padding days */}
                  {Array.from({ length: currentMonthData.startOffset }).map((_, idx) => (
                    <div key={`empty-${idx}`} className="h-8 flex items-center justify-center text-white/10">
                      -
                    </div>
                  ))}

                  {/* Active month days */}
                  {Array.from({ length: currentMonthData.totalDays }).map((_, idx) => {
                    const dayNum = idx + 1
                    const isBooked = currentMonthData.activeRange.includes(dayNum)

                    return (
                      <div
                        key={`day-${dayNum}`}
                        title={isBooked ? `Reservasi Aktif: ${dayNum} ${currentMonthData.name}` : undefined}
                        className={`h-8 flex items-center justify-center rounded-lg transition-all ${
                          isBooked
                            ? 'bg-[#D90429] text-white font-bold shadow-[0_0_10px_rgba(217,4,41,0.5)] cursor-pointer'
                            : 'text-[#9DA1AD] hover:text-[#F5F5F7] hover:bg-white/[0.04]'
                        }`}
                      >
                        {dayNum}
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* Calendar Footer: Active Booking Highlight Information */}
              <div className="pt-4 border-t border-white/[0.08] space-y-2">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-[#9DA1AD] flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-[#D90429] shadow-[0_0_6px_rgba(217,4,41,0.6)]" />
                    Booking Aktif
                  </span>
                  <span className="text-[#F5F5F7] font-semibold">
                    {selectedVehicle.rentalPeriod}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[11px] font-mono text-[#636773]">
                  <span>Durasi Terpilih</span>
                  <span className="text-[#9DA1AD]">{selectedVehicle.duration}</span>
                </div>
              </div>
            </div>
          </section>

          {/* ================================================================= */}
          {/* 4.E RESERVATION LEDGER & FLEET HISTORY (TIER 2 FULL WIDTH)        */}
          {/* ================================================================= */}
          <section
            id="reservation-ledger-section"
            role="region"
            aria-label="Reservation Ledger & Fleet History"
            className="space-y-4 pt-2"
          >
            {/* Section Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
              <div>
                <h2 className="text-xl font-bold font-display text-[#F5F5F7] tracking-tight">
                  Log Reservasi & Riwayat Anda
                </h2>
                <p className="text-xs text-[#9DA1AD] mt-1 font-sans">
                  Seluruh rincian pengalaman Anda bersama KendaraKu.
                </p>
              </div>

              {/* Segmented Status Filter Tabs */}
              <div
                role="tablist"
                aria-label="Filter Status Reservasi"
                className="flex items-center gap-1 p-1 rounded-full bg-[#141416] border border-white/[0.08] self-start sm:self-auto"
              >
                {['Semua', 'Berlangsung', 'Selesai'].map((tab) => (
                  <button
                    key={tab}
                    role="tab"
                    aria-selected={statusFilter === tab}
                    onClick={() => setStatusFilter(tab)}
                    className={`px-4 py-1.5 rounded-full font-mono text-xs transition-all duration-200 ${
                      statusFilter === tab
                        ? 'bg-[#D90429] text-white font-semibold shadow-[0_0_12px_rgba(217,4,41,0.4)]'
                        : 'text-[#9DA1AD] hover:text-[#F5F5F7] hover:bg-white/[0.04]'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>

            {/* High-Density Data Table */}
            <div className="overflow-x-auto w-full bg-[#141416] rounded-2xl border border-white/[0.08]">
              <table className="w-full text-left border-collapse">
                {/* Hairline border structure with transparent headers */}
                <thead>
                  <tr className="border-b border-white/[0.08] text-[10px] font-mono uppercase tracking-wider text-[#636773]">
                    <th scope="col" className="py-3.5 px-6 font-semibold">
                      ARMADA
                    </th>
                    <th scope="col" className="py-3.5 px-6 font-semibold">
                      DURASI SEWA
                    </th>
                    <th scope="col" className="py-3.5 px-6 font-semibold">
                      STATUS TRANSAKSI
                    </th>
                    <th scope="col" className="py-3.5 px-6 font-semibold">
                      KETERANGAN
                    </th>
                  </tr>
                </thead>

                {/* Table Body */}
                <tbody className="divide-y divide-white/[0.04] text-xs font-sans">
                  {filteredReservations.length > 0 ? (
                    filteredReservations.map((row) => {
                      const isSelected = selectedVehicle.id === row.id

                      return (
                        <tr
                          key={row.id}
                          onClick={() => setSelectedVehicle(row)}
                          className={`cursor-pointer transition-colors ${
                            isSelected
                              ? 'bg-white/[0.03]'
                              : 'hover:bg-white/[0.02]'
                          }`}
                        >
                          {/* Col 1: ARMADA */}
                          <td className="py-4 px-6">
                            <div className="flex items-center gap-3">
                              <img
                                src={row.image}
                                alt={row.unitTitle}
                                className="h-10 w-14 rounded-lg object-cover border border-white/10"
                              />
                              <div>
                                <span className="font-display font-bold text-sm text-[#F5F5F7] tracking-tight block">
                                  {row.unitTitle}
                                </span>
                                <span className="font-mono text-[11px] text-[#636773]">
                                  {row.code}
                                </span>
                              </div>
                            </div>
                          </td>

                          {/* Col 2: DURASI SEWA */}
                          <td className="py-4 px-6 font-mono text-xs text-[#F5F5F7]">
                            <span className="font-semibold block">{row.durationDetail}</span>
                            <span className="text-[11px] text-[#9DA1AD]">{row.rentalPeriod}</span>
                          </td>

                          {/* Col 3: STATUS TRANSAKSI */}
                          <td className="py-4 px-6">
                            {row.statusTheme === 'emerald' && (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10.5px] font-mono font-bold text-[#34D399] bg-[#34D399]/10 border border-[#34D399]/30">
                                <span className="h-1.5 w-1.5 rounded-full bg-[#34D399]" />
                                {row.statusLabel}
                              </span>
                            )}
                            {row.statusTheme === 'amber' && (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10.5px] font-mono font-bold text-[#FBBF24] bg-[#FBBF24]/10 border border-[#FBBF24]/30">
                                <span className="h-1.5 w-1.5 rounded-full bg-[#FBBF24]" />
                                {row.statusLabel}
                              </span>
                            )}
                            {row.statusTheme === 'gray' && (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10.5px] font-mono font-bold text-[#9DA1AD] bg-white/[0.04] border border-white/10">
                                <span className="h-1.5 w-1.5 rounded-full bg-[#9DA1AD]" />
                                {row.statusLabel}
                              </span>
                            )}
                          </td>

                          {/* Col 4: KETERANGAN */}
                          <td className="py-4 px-6">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs text-[#9DA1AD] font-sans">
                                {row.remarks}
                              </span>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  setActiveModalReservation(row)
                                }}
                                title="Lihat Dossier Serah Terima"
                                className="p-1 rounded text-[#636773] hover:text-[#F5F5F7] transition"
                              >
                                <ExternalLink size={14} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      )
                    })
                  ) : (
                    <tr>
                      <td colSpan={4} className="py-12 text-center text-[#9DA1AD] font-mono text-xs">
                        Tidak ada riwayat reservasi yang sesuai dengan kriteria pencarian.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>

              {/* Table Footer */}
              <div className="px-6 py-4 border-t border-white/[0.08] flex items-center justify-between">
                <span className="font-mono text-xs text-[#9DA1AD]">
                  Menampilkan {filteredReservations.length} dari 18 reservasi tahun 2026
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setStatusFilter('Semua')
                    setSearchQuery('')
                    showToast('Memuat seluruh 18 arsip riwayat pengalaman KendaraKu.')
                  }}
                  className="text-xs font-mono text-[#D90429] hover:underline cursor-pointer transition-colors"
                >
                  Lihat Riwayat Lengkap →
                </button>
              </div>
            </div>
          </section>
        </div>
      </main>

      {/* ===================================================================== */}
      {/* BESPOKE RESERVATION DETAIL MODAL (HANDOVER PASS & FINANCIAL DOSSIER)   */}
      {/* ===================================================================== */}
      {activeModalReservation && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Detail Paspor Reservasi Armada"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in"
          onClick={() => setActiveModalReservation(null)}
        >
          <div
            className="relative w-full max-w-2xl bg-[#141416] border border-white/[0.12] rounded-2xl p-6 sm:p-8 shadow-2xl shadow-black/80 space-y-6 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Ambient Top Glow */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-96 h-36 bg-[radial-gradient(circle,rgba(217,4,41,0.18),transparent_70%)]"
            />

            {/* Modal Header */}
            <div className="flex items-start justify-between gap-4 border-b border-white/[0.08] pb-4 relative z-10">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-widest text-[#D90429] font-bold block mb-1">
                  OFFICIAL HANDOVER PASS &amp; DOSSIER
                </span>
                <h3 className="text-xl sm:text-2xl font-bold font-display text-[#F5F5F7] tracking-tight">
                  {activeModalReservation.unitTitle}
                </h3>
                <p className="text-xs font-mono text-[#9DA1AD] mt-0.5">
                  Nomor Booking: {activeModalReservation.code}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveModalReservation(null)}
                className="p-1.5 rounded-lg border border-white/10 text-[#9DA1AD] hover:text-[#F5F5F7] hover:bg-white/[0.04] transition"
              >
                <X size={18} />
              </button>
            </div>

            {/* Digital Passcode Box */}
            <div className="p-4 rounded-xl bg-[#1C1D21] border border-white/[0.08] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-lg bg-[#141416] border border-white/10 text-[#9DA1AD]">
                  <QrCode size={20} />
                </div>
                <div>
                  <span className="text-[10px] font-mono uppercase text-[#636773] block">
                    DIGITAL PASSCODE KUNCI UNIT
                  </span>
                  <span className="font-mono text-base font-bold text-[#F5F5F7] tracking-wider mt-0.5 block">
                    {activeModalReservation.passcode}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => copyPasscode(activeModalReservation.passcode)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#141416] border border-white/10 text-xs font-mono text-[#9DA1AD] hover:text-white hover:border-[#D90429] transition-all"
              >
                {copiedCode ? <Check size={14} className="text-[#34D399]" /> : <Copy size={14} />}
                <span>{copiedCode ? 'Disalin' : 'Salin Passcode'}</span>
              </button>
            </div>

            {/* Grid Specs & Location */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-sans">
              <div className="p-3.5 rounded-xl bg-[#141416] border border-white/[0.06] space-y-1">
                <span className="text-[10px] font-mono uppercase text-[#636773] flex items-center gap-1">
                  <MapPin size={11} className="text-[#D90429]" />
                  Titik Serah Terima
                </span>
                <p className="text-[#F5F5F7] font-medium leading-relaxed">
                  {activeModalReservation.location}
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-[#141416] border border-white/[0.06] space-y-1">
                <span className="text-[10px] font-mono uppercase text-[#636773] block">
                  VIP Concierge Lead
                </span>
                <p className="text-[#F5F5F7] font-medium">
                  {activeModalReservation.picName} ({activeModalReservation.picRole})
                </p>
                <span className="text-[11px] font-mono text-[#34D399] block">
                  {activeModalReservation.picPhone}
                </span>
              </div>
            </div>

            {/* Financial Ledger Breakdown */}
            <div className="border-t border-white/[0.08] pt-4 space-y-2 font-mono text-xs">
              <div className="flex justify-between text-[#9DA1AD]">
                <span>Total Biaya Sewa ({activeModalReservation.duration})</span>
                <span className="text-[#F5F5F7] font-semibold">
                  {formatIDR(activeModalReservation.totalPrice)}
                </span>
              </div>
              <div className="flex justify-between text-[#34D399]">
                <span>Uang Muka Terverifikasi (DP 30%)</span>
                <span>{formatIDR(activeModalReservation.dpPaid)}</span>
              </div>
              <div className="flex justify-between text-[#FBBF24]">
                <span>Sisa Pelunasan di Lokasi (70%)</span>
                <span>{formatIDR(activeModalReservation.balanceDue)}</span>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setActiveModalReservation(null)}
                className="px-4 py-2 rounded-xl border border-white/10 text-xs font-mono text-[#9DA1AD] hover:text-white transition"
              >
                Tutup
              </button>
              <a
                href={`https://wa.me/6281234567890?text=Halo%20${encodeURIComponent(
                  activeModalReservation.picName
                )},%20saya%20pemegang%20booking%20${activeModalReservation.code}%20(${activeModalReservation.unitTitle}).`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#D90429] hover:bg-[#B00320] text-xs font-mono font-bold text-white shadow-[0_0_12px_rgba(217,4,41,0.5)] transition-all"
              >
                <MessageCircle size={14} />
                <span>Hubungi Concierge</span>
              </a>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TOAST NOTIFICATION                                                    */}
      {/* ===================================================================== */}
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl border border-white/15 bg-[#141416]/95 text-xs font-mono text-white shadow-2xl backdrop-blur-xl animate-fade-in"
        >
          <span className="h-2 w-2 rounded-full bg-[#D90429] animate-pulse" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  )
}
