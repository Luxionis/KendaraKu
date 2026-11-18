/**
 * =============================================================================
 * KENDARAKU BALI ATELIER — BESPOKE CUSTOMER PORTAL DASHBOARD
 * =============================================================================
 * Production-grade, ultra-luxury digital atelier interface for KendaraKu.
 * Adheres strictly to DESIGN.md and AGENTS.md (Ponytail + Impeccable):
 * - Visual Direction: "Dark Luxury Minimalism" + "Kinetic Automotive Atelier"
 * - Deep obsidian continuity (#0B0C0E), hairline borders, sculpted glassmorphism
 * - Typographic hierarchy: Syne (Display), Space Grotesk (Telemetry / Mono)
 * - Strict Anti-Slop: Zero fake telemetry, no artificial passcodes
 * - Terintegrasi dinamis dengan REST API Backend Laravel:
 *     • GET /api/rentals (Riwayat reservasi & status unit aktif)
 *     • PUT /api/rentals/{id}/cancel (Aksi pembatalan sewa pending)
 *     • GET /api/categories (Daftar kategori resmi)
 *     • GET /api/vehicles?all=true (Katalog armada lengkap real-time)
 * =============================================================================
 */

import { useState, useMemo, useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  Home,
  CarFront,
  Clock3,
  Search,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  X,
  MessageCircle,
  LogOut,
  ArrowRight,
  Loader2,
  Lock,
  Upload,
  Check,
  AlertTriangle,
  FileText,
  ShieldAlert,
  Clock,
  ShieldCheck,
  User,
  CheckCircle2,
  CreditCard,
} from 'lucide-react'
import api from '../api/axios'

// Master Formatter Rupiah Standar Monospace
const formatIDR = (val) => `Rp ${new Intl.NumberFormat('id-ID').format(val || 0)}`

// Database Master Kategori Default (Hanya digunakan saat menunggu respons API awal)
const FALLBACK_CATEGORIES = [
  { id: 'all', name: 'Semua Armada', slug: 'all' },
]

// Kanal Pembayaran Resmi KendaraKu Atelier (Tersinkronisasi dengan App.jsx & Database)
const PAYMENT_CHANNELS = [
  {
    id: 'bca',
    name: 'Bank BCA',
    accountNumber: '7720-9182-33',
    accountHolder: 'a/n PT KendaraKu Bali Atelier',
    isOfficialVerified: true,
  },
  {
    id: 'bni',
    name: 'Bank BNI',
    accountNumber: '0829-1029-384',
    accountHolder: 'a/n PT KendaraKu Bali Atelier',
    isOfficialVerified: true,
  },
  {
    id: 'mandiri',
    name: 'Bank Mandiri',
    accountNumber: null,
    accountHolder: null,
    isOfficialVerified: false,
    notice: 'Menunggu konfirmasi rekening resmi dari atelier concierge.',
  },
  {
    id: 'qris',
    name: 'QRIS KendaraKu',
    accountNumber: null,
    accountHolder: null,
    isOfficialVerified: false,
    notice: 'Menunggu kode QRIS dinamis resmi dari sistem pembayaran.',
  },
]

// Database Master Reservasi Fallback (Hanya jika server offline - Multi-Status)
const INITIAL_RESERVATIONS = [
  {
    id: 'res-1',
    rentalId: 101,
    code: 'KK-SP-202611-8821',
    unitTitle: 'Bugatti Chiron Sport GT',
    telemetryPlate: 'DK 1 CHR',
    categoryName: 'Hyper Car',
    image: 'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=1200&q=85',
    duration: '3 Hari',
    durationDetail: '3 Hari (DK 1 CHR)',
    rentalPeriod: '24 – 28 Mei 2026',
    startDate: '2026-05-24',
    endDate: '2026-05-28',
    countdownNotice: 'Masa sewa aktif hingga 28 Mei 2026',
    status: 'berlangsung',
    rawStatus: 'active',
    statusLabel: 'SEDANG AKTIF',
    statusTheme: 'emerald',
    remarks: 'Drop-off Lobby VVIP The St. Regis Resort Bali, Nusa Dua',
    dailyRate: 65000000,
    totalPrice: 195000000,
    dpPaid: 58500000,
    balanceDue: 136500000,
  },
  {
    id: 'res-2',
    rentalId: 102,
    code: 'KK-SP-202611-9014',
    unitTitle: 'Porsche 911 GT3 RS',
    telemetryPlate: 'DK 992 RS',
    categoryName: 'Sports Car',
    image: 'https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?auto=format&fit=crop&w=1200&q=85',
    duration: '2 Hari',
    durationDetail: '2 Hari (DK 992 RS)',
    rentalPeriod: '29 – 31 Mei 2026',
    startDate: '2026-05-29',
    endDate: '2026-05-31',
    countdownNotice: 'Menunggu verifikasi bukti transfer DP 30%',
    status: 'pending',
    rawStatus: 'pending',
    statusLabel: 'MENUNGGU VERIFIKASI DP',
    statusTheme: 'amber',
    remarks: 'Pengantaran Unit ke Villa Kayu Putih, Canggu Utara',
    dailyRate: 17500000,
    totalPrice: 35000000,
    dpPaid: 0,
    balanceDue: 35000000,
  },
  {
    id: 'res-3',
    rentalId: 103,
    code: 'KK-SP-202610-4102',
    unitTitle: 'Toyota Avanza Veloz',
    telemetryPlate: 'DK 1420 AB',
    categoryName: 'MPV',
    image: 'https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?auto=format&fit=crop&w=1000&q=85',
    duration: '4 Hari',
    durationDetail: '4 Hari (DK 1420 AB)',
    rentalPeriod: '10 – 14 April 2026',
    startDate: '2026-04-10',
    endDate: '2026-04-14',
    countdownNotice: 'Kontrak sewa telah selesai',
    status: 'selesai',
    rawStatus: 'completed',
    statusLabel: 'SELESAI',
    statusTheme: 'gray',
    remarks: 'Bandara I Gusti Ngurah Rai (DPS) Terminal Domestik',
    dailyRate: 550000,
    totalPrice: 2200000,
    dpPaid: 2200000,
    balanceDue: 0,
  },
]

export default function CustomerDashboard({ user, onLogout }) {
  const navigate = useNavigate()

  // Navigation State: 'dashboard' (Ikhtisar) | 'fleet' (Koleksi Armada) | 'ledger' (Log Reservasi) | 'profile' (Profil & Legalitas)
  const [activeNav, setActiveNav] = useState('dashboard')
  // Sesi Pengguna Aktif: Ambil dari prop user atau fallback ke localStorage
  const activeUser = useMemo(() => {
    if (user && user.isLoggedIn) return user
    try {
      const saved = localStorage.getItem('kendaraku_user')
      return saved ? JSON.parse(saved) : null
    } catch {
      return null
    }
  }, [user])

  const isUserLoggedIn = Boolean(activeUser && activeUser.isLoggedIn)

  /* Strict Role Guard: Administrator dilarang mengakses Customer Dashboard, otomatis dialihkan ke /admin */
  useEffect(() => {
    if (activeUser && activeUser.role === 'admin') {
      navigate('/admin', { replace: true })
    }
  }, [activeUser, navigate])

  // Search & Filter States
  const [statusFilter, setStatusFilter] = useState('Semua')
  const [searchQuery, setSearchQuery] = useState('')

  // State Data Transaksi Sewa (GET /api/rentals)
  const [reservations, setReservations] = useState([])
  const [selectedVehicle, setSelectedVehicle] = useState(null)
  const [isLoadingRentals, setIsLoadingRentals] = useState(true)

  // State Data Katalog Armada (GET /api/vehicles & GET /api/categories)
  const [fleetVehicles, setFleetVehicles] = useState([])
  const [fleetCategories, setFleetCategories] = useState([])
  const [activeFleetCategory, setActiveFleetCategory] = useState('all')
  const [fleetSearchQuery, setFleetSearchQuery] = useState('')
  const [isLoadingFleet, setIsLoadingFleet] = useState(true)
  const [selectedFleetModal, setSelectedFleetModal] = useState(null)

  // Status Koneksi Backend
  const [isBackendConnected, setIsBackendConnected] = useState(false)

  // State KYC Profil Pelanggan (TASK-A07)
  // Disinkronisasi dari GET /api/profile → response.data.user
  // Default 'unverified' — tidak pernah dianggap verified tanpa konfirmasi dari backend.
  const [kycStatus, setKycStatus] = useState('unverified')
  const [kycRejectedReason, setKycRejectedReason] = useState('')

  // State Modal Bespoke KYC Verification Gate (TASK-A07 Phase 2)
  const [isKycGateModalOpen, setIsKycGateModalOpen] = useState(false)

  // State Data Profil Lengkap & Lisensi Driver Pelanggan (TASK-A08 Tahap 1)
  // Disinkronisasi dari GET /api/profile → response.data.user
  const [profileData, setProfileData] = useState(null)
  const [isLoadingProfile, setIsLoadingProfile] = useState(true)

  // Memoized Display Profile: Memprioritaskan data lengkap dari GET /api/profile, dengan fallback ke activeUser
  const displayProfile = useMemo(() => {
    return {
      name: profileData?.name || activeUser?.name || 'Customer VIP',
      email: profileData?.email || activeUser?.email || '',
      phone: profileData?.phone || activeUser?.phone || '',
      id_card_number: profileData?.id_card_number || activeUser?.id_card_number || '',
      role: profileData?.role || activeUser?.role || 'customer',
      kyc_status: kycStatus,
      kyc_rejected_reason: kycRejectedReason,
      kyc_verified_at: profileData?.kyc_verified_at || null,
      ktp_photo_url: profileData?.ktp_photo_url || activeUser?.ktp_photo_url || null,
      sim_a_number: profileData?.sim_a_number || activeUser?.sim_a_number || null,
      sim_a_photo_url: profileData?.sim_a_photo_url || activeUser?.sim_a_photo_url || null,
      sim_c_number: profileData?.sim_c_number || activeUser?.sim_c_number || null,
      sim_c_photo_url: profileData?.sim_c_photo_url || activeUser?.sim_c_photo_url || null,
      clearance: profileData?.clearance || {
        has_ktp: Boolean(profileData?.ktp_photo_url || activeUser?.ktp_photo_url),
        has_sim_a: Boolean(profileData?.sim_a_photo_url || activeUser?.sim_a_photo_url),
        has_sim_c: Boolean(profileData?.sim_c_photo_url || activeUser?.sim_c_photo_url),
        can_rent_car: kycStatus === 'verified' && Boolean(profileData?.sim_a_photo_url || activeUser?.sim_a_photo_url),
        can_rent_motorcycle: kycStatus === 'verified' && Boolean(profileData?.sim_c_photo_url || activeUser?.sim_c_photo_url),
        can_rent_with_chauffeur: kycStatus === 'verified',
        is_profile_complete: kycStatus === 'verified' && Boolean(profileData?.sim_a_photo_url || profileData?.sim_c_photo_url),
      },
    }
  }, [profileData, activeUser, kycStatus, kycRejectedReason])

  // Kalender Dinamis
  const [calendarMonth, setCalendarMonth] = useState(() => new Date().getMonth())
  const [calendarYear, setCalendarYear] = useState(() => new Date().getFullYear())

  // Modal, Action, & Toast States
  const [activeModalReservation, setActiveModalReservation] = useState(null)
  const [isCancelling, setIsCancelling] = useState(false)
  const [toastMessage, setToastMessage] = useState('')

  // State Modal Unggah Ulang Bukti Pembayaran
  const [activeReuploadModalReservation, setActiveReuploadModalReservation] = useState(null)
  const [reuploadFile, setReuploadFile] = useState(null)
  const [reuploadError, setReuploadError] = useState('')
  const [isReuploading, setIsReuploading] = useState(false)

  // State In-Dashboard Direct Reservation Modal (TASK-06)
  const [directBookingVehicle, setDirectBookingVehicle] = useState(null)
  const [directBookingForm, setDirectBookingForm] = useState({
    startDate: '',
    endDate: '',
    paymentMethod: 'bca',
    paymentProof: null,
    notes: '',
  })
  const [directBookingError, setDirectBookingError] = useState('')
  const [isSubmittingDirectBooking, setIsSubmittingDirectBooking] = useState(false)

  const searchInputRef = useRef(null)
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false)
  const userMenuRef = useRef(null)

  // Menutup popup menu user saat klik di luar area avatar/menu
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setIsUserMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  /* =========================================================================
   * DATA FETCHING PARALEL: Mengambil Data Reservasi, Kategori & Armada dari API
   * Endpoint:
   *   1. GET /api/rentals           (Auth: Sanctum)
   *   2. GET /api/categories        (Publik)
   *   3. GET /api/vehicles?all=true (Publik)
   * ========================================================================= */
  const fetchAllDashboardData = async () => {
    try {
      setIsLoadingRentals(true)
      setIsLoadingFleet(true)

      const [rentalsRes, categoriesRes, vehiclesRes, profileRes] = await Promise.allSettled([
        api.get('/rentals'),
        api.get('/categories'),
        api.get('/vehicles', { params: { all: 'true' } }),
        api.get('/profile'),
      ])

        // 1. Parsing Data Reservasi Sewa
        if (rentalsRes.status === 'fulfilled' && Array.isArray(rentalsRes.value.data)) {
          setIsBackendConnected(true)
          const rentalData = rentalsRes.value.data

          if (rentalData.length > 0) {
            const transformed = []

            rentalData.forEach((rental) => {
              const verifiedDp =
                rental.payments?.reduce((acc, p) => {
                  return p.payment_type === 'dp' && p.status === 'verified'
                    ? acc + Number(p.amount)
                    : acc
                }, 0) || 0

              const totalRentalPrice = Number(rental.grand_total || 0)
              const defaultDp = verifiedDp > 0 ? verifiedDp : totalRentalPrice * 0.3
              const balanceDue = Math.max(0, totalRentalPrice - defaultDp)

              if (rental.items && rental.items.length > 0) {
                rental.items.forEach((item, itemIdx) => {
                  const v = item.vehicle || {}
                  const isItemActive =
                    rental.status === 'active' ||
                    rental.status === 'approved' ||
                    item.status === 'active'
                  const isItemCompleted =
                    rental.status === 'completed' || item.status === 'returned'
                  const isItemCancelled = rental.status === 'cancelled'

                  const startDateStr = item.start_date ? String(item.start_date).slice(0, 10) : ''
                  const endDateStr = item.end_date ? String(item.end_date).slice(0, 10) : ''

                  transformed.push({
                    id: `rental-${rental.id}-${item.id || itemIdx}`,
                    rentalId: rental.id,
                    code: rental.booking_code,
                    unitTitle: v.name || 'Armada KendaraKu',
                    telemetryPlate: v.license_plate || 'DK --',
                    categoryName: v.category?.name || 'Kelas Eksklusif',
                    image:
                      v.image_url ||
                      'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=1200&q=85',
                    duration: `${item.total_days || 1} Hari`,
                    durationDetail: `${item.total_days || 1} Hari (${v.license_plate || ''})`,
                    rentalPeriod:
                      startDateStr && endDateStr
                        ? `${startDateStr} – ${endDateStr}`
                        : 'Jadwal Terkonfirmasi',
                    startDate: startDateStr,
                    endDate: endDateStr,
                    countdownNotice:
                      rental.status === 'completed'
                        ? 'Kontrak sewa telah selesai'
                        : rental.status === 'cancelled'
                        ? 'Reservasi telah dibatalkan'
                        : rental.status === 'pending'
                        ? 'Menunggu verifikasi bukti transfer DP 30%'
                        : endDateStr
                        ? `Masa sewa aktif hingga ${endDateStr}`
                        : 'Reservasi Terkonfirmasi',
                    status: isItemActive
                      ? 'berlangsung'
                      : isItemCompleted
                      ? 'selesai'
                      : isItemCancelled
                      ? 'cancelled'
                      : 'pending',
                    rawStatus: rental.status,
                    statusLabel:
                      rental.status === 'active'
                        ? 'SEDANG AKTIF'
                        : rental.status === 'approved'
                        ? 'TERVERIFIKASI (DP 30%)'
                        : rental.status === 'completed'
                        ? 'SELESAI'
                        : rental.status === 'cancelled'
                        ? 'DIBATALKAN'
                        : 'MENUNGGU VERIFIKASI DP',
                    statusTheme: isItemActive
                      ? 'emerald'
                      : rental.status === 'pending'
                      ? 'amber'
                      : 'gray',
                    remarks:
                      rental.notes || 'Reservasi resmi terdaftar dalam sistem',
                    dailyRate: Number(v.daily_rate || 0),
                    totalPrice: totalRentalPrice,
                    dpPaid: defaultDp,
                    balanceDue: balanceDue,
                  })
                })
              }
            })

            setReservations(transformed)
            const firstActive = transformed.find((t) => t.status === 'berlangsung')
            setSelectedVehicle(firstActive || transformed[0] || null)

            if (firstActive?.startDate) {
              const d = new Date(firstActive.startDate)
              if (!isNaN(d.getTime())) {
                setCalendarMonth(d.getMonth())
                setCalendarYear(d.getFullYear())
              }
            }
          } else {
            setReservations([])
            setSelectedVehicle(null)
          }
        } else {
          setReservations(INITIAL_RESERVATIONS)
          setSelectedVehicle(INITIAL_RESERVATIONS[0])
        }

        // 2. Parsing Data Kategori Kendaraku (GET /api/categories)
        if (categoriesRes.status === 'fulfilled' && Array.isArray(categoriesRes.value.data)) {
          const cats = [
            { id: 'all', name: 'Semua Armada', slug: 'all' },
            ...categoriesRes.value.data.map((c) => ({
              id: c.slug || String(c.id),
              name: c.name,
              slug: c.slug,
            })),
          ]
          setFleetCategories(cats)
        } else {
          setFleetCategories(FALLBACK_CATEGORIES)
        }

        // 3. Parsing Data Armada Lengkap Faktual (GET /api/vehicles?all=true)
        // Menerapkan TASK-05: Menghapus fake telemetry specs (hp, topSpeed, dll.)
        if (vehiclesRes.status === 'fulfilled' && Array.isArray(vehiclesRes.value.data)) {
          const vehicles = vehiclesRes.value.data.map((v) => ({
            id: v.id,
            name: v.name,
            category: v.category?.name || 'Armada Eksklusif',
            categorySlug: v.category?.slug || '',
            brand: v.brand || v.category?.name || 'KendaraKu',
            license_plate: v.license_plate,
            daily_rate: Number(v.daily_rate || 0),
            status: v.status || 'available',
            available: v.status === 'available',
            image_url:
              v.image_url ||
              'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=1200&q=85',
            description:
              v.description ||
              v.category?.description ||
              `Unit resmi ${v.name} berpelat nomor ${v.license_plate} terdaftar resmi dalam armada KendaraKu Bali Atelier.`,
          }))
          setFleetVehicles(vehicles)
        } else {
          // Tidak menggunakan fallback mock armada agar data yang disajikan 100% faktual
          setFleetVehicles([])
        }

        // 4. Sinkronisasi Profil & KYC dari GET /api/profile (TASK-A07 & TASK-A08)
        // Terisolasi dalam blok sendiri — kegagalan profil tidak mempengaruhi data dashboard lain.
        // Jika response tidak valid, default ke 'unverified' (tidak pernah dianggap verified).
        if (profileRes.status === 'fulfilled') {
          try {
            const userData = profileRes.value?.data?.user
            if (userData) {
              setProfileData(userData)
              const rawStatus = typeof userData.kyc_status === 'string'
                ? userData.kyc_status.toLowerCase()
                : ''
              const normalized =
                rawStatus === 'verified' ? 'verified' :
                rawStatus === 'pending'  ? 'pending'  :
                rawStatus === 'rejected' ? 'rejected' : 'unverified'
              setKycStatus(normalized)
              setKycRejectedReason(userData.kyc_rejected_reason ?? '')
            }
          } catch {
            // Jika parsing gagal, tetap gunakan 'unverified'
            setKycStatus('unverified')
            setKycRejectedReason('')
          }
        } else {
          // Request profil gagal (jaringan, 401, 404, dll) — tetap 'unverified'
          setKycStatus('unverified')
          setKycRejectedReason('')
        }
        setIsLoadingProfile(false)
      } catch (err) {
        console.warn('Backend API tidak merespons, memuat data atelier:', err.message)
        setIsBackendConnected(false)
        setReservations(INITIAL_RESERVATIONS)
        setSelectedVehicle(INITIAL_RESERVATIONS[0])
        setFleetCategories(FALLBACK_CATEGORIES)
        setFleetVehicles([])
      } finally {
        setIsLoadingRentals(false)
        setIsLoadingFleet(false)
      }
    }

  useEffect(() => {
    fetchAllDashboardData()
  }, [])

  // Koleksi armada yang statusnya sedang 'berlangsung' disewa (Active Rented Fleet)
  const activeVehicles = useMemo(() => {
    return reservations.filter((item) => item.status === 'berlangsung')
  }, [reservations])

  // Akumulasi Finansial untuk Quick Telemetry Strip
  const totalContractValue = useMemo(() => {
    return reservations.reduce((sum, r) => sum + (r.totalPrice || 0), 0)
  }, [reservations])

  const totalDpVerified = useMemo(() => {
    return reservations.reduce((sum, r) => sum + (r.dpPaid || 0), 0)
  }, [reservations])

  // Index posisi armada aktif terpilih di carousel panggung
  const activeVehicleIndex = useMemo(() => {
    if (!selectedVehicle || activeVehicles.length === 0) return 0
    const idx = activeVehicles.findIndex((v) => v.id === selectedVehicle.id)
    return idx >= 0 ? idx : 0
  }, [activeVehicles, selectedVehicle])

  // Navigasi armada aktif berikutnya
  const nextCar = () => {
    if (activeVehicles.length === 0) return
    const nextIdx = (activeVehicleIndex + 1) % activeVehicles.length
    const nextVeh = activeVehicles[nextIdx]
    setSelectedVehicle(nextVeh)
    if (nextVeh.startDate) {
      const d = new Date(nextVeh.startDate)
      if (!isNaN(d.getTime())) {
        setCalendarMonth(d.getMonth())
        setCalendarYear(d.getFullYear())
      }
    }
    showToast(`Menampilkan armada aktif: ${nextVeh.unitTitle}`)
  }

  // Navigasi armada aktif sebelumnya
  const prevCar = () => {
    if (activeVehicles.length === 0) return
    const prevIdx = (activeVehicleIndex - 1 + activeVehicles.length) % activeVehicles.length
    const prevVeh = activeVehicles[prevIdx]
    setSelectedVehicle(prevVeh)
    if (prevVeh.startDate) {
      const d = new Date(prevVeh.startDate)
      if (!isNaN(d.getTime())) {
        setCalendarMonth(d.getMonth())
        setCalendarYear(d.getFullYear())
      }
    }
    showToast(`Menampilkan armada aktif: ${prevVeh.unitTitle}`)
  }

  // Feedback Toast Helper
  const showToast = (msg) => {
    setToastMessage(msg)
    setTimeout(() => setToastMessage(''), 3000)
  }

  /* Handler Navigasi Modal Gate KYC ke Modul Profil Pelanggan (TASK-A08 Tahap 1)
   * Fungsi: Mengalihkan tampilan dashboard langsung ke tab Profil Saya & Dokumen Legalitas.
   * Tujuan: Memfasilitasi pengguna yang belum terverifikasi untuk melengkapi berkas e-KTP dan lisensi driver.
   * Logika: Menutup dialog KYC Gate, mengubah activeNav ke 'profile', dan menggulirkan viewport ke paling atas.
   */
  const handleNavigateToProfile = () => {
    setIsKycGateModalOpen(false)
    setActiveNav('profile')
    window.scrollTo({ top: 0, behavior: 'smooth' })
    showToast('Profil Saya & Dokumen Legalitas')
  }

  // Handler Tutup Modal Gate KYC & Kembali ke Ikhtisar Dashboard (TASK-A07 Phase 2)
  const handleCloseKycGateModal = () => {
    setIsKycGateModalOpen(false)
    setActiveNav('dashboard')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // Keyboard Accessibility: Tutup modal KYC Gate saat tombol Escape ditekan
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isKycGateModalOpen) {
        handleCloseKycGateModal()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isKycGateModalOpen])

  /* Function handleReuploadSubmit:
   * Mengunggah ulang berkas bukti transfer baru untuk reservasi yang ditolak admin.
   * Memicu endpoint POST /api/rentals/{id}/reupload-payment.
   */
  const handleReuploadSubmit = async (e) => {
    e.preventDefault()
    if (!activeReuploadModalReservation) return
    setReuploadError('')

    if (!reuploadFile) {
      setReuploadError('Pilih berkas bukti transfer perbaikan (JPG, PNG, atau PDF).')
      return
    }

    setIsReuploading(true)
    try {
      const formData = new FormData()
      formData.append('payment_proof', reuploadFile)

      const res = await api.post(
        `/rentals/${activeReuploadModalReservation.rentalId}/reupload-payment`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        },
      )

      showToast(res.data.message || 'Bukti pembayaran berhasil diunggah ulang!')
      setActiveReuploadModalReservation(null)
      setReuploadFile(null)
      await fetchAllDashboardData()
    } catch (err) {
      setReuploadError(
        err.response?.data?.message ||
          err.response?.data?.errors?.payment_proof?.[0] ||
          'Gagal mengunggah ulang bukti transfer. Coba lagi beberapa saat.',
      )
    } finally {
      setIsReuploading(false)
    }
  }

  // Aksi Pembatalan Reservasi Pending (PUT /api/rentals/{id}/cancel)
  const handleCancelReservation = async (rentalId, bookingCode) => {
    if (!window.confirm(`Apakah Anda yakin ingin membatalkan reservasi #${bookingCode}?`)) {
      return
    }

    try {
      setIsCancelling(true)
      await api.put(`/rentals/${rentalId}/cancel`)

      setReservations((prev) =>
        prev.map((r) =>
          r.rentalId === rentalId
            ? {
                ...r,
                status: 'cancelled',
                rawStatus: 'cancelled',
                statusLabel: 'DIBATALKAN',
                statusTheme: 'gray',
                countdownNotice: 'Reservasi telah dibatalkan',
              }
            : r,
        ),
      )

      if (selectedVehicle?.rentalId === rentalId) {
        setSelectedVehicle((prev) =>
          prev
            ? {
                ...prev,
                status: 'cancelled',
                rawStatus: 'cancelled',
                statusLabel: 'DIBATALKAN',
                statusTheme: 'gray',
                countdownNotice: 'Reservasi telah dibatalkan',
              }
            : null,
        )
      }

      if (activeModalReservation?.rentalId === rentalId) {
        setActiveModalReservation((prev) =>
          prev
            ? {
                ...prev,
                status: 'cancelled',
                rawStatus: 'cancelled',
                statusLabel: 'DIBATALKAN',
                statusTheme: 'gray',
                countdownNotice: 'Reservasi telah dibatalkan',
              }
            : null,
        )
      }

      showToast(`Reservasi #${bookingCode} berhasil dibatalkan.`)
    } catch (err) {
      const msg = err.response?.data?.message || 'Gagal membatalkan reservasi.'
      showToast(msg)
    } finally {
      setIsCancelling(false)
    }
  }

  // Format string tanggal hari ini (YYYY-MM-DD)
  const todayStr = useMemo(() => {
    const d = new Date()
    const year = d.getFullYear()
    const month = String(d.getMonth() + 1).padStart(2, '0')
    const day = String(d.getDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
  }, [])

  // Buka In-Dashboard Direct Reservation Modal untuk armada terpilih (TASK-06)
  // KYC Guard (TASK-A07 Phase 2): Tampilkan modal khusus verifikasi identitas jika belum terverifikasi.
  const handleOpenDirectBooking = (vehicle) => {
    if (!vehicle || !vehicle.available) return

    if (kycStatus !== 'verified') {
      setIsKycGateModalOpen(true)
      return
    }

    const dStart = new Date()
    dStart.setDate(dStart.getDate() + 1)
    const dEnd = new Date()
    dEnd.setDate(dEnd.getDate() + 2)

    const formatYMD = (d) => {
      const year = d.getFullYear()
      const month = String(d.getMonth() + 1).padStart(2, '0')
      const day = String(d.getDate()).padStart(2, '0')
      return `${year}-${month}-${day}`
    }

    setDirectBookingVehicle(vehicle)
    setDirectBookingForm({
      startDate: formatYMD(dStart),
      endDate: formatYMD(dEnd),
      paymentMethod: 'bca',
      paymentProof: null,
      notes: '',
    })
    setDirectBookingError('')
  }

  // Kalkulasi Otomatis Durasi, Diskon & DP 30% (TASK-06)
  // Menjaga konsistensi 100% dengan business logic RentalController.php backend
  const directBookingMetrics = useMemo(() => {
    if (!directBookingVehicle) {
      return { days: 0, basePrice: 0, discount: 0, totalPrice: 0, dpAmount: 0, isValid: false, error: '' }
    }

    const startDate = directBookingForm.startDate
    const endDate = directBookingForm.endDate
    if (!startDate || !endDate) {
      return { days: 0, basePrice: 0, discount: 0, totalPrice: 0, dpAmount: 0, isValid: false, error: 'Silakan tentukan rentang tanggal sewa.' }
    }

    if (startDate < todayStr) {
      return { days: 0, basePrice: 0, discount: 0, totalPrice: 0, dpAmount: 0, isValid: false, error: 'Tanggal mulai sewa tidak boleh sebelum hari ini.' }
    }

    if (endDate < startDate) {
      return { days: 0, basePrice: 0, discount: 0, totalPrice: 0, dpAmount: 0, isValid: false, error: 'Tanggal selesai sewa harus sama atau setelah tanggal mulai.' }
    }

    const startD = new Date(`${startDate}T00:00:00`)
    const endD = new Date(`${endDate}T00:00:00`)
    const diffDays = Math.max(1, Math.round((endD - startD) / 86400000))

    const dailyRate = Number(directBookingVehicle.daily_rate || 0)
    const basePrice = dailyRate * diffDays

    // Diskon durasi bertingkat selaras backend RentalController.php: >=7 hari (20%), >=3 hari (10%)
    let discount = 0
    if (diffDays >= 7) {
      discount = basePrice * 0.20
    } else if (diffDays >= 3) {
      discount = basePrice * 0.10
    }

    const totalPrice = Math.max(0, basePrice - discount)
    const dpAmount = Math.round(totalPrice * 0.30)

    return {
      days: diffDays,
      basePrice,
      discount,
      totalPrice,
      dpAmount,
      isValid: true,
      error: '',
    }
  }, [directBookingVehicle, directBookingForm.startDate, directBookingForm.endDate, todayStr])

  // Handler Perubahan Berkas Bukti Pembayaran (Validasi format JPG/JPEG/PNG/PDF maks 5MB)
  const handleDirectBookingProofChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    const allowedMimes = ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf']
    const hasValidExt = /\.(jpe?g|png|pdf)$/i.test(file.name)
    const isAllowed = allowedMimes.includes(file.type) || hasValidExt

    if (!isAllowed) {
      setDirectBookingError('Format berkas bukti transfer harus berupa JPG, PNG, atau PDF.')
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setDirectBookingError('Ukuran berkas bukti transfer maksimal 5 MB.')
      return
    }

    setDirectBookingError('')
    setDirectBookingForm((prev) => ({
      ...prev,
      paymentProof: file,
    }))
  }

  // Handler Pengiriman Formulir Reservasi Langsung In-Dashboard (TASK-06)
  // Mengirim payload multipart/form-data ke POST /api/rentals
  // KYC Guard (TASK-A07 Phase 2): Lapisan proteksi terakhir — cegah submit dan tampilkan modal verifikasi.
  const handleDirectBookingSubmit = async (e) => {
    if (e && e.preventDefault) e.preventDefault()
    if (!directBookingVehicle) return

    if (kycStatus !== 'verified') {
      setIsKycGateModalOpen(true)
      return
    }

    if (!directBookingMetrics.isValid) {
      setDirectBookingError(directBookingMetrics.error || 'Periksa kembali formulir tanggal sewa.')
      return
    }

    if (!directBookingForm.paymentMethod) {
      setDirectBookingError('Silakan pilih salah satu metode transfer pembayaran.')
      return
    }

    if (!directBookingForm.paymentProof) {
      setDirectBookingError('Bukti transfer pembayaran (struk DP 30%) wajib diunggah.')
      return
    }

    try {
      setIsSubmittingDirectBooking(true)
      setDirectBookingError('')

      const formData = new FormData()
      formData.append('vehicle_id', directBookingVehicle.id)
      formData.append('start_date', directBookingForm.startDate)
      formData.append('end_date', directBookingForm.endDate)
      formData.append('payment_method', directBookingForm.paymentMethod)
      formData.append('payment_proof', directBookingForm.paymentProof)
      if (directBookingForm.notes && directBookingForm.notes.trim()) {
        formData.append('notes', directBookingForm.notes.trim())
      }

      const res = await api.post('/rentals', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      })

      // Tutup modal direct booking & modal spesifikasi
      setDirectBookingVehicle(null)
      setSelectedFleetModal(null)
      setDirectBookingForm({
        startDate: '',
        endDate: '',
        paymentMethod: 'bca',
        paymentProof: null,
        notes: '',
      })

      // Refresh data seluruh dashboard secara reaktif
      await fetchAllDashboardData()

      const bookingCode = res?.data?.rental?.booking_code || ''
      showToast(
        bookingCode
          ? `Reservasi #${bookingCode} berhasil dibuat! Menunggu verifikasi DP 30% oleh admin.`
          : 'Reservasi sewa berhasil dibuat! Menunggu verifikasi DP 30% oleh admin.'
      )

      // Arahkan tampilan ke tab ledger
      setActiveNav('ledger')
    } catch (err) {
      console.error('Direct booking submission error:', err)
      const resp = err.response?.data
      if (resp?.errors) {
        const errorList = Object.values(resp.errors).flat()
        setDirectBookingError(errorList.join(' ') || 'Validasi formulir reservasi gagal.')
      } else if (resp?.message) {
        setDirectBookingError(resp.message)
      } else {
        setDirectBookingError('Gagal memproses reservasi sewa. Periksa koneksi internet Anda atau coba lagi.')
      }
    } finally {
      setIsSubmittingDirectBooking(false)
    }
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
        setSelectedFleetModal(null)
        setDirectBookingVehicle(null)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  // Filtered reservations based on status tab and search input (Ledger View)
  const filteredReservations = useMemo(() => {
    return reservations.filter((item) => {
      const matchesTab =
        statusFilter === 'Semua' ||
        (statusFilter === 'Berlangsung' && item.status === 'berlangsung') ||
        (statusFilter === 'Menunggu DP' && item.status === 'pending') ||
        (statusFilter === 'Selesai' && item.status === 'selesai')

      const q = searchQuery.toLowerCase().trim()
      if (!q) return matchesTab

      const matchesSearch =
        item.code?.toLowerCase().includes(q) ||
        item.telemetryPlate?.toLowerCase().includes(q) ||
        item.unitTitle?.toLowerCase().includes(q) ||
        item.remarks?.toLowerCase().includes(q)

      return matchesTab && matchesSearch
    })
  }, [reservations, statusFilter, searchQuery])

  // Filtered fleet catalog based on category and search input (Fleet View)
  const filteredFleet = useMemo(() => {
    return fleetVehicles.filter((car) => {
      const matchesCat =
        activeFleetCategory === 'all' || car.categorySlug === activeFleetCategory

      const query = (fleetSearchQuery || searchQuery).toLowerCase().trim()
      if (!query) return matchesCat

      const matchesQuery =
        car.name.toLowerCase().includes(query) ||
        car.license_plate.toLowerCase().includes(query) ||
        car.category.toLowerCase().includes(query)

      return matchesCat && matchesQuery
    })
  }, [fleetVehicles, activeFleetCategory, fleetSearchQuery, searchQuery])

  // Matriks Hari Kalender Dinamis (Mendukung Multi-Reservasi Aktif)
  const currentMonthData = useMemo(() => {
    const monthDate = new Date(calendarYear, calendarMonth, 1)
    const monthName = new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric' }).format(
      monthDate,
    )

    const firstDayOfWeek = monthDate.getDay()
    const startOffset = (firstDayOfWeek + 6) % 7
    const totalDays = new Date(calendarYear, calendarMonth + 1, 0).getDate()

    const dayBookingsMap = {}
    const selectedDays = []

    reservations
      .filter((r) => r.status === 'berlangsung' || r.status === 'pending')
      .forEach((r) => {
        if (!r.startDate || !r.endDate) return
        const start = new Date(r.startDate)
        const end = new Date(r.endDate)

        for (let day = 1; day <= totalDays; day++) {
          const checkDay = new Date(calendarYear, calendarMonth, day)
          if (checkDay >= start && checkDay <= end) {
            if (!dayBookingsMap[day]) dayBookingsMap[day] = []
            dayBookingsMap[day].push(r)

            if (selectedVehicle && r.id === selectedVehicle.id) {
              selectedDays.push(day)
            }
          }
        }
      })

    return {
      name: monthName.charAt(0).toUpperCase() + monthName.slice(1),
      startOffset,
      totalDays,
      dayBookingsMap,
      selectedDays,
    }
  }, [calendarYear, calendarMonth, reservations, selectedVehicle])

  const prevMonth = () => {
    setCalendarMonth((prev) => {
      if (prev === 0) {
        setCalendarYear((y) => y - 1)
        return 11
      }
      return prev - 1
    })
  }

  const nextMonth = () => {
    setCalendarMonth((prev) => {
      if (prev === 11) {
        setCalendarYear((y) => y + 1)
        return 0
      }
      return prev + 1
    })
  }

  /* Strict Role Guard: Jika user berstatus admin, sajikan tampilan instruksi pengalihan ke /admin */
  if (activeUser && activeUser.role === 'admin') {
    return (
      <div className="min-h-screen bg-[#0B0C0E] text-[#F5F5F7] flex flex-col items-center justify-center p-6 font-sans selection:bg-[#D90429] selection:text-white">
        <div className="w-full max-w-md rounded-3xl border border-white/10 bg-[#141416] p-8 shadow-2xl text-center">
          <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-amber-500/10 text-amber-400 border border-amber-500/30">
            <Lock size={32} />
          </div>

          <span className="mt-6 block font-mono text-xs uppercase tracking-widest text-amber-400">
            SESI ADMINISTRATOR TERDETEKSI
          </span>
          <h1 className="mt-2 text-2xl font-bold font-display text-[#F5F5F7]">
            Konsol Operasional Admin
          </h1>
          <p className="mt-3 text-xs leading-relaxed text-[#9DA1AD]">
            Akun Anda memiliki kewenangan Administrator. Silakan buka Konsol Admin untuk verifikasi pembayaran dan manajemen operasional armada.
          </p>

          <div className="mt-8 space-y-3">
            <Link
              to="/admin"
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#D90429] py-3.5 text-xs font-bold uppercase tracking-wider text-white shadow-lg shadow-[#D90429]/30 transition hover:bg-[#b00320]"
            >
              Buka Konsol Admin &rarr;
            </Link>

            <Link
              to="/"
              className="block text-xs font-mono text-[#9DA1AD] hover:text-[#F5F5F7] hover:underline pt-2"
            >
              &larr; Kembali ke Beranda Publik
            </Link>
          </div>
        </div>
      </div>
    )
  }

  /* Render Guard: Jika pengguna belum login */
  if (!isUserLoggedIn) {
    return (
      <div className="min-h-screen bg-[#0B0C0E] text-[#F5F5F7] flex flex-col items-center justify-center p-6 font-sans selection:bg-[#D90429] selection:text-white">
        <div className="w-full max-w-md rounded-3xl border border-white/10 bg-[#141416] p-8 shadow-2xl text-center">
          <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-[#D90429]/10 text-[#D90429] border border-[#D90429]/30">
            <Lock size={32} />
          </div>

          <span className="mt-6 block font-mono text-xs uppercase tracking-widest text-[#D90429]">
            AUTHENTICATION REQUIRED
          </span>
          <h1 className="mt-2 text-2xl font-bold font-display text-[#F5F5F7]">
            Portal Layanan Pelanggan
          </h1>
          <p className="mt-3 text-xs leading-relaxed text-[#9DA1AD]">
            Silakan masuk atau daftar akun baru untuk memantau jadwal sewa, status pembayaran, dan riwayat reservasi armada Anda.
          </p>

          <div className="mt-8 space-y-3">
            <Link
              to="/login"
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#D90429] py-3.5 text-xs font-bold uppercase tracking-wider text-white shadow-lg shadow-[#D90429]/30 transition hover:bg-[#b00320]"
            >
              Masuk ke Akun Saya &rarr;
            </Link>

            <Link
              to="/register"
              className="block w-full rounded-xl border border-white/10 bg-white/5 py-3 text-center text-xs font-bold text-[#F5F5F7] hover:bg-white/10"
            >
              Daftar Anggota Baru
            </Link>

            <Link
              to="/"
              className="block text-xs font-mono text-[#9DA1AD] hover:text-[#F5F5F7] hover:underline pt-2"
            >
              &larr; Kembali ke Beranda Publik
            </Link>
          </div>
        </div>
      </div>
    )
  }
  return (
    <div className="min-h-screen bg-[#0B0C0E] text-[#F5F5F7] flex relative overflow-x-hidden selection:bg-[#D90429] selection:text-white">
      {/* ===================================================================== */}
      {/* 4.A SCULPTED VERTICAL SIDEBAR COMMAND STRIP                           */}
      {/* ===================================================================== */}
      <aside
        aria-label="Sidebar Navigasi Atelier"
        className="fixed left-0 top-0 bottom-0 w-16 sm:w-20 bg-[#0B0C0E]/90 backdrop-blur-2xl border-r border-white/[0.08] flex flex-col items-center justify-between py-6 z-40"
      >
        {/* Top: Atelier Brand Emblem (Clickable to Home) */}
        <div className="flex flex-col items-center">
          <Link
            to="/"
            title="Kembali ke Beranda KendaraKu"
            aria-label="Kembali ke Beranda KendaraKu"
            className="group relative flex items-center justify-center p-2 rounded-2xl transition-all duration-300 hover:bg-white/[0.04]"
          >
            <img
              src="/KendaraKu Logo SVG.svg"
              alt="KendaraKu Logo"
              className="h-7 w-auto object-contain transition-transform duration-300 group-hover:scale-105"
            />
            <span className="sr-only">KendaraKu Bali Atelier</span>
          </Link>
        </div>

        {/* Center: Vertical Icon Button Stack */}
        <nav className="flex flex-col items-center gap-3.5 my-auto">
          {/* Item 1: Dashboard Overview Button */}
          <button
            type="button"
            onClick={() => {
              setActiveNav('dashboard')
              window.scrollTo({ top: 0, behavior: 'smooth' })
              showToast('Ikhtisar Dashboard')
            }}
            title="Dashboard Overview"
            aria-label="Dashboard Overview"
            className={`relative p-3 rounded-xl transition-all duration-200 ease-out group ${
              activeNav === 'dashboard'
                ? 'bg-[#D90429] text-white shadow-[0_0_14px_rgba(217,4,41,0.5)]'
                : 'text-[#9DA1AD] hover:text-[#F5F5F7] hover:bg-white/[0.04]'
            }`}
          >
            <LayoutDashboard size={19} className="stroke-[2.2]" />
            {activeNav === 'dashboard' && (
              <span className="absolute -left-1 top-1/2 -translate-y-1/2 w-1 h-5 rounded-r-full bg-white shadow-[0_0_6px_white]" />
            )}
          </button>

          {/* Item 2: Toggle-able Fleet Catalog Button */}
          {/* KYC Guard (TASK-A07 Phase 2): navigasi ke Fleet memicu modal gate bagi pelanggan non-verified. */}
          {/* Navigasi keluar dari Fleet (kembali ke Dashboard) tetap diizinkan tanpa pemeriksaan KYC. */}
          <button
            type="button"
            onClick={() => {
              if (activeNav !== 'fleet' && kycStatus !== 'verified') {
                setIsKycGateModalOpen(true)
                return
              }
              setActiveNav(activeNav === 'fleet' ? 'dashboard' : 'fleet')
              window.scrollTo({ top: 0, behavior: 'smooth' })
              showToast(activeNav === 'fleet' ? 'Ikhtisar Dashboard' : 'Koleksi Armada Eksklusif')
            }}
            title="Katalog Koleksi Armada"
            aria-label="Katalog Koleksi Armada"
            className={`relative p-3 rounded-xl transition-all duration-200 ease-out group ${
              activeNav === 'fleet'
                ? 'bg-[#D90429] text-white shadow-[0_0_14px_rgba(217,4,41,0.5)]'
                : 'text-[#9DA1AD] hover:text-[#F5F5F7] hover:bg-white/[0.04]'
            }`}
          >
            <CarFront size={19} className="stroke-[1.8]" />
            {activeNav === 'fleet' && (
              <span className="absolute -left-1 top-1/2 -translate-y-1/2 w-1 h-5 rounded-r-full bg-white shadow-[0_0_6px_white]" />
            )}
          </button>

          {/* Item 3: Toggle-able Reservation Ledger Button */}
          <button
            type="button"
            onClick={() => {
              setActiveNav(activeNav === 'ledger' ? 'dashboard' : 'ledger')
              window.scrollTo({ top: 0, behavior: 'smooth' })
              showToast(activeNav === 'ledger' ? 'Ikhtisar Dashboard' : 'Log Riwayat Reservasi')
            }}
            title="Log Reservasi"
            aria-label="Log Reservasi"
            className={`relative p-3 rounded-xl transition-all duration-200 ease-out group ${
              activeNav === 'ledger'
                ? 'bg-[#D90429] text-white shadow-[0_0_14px_rgba(217,4,41,0.5)]'
                : 'text-[#9DA1AD] hover:text-[#F5F5F7] hover:bg-white/[0.04]'
            }`}
          >
            <Clock3 size={19} className="stroke-[1.8]" />
            {activeNav === 'ledger' && (
              <span className="absolute -left-1 top-1/2 -translate-y-1/2 w-1 h-5 rounded-r-full bg-white shadow-[0_0_6px_white]" />
            )}
          </button>

          {/* Item 4: Toggle-able Profile & Legalities Button (TASK-A08 Tahap 1) */}
          <button
            type="button"
            onClick={() => {
              setActiveNav(activeNav === 'profile' ? 'dashboard' : 'profile')
              window.scrollTo({ top: 0, behavior: 'smooth' })
              showToast(activeNav === 'profile' ? 'Ikhtisar Dashboard' : 'Profil Saya & Dokumen Legalitas')
            }}
            title="Profil Saya & Dokumen Legalitas"
            aria-label="Profil Saya & Dokumen Legalitas"
            className={`relative p-3 rounded-xl transition-all duration-200 ease-out group ${
              activeNav === 'profile'
                ? 'bg-[#D90429] text-white shadow-[0_0_14px_rgba(217,4,41,0.5)]'
                : 'text-[#9DA1AD] hover:text-[#F5F5F7] hover:bg-white/[0.04]'
            }`}
          >
            <ShieldCheck size={19} className="stroke-[1.8]" />
            {activeNav === 'profile' && (
              <span className="absolute -left-1 top-1/2 -translate-y-1/2 w-1 h-5 rounded-r-full bg-white shadow-[0_0_6px_white]" />
            )}
          </button>
        </nav>

        {/* Bottom: Return to Homepage & User Avatar */}
        <div className="flex flex-col items-center gap-4">
          <Link
            to="/"
            title="Kembali ke Beranda Utama"
            aria-label="Kembali ke Beranda Utama"
            className="group relative p-2.5 rounded-xl border border-white/[0.08] bg-[#141416]/50 text-[#9DA1AD] hover:text-[#F5F5F7] hover:border-white/20 hover:bg-white/[0.06] transition-all duration-200 ease-out shadow-sm"
          >
            <Home size={18} className="stroke-[1.8]" />
          </Link>

          {/* User Avatar with Hover & Click Logout Tooltip */}
          <div ref={userMenuRef} className="relative group">
            <button
              type="button"
              onClick={() => setIsUserMenuOpen((prev) => !prev)}
              title={`Akun: ${user?.name || 'Customer VIP'} (Klik untuk menu)`}
              aria-label="Profil Pengguna & Sesi"
              aria-expanded={isUserMenuOpen}
              className={`h-9 w-9 rounded-full bg-[#1C1D21] border flex items-center justify-center font-mono text-xs font-bold text-[#F5F5F7] transition-all cursor-pointer ${
                isUserMenuOpen
                  ? 'border-[#D90429] ring-2 ring-[#D90429]/40 shadow-[0_0_12px_rgba(217,4,41,0.35)]'
                  : 'border-white/20 hover:border-[#D90429]'
              }`}
            >
              {user?.name ? user.name.slice(0, 2).toUpperCase() : 'CU'}
            </button>
            <span
              className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-[#0B0C0E] animate-pulse pointer-events-none"
              aria-label="Status Online"
            />

            {/* Floating Tooltip Menu: pl-3.5 eliminates hover gap so cursor never loses trigger */}
            <div
              className={`absolute left-full bottom-0 pl-3.5 z-50 transition-opacity duration-150 ${
                isUserMenuOpen ? 'flex' : 'hidden group-hover:flex'
              }`}
            >
              <div className="relative flex flex-col bg-[#141416] border border-white/10 rounded-xl p-3 shadow-2xl min-w-[165px] backdrop-blur-md">
                {/* Invisible hover bridge connecting avatar directly to popup */}
                <span className="absolute -left-3.5 inset-y-0 w-3.5 cursor-pointer" aria-hidden="true" />

                <span className="text-[11px] font-mono text-[#F5F5F7] font-semibold truncate">
                  {user?.name || 'Customer'}
                </span>

                {/* Tautan Navigasi Cepat ke Profil (TASK-A08 Tahap 1) */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    setIsUserMenuOpen(false)
                    setActiveNav('profile')
                    window.scrollTo({ top: 0, behavior: 'smooth' })
                    showToast('Profil Saya & Dokumen Legalitas')
                  }}
                  className="mt-2.5 pt-2 border-t border-white/[0.08] flex items-center gap-2 text-[11px] font-mono text-[#9DA1AD] hover:text-[#F5F5F7] transition-colors cursor-pointer text-left"
                >
                  <ShieldCheck size={13} className="text-[#D90429]" />
                  <span>Profil & Legalitas</span>
                </button>
                
                {onLogout && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      setIsUserMenuOpen(false)
                      onLogout()
                    }}
                    className="mt-2 pt-2 border-t border-white/[0.08] flex items-center gap-2 text-[11px] font-mono text-[#D90429] hover:text-[#ff3b56] transition-colors cursor-pointer group/btn"
                  >
                    <LogOut size={13} className="transition-transform group-hover/btn:-translate-x-0.5" />
                    <span>Akhiri Sesi</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* ===================================================================== */}
      {/* MAIN WORKSPACE / CANVAS                                               */}
      {/* ===================================================================== */}
      <main className="flex-1 min-h-screen pl-16 sm:pl-20 flex flex-col z-10">
        {/* Top Precision Command Header */}
        <header className="sticky top-0 z-30 px-6 sm:px-10 py-3.5 bg-[#0B0C0E]/85 backdrop-blur-2xl border-b border-white/[0.08] flex items-center justify-between gap-4">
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
              placeholder={
                activeNav === 'fleet'
                  ? 'Cari nama model, brand, atau kategori armada...'
                  : activeNav === 'ledger'
                  ? 'Cari nomor booking KK-..., plat nomor, atau status...'
                  : activeNav === 'profile'
                  ? 'Dossier Profil Saya & Dokumen Legalitas Atelier...'
                  : 'Cari nomor booking KK-..., plat DK, atau unit armada...'
              }
              className="w-full h-10 pl-9 pr-20 bg-[#141416] border border-white/[0.08] focus:border-[#D90429]/50 focus:ring-1 focus:ring-[#D90429]/40 rounded-xl text-xs text-[#F5F5F7] placeholder-[#636773] font-sans transition-all outline-none"
            />
            <span
              className="absolute right-2.5 top-1/2 -translate-y-1/2 px-2 py-0.5 rounded bg-[#1C1D21] border border-white/[0.08] text-[10px] font-mono text-[#9DA1AD] select-none pointer-events-none"
              title="Shortcut Keyboard: Tekan Ctrl + K"
            >
              Ctrl + K
            </span>
          </div>
        </header>

        {/* Dashboard Content Container */}
        <div className="px-6 sm:px-10 py-8 space-y-8 max-w-7xl w-full mx-auto">
          {/* ================================================================= */}
          {/* VIEW 1: FLEET CATALOG (Koleksi Eksklusif KendaraKu)               */}
          {/* ================================================================= */}
          {activeNav === 'fleet' ? (
            <section id="katalog" className="space-y-8 animate-fade-in">
              {/* Section Title */}
              <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end border-b border-white/[0.08] pb-6">
                <div>
                  <span className="text-[10px] font-mono tracking-widest uppercase text-[#D90429] font-bold">
                    KATALOG RESMI ATELIER
                  </span>
                  <h2 className="mt-1 text-3xl font-black tracking-tight text-[#F5F5F7] font-display sm:text-5xl">
                    Koleksi Eksklusif KendaraKu
                  </h2>
                </div>

                <p className="max-w-md text-xs leading-6 text-[#9DA1AD] font-sans">
                  Seluruh kendaraan berplat resmi yang terdaftar resmi di Indonesia dengan perawatan
                  berkala dan kondisi prima siap jalan untuk pengalaman berkendara tak terlupakan.
                </p>
              </div>

              {/* Category Filter Pills & Search Input Bar */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
                <div className="flex items-center gap-2 overflow-x-auto pb-2 sm:pb-0 scrollbar-none">
                  {fleetCategories.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setActiveFleetCategory(cat.slug || cat.id)}
                      className={`whitespace-nowrap rounded-full px-4 py-2 font-mono text-xs font-semibold uppercase transition-all duration-200 ${
                        activeFleetCategory === (cat.slug || cat.id)
                          ? 'bg-[#D90429] text-white shadow-[0_0_12px_rgba(217,4,41,0.4)]'
                          : 'border border-white/10 bg-[#141416] text-[#9DA1AD] hover:border-white/20 hover:text-white'
                      }`}
                    >
                      {cat.name}
                    </button>
                  ))}
                </div>

                <div className="relative min-w-[240px]">
                  <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#636773]" />
                  <input
                    type="text"
                    placeholder="Saring koleksi armada..."
                    value={fleetSearchQuery}
                    onChange={(e) => setFleetSearchQuery(e.target.value)}
                    className="w-full rounded-full border border-white/10 bg-[#141416] pl-9 pr-4 py-2 text-xs text-[#F5F5F7] placeholder-[#636773] focus:border-[#D90429] focus:outline-none focus:ring-1 focus:ring-[#D90429]"
                  />
                </div>
              </div>

              {/* Fleet Grid Content */}
              {isLoadingFleet ? (
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 pt-4">
                  {Array.from({ length: 8 }).map((_, i) => (
                    <div
                      key={i}
                      className="h-80 animate-pulse rounded-2xl border border-white/5 bg-[#141416]"
                    />
                  ))}
                </div>
              ) : filteredFleet.length > 0 ? (
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 pt-4">
                  {filteredFleet.map((car) => (
                    <article
                      key={car.id}
                      className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-[#141416] transition duration-300 hover:-translate-y-1 hover:border-[#D90429]/50 hover:shadow-2xl hover:shadow-black"
                    >
                      <div className="relative aspect-[16/10] overflow-hidden bg-[#0B0C0E]">
                        <img
                          src={car.image_url}
                          alt={car.name}
                          loading="lazy"
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        />

                        <span className="absolute top-3 left-3 rounded-full bg-black/80 px-2.5 py-1 text-[10px] font-mono font-bold uppercase tracking-wider text-white backdrop-blur">
                          {car.category}
                        </span>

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

                      <div className="flex flex-1 flex-col justify-between p-5">
                        <div>
                          <div className="flex items-center justify-between text-[10px] font-mono text-[#636773]">
                            <span className="uppercase tracking-wider">{car.brand}</span>
                            <span>{car.license_plate}</span>
                          </div>

                          <h3 className="mt-1 font-display text-base sm:text-lg font-bold tracking-tight text-[#F5F5F7] group-hover:text-[#D90429] transition-colors">
                            {car.name}
                          </h3>

                          <p className="mt-2 text-xs text-[#9DA1AD] line-clamp-2 leading-relaxed">
                            {car.description}
                          </p>
                        </div>

                        <div className="mt-5 pt-4 border-t border-white/[0.08] flex items-center justify-between">
                          <div>
                            <span className="text-[9.5px] font-mono uppercase text-[#636773] block">
                              Tarif Sewa
                            </span>
                            <p className="font-mono text-sm font-bold text-[#F5F5F7]">
                              {formatIDR(car.daily_rate)}
                              <span className="text-[10px] text-[#9DA1AD] font-normal"> / hari</span>
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => setSelectedFleetModal(car)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/10 bg-white/[0.03] text-xs font-mono font-semibold text-white hover:border-[#D90429] hover:bg-[#D90429] transition-all cursor-pointer"
                          >
                            <span>Detail</span>
                            <ArrowRight size={13} />
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="py-16 text-center rounded-2xl border border-white/[0.08] bg-[#141416] p-8">
                  <CarFront size={32} className="mx-auto text-[#636773] mb-3" />
                  <h3 className="text-lg font-bold text-[#F5F5F7] font-display">
                    Tidak Ditemukan Unit yang Cocok
                  </h3>
                  <p className="text-xs text-[#9DA1AD] mt-1 max-w-sm mx-auto">
                    Silakan ubah filter kategori atau kata kunci pencarian Anda.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveFleetCategory('all')
                      setFleetSearchQuery('')
                    }}
                    className="mt-4 text-xs font-mono text-[#D90429] hover:underline cursor-pointer"
                  >
                    Reset Filter Pencarian &rarr;
                  </button>
                </div>
              )}
            </section>
          ) : activeNav === 'ledger' ? (
            /* =============================================================== */
            /* VIEW 2: DEDICATED RESERVATION LEDGER VIEW (Operate Mode)        */
            /* =============================================================== */
            <section id="reservation-ledger-section" className="space-y-8 animate-fade-in">
              {/* Editorial Header */}
              <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end border-b border-white/[0.08] pb-6">
                <div>
                  <span className="text-[10px] font-mono tracking-widest uppercase text-[#D90429] font-bold">
                    LEDGER TRANSAKSI &amp; RIWAYAT RESMI
                  </span>
                  <h2 className="mt-1 text-3xl font-black tracking-tight text-[#F5F5F7] font-display sm:text-5xl">
                    Log Kontrak &amp; Reservasi
                  </h2>
                </div>

                <p className="max-w-md text-xs leading-6 text-[#9DA1AD] font-sans">
                  Catatan mutasi kontrak sewa, status verifikasi uang muka (DP 30%), jadwal unit, dan
                  arsip digital transaksi armada Anda bersama KendaraKu Bali Atelier.
                </p>
              </div>

              {/* Financial & Fleet Summary Strip (Zero Card Bloat) */}
              <div className="rounded-2xl border border-white/[0.08] bg-[#141416] p-5 sm:p-6 grid grid-cols-2 lg:grid-cols-4 gap-6 font-mono">
                <div>
                  <span className="block text-[10px] uppercase text-[#636773] tracking-wider">
                    Total Reservasi
                  </span>
                  <span className="mt-1 block text-lg sm:text-xl font-bold font-telemetry text-[#F5F5F7]">
                    {reservations.length} Transaksi
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] uppercase text-[#636773] tracking-wider">
                    Unit Berjalan Aktif
                  </span>
                  <span className="mt-1 block text-lg sm:text-xl font-bold font-telemetry text-[#34D399]">
                    {activeVehicles.length} Unit
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] uppercase text-[#636773] tracking-wider">
                    Total Nilai Kontrak
                  </span>
                  <span className="mt-1 block text-lg sm:text-xl font-bold font-telemetry text-[#F5F5F7]">
                    {formatIDR(totalContractValue)}
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] uppercase text-[#636773] tracking-wider">
                    Uang Muka Terverifikasi
                  </span>
                  <span className="mt-1 block text-lg sm:text-xl font-bold font-telemetry text-[#FBBF24]">
                    {formatIDR(totalDpVerified)}
                  </span>
                </div>
              </div>

              {/* Segmented Status Filter Tabs & Sub-Search */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div
                  role="tablist"
                  aria-label="Filter Status Reservasi"
                  className="flex items-center gap-1 p-1 rounded-full bg-[#141416] border border-white/[0.08] self-start sm:self-auto overflow-x-auto scrollbar-none"
                >
                  {['Semua', 'Berlangsung', 'Menunggu DP', 'Selesai'].map((tab) => (
                    <button
                      key={tab}
                      role="tab"
                      aria-selected={statusFilter === tab}
                      onClick={() => setStatusFilter(tab)}
                      className={`px-4 py-1.5 rounded-full font-mono text-xs transition-all duration-200 whitespace-nowrap cursor-pointer ${
                        statusFilter === tab
                          ? 'bg-[#D90429] text-white font-semibold shadow-[0_0_12px_rgba(217,4,41,0.4)]'
                          : 'text-[#9DA1AD] hover:text-[#F5F5F7] hover:bg-white/[0.04]'
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>

                <span className="text-xs font-mono text-[#9DA1AD]">
                  Menampilkan {filteredReservations.length} dari {reservations.length} transaksi
                </span>
              </div>

              {/* High-Density Ledger Table */}
              <div className="overflow-x-auto w-full bg-[#141416] rounded-2xl border border-white/[0.08]">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-white/[0.08] text-[10px] font-mono uppercase tracking-wider text-[#636773]">
                      <th scope="col" className="py-3.5 px-6 font-semibold">
                        ARMADA &amp; NOMOR BOOKING
                      </th>
                      <th scope="col" className="py-3.5 px-6 font-semibold">
                        RENTANG WAKTU SEWA
                      </th>
                      <th scope="col" className="py-3.5 px-6 font-semibold">
                        STATUS TRANSAKSI
                      </th>
                      <th scope="col" className="py-3.5 px-6 font-semibold">
                        RINCIAN KEUANGAN
                      </th>
                      <th scope="col" className="py-3.5 px-6 font-semibold text-right">
                        AKSI &amp; DOSSIER
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-white/[0.04] text-xs font-sans">
                    {filteredReservations.length > 0 ? (
                      filteredReservations.map((row) => (
                        <tr
                          key={row.id}
                          className="hover:bg-white/[0.02] transition-colors"
                        >
                          <td className="py-4 px-6">
                            <div className="flex items-center gap-3">
                              <img
                                src={row.image}
                                alt={row.unitTitle}
                                className="h-10 w-14 rounded-lg object-cover border border-white/10 shrink-0"
                              />
                              <div>
                                <span className="font-display font-bold text-sm text-[#F5F5F7] tracking-tight block">
                                  {row.unitTitle}
                                </span>
                                <div className="flex items-center gap-2 mt-0.5">
                                  <span className="font-mono text-[10px] text-[#D90429] font-bold">
                                    {row.code}
                                  </span>
                                  <span className="text-white/20">•</span>
                                  <span className="font-mono text-[10px] text-[#636773]">
                                    {row.telemetryPlate}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </td>

                          <td className="py-4 px-6 font-mono text-xs text-[#F5F5F7]">
                            <span className="font-semibold block">{row.durationDetail}</span>
                            <span className="text-[11px] text-[#9DA1AD]">{row.rentalPeriod}</span>
                          </td>

                          <td className="py-4 px-6">
                            {row.statusTheme === 'emerald' && (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10.5px] font-mono font-bold text-[#34D399] bg-[#34D399]/10 border border-[#34D399]/30">
                                <span className="h-1.5 w-1.5 rounded-full bg-[#34D399] animate-pulse" />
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

                          <td className="py-4 px-6 font-mono text-xs">
                            <span className="font-bold text-[#F5F5F7] block">
                              {formatIDR(row.totalPrice)}
                            </span>
                            <span className="text-[10px] text-[#34D399] block mt-0.5">
                              DP Terbayar: {formatIDR(row.dpPaid)}
                            </span>
                          </td>

                          <td className="py-4 px-6 text-right">
                            <div className="flex items-center justify-end gap-2">
                              {row.status === 'pending' && (
                                <button
                                  type="button"
                                  disabled={isCancelling}
                                  onClick={() => handleCancelReservation(row.rentalId, row.code)}
                                  title="Batalkan Reservasi Ini"
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-red-500/20 bg-red-500/10 text-xs font-mono text-red-400 hover:bg-red-500/20 hover:border-red-500/40 transition-all disabled:opacity-50 cursor-pointer"
                                >
                                  <X size={12} />
                                  <span>Batal</span>
                                </button>
                              )}

                              <button
                                type="button"
                                onClick={() => setActiveModalReservation(row)}
                                title="Lihat Dossier & Kontrak Reservasi"
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/10 bg-white/[0.03] text-xs font-mono font-semibold text-white hover:border-[#D90429] hover:bg-[#D90429] transition-all cursor-pointer"
                              >
                                <span>Dossier</span>
                                <ExternalLink size={12} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={5} className="py-14 text-center text-[#9DA1AD] font-mono text-xs">
                          Tidak ditemukan riwayat reservasi yang sesuai dengan kriteria filter.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>

                {/* Table Footer */}
                <div className="px-6 py-4 border-t border-white/[0.08] flex items-center justify-between">
                  <span className="font-mono text-xs text-[#9DA1AD]">
                    {isBackendConnected
                      ? 'Tersinkronisasi langsung dengan database transaksi resmi.'
                      : 'Data demonstrasi lokal atelier.'}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      if (kycStatus !== 'verified') {
                        setIsKycGateModalOpen(true)
                        return
                      }
                      setActiveNav('fleet')
                      window.scrollTo({ top: 0, behavior: 'smooth' })
                    }}
                    className="text-xs font-mono text-[#D90429] hover:underline cursor-pointer transition-colors"
                  >
                    Tambah Sewa Armada Baru &rarr;
                  </button>
                </div>
              </div>
            </section>
          ) : activeNav === 'profile' ? (
            /* =============================================================== */
            /* VIEW 4: PROFIL SAYA & DOKUMEN LEGALITAS (TASK-A08 Tahap 1)      */
            /* =============================================================== */
            <section
              id="profil-legalitas"
              aria-label="Profil Saya dan Dokumen Legalitas"
              className="space-y-8 animate-fade-in"
            >
              {/* Header Banner */}
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-2 border-b border-white/[0.08]">
                <div>
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="font-mono text-[10px] uppercase font-bold tracking-widest text-[#D90429] bg-[#D90429]/10 px-2 py-0.5 rounded border border-[#D90429]/20">
                      Zero-Trust Identity Dossier
                    </span>
                    <span className="text-white/20">•</span>
                    <span className="text-[11px] font-mono text-[#9DA1AD] flex items-center gap-1.5">
                      {isLoadingProfile && <Loader2 size={12} className="animate-spin text-[#D90429]" />}
                      Bali Atelier Member Profile
                    </span>
                  </div>
                  <h1 className="text-3xl sm:text-4xl font-bold font-display text-[#F5F5F7] tracking-tight">
                    Profil Saya & Legalitas
                  </h1>
                  <p className="text-xs text-[#9DA1AD] mt-1 font-sans">
                    Kelola identitas personal, tinjau dossier e-KTP resmi, dan status kelayakan lisensi berkendara (Clearance Matrix).
                  </p>
                </div>

                {/* Back to Overview Button */}
                <button
                  type="button"
                  onClick={() => {
                    setActiveNav('dashboard')
                    window.scrollTo({ top: 0, behavior: 'smooth' })
                    showToast('Ikhtisar Dashboard')
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-xs font-mono text-[#9DA1AD] hover:text-[#F5F5F7] transition cursor-pointer self-start sm:self-auto"
                >
                  <ArrowRight size={14} className="rotate-180" />
                  <span>Kembali ke Ikhtisar</span>
                </button>
              </div>

              {/* Bento Grid: 3 Main Sections */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* ------------------------------------------------------------- */}
                {/* KELOMPOK 1: KREDENSIAL AKUN & KONTAK (4 Cols)                */}
                {/* ------------------------------------------------------------- */}
                <div className="lg:col-span-4 space-y-6">
                  <div className="bg-[#141416] border border-white/[0.08] rounded-2xl p-6 relative overflow-hidden flex flex-col justify-between">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
                        <div className="flex items-center gap-2.5">
                          <div className="h-8 w-8 rounded-lg bg-white/[0.04] border border-white/10 flex items-center justify-center text-[#F5F5F7]">
                            <User size={16} />
                          </div>
                          <div>
                            <h2 className="text-sm font-bold text-[#F5F5F7] font-display">
                              Kredensial Akun
                            </h2>
                            <span className="text-[10px] font-mono text-[#9DA1AD] block">
                              Informasi Kontak Resmi
                            </span>
                          </div>
                        </div>
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold tracking-wider uppercase bg-[#D90429]/10 text-[#D90429] border border-[#D90429]/20">
                          {displayProfile.role || 'Customer'}
                        </span>
                      </div>

                      {/* Detail Fields */}
                      <div className="space-y-3 font-sans text-xs">
                        <div>
                          <span className="text-[10.5px] font-mono text-[#9DA1AD] block">Nama Lengkap</span>
                          <span className="text-sm font-medium text-[#F5F5F7] block mt-0.5">
                            {displayProfile.name || '—'}
                          </span>
                        </div>
                        <div>
                          <span className="text-[10.5px] font-mono text-[#9DA1AD] block">Alamat Email</span>
                          <span className="text-sm font-mono text-[#F5F5F7] block mt-0.5">
                            {displayProfile.email || '—'}
                          </span>
                        </div>
                        <div>
                          <span className="text-[10.5px] font-mono text-[#9DA1AD] block">Telepon / WhatsApp</span>
                          <span className="text-sm font-mono text-[#F5F5F7] block mt-0.5">
                            {displayProfile.phone || '—'}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Phase 2 Hint Box */}
                    <div className="mt-6 pt-4 border-t border-white/[0.08] bg-[#0B0C0E]/50 -mx-6 -mb-6 p-4 rounded-b-2xl">
                      <span className="text-[10px] font-mono text-[#9DA1AD] flex items-center gap-1.5">
                        <Lock size={12} className="text-[#D90429] shrink-0" />
                        Formulir ganti password & edit kontak disiapkan pada Tahap 2.
                      </span>
                    </div>
                  </div>

                  {/* Rental Clearance Matrix Card */}
                  <div className="bg-[#141416] border border-white/[0.08] rounded-2xl p-6 space-y-4">
                    <div className="flex items-center gap-2.5 pb-3 border-b border-white/[0.08]">
                      <div className="h-8 w-8 rounded-lg bg-[#D90429]/10 border border-[#D90429]/20 flex items-center justify-center text-[#D90429]">
                        <ShieldCheck size={16} />
                      </div>
                      <div>
                        <h2 className="text-sm font-bold text-[#F5F5F7] font-display">
                          Status Izin Sewa (Clearance)
                        </h2>
                        <span className="text-[10px] font-mono text-[#9DA1AD] block">
                          Matriks Otorisasi Atelier
                        </span>
                      </div>
                    </div>

                    <div className="space-y-2.5">
                      {/* Car Clearance */}
                      <div className="p-3 rounded-xl bg-[#0B0C0E] border border-white/[0.06] flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <CarFront size={15} className="text-[#9DA1AD]" />
                          <span className="text-xs font-mono text-[#F5F5F7]">Sewa Mobil (Self-Drive)</span>
                        </div>
                        {displayProfile.clearance?.can_rent_car ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                            <CheckCircle2 size={11} /> Diizinkan
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-white/[0.04] text-[#9DA1AD] border border-white/10">
                            <Lock size={10} /> Butuh SIM A
                          </span>
                        )}
                      </div>

                      {/* Motorcycle Clearance */}
                      <div className="p-3 rounded-xl bg-[#0B0C0E] border border-white/[0.06] flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-mono text-[#9DA1AD]">🛵</span>
                          <span className="text-xs font-mono text-[#F5F5F7]">Sewa Motor (Self-Drive)</span>
                        </div>
                        {displayProfile.clearance?.can_rent_motorcycle ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                            <CheckCircle2 size={11} /> Diizinkan
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-white/[0.04] text-[#9DA1AD] border border-white/10">
                            <Lock size={10} /> Butuh SIM C
                          </span>
                        )}
                      </div>

                      {/* Chauffeur Clearance */}
                      <div className="p-3 rounded-xl bg-[#0B0C0E] border border-white/[0.06] flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <User size={15} className="text-[#9DA1AD]" />
                          <span className="text-xs font-mono text-[#F5F5F7]">Layanan Chauffeur</span>
                        </div>
                        {displayProfile.clearance?.can_rent_with_chauffeur ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                            <CheckCircle2 size={11} /> Diizinkan
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-white/[0.04] text-[#9DA1AD] border border-white/10">
                            <Lock size={10} /> Butuh e-KTP
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* ------------------------------------------------------------- */}
                {/* KELOMPOK 2: DOSSIER E-KTP UTAMA (4 Cols)                      */}
                {/* ------------------------------------------------------------- */}
                <div className="lg:col-span-4 space-y-6">
                  <div className="bg-[#141416] border border-white/[0.08] rounded-2xl p-6 relative overflow-hidden flex flex-col justify-between">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
                        <div className="flex items-center gap-2.5">
                          <div className="h-8 w-8 rounded-lg bg-white/[0.04] border border-white/10 flex items-center justify-center text-[#F5F5F7]">
                            <FileText size={16} />
                          </div>
                          <div>
                            <h2 className="text-sm font-bold text-[#F5F5F7] font-display">
                              Dossier e-KTP
                            </h2>
                            <span className="text-[10px] font-mono text-[#9DA1AD] block">
                              Verifikasi Identitas Resmi
                            </span>
                          </div>
                        </div>

                        {/* Multi-sensory Status Badge */}
                        {kycStatus === 'verified' ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-mono font-bold tracking-wider bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 uppercase">
                            <Lock size={11} /> TERVERIFIKASI
                          </span>
                        ) : kycStatus === 'pending' ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-mono font-bold tracking-wider bg-amber-500/10 text-amber-400 border border-amber-500/30 uppercase">
                            <Clock size={11} className="animate-pulse" /> MENUNGGU
                          </span>
                        ) : kycStatus === 'rejected' ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-mono font-bold tracking-wider bg-red-500/10 text-[#D90429] border border-red-500/30 uppercase">
                            <AlertTriangle size={11} /> DITOLAK
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-mono font-bold tracking-wider bg-white/[0.06] text-[#9DA1AD] border border-white/10 uppercase">
                            <ShieldAlert size={11} /> BELUM ADA
                          </span>
                        )}
                      </div>

                      {/* NIK Field */}
                      <div>
                        <span className="text-[10.5px] font-mono text-[#9DA1AD] block">Nomor Induk Kependudukan (NIK)</span>
                        <span className="text-sm font-mono font-semibold text-[#F5F5F7] tracking-wider block mt-0.5">
                          {displayProfile.id_card_number
                            ? displayProfile.id_card_number
                            : 'Belum terdaftar'}
                        </span>
                      </div>

                      {/* Photo Preview Container (aspect ratio to prevent CLS) */}
                      <div className="space-y-1.5">
                        <span className="text-[10.5px] font-mono text-[#9DA1AD] block">Foto Fisik e-KTP</span>
                        <div className="aspect-[16/10] w-full rounded-xl overflow-hidden border border-white/10 bg-[#0B0C0E] relative flex items-center justify-center group/ktp">
                          {displayProfile.ktp_photo_url ? (
                            <>
                              <img
                                src={displayProfile.ktp_photo_url}
                                alt="Berkas Fisik e-KTP"
                                loading="lazy"
                                className="w-full h-full object-cover filter brightness-95 transition group-hover/ktp:scale-105"
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-60" />
                              <a
                                href={displayProfile.ktp_photo_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="absolute bottom-2.5 right-2.5 p-1.5 rounded-lg bg-black/60 text-white backdrop-blur-md border border-white/20 text-[10px] font-mono flex items-center gap-1 opacity-0 group-hover/ktp:opacity-100 transition"
                              >
                                <ExternalLink size={12} /> Buka Berkas
                              </a>
                            </>
                          ) : (
                            <div className="text-center p-4">
                              <FileText size={28} className="text-[#9DA1AD] mx-auto mb-2 opacity-40" />
                              <span className="text-[11px] font-mono text-[#9DA1AD] block">
                                Belum ada berkas e-KTP terunggah
                              </span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Rejection / Verified Notice */}
                      {kycStatus === 'verified' && (
                        <div className="p-3 rounded-xl bg-emerald-500/[0.06] border border-emerald-500/20 text-[11px] font-sans text-emerald-300 flex items-start gap-2">
                          <Lock size={14} className="text-emerald-400 shrink-0 mt-0.5" />
                          <span>Data KTP telah disetujui kurator dan dilindungi secara hukum (Immutable).</span>
                        </div>
                      )}
                      {kycStatus === 'rejected' && (
                        <div className="p-3 rounded-xl bg-red-500/[0.06] border border-red-500/20 text-[11px] font-mono text-red-300 space-y-1">
                          <span className="font-bold uppercase tracking-wider block text-red-400 text-[10px]">
                            Catatan Kurator:
                          </span>
                          <p className="leading-relaxed">
                            {displayProfile.kyc_rejected_reason || 'Foto e-KTP tidak memenuhi standar kurasi atelier.'}
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Phase 2 Hint Box */}
                    <div className="mt-6 pt-4 border-t border-white/[0.08] bg-[#0B0C0E]/50 -mx-6 -mb-6 p-4 rounded-b-2xl">
                      <span className="text-[10px] font-mono text-[#9DA1AD] flex items-center gap-1.5">
                        <Upload size={12} className="text-[#D90429] shrink-0" />
                        Formulir unggah ulang e-KTP (.jpg/.jpeg) disiapkan pada Tahap 2.
                      </span>
                    </div>
                  </div>
                </div>

                {/* ------------------------------------------------------------- */}
                {/* KELOMPOK 3: LISENSI DRIVER (SIM A & C) (4 Cols)               */}
                {/* ------------------------------------------------------------- */}
                <div className="lg:col-span-4 space-y-6">
                  {/* SIM A Card */}
                  <div className="bg-[#141416] border border-white/[0.08] rounded-2xl p-6 space-y-4">
                    <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
                      <div className="flex items-center gap-2.5">
                        <div className="h-8 w-8 rounded-lg bg-white/[0.04] border border-white/10 flex items-center justify-center text-[#F5F5F7]">
                          <CreditCard size={16} />
                        </div>
                        <div>
                          <h2 className="text-sm font-bold text-[#F5F5F7] font-display">
                            Lisensi SIM A (Mobil)
                          </h2>
                          <span className="text-[10px] font-mono text-[#9DA1AD] block">
                            Supercar & Executive Sedan
                          </span>
                        </div>
                      </div>
                      {displayProfile.sim_a_photo_url ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                          <CheckCircle2 size={11} /> TERDAFTAR
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-white/[0.06] text-[#9DA1AD] border border-white/10">
                          BELUM ADA
                        </span>
                      )}
                    </div>

                    <div>
                      <span className="text-[10.5px] font-mono text-[#9DA1AD] block">Nomor SIM A</span>
                      <span className="text-sm font-mono font-semibold text-[#F5F5F7] block mt-0.5">
                        {displayProfile.sim_a_number || 'Belum terdaftar'}
                      </span>
                    </div>

                    <div className="space-y-1">
                      <span className="text-[10.5px] font-mono text-[#9DA1AD] block">Berkas Fisik SIM A</span>
                      <div className="h-28 w-full rounded-xl overflow-hidden border border-white/10 bg-[#0B0C0E] relative flex items-center justify-center">
                        {displayProfile.sim_a_photo_url ? (
                          <img
                            src={displayProfile.sim_a_photo_url}
                            alt="Berkas SIM A"
                            loading="lazy"
                            className="w-full h-full object-cover filter brightness-95"
                          />
                        ) : (
                          <div className="text-center p-3">
                            <CreditCard size={22} className="text-[#9DA1AD] mx-auto mb-1 opacity-40" />
                            <span className="text-[10.5px] font-mono text-[#9DA1AD] block">
                              Belum melampirkan berkas SIM A
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* SIM C Card */}
                  <div className="bg-[#141416] border border-white/[0.08] rounded-2xl p-6 space-y-4">
                    <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
                      <div className="flex items-center gap-2.5">
                        <div className="h-8 w-8 rounded-lg bg-white/[0.04] border border-white/10 flex items-center justify-center text-[#F5F5F7]">
                          <CreditCard size={16} />
                        </div>
                        <div>
                          <h2 className="text-sm font-bold text-[#F5F5F7] font-display">
                            Lisensi SIM C (Motor)
                          </h2>
                          <span className="text-[10px] font-mono text-[#9DA1AD] block">
                            Maxi Scooter & Moge
                          </span>
                        </div>
                      </div>
                      {displayProfile.sim_c_photo_url ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                          <CheckCircle2 size={11} /> TERDAFTAR
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-white/[0.06] text-[#9DA1AD] border border-white/10">
                          BELUM ADA
                        </span>
                      )}
                    </div>

                    <div>
                      <span className="text-[10.5px] font-mono text-[#9DA1AD] block">Nomor SIM C</span>
                      <span className="text-sm font-mono font-semibold text-[#F5F5F7] block mt-0.5">
                        {displayProfile.sim_c_number || 'Belum terdaftar'}
                      </span>
                    </div>

                    <div className="space-y-1">
                      <span className="text-[10.5px] font-mono text-[#9DA1AD] block">Berkas Fisik SIM C</span>
                      <div className="h-28 w-full rounded-xl overflow-hidden border border-white/10 bg-[#0B0C0E] relative flex items-center justify-center">
                        {displayProfile.sim_c_photo_url ? (
                          <img
                            src={displayProfile.sim_c_photo_url}
                            alt="Berkas SIM C"
                            loading="lazy"
                            className="w-full h-full object-cover filter brightness-95"
                          />
                        ) : (
                          <div className="text-center p-3">
                            <CreditCard size={22} className="text-[#9DA1AD] mx-auto mb-1 opacity-40" />
                            <span className="text-[10.5px] font-mono text-[#9DA1AD] block">
                              Belum melampirkan berkas SIM C
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          ) : (
            /* =============================================================== */
            /* VIEW 3: DASHBOARD OVERVIEW (Default View)                       */
            /* =============================================================== */
            <>
              {/* Editorial Welcome Banner */}
              <section
                aria-label="Welcome Banner"
                className="flex flex-col sm:flex-row sm:items-end justify-between gap-4"
              >
                <div>
                  <h1 className="text-4xl sm:text-5xl font-bold font-display text-[#F5F5F7] tracking-tight">
                    Halo, {user?.name || 'Customer'}
                  </h1>
                  <p className="text-xs text-[#9DA1AD] mt-1 font-sans">
                    {isBackendConnected
                      ? 'Data riwayat dan telemetri armada tersinkronisasi langsung dengan sistem reservasi KendaraKu.'
                      : 'Dashboard Pengelolaan Armada KendaraKu khusus untuk Anda.'}
                  </p>
                </div>
              </section>

              {/* Active Vehicle Cockpit & Mini Calendar (Bento Grid) */}
              <section
                id="cockpit-telemetry-section"
                role="region"
                aria-label="Active Vehicle Cockpit & Mini Calendar"
                className="grid grid-cols-1 lg:grid-cols-12 gap-6"
              >
                {/* Left Column: Active Vehicle Cockpit Stage */}
                {isLoadingRentals ? (
                  <div className="lg:col-span-8 bg-[#141416] border border-white/[0.08] rounded-2xl p-8 min-h-[360px] flex flex-col items-center justify-center text-center">
                    <Loader2 size={32} className="animate-spin text-[#D90429] mb-3" />
                    <span className="font-mono text-xs text-[#9DA1AD]">
                      Memuat data reservasi armada...
                    </span>
                  </div>
                ) : selectedVehicle ? (
                  <div className="lg:col-span-8 bg-[#141416] border border-white/[0.08] rounded-2xl p-6 relative overflow-hidden flex flex-col justify-between group hover:border-white/[0.12] transition-all duration-300">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-20 -right-20 w-80 h-80 bg-[radial-gradient(circle,rgba(217,4,41,0.14),transparent_70%)]"
                    />

                    <div className="relative z-10">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h2 className="text-xl sm:text-2xl font-bold font-display text-[#F5F5F7] tracking-tight">
                            {selectedVehicle.unitTitle}
                          </h2>
                          <div className="flex items-center gap-2 mt-1 font-mono text-[11px] text-[#9DA1AD]">
                            <span className="text-[#F5F5F7] font-semibold">{selectedVehicle.telemetryPlate}</span>
                            <span>•</span>
                            <span>{selectedVehicle.categoryName || 'Kelas Eksklusif'}</span>
                            <span>•</span>
                            <span>{selectedVehicle.duration}</span>
                          </div>
                        </div>

                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-mono font-bold ${
                            selectedVehicle.statusTheme === 'emerald'
                              ? 'text-[#34D399] bg-[#34D399]/10 border border-[#34D399]/30'
                              : selectedVehicle.statusTheme === 'amber'
                              ? 'text-[#FBBF24] bg-[#FBBF24]/10 border border-[#FBBF24]/30'
                              : 'text-[#9DA1AD] bg-white/[0.04] border border-white/10'
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              selectedVehicle.statusTheme === 'emerald'
                                ? 'bg-[#34D399] animate-pulse'
                                : selectedVehicle.statusTheme === 'amber'
                                ? 'bg-[#FBBF24]'
                                : 'bg-[#9DA1AD]'
                            }`}
                          />
                          {selectedVehicle.statusLabel}
                        </span>
                      </div>
                    </div>

                    {/* Vehicle Stage Visual with Revolving Controls */}
                    <div className="relative my-5 rounded-xl overflow-hidden border border-white/[0.06] bg-[#0B0C0E]/60 aspect-[16/7] sm:aspect-[21/8] flex items-center justify-center group/stage">
                      {activeVehicles.length > 1 && (
                        <>
                          <button
                            type="button"
                            onClick={prevCar}
                            aria-label="Armada aktif sebelumnya"
                            title="Armada aktif sebelumnya"
                            className="absolute left-2.5 sm:left-4 z-30 top-1/2 -translate-y-1/2 grid h-9 w-9 sm:h-10 sm:w-10 place-items-center rounded-full border border-white/20 bg-black/60 text-white backdrop-blur-xl shadow-lg transition-all duration-300 hover:border-white/40 hover:bg-[#D90429] hover:scale-105 active:scale-95 group focus-visible:outline-none cursor-pointer"
                          >
                            <ChevronLeft
                              size={18}
                              className="transition-transform duration-200 group-hover:-translate-x-0.5"
                            />
                          </button>

                          <button
                            type="button"
                            onClick={nextCar}
                            aria-label="Armada aktif berikutnya"
                            title="Armada aktif berikutnya"
                            className="absolute right-2.5 sm:right-4 z-30 top-1/2 -translate-y-1/2 grid h-9 w-9 sm:h-10 sm:w-10 place-items-center rounded-full border border-white/20 bg-black/60 text-white backdrop-blur-xl shadow-lg transition-all duration-300 hover:border-white/40 hover:bg-[#D90429] hover:scale-105 active:scale-95 group focus-visible:outline-none cursor-pointer"
                          >
                            <ChevronRight
                              size={18}
                              className="transition-transform duration-200 group-hover:translate-x-0.5"
                            />
                          </button>
                        </>
                      )}

                      <img
                        key={selectedVehicle.id}
                        src={selectedVehicle.image}
                        alt={selectedVehicle.unitTitle}
                        className="w-full h-full object-cover object-center filter brightness-95 contrast-105 transition-all duration-500 group-hover:scale-[1.02]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#141416] via-transparent to-transparent opacity-80 pointer-events-none" />
                    </div>

                    {/* Card Footer */}
                    <div className="pt-3.5 border-t border-white/[0.08] flex items-center justify-between text-xs font-mono text-[#9DA1AD]">
                      <div className="flex items-center gap-2">
                        <Clock3 size={13} className="text-[#D90429]" />
                        <span>{selectedVehicle.countdownNotice}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveModalReservation(selectedVehicle)}
                        className="text-[#D90429] hover:underline flex items-center gap-1 font-mono text-[11px] cursor-pointer"
                      >
                        <span>Dossier Kontrak &amp; Tagihan</span>
                        <ExternalLink size={12} />
                      </button>
                    </div>
                  </div>
                ) : (
                  /* Zero-Slop Empty State saat customer belum memiliki sewa aktif */
                  <div className="lg:col-span-8 bg-[#141416] border border-white/[0.08] rounded-2xl p-8 sm:p-12 relative overflow-hidden flex flex-col items-center justify-center text-center">
                    <div className="h-16 w-16 rounded-full bg-white/[0.04] border border-white/10 grid place-items-center mb-4 text-[#D90429]">
                      <CarFront size={28} />
                    </div>
                    <span className="text-[10px] font-mono tracking-widest uppercase text-[#D90429] font-bold">
                      STATUS ARMADA AKTIF
                    </span>
                    <h3 className="text-xl sm:text-2xl font-bold font-display text-[#F5F5F7] mt-1">
                      Belum Ada Armada yang Sedang Disewa
                    </h3>
                    <p className="mt-2 text-xs sm:text-sm text-[#9DA1AD] max-w-md leading-relaxed font-sans">
                      Seluruh koleksi hypercar, sports car, dan executive sedan kami siap mengiringi perjalanan eksklusif Anda di Pulau Dewata.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        if (kycStatus !== 'verified') {
                          setIsKycGateModalOpen(true)
                          return
                        }
                        setActiveNav('fleet')
                        window.scrollTo({ top: 0, behavior: 'smooth' })
                      }}
                      className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#D90429] px-6 py-2.5 font-mono text-xs font-bold text-white shadow-[0_0_16px_rgba(217,4,41,0.4)] transition hover:bg-[#b00320] active:scale-95 cursor-pointer"
                    >
                      <span>Jelajahi Koleksi Eksklusif</span>
                      <ArrowRight size={14} />
                    </button>
                  </div>
                )}

                {/* Right Column: Mini Calendar */}
                <div className="lg:col-span-4 w-full bg-[#141416] border border-white/[0.08] rounded-2xl p-6 flex flex-col justify-between hover:border-white/[0.12] transition-all duration-300">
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
                        className="p-1.5 rounded-lg border border-white/[0.08] text-[#9DA1AD] hover:text-[#F5F5F7] hover:bg-white/[0.04] transition-all cursor-pointer"
                      >
                        <ChevronLeft size={15} />
                      </button>
                      <button
                        type="button"
                        onClick={nextMonth}
                        title="Bulan Berikutnya"
                        aria-label="Bulan Berikutnya"
                        className="p-1.5 rounded-lg border border-white/[0.08] text-[#9DA1AD] hover:text-[#F5F5F7] hover:bg-white/[0.04] transition-all cursor-pointer"
                      >
                        <ChevronRight size={15} />
                      </button>
                    </div>
                  </div>

                  <div className="my-4">
                    <div className="grid grid-cols-7 text-center font-mono text-[11px] text-[#636773] font-semibold mb-2.5">
                      <span>Sen</span>
                      <span>Sel</span>
                      <span>Rab</span>
                      <span>Kam</span>
                      <span>Jum</span>
                      <span>Sab</span>
                      <span>Min</span>
                    </div>

                    <div className="grid grid-cols-7 gap-1 text-center font-mono text-xs">
                      {Array.from({ length: currentMonthData.startOffset }).map((_, idx) => (
                        <div key={`empty-${idx}`} className="h-8 flex items-center justify-center text-white/10">
                          -
                        </div>
                      ))}

                      {Array.from({ length: currentMonthData.totalDays }).map((_, idx) => {
                        const dayNum = idx + 1
                        const isSelected = currentMonthData.selectedDays.includes(dayNum)
                        const otherBookings = currentMonthData.dayBookingsMap[dayNum] || []
                        const hasBooking = isSelected || otherBookings.length > 0
                        const tooltipText = isSelected
                          ? `Armada Terpilih: ${selectedVehicle?.unitTitle} (${selectedVehicle?.telemetryPlate})`
                          : otherBookings.length > 0
                          ? `Reservasi: ${otherBookings.map((b) => `${b.unitTitle} [${b.code}]`).join(', ')}`
                          : undefined

                        return (
                          <div
                            key={`day-${dayNum}`}
                            title={tooltipText}
                            onClick={() => {
                              if (otherBookings.length > 0) {
                                setSelectedVehicle(otherBookings[0])
                                showToast(`Beralih ke armada: ${otherBookings[0].unitTitle}`)
                              }
                            }}
                            className={`h-8 flex items-center justify-center rounded-lg transition-all ${
                              isSelected
                                ? 'bg-[#D90429] text-white font-bold shadow-[0_0_10px_rgba(217,4,41,0.5)] cursor-pointer'
                                : hasBooking
                                ? 'bg-white/10 text-white font-bold border border-white/20 hover:border-[#D90429] cursor-pointer'
                                : 'text-[#9DA1AD] hover:text-[#F5F5F7] hover:bg-white/[0.04]'
                            }`}
                          >
                            {dayNum}
                          </div>
                        )
                      })}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-white/[0.08] space-y-2">
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="text-[#9DA1AD] flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-[#D90429] shadow-[0_0_6px_rgba(217,4,41,0.6)]" />
                        Armada Terpilih
                      </span>
                      <span className="text-[#F5F5F7] font-semibold truncate max-w-[170px]">
                        {selectedVehicle?.rentalPeriod || 'Tidak Ada Jadwal'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="text-[#9DA1AD] flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-white/40" />
                        Booking Lain
                      </span>
                      <span className="text-[#9DA1AD]">
                        {reservations.filter((r) => r.status === 'berlangsung' || r.status === 'pending').length} Jadwal Terdaftar
                      </span>
                    </div>
                  </div>
                </div>
              </section>

              {/* Compact Reservation Ledger Section at bottom of Overview */}
              <section
                id="reservation-ledger-section"
                role="region"
                aria-label="Reservation Ledger Preview"
                className="space-y-4 pt-2"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
                  <div>
                    <h2 className="text-xl font-bold font-display text-[#F5F5F7] tracking-tight">
                      Log Reservasi &amp; Riwayat Anda
                    </h2>
                    <p className="text-xs text-[#9DA1AD] mt-1 font-sans">
                      Seluruh rincian pengalaman dan status sewa armada Anda bersama KendaraKu.
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveNav('ledger')
                        window.scrollTo({ top: 0, behavior: 'smooth' })
                      }}
                      className="text-xs font-mono font-bold text-[#D90429] hover:underline cursor-pointer"
                    >
                      Lihat Seluruh Reservasi &rarr;
                    </button>
                  </div>
                </div>

                <div className="overflow-x-auto w-full bg-[#141416] rounded-2xl border border-white/[0.08]">
                  <table className="w-full text-left border-collapse">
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

                    <tbody className="divide-y divide-white/[0.04] text-xs font-sans">
                      {filteredReservations.length > 0 ? (
                        filteredReservations.slice(0, 5).map((row) => {
                          const isSelected = selectedVehicle?.id === row.id

                          return (
                            <tr
                              key={row.id}
                              onClick={() => {
                                setSelectedVehicle(row)
                                if (row.startDate) {
                                  const d = new Date(row.startDate)
                                  if (!isNaN(d.getTime())) {
                                    setCalendarMonth(d.getMonth())
                                    setCalendarYear(d.getFullYear())
                                  }
                                }
                              }}
                              className={`cursor-pointer transition-colors ${
                                isSelected ? 'bg-white/[0.03]' : 'hover:bg-white/[0.02]'
                              }`}
                            >
                              <td className="py-4 px-6">
                                <div className="flex items-center gap-3">
                                  <img
                                    src={row.image}
                                    alt={row.unitTitle}
                                    className="h-10 w-14 rounded-lg object-cover border border-white/10 shrink-0"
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

                              <td className="py-4 px-6 font-mono text-xs text-[#F5F5F7]">
                                <span className="font-semibold block">{row.durationDetail}</span>
                                <span className="text-[11px] text-[#9DA1AD]">{row.rentalPeriod}</span>
                              </td>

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

                              <td className="py-4 px-6">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-xs text-[#9DA1AD] font-sans truncate max-w-[200px]">
                                    {row.remarks}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation()
                                      setActiveModalReservation(row)
                                    }}
                                    title="Lihat Rincian Kontrak & Invoice"
                                    className="p-1 rounded text-[#636773] hover:text-[#F5F5F7] transition cursor-pointer"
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

                  <div className="px-6 py-4 border-t border-white/[0.08] flex items-center justify-between">
                    <span className="font-mono text-xs text-[#9DA1AD]">
                      Menampilkan {Math.min(filteredReservations.length, 5)} dari {reservations.length} transaksi sewa
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveNav('ledger')
                        window.scrollTo({ top: 0, behavior: 'smooth' })
                      }}
                      className="text-xs font-mono text-[#D90429] hover:underline cursor-pointer transition-colors"
                    >
                      Lihat Seluruh Rincian Transaksi &rarr;
                    </button>
                  </div>
                </div>
              </section>
            </>
          )}
        </div>
      </main>

      {/* ===================================================================== */}
      {/* FLEET SPECIFICATION MODAL (Buka saat klik Detail di Katalog)         */}
      {/* ===================================================================== */}
      {selectedFleetModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Spesifikasi Teknis ${selectedFleetModal.name}`}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in"
          onClick={() => setSelectedFleetModal(null)}
        >
          <div
            className="relative w-full max-w-2xl bg-[#141416] border border-white/[0.12] rounded-2xl p-6 sm:p-8 shadow-2xl shadow-black/80 space-y-6 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-white/[0.08] pb-4">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-widest text-[#D90429] font-bold block mb-1">
                  SPESIFIKASI LENGKAP UNIT
                </span>
                <h3 className="text-xl sm:text-2xl font-bold font-display text-[#F5F5F7] tracking-tight">
                  {selectedFleetModal.name}
                </h3>
                <span className="text-xs font-mono text-[#9DA1AD]">
                  Plat: {selectedFleetModal.license_plate} • Kelas: {selectedFleetModal.category}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedFleetModal(null)}
                className="p-1.5 rounded-lg border border-white/10 text-[#9DA1AD] hover:text-[#F5F5F7] hover:bg-white/[0.04] transition cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="aspect-[16/9] w-full rounded-xl overflow-hidden border border-white/10 bg-[#0B0C0E]">
              <img
                src={selectedFleetModal.image_url}
                alt={selectedFleetModal.name}
                className="w-full h-full object-cover"
              />
            </div>

            <p className="text-xs leading-relaxed text-[#9DA1AD]">
              {selectedFleetModal.description}
            </p>

            {/* Quick Metrics Strip (100% Data Faktual Database - TASK-05) */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono text-xs">
              <div className="rounded-xl border border-white/[0.08] bg-[#0B0C0E] p-3 text-center">
                <span className="text-[9.5px] uppercase text-[#636773] block">Status Unit</span>
                <span
                  className={`font-bold mt-0.5 block ${
                    selectedFleetModal.available ? 'text-emerald-400' : 'text-amber-400'
                  }`}
                >
                  {selectedFleetModal.available ? 'TERSEDIA' : 'DIRESERVASI'}
                </span>
              </div>
              <div className="rounded-xl border border-white/[0.08] bg-[#0B0C0E] p-3 text-center">
                <span className="text-[9.5px] uppercase text-[#636773] block">Pelat Nomor</span>
                <span className="font-bold text-[#F5F5F7] mt-0.5 block">
                  {selectedFleetModal.license_plate}
                </span>
              </div>
              <div className="rounded-xl border border-white/[0.08] bg-[#0B0C0E] p-3 text-center">
                <span className="text-[9.5px] uppercase text-[#636773] block">Kategori</span>
                <span className="font-bold text-[#F5F5F7] mt-0.5 block truncate">
                  {selectedFleetModal.category}
                </span>
              </div>
              <div className="rounded-xl border border-white/[0.08] bg-[#0B0C0E] p-3 text-center">
                <span className="text-[9.5px] uppercase text-[#636773] block">Tarif Harian</span>
                <span className="font-bold text-[#D90429] mt-0.5 block">
                  {formatIDR(selectedFleetModal.daily_rate)}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-white/[0.08]">
              <div>
                <span className="text-[10px] font-mono text-[#636773] block uppercase">
                  Uang Muka Reservasi (DP 30%)
                </span>
                <span className="font-mono text-sm font-bold text-white">
                  {formatIDR(selectedFleetModal.daily_rate * 0.3)}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedFleetModal(null)}
                  className="px-4 py-2 rounded-xl border border-white/10 text-xs font-mono text-[#9DA1AD] hover:text-white transition cursor-pointer"
                >
                  Tutup
                </button>
                {/* Tombol Reservasi Langsung In-Dashboard (TASK-06) */}
                <button
                  type="button"
                  disabled={!selectedFleetModal.available}
                  onClick={() => handleOpenDirectBooking(selectedFleetModal)}
                  className={`flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-mono font-bold transition-all ${
                    selectedFleetModal.available
                      ? 'bg-[#D90429] hover:bg-[#B00320] text-white shadow-[0_0_12px_rgba(217,4,41,0.5)] cursor-pointer'
                      : 'bg-white/5 border border-white/10 text-[#636773] cursor-not-allowed'
                  }`}
                >
                  <span>{selectedFleetModal.available ? 'Reservasi Sekarang' : 'Unit Sedang Direservasi'}</span>
                  <ArrowRight size={14} />
                </button>
                <a
                  href={`https://wa.me/6281234567890?text=Halo%20KendaraKu%20Atelier,%20saya%20tertarik%20untuk%20mereservasi%20unit%20${encodeURIComponent(
                    selectedFleetModal.name,
                  )}%20(${selectedFleetModal.license_plate}).`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-white/10 hover:border-white/20 text-xs font-mono text-[#9DA1AD] hover:text-white transition-all cursor-pointer"
                >
                  <MessageCircle size={14} />
                  <span>Konsultasi</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* IN-DASHBOARD DIRECT RESERVATION MODAL (TASK-06)                       */}
      {/* Memungkinkan customer menyewa unit langsung tanpa kembali ke beranda  */}
      {/* ===================================================================== */}
      {directBookingVehicle && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Reservasi Langsung ${directBookingVehicle.name}`}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in overflow-y-auto"
          onClick={() => !isSubmittingDirectBooking && setDirectBookingVehicle(null)}
        >
          <div
            className="relative w-full max-w-xl bg-[#141416] border border-white/[0.12] rounded-2xl p-5 sm:p-7 shadow-2xl shadow-black/80 space-y-5 my-8 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header Modal */}
            <div className="flex items-start justify-between gap-4 border-b border-white/[0.08] pb-4">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-widest text-[#D90429] font-bold block mb-1">
                  RESERVASI SEWA LANGSUNG
                </span>
                <h3 className="text-lg sm:text-xl font-bold font-display text-[#F5F5F7] tracking-tight">
                  {directBookingVehicle.name}
                </h3>
                <span className="text-xs font-mono text-[#9DA1AD]">
                  Plat: {directBookingVehicle.license_plate} • {directBookingVehicle.category}
                </span>
              </div>
              <button
                type="button"
                disabled={isSubmittingDirectBooking}
                onClick={() => setDirectBookingVehicle(null)}
                className="p-1.5 rounded-lg border border-white/10 text-[#9DA1AD] hover:text-[#F5F5F7] hover:bg-white/[0.04] transition cursor-pointer disabled:opacity-50"
              >
                <X size={18} />
              </button>
            </div>

            {/* Banner Ringkasan Unit */}
            <div className="flex items-center gap-4 p-3 rounded-xl border border-white/[0.08] bg-[#0B0C0E]">
              <img
                src={directBookingVehicle.image_url}
                alt={directBookingVehicle.name}
                className="w-20 h-14 object-cover rounded-lg border border-white/10 shrink-0"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-[#9DA1AD]">
                    Tarif Harian
                  </span>
                  <span className="text-xs font-mono font-bold text-[#D90429]">
                    {formatIDR(directBookingVehicle.daily_rate)} / hari
                  </span>
                </div>
                <p className="text-xs text-[#F5F5F7] font-semibold truncate mt-0.5">
                  {directBookingVehicle.name}
                </p>
                <span className="inline-flex items-center gap-1 text-[10px] font-mono text-emerald-400 mt-0.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  Unit Siap Dipesan
                </span>
              </div>
            </div>

            <form onSubmit={handleDirectBookingSubmit} className="space-y-5">
              {/* Pilihan Tanggal Mulai & Selesai */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10.5px] font-mono uppercase tracking-wider text-[#9DA1AD] mb-1.5">
                    Tanggal Mulai Sewa *
                  </label>
                  <div className="relative">
                    <input
                      type="date"
                      required
                      min={todayStr}
                      value={directBookingForm.startDate}
                      onChange={(e) => {
                        const newStart = e.target.value
                        setDirectBookingForm((prev) => ({
                          ...prev,
                          startDate: newStart,
                          endDate: prev.endDate && prev.endDate < newStart ? newStart : prev.endDate,
                        }))
                      }}
                      className="w-full rounded-xl border border-white/10 bg-[#0B0C0E] px-3.5 py-2.5 text-xs font-mono text-[#F5F5F7] [color-scheme:dark] focus:border-[#D90429] focus:outline-none focus:ring-1 focus:ring-[#D90429]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10.5px] font-mono uppercase tracking-wider text-[#9DA1AD] mb-1.5">
                    Tanggal Selesai Sewa *
                  </label>
                  <div className="relative">
                    <input
                      type="date"
                      required
                      min={directBookingForm.startDate || todayStr}
                      value={directBookingForm.endDate}
                      onChange={(e) =>
                        setDirectBookingForm((prev) => ({
                          ...prev,
                          endDate: e.target.value,
                        }))
                      }
                      className="w-full rounded-xl border border-white/10 bg-[#0B0C0E] px-3.5 py-2.5 text-xs font-mono text-[#F5F5F7] [color-scheme:dark] focus:border-[#D90429] focus:outline-none focus:ring-1 focus:ring-[#D90429]"
                    />
                  </div>
                </div>
              </div>

              {/* Kalkulasi Otomatis (Reaktif) */}
              <div className="rounded-xl border border-white/[0.08] bg-[#0B0C0E] p-3.5 space-y-2 text-xs font-mono">
                <div className="flex items-center justify-between text-[#9DA1AD]">
                  <span>Durasi Sewa:</span>
                  <span className="font-bold text-white">
                    {directBookingMetrics.days > 0 ? `${directBookingMetrics.days} Hari` : '—'}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[#9DA1AD]">
                  <span>Tarif Dasar ({directBookingMetrics.days} Hari):</span>
                  <span className="text-white">
                    {formatIDR(directBookingMetrics.basePrice)}
                  </span>
                </div>
                {directBookingMetrics.discount > 0 && (
                  <div className="flex items-center justify-between text-emerald-400">
                    <span>Diskon Durasi Bertingkat:</span>
                    <span>−{formatIDR(directBookingMetrics.discount)}</span>
                  </div>
                )}
                <div className="flex items-center justify-between text-[#9DA1AD] pt-1.5 border-t border-white/[0.06]">
                  <span>Total Biaya Sewa:</span>
                  <span className="font-bold text-white">
                    {formatIDR(directBookingMetrics.totalPrice)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[#F5F5F7] pt-1.5 border-t border-white/[0.08]">
                  <span className="font-bold text-white flex items-center gap-1.5">
                    <span>Uang Muka Wajib (DP 30%):</span>
                  </span>
                  <span className="text-sm font-bold font-telemetry text-[#D90429]">
                    {formatIDR(directBookingMetrics.dpAmount)}
                  </span>
                </div>
              </div>

              {/* Pemilihan Rekening Tujuan Transfer */}
              <div>
                <span className="block text-[10.5px] font-mono uppercase tracking-wider text-[#9DA1AD] mb-2">
                  Metode Pembayaran Transfer *
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-mono">
                  {PAYMENT_CHANNELS.map((ch) => {
                    const isSelected = directBookingForm.paymentMethod === ch.id
                    return (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() =>
                          setDirectBookingForm((prev) => ({
                            ...prev,
                            paymentMethod: ch.id,
                          }))
                        }
                        className={`rounded-xl border p-3 text-left transition cursor-pointer ${
                          isSelected
                            ? 'border-[#D90429] bg-[#D90429]/10 text-white'
                            : 'border-white/10 bg-[#0B0C0E] text-[#9DA1AD] hover:border-white/20'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-[#F5F5F7]">{ch.name}</span>
                          {isSelected && <Check size={14} className="text-[#D90429]" />}
                        </div>
                        {ch.isOfficialVerified ? (
                          <>
                            <span className="mt-1 block font-mono text-xs font-semibold text-[#D90429]">
                              {ch.accountNumber}
                            </span>
                            <span className="text-[10px] text-[#9DA1AD] block">
                              {ch.accountHolder}
                            </span>
                          </>
                        ) : (
                          <span className="mt-1 block text-[10px] text-amber-400/90 leading-tight">
                            {ch.notice}
                          </span>
                        )}
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Upload Bukti Pembayaran DP 30% */}
              <div>
                <label className="block text-[10.5px] font-mono uppercase tracking-wider text-[#9DA1AD] mb-1.5">
                  Unggah Bukti Transfer DP 30% (Struk/Resi) *
                </label>
                <div className="rounded-xl border border-dashed border-white/15 bg-[#0B0C0E] p-4 text-center">
                  {directBookingForm.paymentProof ? (
                    <div className="flex items-center justify-between bg-white/[0.04] p-3 rounded-lg border border-white/10">
                      <div className="flex items-center gap-2.5 text-left truncate">
                        <FileText size={18} className="text-[#D90429] shrink-0" />
                        <div className="truncate">
                          <p className="text-xs font-mono font-bold text-[#F5F5F7] truncate">
                            {directBookingForm.paymentProof.name}
                          </p>
                          <span className="text-[10px] font-mono text-[#9DA1AD]">
                            {(directBookingForm.paymentProof.size / 1024 / 1024).toFixed(2)} MB • Berkas Terpilih
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setDirectBookingForm((prev) => ({
                            ...prev,
                            paymentProof: null,
                          }))
                        }
                        className="text-xs font-mono text-red-400 hover:text-red-300 ml-3 shrink-0 cursor-pointer"
                      >
                        Hapus
                      </button>
                    </div>
                  ) : (
                    <label className="flex flex-col items-center justify-center cursor-pointer py-2">
                      <Upload size={22} className="text-[#636773] mb-2" />
                      <span className="text-xs font-mono text-[#F5F5F7] font-semibold">
                        Pilih Berkas Struk Transfer
                      </span>
                      <span className="text-[10px] font-mono text-[#636773] mt-1">
                        Format: JPG, JPEG, PNG, PDF (Maks. 5 MB)
                      </span>
                      <input
                        type="file"
                        accept="image/jpeg,image/jpg,image/png,application/pdf"
                        onChange={handleDirectBookingProofChange}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>
              </div>

              {/* Catatan / Instruksi Pengantaran */}
              <div>
                <label className="block text-[10.5px] font-mono uppercase tracking-wider text-[#9DA1AD] mb-1.5">
                  Catatan Tambahan / Instruksi Pengantaran (Opsional)
                </label>
                <textarea
                  rows={2}
                  maxLength={500}
                  placeholder="Contoh: Pengantaran ke Villa Amori Ubud pukul 10.00 WITA, atau penjemputan bandara DPS..."
                  value={directBookingForm.notes}
                  onChange={(e) =>
                    setDirectBookingForm((prev) => ({
                      ...prev,
                      notes: e.target.value,
                    }))
                  }
                  className="w-full rounded-xl border border-white/10 bg-[#0B0C0E] px-3.5 py-2.5 text-xs text-[#F5F5F7] placeholder-[#636773] focus:border-[#D90429] focus:outline-none focus:ring-1 focus:ring-[#D90429] resize-none"
                />
              </div>

              {/* Error Alert Box */}
              {directBookingError && (
                <div className="flex items-start gap-2.5 p-3 rounded-xl border border-red-500/30 bg-red-500/10 text-red-400 text-xs">
                  <AlertTriangle size={16} className="shrink-0 mt-0.5" />
                  <p className="leading-relaxed">{directBookingError}</p>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-3 pt-2 border-t border-white/[0.08]">
                <button
                  type="button"
                  disabled={isSubmittingDirectBooking}
                  onClick={() => setDirectBookingVehicle(null)}
                  className="px-4 py-2.5 rounded-xl border border-white/10 hover:border-white/20 text-xs font-mono text-[#9DA1AD] hover:text-white transition disabled:opacity-50 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingDirectBooking || !directBookingMetrics.isValid}
                  className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#D90429] hover:bg-[#B00320] text-xs font-mono font-bold text-white shadow-[0_0_12px_rgba(217,4,41,0.5)] transition disabled:opacity-50 cursor-pointer"
                >
                  {isSubmittingDirectBooking ? (
                    <>
                      <Loader2 size={14} className="animate-spin" />
                      <span>Memproses Reservasi...</span>
                    </>
                  ) : (
                    <>
                      <span>Konfirmasi &amp; Kirim Bukti DP</span>
                      <ArrowRight size={14} />
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* OFFICIAL RESERVATION DOSSIER & INVOICE MODAL                          */}
      {/* ===================================================================== */}
      {activeModalReservation && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Detail Kontrak & Tagihan Reservasi"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in"
          onClick={() => setActiveModalReservation(null)}
        >
          <div
            className="relative w-full max-w-xl bg-[#141416] border border-white/[0.12] rounded-2xl p-6 sm:p-8 shadow-2xl shadow-black/80 space-y-5 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-96 h-36 bg-[radial-gradient(circle,rgba(217,4,41,0.18),transparent_70%)]"
            />

            <div className="flex items-start justify-between gap-4 border-b border-white/[0.08] pb-4 relative z-10">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-widest text-[#D90429] font-bold block mb-1">
                  OFFICIAL RESERVATION CONTRACT &amp; INVOICE
                </span>
                <h3 className="text-xl sm:text-2xl font-bold font-display text-[#F5F5F7] tracking-tight">
                  {activeModalReservation.unitTitle}
                </h3>
                <p className="text-xs font-mono text-[#9DA1AD] mt-0.5">
                  Nomor Booking: <span className="text-[#F5F5F7] font-semibold">{activeModalReservation.code}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveModalReservation(null)}
                className="p-1.5 rounded-lg border border-white/10 text-[#9DA1AD] hover:text-[#F5F5F7] hover:bg-white/[0.04] transition cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Contract Specifications Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 font-mono text-xs">
              <div className="p-3 rounded-xl bg-[#0B0C0E] border border-white/[0.06]">
                <span className="text-[9.5px] uppercase text-[#636773] block">Nomor Plat</span>
                <span className="font-bold text-[#F5F5F7] mt-0.5 block">{activeModalReservation.telemetryPlate}</span>
              </div>
              <div className="p-3 rounded-xl bg-[#0B0C0E] border border-white/[0.06]">
                <span className="text-[9.5px] uppercase text-[#636773] block">Durasi Kontrak</span>
                <span className="font-bold text-[#F5F5F7] mt-0.5 block">{activeModalReservation.duration}</span>
              </div>
              <div className="col-span-2 sm:col-span-1 p-3 rounded-xl bg-[#0B0C0E] border border-white/[0.06]">
                <span className="text-[9.5px] uppercase text-[#636773] block">Status Transaksi</span>
                <span className={`font-bold mt-0.5 block ${
                  activeModalReservation.statusTheme === 'emerald'
                    ? 'text-[#34D399]'
                    : activeModalReservation.statusTheme === 'amber'
                    ? 'text-[#FBBF24]'
                    : 'text-[#9DA1AD]'
                }`}>
                  {activeModalReservation.statusLabel}
                </span>
              </div>
            </div>

            {/* Rental Notes / Special Instruction from DB */}
            {activeModalReservation.remarks && (
              <div className="p-3.5 rounded-xl bg-[#0B0C0E] border border-white/[0.06] space-y-1">
                <span className="text-[10px] font-mono uppercase text-[#636773] block">
                  Catatan Transaksi / Instruksi Reservasi
                </span>
                <p className="text-xs text-[#F5F5F7] font-medium leading-relaxed">
                  {activeModalReservation.remarks}
                </p>
              </div>
            )}

            {/* Financial Ledger Breakdown */}
            <div className="border-t border-white/[0.08] pt-4 space-y-2.5 font-mono text-xs">
              <div className="flex justify-between text-[#9DA1AD]">
                <span>Total Nilai Kontrak ({activeModalReservation.duration})</span>
                <span className="text-[#F5F5F7] font-semibold">
                  {formatIDR(activeModalReservation.totalPrice)}
                </span>
              </div>
              <div className="flex justify-between text-[#34D399]">
                <span>Uang Muka Terbayar (DP 30%)</span>
                <span>{formatIDR(activeModalReservation.dpPaid)}</span>
              </div>
              <div className="flex justify-between text-[#FBBF24]">
                <span>Sisa Pelunasan Tagihan</span>
                <span>{formatIDR(activeModalReservation.balanceDue)}</span>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-between gap-3 pt-3 border-t border-white/[0.08]">
              {activeModalReservation.status === 'pending' ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveReuploadModalReservation(activeModalReservation)
                      setActiveModalReservation(null)
                    }}
                    className="px-3.5 py-2 rounded-xl bg-[#D90429] text-xs font-mono font-bold text-white hover:bg-[#b00320] transition flex items-center gap-1.5 cursor-pointer shadow-md shadow-[#D90429]/20"
                  >
                    <Upload size={14} />
                    <span>Unggah Bukti Baru</span>
                  </button>
                  <button
                    type="button"
                    disabled={isCancelling}
                    onClick={() =>
                      handleCancelReservation(
                        activeModalReservation.rentalId,
                        activeModalReservation.code,
                      )
                    }
                    className="px-3.5 py-2 rounded-xl border border-red-500/30 bg-red-500/10 text-xs font-mono font-bold text-red-400 hover:bg-red-500/20 hover:border-red-500/50 transition flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
                  >
                    <X size={14} />
                    <span>{isCancelling ? 'Membatalkan...' : 'Batalkan'}</span>
                  </button>
                </div>
              ) : (
                <span className="text-[11px] font-mono text-[#636773]">
                  ID Transaksi: #{activeModalReservation.rentalId}
                </span>
              )}

              <button
                type="button"
                onClick={() => setActiveModalReservation(null)}
                className="px-5 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] border border-white/10 text-xs font-mono text-[#F5F5F7] transition cursor-pointer"
              >
                Tutup Dossier
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl border border-white/15 bg-[#141416]/95 text-xs font-mono text-white shadow-2xl backdrop-blur-xl animate-fade-in"
        >
          <span className="h-2 w-2 rounded-full bg-[#D90429] animate-pulse" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* =====================================================================
       * MODAL UNGGAH ULANG BUKTI TRANSFER (SETELAH DITOLAK ADMIN)
       * ===================================================================== */}
      {activeReuploadModalReservation && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/80 p-4 backdrop-blur-md"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !isReuploading) {
              setActiveReuploadModalReservation(null)
              setReuploadFile(null)
            }
          }}
        >
          <div className="relative w-full max-w-lg rounded-3xl border border-white/10 bg-[#141416] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <span className="font-mono text-[10px] uppercase font-bold tracking-widest text-[#D90429]">
                  PERBAIKAN PEMBAYARAN
                </span>
                <h3 className="text-lg font-bold text-[#F5F5F7] font-display">
                  Unggah Ulang Bukti Transfer
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setActiveReuploadModalReservation(null)
                  setReuploadFile(null)
                }}
                className="rounded-full p-2 text-[#9DA1AD] hover:bg-white/10 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            {reuploadError && (
              <div className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-400 font-sans">
                {reuploadError}
              </div>
            )}

            {/* Info Tagihan */}
            <div className="mt-4 rounded-2xl border border-white/10 bg-[#0B0C0E] p-4 font-mono text-xs space-y-2">
              <div className="flex justify-between text-[#9DA1AD]">
                <span>Kode Booking:</span>
                <span className="font-bold text-[#F5F5F7]">{activeReuploadModalReservation.code}</span>
              </div>
              <div className="flex justify-between text-[#9DA1AD]">
                <span>Armada:</span>
                <span className="text-white">{activeReuploadModalReservation.unitTitle}</span>
              </div>
              <div className="flex justify-between border-t border-white/5 pt-2 text-sm font-bold">
                <span className="text-white">Nominal DP 30% Wajib:</span>
                <span className="text-emerald-400 font-telemetry text-base">
                  {formatIDR(activeReuploadModalReservation.dpPaid || (activeReuploadModalReservation.totalPrice * 0.3))}
                </span>
              </div>
            </div>

            {/* Rekening Tujuan */}
            <div className="mt-4">
              <span className="block text-[10px] font-mono uppercase tracking-wider text-[#9DA1AD] mb-1.5">
                Rekening Transfer Resmi KendaraKu
              </span>
              <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                <div className="rounded-xl border border-white/10 bg-[#0B0C0E] p-3">
                  <span className="block font-bold text-white">Bank BCA</span>
                  <span className="text-[#D90429] font-bold mt-0.5 block">7720-9182-33</span>
                  <span className="text-[10px] text-[#9DA1AD]">PT KendaraKu Bali Atelier</span>
                </div>
                <div className="rounded-xl border border-white/10 bg-[#0B0C0E] p-3">
                  <span className="block font-bold text-white">Bank BNI</span>
                  <span className="text-[#D90429] font-bold mt-0.5 block">0829-1029-384</span>
                  <span className="text-[10px] text-[#9DA1AD]">PT KendaraKu Bali Atelier</span>
                </div>
              </div>
            </div>

            {/* Dropzone File */}
            <form onSubmit={handleReuploadSubmit} className="mt-4">
              <label className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed p-5 text-center transition ${
                reuploadFile
                  ? 'border-emerald-500/50 bg-emerald-500/5'
                  : 'border-white/20 bg-[#0B0C0E] hover:border-[#D90429]/60'
              }`}>
                <Upload size={22} className={reuploadFile ? 'text-emerald-400' : 'text-[#D90429]'} />
                <span className="mt-2 text-xs font-bold text-[#F5F5F7]">
                  {reuploadFile ? reuploadFile.name : 'Pilih Berkas Struk Baru'}
                </span>
                <span className="mt-0.5 text-[10px] text-[#9DA1AD]">
                  JPG, PNG, atau PDF · Maksimal 5 MB
                </span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/jpg,application/pdf"
                  onChange={(e) => {
                    const f = e.target.files?.[0] || null
                    setReuploadFile(f)
                    if (f) setReuploadError('')
                  }}
                  className="sr-only"
                />
              </label>

              <div className="mt-6 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setActiveReuploadModalReservation(null)
                    setReuploadFile(null)
                  }}
                  className="rounded-xl border border-white/10 px-4 py-2.5 text-xs font-mono text-[#9DA1AD] hover:bg-white/5 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isReuploading}
                  className="flex items-center gap-1.5 rounded-xl bg-[#D90429] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#b00320] transition disabled:bg-neutral-800 disabled:text-neutral-500 cursor-pointer shadow-lg shadow-[#D90429]/30"
                >
                  {isReuploading ? (
                    <>
                      <Loader2 size={14} className="animate-spin" />
                      <span>Mengirim...</span>
                    </>
                  ) : (
                    <>
                      <Check size={14} />
                      <span>Kirim Bukti Baru</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* BESPOKE KYC VERIFICATION GATE MODAL (TASK-A07 Phase 2)               */}
      {/* Mencegah akses ke Fleet & Direct Booking bagi non-verified           */}
      {/* ===================================================================== */}
      {isKycGateModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="kyc-gate-modal-title"
          aria-describedby="kyc-gate-modal-desc"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in"
          onClick={handleCloseKycGateModal}
        >
          <div
            className="relative w-full max-w-lg rounded-2xl sm:rounded-3xl border border-white/10 bg-[#141416] p-6 sm:p-8 shadow-2xl shadow-black/90 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Ambient Background Aura */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-80 h-32 blur-3xl opacity-30 ${
                kycStatus === 'pending'
                  ? 'bg-amber-500'
                  : kycStatus === 'rejected'
                  ? 'bg-[#D90429]'
                  : 'bg-white/20'
              }`}
            />

            {/* Top Close Button */}
            <button
              type="button"
              onClick={handleCloseKycGateModal}
              aria-label="Tutup Dialog Verifikasi"
              className="absolute top-5 right-5 p-2 rounded-xl text-[#9DA1AD] hover:text-[#F5F5F7] hover:bg-white/[0.06] border border-transparent hover:border-white/10 transition cursor-pointer"
            >
              <X size={18} />
            </button>

            {/* Status-specific Content */}
            <div className="flex flex-col items-center text-center">
              {/* Status Icon */}
              <div
                className={`h-16 w-16 rounded-2xl flex items-center justify-center mb-5 border ${
                  kycStatus === 'pending'
                    ? 'bg-amber-500/10 text-amber-400 border-amber-500/30 shadow-[0_0_24px_rgba(245,158,11,0.2)]'
                    : kycStatus === 'rejected'
                    ? 'bg-red-500/10 text-[#D90429] border-red-500/30 shadow-[0_0_24px_rgba(217,4,41,0.25)]'
                    : 'bg-white/[0.05] text-[#F5F5F7] border-white/15 shadow-[0_0_24px_rgba(255,255,255,0.06)]'
                }`}
              >
                {kycStatus === 'pending' ? (
                  <Clock size={30} className="stroke-[2]" />
                ) : kycStatus === 'rejected' ? (
                  <AlertTriangle size={30} className="stroke-[2]" />
                ) : (
                  <ShieldAlert size={30} className="stroke-[2]" />
                )}
              </div>

              {/* Status Badge */}
              <div className="mb-3">
                {kycStatus === 'pending' ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-mono font-bold tracking-widest bg-amber-500/10 text-amber-400 border border-amber-500/30 uppercase">
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-400 animate-pulse" />
                    MENUNGGU VERIFIKASI KURATOR
                  </span>
                ) : kycStatus === 'rejected' ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-mono font-bold tracking-widest bg-red-500/10 text-[#D90429] border border-red-500/30 uppercase">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#D90429]" />
                    VERIFIKASI DITOLAK
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-mono font-bold tracking-widest bg-white/[0.06] text-[#9DA1AD] border border-white/10 uppercase">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#9DA1AD]" />
                    DOKUMEN BELUM LENGKAP
                  </span>
                )}
              </div>

              {/* Modal Title */}
              <h3
                id="kyc-gate-modal-title"
                className="text-xl sm:text-2xl font-bold font-display text-[#F5F5F7] tracking-tight mb-2.5"
              >
                {kycStatus === 'pending'
                  ? 'Verifikasi Sedang Ditinjau'
                  : kycStatus === 'rejected'
                  ? 'Verifikasi Belum Disetujui'
                  : 'Verifikasi Identitas Diperlukan'}
              </h3>

              {/* Modal Body / Description */}
              <p
                id="kyc-gate-modal-desc"
                className="text-xs sm:text-sm text-[#9DA1AD] leading-relaxed max-w-md mb-5"
              >
                {kycStatus === 'pending'
                  ? 'Dokumen identitas resmi (e-KTP) Anda saat ini sedang diperiksa secara teliti oleh tim kurator KendaraKu Bali Atelier demi kepatuhan hukum dan proteksi bersama.'
                  : kycStatus === 'rejected'
                  ? 'Dokumen e-KTP yang Anda unggah belum memenuhi standar kurasi identitas atelier. Silakan periksa catatan kurator dan perbarui foto e-KTP Anda.'
                  : 'Sesuai regulasi hukum dan standar operasional KendaraKu Bali Atelier, Anda perlu melengkapi dan memverifikasi dokumen e-KTP resmi sebelum dapat menggunakan layanan penyewaan armada eksklusif.'}
              </p>

              {/* Contextual Information Box */}
              {kycStatus === 'pending' && (
                <div className="w-full rounded-xl bg-[#0B0C0E] border border-white/[0.06] p-4 text-left flex items-start gap-3 mb-6">
                  <Clock3 size={18} className="text-amber-400 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <span className="text-[11px] font-mono font-bold text-[#F5F5F7] block">
                      Estimasi Waktu Peninjauan: Maks. 1x24 Jam
                    </span>
                    <p className="text-[11px] font-sans text-[#9DA1AD] leading-relaxed">
                      Kurator kami melakukan verifikasi manual setiap berkas demi menjaga integritas armada. Anda dapat menjelajahi riwayat atau kembali ke dashboard sambil menunggu proses selesai.
                    </p>
                  </div>
                </div>
              )}

              {kycStatus === 'rejected' && (
                <div className="w-full space-y-3 mb-6 text-left">
                  <div className="rounded-xl border border-red-500/20 bg-red-500/[0.06] p-4 space-y-1.5">
                    <span className="text-[10.5px] font-mono uppercase tracking-wider text-red-400 font-semibold block">
                      Catatan Evaluasi Kurator:
                    </span>
                    <p className="text-xs font-mono text-red-300 leading-relaxed">
                      {kycRejectedReason && kycRejectedReason.trim()
                        ? kycRejectedReason.trim()
                        : 'Foto e-KTP buram, terpotong, atau informasi identitas tidak terbaca jelas. Harap unggah foto fisik e-KTP asli dengan pencahayaan memadai.'}
                    </p>
                  </div>
                  <p className="text-[11px] font-sans text-[#9DA1AD] leading-relaxed">
                    Instruksi: Buka menu profil Anda untuk memperbarui dan mengunggah kembali foto fisik e-KTP yang jelas dan terbaca.
                  </p>
                </div>
              )}

              {kycStatus !== 'pending' && kycStatus !== 'rejected' && (
                <div className="w-full rounded-xl bg-[#0B0C0E] border border-white/[0.06] p-4 text-left flex items-start gap-3 mb-6">
                  <FileText size={18} className="text-[#9DA1AD] shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <span className="text-[11px] font-mono font-bold text-[#F5F5F7] block">
                      Persyaratan Legalitas KendaraKu Atelier
                    </span>
                    <p className="text-[11px] font-sans text-[#9DA1AD] leading-relaxed">
                      Lengkapi unggahan foto fisik e-KTP Anda melalui profil. Begitu disetujui kurator, seluruh fitur katalog armada dan reservasi instan akan aktif otomatis.
                    </p>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="w-full flex flex-col-reverse sm:flex-row items-center justify-end gap-3 pt-4 border-t border-white/[0.08]">
                {kycStatus === 'pending' ? (
                  <button
                    type="button"
                    onClick={handleCloseKycGateModal}
                    className="w-full py-2.5 px-6 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] border border-white/10 text-xs font-mono font-bold text-[#F5F5F7] transition cursor-pointer text-center"
                  >
                    Kembali ke Ikhtisar
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={handleCloseKycGateModal}
                      className="w-full sm:w-auto py-2.5 px-5 rounded-xl border border-white/10 hover:border-white/20 text-xs font-mono text-[#9DA1AD] hover:text-[#F5F5F7] transition cursor-pointer text-center"
                    >
                      Kembali ke Ikhtisar
                    </button>
                    <button
                      type="button"
                      onClick={handleNavigateToProfile}
                      title="Buka Seksi Profil Saya & Dokumen Legalitas"
                      className="w-full sm:w-auto flex items-center justify-center gap-2 py-2.5 px-6 rounded-xl bg-[#D90429] hover:bg-[#b00320] text-xs font-mono font-bold text-white shadow-[0_0_16px_rgba(217,4,41,0.35)] transition cursor-pointer text-center"
                    >
                      <span>Ke Profil</span>
                      <ArrowRight size={14} />
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
