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

import { useState, useMemo, useEffect, useRef, useCallback } from 'react'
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
  AlertCircle,
  KeyRound,
} from 'lucide-react'
import api from '../api/axios'

// Master Formatter Rupiah Standar Monospace
const toFiniteNumber = (value) => {
  if (value === null || value === undefined || (typeof value === 'string' && !value.trim())) {
    return null
  }
  const parsedValue = Number(value)
  return Number.isFinite(parsedValue) ? parsedValue : null
}

const formatIDR = (val) => {
  const amount = toFiniteNumber(val)
  return amount === null ? '—' : `Rp ${new Intl.NumberFormat('id-ID').format(amount)}`
}

const getDpPaymentStatusLabel = (status) => {
  if (status === 'pending') return 'Bukti DP menunggu verifikasi'
  if (status === 'verified') return 'DP terverifikasi'
  if (status === 'rejected') return 'Bukti DP ditolak'
  return 'Status DP tidak tersedia'
}

const getFleetAvailabilityLabel = (status) => {
  if (status === 'available') return 'TERSEDIA'
  if (status === 'rented') return 'DIRESERVASI'
  if (status === 'maintenance') return 'PERAWATAN'
  return 'STATUS TIDAK TERSEDIA'
}

const isRentalReference = (rental) =>
  Boolean(rental && (rental.id !== null && rental.id !== undefined || rental.booking_code))

const rentalMatchesReference = (rental, reference) =>
  Boolean(
    rental &&
      reference &&
      ((reference.id !== null &&
        reference.id !== undefined &&
        String(rental.id) === String(reference.id)) ||
        (reference.booking_code && rental.booking_code === reference.booking_code)),
  )

const FleetVehicleImage = ({ src, alt, imageClassName = '' }) => {
  const [failedSrc, setFailedSrc] = useState(null)
  const hasImage = typeof src === 'string' && src.trim() !== '' && failedSrc !== src

  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#0B0C0E]">
      {hasImage ? (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          onError={() => setFailedSrc(src)}
          className={`absolute inset-0 h-full w-full object-cover ${imageClassName}`}
        />
      ) : (
        <div
          role="img"
          aria-label={`${alt || 'Kendaraan'}: foto tidak tersedia`}
          className="flex flex-col items-center gap-2 px-4 text-center text-[#9DA1AD]"
        >
          <CarFront size={24} aria-hidden="true" />
          <span className="text-[10px] font-mono">Foto kendaraan tidak tersedia</span>
        </div>
      )}
    </div>
  )
}

// Opsi filter "Semua" tetap tersedia meskipun API kategori belum dapat dimuat.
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
    id: 'mandiri',
    name: 'Bank Mandiri',
    accountNumber: '142-00-9921-8812',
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
    id: 'qris',
    name: 'QRIS KendaraKu',
    accountNumber: 'NMID: ID1020039281728',
    accountHolder: 'Scan QRIS Dinamis KendaraKu',
    isOfficialVerified: true,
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
  const [fleetError, setFleetError] = useState('')
  const [fleetCategoryError, setFleetCategoryError] = useState('')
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

  // Helper PII Defense: Masking 8 digit tengah NIK (e.g. 5103********0001)
  const maskNik = (nik) => {
    if (!nik || typeof nik !== 'string') return 'Belum terdaftar'
    const clean = nik.trim()
    if (clean.length < 8) return clean
    return `${clean.slice(0, 4)}********${clean.slice(-4)}`
  }

  // State Formulir Kredensial Akun (TASK-A08 Tahap 2)
  const [credName, setCredName] = useState('')
  const [credPhone, setCredPhone] = useState('')
  const [credEmail, setCredEmail] = useState('')
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [isChangingPassword, setIsChangingPassword] = useState(false)
  const [isSavingCredentials, setIsSavingCredentials] = useState(false)
  const [credError, setCredError] = useState('')

  // ─────────────────────────────────────────────────────────────────────────
  // State Formulir Upload SIM A & SIM C — TASK-A08 Tahap 3
  // Setiap SIM memiliki state terisolasi agar upload SIM A tidak mengganggu SIM C
  // ─────────────────────────────────────────────────────────────────────────
  const [simANumber, setSimANumber] = useState('')
  const [simAFile, setSimAFile] = useState(null)
  const [simAPreview, setSimAPreview] = useState(null)
  const [simAError, setSimAError] = useState('')
  const [isUploadingSimA, setIsUploadingSimA] = useState(false)

  // Cleanup Object URL Preview SIM A
  useEffect(() => {
    return () => {
      if (simAPreview) URL.revokeObjectURL(simAPreview)
    }
  }, [simAPreview])

  const [simCNumber, setSimCNumber] = useState('')
  const [simCFile, setSimCFile] = useState(null)
  const [simCPreview, setSimCPreview] = useState(null)
  const [simCError, setSimCError] = useState('')
  const [isUploadingSimC, setIsUploadingSimC] = useState(false)

  // Cleanup Object URL Preview SIM C
  useEffect(() => {
    return () => {
      if (simCPreview) URL.revokeObjectURL(simCPreview)
    }
  }, [simCPreview])

  // Sinkronisasi Data Kredensial & Nomor SIM Saat Data Profil Dimuat
  useEffect(() => {
    if (profileData) {
      setCredName(profileData.name || '')
      setCredPhone(profileData.phone || '')
      setCredEmail(profileData.email || '')
      if (profileData.sim_a_number) {
        setSimANumber((prev) => prev || profileData.sim_a_number)
      }
      if (profileData.sim_c_number) {
        setSimCNumber((prev) => prev || profileData.sim_c_number)
      }
    } else if (activeUser) {
      setCredName(activeUser.name || '')
      setCredPhone(activeUser.phone || '')
      setCredEmail(activeUser.email || '')
      if (activeUser.sim_a_number) {
        setSimANumber((prev) => prev || activeUser.sim_a_number)
      }
      if (activeUser.sim_c_number) {
        setSimCNumber((prev) => prev || activeUser.sim_c_number)
      }
    }
  }, [profileData, activeUser])

  // State Unggah Berkas e-KTP (TASK-A08 Tahap 2)
  const [ktpFile, setKtpFile] = useState(null)
  const [ktpPreview, setKtpPreview] = useState(null)
  const [ktpError, setKtpError] = useState('')
  const [isUploadingKtp, setIsUploadingKtp] = useState(false)

  // Cleanup Object URL Pratinjau KTP
  useEffect(() => {
    return () => {
      if (ktpPreview) {
        URL.revokeObjectURL(ktpPreview)
      }
    }
  }, [ktpPreview])

  // Validasi Berkas Foto Fisik e-KTP (.jpg/.jpeg maks 5MB)
  const validateAndSetKtpFile = (file) => {
    setKtpError('')
    if (!file) return

    const validExts = ['jpg', 'jpeg']
    const ext = file.name.split('.').pop()?.toLowerCase()
    const isJpgMime = file.type === 'image/jpeg' || file.type === 'image/jpg'
    const isJpgExt = validExts.includes(ext)

    if (!isJpgMime && !isJpgExt) {
      setKtpError('Format berkas tidak sah. Sistem hanya menerima foto dalam format .JPG atau .JPEG.')
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setKtpError('Ukuran berkas terlalu besar. Batas maksimum ukuran foto e-KTP adalah 5 MB.')
      return
    }

    if (ktpPreview) {
      URL.revokeObjectURL(ktpPreview)
    }
    setKtpFile(file)
    setKtpPreview(URL.createObjectURL(file))
  }

  const handleRemoveKtpSelection = () => {
    if (ktpPreview) {
      URL.revokeObjectURL(ktpPreview)
    }
    setKtpFile(null)
    setKtpPreview(null)
    setKtpError('')
  }

  // ─────────────────────────────────────────────────────────────────────────
  // Validasi berkas foto SIM (JPG/JPEG/PNG, maks 5 MB)
  // Backend menerima: mimes:jpg,jpeg,png | max:5120 KB
  // ─────────────────────────────────────────────────────────────────────────
  const validateAndSetSimFile = (file, setFile, setPreview, setError, currentPreview) => {
    setError('')
    if (!file) return

    const ext = file.name.split('.').pop()?.toLowerCase()
    const validExts = ['jpg', 'jpeg', 'png']
    const validMimes = ['image/jpeg', 'image/jpg', 'image/png']
    const isValidExt = validExts.includes(ext)
    const isValidMime = validMimes.includes(file.type)

    if (!isValidExt && !isValidMime) {
      setError('Format berkas tidak sah. Sistem hanya menerima foto .JPG, .JPEG, atau .PNG.')
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('Ukuran berkas terlalu besar. Batas maksimum foto lisensi adalah 5 MB.')
      return
    }

    if (currentPreview) URL.revokeObjectURL(currentPreview)
    setFile(file)
    setPreview(URL.createObjectURL(file))
  }

  // Hapus pilihan berkas SIM yang sudah dipilih
  const handleRemoveSimASelection = () => {
    if (simAPreview) URL.revokeObjectURL(simAPreview)
    setSimAFile(null)
    setSimAPreview(null)
    setSimAError('')
  }

  const handleRemoveSimCSelection = () => {
    if (simCPreview) URL.revokeObjectURL(simCPreview)
    setSimCFile(null)
    setSimCPreview(null)
    setSimCError('')
  }

  // Kalender Dinamis
  const [calendarMonth, setCalendarMonth] = useState(() => new Date().getMonth())
  const [calendarYear, setCalendarYear] = useState(() => new Date().getFullYear())

  // Modal, Action, & Toast States
  const [activeModalReservation, setActiveModalReservation] = useState(null)
  const [isCancelling, setIsCancelling] = useState(false)
  const [confirmCancelModalReservation, setConfirmCancelModalReservation] = useState(null)
  const [cancelError, setCancelError] = useState('')
  const [toastMessage, setToastMessage] = useState('')
  const [bookingRefreshNotice, setBookingRefreshNotice] = useState(null)
  const [isRefreshingLedger, setIsRefreshingLedger] = useState(false)
  const [ledgerRefreshError, setLedgerRefreshError] = useState('')
  const [hasLoadedLedger, setHasLoadedLedger] = useState(false)

  // State Modal Unggah Ulang Bukti Pembayaran
  const [activeReuploadModalReservation, setActiveReuploadModalReservation] = useState(null)
  const [reuploadFile, setReuploadFile] = useState(null)
  const [reuploadError, setReuploadError] = useState('')
  const [reuploadSuccess, setReuploadSuccess] = useState('')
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
  const [directBookingFilePreview, setDirectBookingFilePreview] = useState(null)
  const [directBookingError, setDirectBookingError] = useState('')
  const [isSubmittingDirectBooking, setIsSubmittingDirectBooking] = useState(false)
  const directBookingStartDateRef = useRef(null)
  const directBookingDialogRef = useRef(null)
  const directBookingTriggerRef = useRef(null)
  const directBookingProofInputRef = useRef(null)
  const ledgerHeadingRef = useRef(null)
  const directBookingSubmitLockRef = useRef(false)
  const reuploadSubmitLockRef = useRef(false)
  const cancelDialogRef = useRef(null)
  const cancelBackButtonRef = useRef(null)
  const cancelReturnFocusRef = useRef(null)
  const cancelDialogWasOpenRef = useRef(false)
  const cancelSubmitLockRef = useRef(false)
  const ledgerRequestSequenceRef = useRef(0)
  const pendingLedgerExpectationRef = useRef(null)
  const pendingLedgerStatusExpectationRef = useRef(null)

  // Aksesibilitas Modal Pembatalan: fokus awal, perangkap Tab, Escape, dan fokus kembali.
  useEffect(() => {
    if (!confirmCancelModalReservation) {
      if (cancelDialogWasOpenRef.current) {
        cancelDialogWasOpenRef.current = false
        const returnTarget = cancelReturnFocusRef.current
        requestAnimationFrame(() => {
          if (returnTarget?.isConnected) {
            returnTarget.focus()
          } else {
            ledgerHeadingRef.current?.focus()
          }
        })
      }
      return
    }

    cancelDialogWasOpenRef.current = true
    const focusFrame = requestAnimationFrame(() => cancelBackButtonRef.current?.focus())
    const handleCancelDialogKeyDown = (event) => {
      const dialog = cancelDialogRef.current
      if (!dialog) return

      if (event.key === 'Escape') {
        event.preventDefault()
        if (!cancelSubmitLockRef.current) {
          setConfirmCancelModalReservation(null)
          setCancelError('')
        }
        return
      }

      if (event.key !== 'Tab') return

      const focusableElements = Array.from(
        dialog.querySelectorAll(
          'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((element) => element.getClientRects().length > 0)
      const firstElement = focusableElements[0]
      const lastElement = focusableElements[focusableElements.length - 1]

      if (!firstElement) {
        event.preventDefault()
        dialog.focus()
      } else if (
        event.shiftKey &&
        (document.activeElement === firstElement ||
          document.activeElement === dialog ||
          !dialog.contains(document.activeElement))
      ) {
        event.preventDefault()
        lastElement.focus()
      } else if (
        !event.shiftKey &&
        (document.activeElement === lastElement ||
          document.activeElement === dialog ||
          !dialog.contains(document.activeElement))
      ) {
        event.preventDefault()
        firstElement.focus()
      }
    }

    document.addEventListener('keydown', handleCancelDialogKeyDown)
    return () => {
      cancelAnimationFrame(focusFrame)
      document.removeEventListener('keydown', handleCancelDialogKeyDown)
    }
  }, [confirmCancelModalReservation])

  // Web Quality: Bersihkan memory leak object URL bukti transfer saat komponen unmount
  useEffect(() => {
    return () => {
      if (directBookingFilePreview) {
        URL.revokeObjectURL(directBookingFilePreview)
      }
    }
  }, [directBookingFilePreview])

  useEffect(() => {
    if (directBookingVehicle) {
      directBookingStartDateRef.current?.focus()
    } else if (activeNav === 'ledger' && !selectedFleetModal) {
      ledgerHeadingRef.current?.focus()
    } else {
      directBookingTriggerRef.current?.focus()
    }
  }, [activeNav, directBookingVehicle, selectedFleetModal])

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
  const fetchFleetCatalog = async () => {
    setIsLoadingFleet(true)
    setFleetError('')
    setFleetCategoryError('')

    try {
      const [categoriesRes, vehiclesRes] = await Promise.allSettled([
        api.get('/categories'),
        api.get('/vehicles', { params: { all: 'true' } }),
      ])

      if (categoriesRes.status === 'fulfilled' && Array.isArray(categoriesRes.value.data)) {
        const categoryPayload = categoriesRes.value.data
        const validCategories = categoryPayload.filter(
          (category) =>
            category &&
            typeof category === 'object' &&
            category.id !== null &&
            category.id !== undefined &&
            typeof category.name === 'string' &&
            category.name.trim() !== '',
        )

        setFleetCategories([
          ...FALLBACK_CATEGORIES,
          ...validCategories.map((category) => {
            const id = String(category.id)
            const slug =
              typeof category.slug === 'string' && category.slug.trim()
                ? category.slug.trim()
                : id
            return { id, name: category.name.trim(), slug }
          }),
        ])

        if (validCategories.length !== categoryPayload.length) {
          setFleetCategoryError('Sebagian data kategori dari server tidak lengkap.')
        }
      } else {
        setFleetCategories(FALLBACK_CATEGORIES)
        setFleetCategoryError(
          categoriesRes.status === 'rejected'
            ? 'Kategori armada gagal dimuat. Anda masih dapat melihat semua unit.'
            : 'Respons kategori dari server tidak valid.',
        )
      }

      if (vehiclesRes.status !== 'fulfilled' || !Array.isArray(vehiclesRes.value.data)) {
        setFleetVehicles([])
        setFleetError(
          vehiclesRes.status === 'rejected'
            ? 'Katalog armada gagal dimuat. Periksa koneksi lalu coba lagi.'
            : 'Respons katalog armada dari server tidak valid.',
        )
        return
      }

      const vehiclePayload = vehiclesRes.value.data
      const validVehicleRows = vehiclePayload.filter(
        (vehicle) =>
          vehicle &&
          typeof vehicle === 'object' &&
          vehicle.id !== null &&
          vehicle.id !== undefined &&
          String(vehicle.id).trim() !== '' &&
          typeof vehicle.name === 'string' &&
          vehicle.name.trim() !== '',
      )
      const vehicles = validVehicleRows.map((vehicle) => {
        const category =
          vehicle.category && typeof vehicle.category === 'object' ? vehicle.category : {}
        const dailyRateValue =
          vehicle.daily_rate !== null && vehicle.daily_rate !== undefined && vehicle.daily_rate !== ''
            ? Number(vehicle.daily_rate)
            : NaN
        const dailyRate =
          Number.isFinite(dailyRateValue) && dailyRateValue > 0 ? dailyRateValue : null
        const rawStatus =
          typeof vehicle.status === 'string' ? vehicle.status.trim().toLowerCase() : ''
        const status = ['available', 'rented', 'maintenance'].includes(rawStatus)
          ? rawStatus
          : null

        return {
          id: vehicle.id,
          name: vehicle.name.trim(),
          category:
            typeof category.name === 'string' && category.name.trim()
              ? category.name.trim()
              : 'Kategori tidak tersedia',
          categorySlug:
            typeof category.slug === 'string' && category.slug.trim()
              ? category.slug.trim()
              : category.id !== null && category.id !== undefined
                ? String(category.id)
                : '',
          categoryId:
            category.id !== null && category.id !== undefined ? String(category.id) : '',
          brand:
            typeof vehicle.brand === 'string' && vehicle.brand.trim()
              ? vehicle.brand.trim()
              : '',
          license_plate:
            typeof vehicle.license_plate === 'string' ? vehicle.license_plate.trim() : '',
          daily_rate: dailyRate,
          status,
          canReserve: status === 'available' && dailyRate !== null,
          image_url:
            typeof vehicle.image_url === 'string' && vehicle.image_url.trim()
              ? vehicle.image_url.trim()
              : null,
          description:
            (typeof vehicle.description === 'string' && vehicle.description.trim()) ||
            (typeof category.description === 'string' && category.description.trim()) ||
            '',
        }
      })
      setFleetVehicles(vehicles)

      const warnings = []
      if (validVehicleRows.length !== vehiclePayload.length) {
        warnings.push('Sebagian data kendaraan dari server tidak dapat ditampilkan.')
      }
      if (
        vehicles.some(
          (vehicle) =>
            !vehicle.categorySlug || vehicle.daily_rate === null || vehicle.status === null,
        )
      ) {
        warnings.push(
          'Sebagian informasi unit belum lengkap; reservasi dinonaktifkan untuk unit tersebut.',
        )
      }
      setFleetError(warnings.join(' '))
    } catch (error) {
      console.warn('Gagal memproses data katalog armada:', error?.message)
      setFleetCategories(FALLBACK_CATEGORIES)
      setFleetVehicles([])
      setFleetCategoryError('Kategori armada tidak dapat diproses.')
      setFleetError('Katalog armada gagal dimuat. Periksa koneksi lalu coba lagi.')
    } finally {
      setIsLoadingFleet(false)
    }
  }

  const fetchAllDashboardData = async ({
    expectedRental = pendingLedgerExpectationRef.current,
  } = {}) => {
    const requestId = ++ledgerRequestSequenceRef.current
    let rentalsForRefresh = null
    if (isRentalReference(expectedRental)) {
      pendingLedgerExpectationRef.current = expectedRental
    }

    setIsLoadingRentals(true)
    setLedgerRefreshError('')

    try {
      const [rentalsRes, , profileRes] = await Promise.allSettled([
        api.get('/rentals'),
        fetchFleetCatalog(),
        api.get('/profile'),
      ])

      if (requestId !== ledgerRequestSequenceRef.current) return null

      // 1. Sinkronisasi Profil & KYC dari GET /api/profile (TASK-A07 & TASK-A08)
      // Terisolasi agar kegagalan Ledger tidak mengubah status profil.
      if (profileRes.status === 'fulfilled') {
        try {
          const userData = profileRes.value?.data?.user
          if (userData) {
            setProfileData(userData)
            const rawStatus =
              typeof userData.kyc_status === 'string' ? userData.kyc_status.toLowerCase() : ''
            const normalized =
              rawStatus === 'verified'
                ? 'verified'
                : rawStatus === 'pending'
                  ? 'pending'
                  : rawStatus === 'rejected'
                    ? 'rejected'
                    : 'unverified'
            setKycStatus(normalized)
            setKycRejectedReason(userData.kyc_rejected_reason ?? '')
          }
        } catch {
          setKycStatus('unverified')
          setKycRejectedReason('')
        }
      } else {
        setKycStatus('unverified')
        setKycRejectedReason('')
      }
      setIsLoadingProfile(false)

      // 2. Parsing Data Reservasi Sewa
      if (rentalsRes.status !== 'fulfilled') {
        setIsBackendConnected(false)
        setLedgerRefreshError(
          'Ledger gagal diperbarui. Data terakhir yang berhasil dimuat tetap ditampilkan.',
        )
        return null
      }

      if (!Array.isArray(rentalsRes.value.data)) {
        setIsBackendConnected(false)
        setLedgerRefreshError(
          'Respons Ledger dari server tidak valid. Data terakhir yang berhasil dimuat tetap ditampilkan.',
        )
        return null
      }

      const rentalData = rentalsRes.value.data
      const hasValidRentalShape = rentalData.every(
        (rental) =>
          rental &&
          typeof rental === 'object' &&
          rental.id !== null &&
          rental.id !== undefined &&
          typeof rental.status === 'string' &&
          Array.isArray(rental.items) &&
          rental.items.length > 0 &&
          rental.items.every((item) => item && typeof item === 'object') &&
          Array.isArray(rental.payments),
      )

      if (!hasValidRentalShape) {
        setIsBackendConnected(false)
        setLedgerRefreshError(
          'Data Ledger dari server belum lengkap. Data terakhir yang berhasil dimuat tetap ditampilkan.',
        )
        return null
      }

      if (
        isRentalReference(expectedRental) &&
        !rentalData.some((rental) => rentalMatchesReference(rental, expectedRental))
      ) {
        setIsBackendConnected(true)
        setLedgerRefreshError(
          'Transaksi belum muncul pada respons Ledger. Data terakhir yang berhasil dimuat tetap ditampilkan.',
        )
        return null
      }

      setIsBackendConnected(true)

          const transformed = []
          if (rentalData.length > 0) {
            rentalData.forEach((rental) => {
              if (!rental || typeof rental !== 'object') return

              const dpPayment = Array.isArray(rental?.payments)
                ? rental.payments.find((payment) => payment?.payment_type === 'dp')
                : null
              const rawDpPaymentStatus =
                typeof dpPayment?.status === 'string' ? dpPayment.status.toLowerCase() : null
              const rentalStatus =
                typeof rental?.status === 'string' ? rental.status.toLowerCase() : null
              const dpPaymentStatus = ['pending', 'verified', 'rejected'].includes(
                rawDpPaymentStatus,
              )
                ? rawDpPaymentStatus
                : null
              const rentalNotes = typeof rental?.notes === 'string' ? rental.notes : ''
              const rejectionReason =
                dpPaymentStatus === 'rejected'
                  ? (typeof dpPayment?.notes === 'string' && dpPayment.notes.trim()) ||
                    rentalNotes.match(/Bukti bayar ditolak:\s*([^|]+)/i)?.[1]?.trim() ||
                    null
                  : null
              const dpPaymentAmount = toFiniteNumber(dpPayment?.amount)
              const verifiedDp =
                dpPaymentStatus === 'verified'
                  ? dpPaymentAmount
                  : null

              const totalRentalPrice = toFiniteNumber(rental.grand_total)
              const balanceDue =
                totalRentalPrice !== null && verifiedDp !== null
                  ? Math.max(0, totalRentalPrice - verifiedDp)
                  : null
              const awaitingCancellationConfirmation =
                pendingLedgerStatusExpectationRef.current?.status === 'cancelled' &&
                rentalMatchesReference(
                  rental,
                  pendingLedgerStatusExpectationRef.current.rental,
                )

              if (rental.items && rental.items.length > 0) {
                rental.items.forEach((item, itemIdx) => {
                  if (!item || typeof item !== 'object') return

                  const v = item.vehicle || {}
                  const isItemActive = rentalStatus === 'active'
                  const isItemCompleted = rentalStatus === 'completed'
                  const isItemCancelled = rentalStatus === 'cancelled'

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
                      rentalStatus === 'completed'
                        ? 'Kontrak sewa telah selesai'
                        : rentalStatus === 'returned'
                        ? 'Kendaraan telah dikembalikan'
                        : rentalStatus === 'cancelled'
                        ? 'Reservasi telah dibatalkan'
                        : rentalStatus === 'pending' && dpPaymentStatus === 'rejected'
                        ? 'Bukti DP ditolak. Silakan unggah ulang bukti pembayaran.'
                        : rentalStatus === 'pending' && dpPaymentStatus === 'pending'
                        ? 'Menunggu verifikasi bukti transfer DP 30%'
                        : rentalStatus === 'pending'
                        ? 'Status bukti pembayaran belum tersedia'
                        : endDateStr
                        ? `Masa sewa aktif hingga ${endDateStr}`
                        : 'Reservasi Terkonfirmasi',
                    status: isItemActive
                      ? 'berlangsung'
                      : isItemCompleted
                      ? 'selesai'
                      : isItemCancelled
                      ? 'cancelled'
                      : rentalStatus === 'pending'
                      ? 'pending'
                      : null,
                    rawStatus: rentalStatus,
                    statusLabel:
                      rentalStatus === 'active'
                        ? 'SEDANG AKTIF'
                        : rentalStatus === 'completed'
                        ? 'SELESAI'
                        : rentalStatus === 'returned'
                        ? 'MENUNGGU PENYELESAIAN'
                        : rentalStatus === 'cancelled'
                        ? 'DIBATALKAN'
                        : rentalStatus === 'pending'
                        ? 'RESERVASI PENDING'
                        : rentalStatus === 'approved' || rentalStatus === 'booked'
                        ? 'RESERVASI DISETUJUI'
                        : 'STATUS RESERVASI TIDAK TERSEDIA',
                    statusTheme: isItemActive
                      ? 'emerald'
                      : rentalStatus === 'pending'
                      ? 'amber'
                      : 'gray',
                    canCancel:
                      rentalStatus === 'pending' &&
                      !awaitingCancellationConfirmation &&
                      Number.isInteger(Number(rental.id)) &&
                      Number(rental.id) > 0,
                    remarks: rentalNotes || 'Reservasi resmi terdaftar dalam sistem',
                    rejectionReason,
                    dailyRate: toFiniteNumber(v.daily_rate),
                    totalPrice: totalRentalPrice,
                    dpAmount: dpPaymentAmount,
                    dpPaymentStatus,
                    dpPaid: verifiedDp,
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
          setHasLoadedLedger(true)
          rentalsForRefresh = rentalData
          if (isRentalReference(expectedRental)) {
            pendingLedgerExpectationRef.current = null
          }

          if (activeModalReservation) {
            const refreshedModalReservation = transformed.find(
              (reservation) => reservation.id === activeModalReservation.id,
            )
            if (refreshedModalReservation) {
              setActiveModalReservation(refreshedModalReservation)
            }
          }
      } catch (err) {
        if (requestId === ledgerRequestSequenceRef.current) {
          console.warn('Gagal memuat data dashboard:', err?.message)
          setIsBackendConnected(false)
          setLedgerRefreshError(
            'Ledger gagal diperbarui. Data terakhir yang berhasil dimuat tetap ditampilkan.',
          )
        }
      } finally {
        if (requestId === ledgerRequestSequenceRef.current) {
          setIsLoadingRentals(false)
        }
      }
      return rentalsForRefresh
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
    if (!hasLoadedLedger) return null
    if (reservations.some((reservation) => reservation.totalPrice === null)) return null
    return reservations.reduce((sum, reservation) => sum + reservation.totalPrice, 0)
  }, [hasLoadedLedger, reservations])

  const totalDpVerified = useMemo(() => {
    if (!hasLoadedLedger) return null
    if (
      reservations.some(
        (reservation) =>
          reservation.dpPaymentStatus === null ||
          (reservation.dpPaymentStatus === 'verified' && reservation.dpPaid === null),
      )
    ) {
      return null
    }

    return reservations.reduce(
      (sum, reservation) =>
        sum +
        (reservation.dpPaymentStatus === 'verified' ? reservation.dpPaid : 0),
      0,
    )
  }, [hasLoadedLedger, reservations])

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

  /* Handler Simpan Pembaruan Kredensial Akun (TASK-A08 Tahap 2)
   * Fungsi: Mengirim data kontak dan kata sandi baru ke PUT /api/profile.
   * Tujuan: Memperbarui profil pelanggan dan pergantian password aman.
   * Logika:
   *   1. Validasi input client-side (nama, email, telepon, dan kesesuaian password jika diisi).
   *   2. Bentuk payload: sertakan name, phone, email.
   *   3. Hanya sertakan current_password, password, password_confirmation jika newPassword diisi.
   *   4. Panggil api.put('/profile', payload).
   *   5. Perbarui profileData, reset input password, dan sinkronkan localStorage.
   */
  const handleUpdateCredentials = async (e) => {
    e.preventDefault()
    setCredError('')

    if (!credName.trim()) {
      setCredError('Nama lengkap wajib diisi.')
      return
    }
    if (!credPhone.trim()) {
      setCredError('Nomor telepon/WhatsApp wajib diisi.')
      return
    }
    if (!credEmail.trim()) {
      setCredError('Alamat email resmi wajib diisi.')
      return
    }

    if (isChangingPassword || newPassword) {
      if (!currentPassword) {
        setCredError('Kata sandi saat ini wajib diisi untuk verifikasi keamanan pergantian password.')
        return
      }
      if (newPassword.length < 8) {
        setCredError('Kata sandi baru minimal 8 karakter.')
        return
      }
      if (newPassword !== confirmPassword) {
        setCredError('Konfirmasi kata sandi baru tidak cocok.')
        return
      }
    }

    setIsSavingCredentials(true)
    try {
      const payload = {
        name: credName.trim(),
        phone: credPhone.trim(),
        email: credEmail.trim(),
      }

      if ((isChangingPassword || newPassword) && newPassword) {
        payload.current_password = currentPassword
        payload.password = newPassword
        payload.password_confirmation = confirmPassword
      }

      const res = await api.put('/profile', payload)
      const updatedUser = res.data?.user

      if (updatedUser) {
        setProfileData((prev) => ({
          ...(prev || {}),
          ...updatedUser,
        }))

        // Sinkronkan localStorage kendaraku_user jika sesi aktif menggunakannya
        try {
          const saved = localStorage.getItem('kendaraku_user')
          if (saved) {
            const parsed = JSON.parse(saved)
            parsed.name = updatedUser.name
            parsed.phone = updatedUser.phone
            parsed.email = updatedUser.email
            localStorage.setItem('kendaraku_user', JSON.stringify(parsed))
          }
        } catch {
          // ignore error
        }
      }

      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
      setIsChangingPassword(false)
      showToast(res.data?.message || 'Profil akun berhasil diperbarui.')
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        (err.response?.data?.errors
          ? Object.values(err.response.data.errors).flat()[0]
          : null) ||
        'Gagal memperbarui profil. Silakan periksa kembali data Anda.'
      setCredError(msg)
      showToast(msg)
    } finally {
      setIsSavingCredentials(false)
    }
  }

  /* Handler Unggah Berkas e-KTP (TASK-A08 Tahap 2)
   * Fungsi: Mengirimkan berkas multipart ktp_photo ke POST /api/profile/upload-ktp.
   * Tujuan: Mengajukan atau mengunggah ulang dokumen e-KTP untuk kurasi admin.
   * Logika:
   *   1. Tolak jika akun telah verified (guard client & backend).
   *   2. Validasi keberadaan ktpFile.
   *   3. Bentuk FormData dan lampirkan ktp_photo.
   *   4. Panggil api.post('/profile/upload-ktp', formData).
   *   5. Update profileData & kycStatus ke 'pending', bersihkan ktpFile/preview.
   */
  const handleUploadKtp = async (e) => {
    e.preventDefault()
    if (kycStatus === 'verified') {
      showToast('Dokumen e-KTP Anda telah terverifikasi resmi dan terkunci.')
      return
    }
    if (!ktpFile) {
      setKtpError('Silakan pilih berkas foto fisik e-KTP terlebih dahulu.')
      return
    }

    setIsUploadingKtp(true)
    setKtpError('')
    try {
      const formData = new FormData()
      formData.append('ktp_photo', ktpFile)

      const res = await api.post('/profile/upload-ktp', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      })

      // Re-fetch profil lengkap — backend hanya mengembalikan partial user object
      // (id, name, kyc_status, ktp_photo_url). Re-fetch memastikan
      // sim_a_*, sim_c_*, clearance, dsb. tidak tertimpa nilai undefined.
      try {
        const profileRes = await api.get('/profile')
        const freshUser = profileRes.data?.user
        if (freshUser) {
          setProfileData(freshUser)
          const rawStatus =
            typeof freshUser.kyc_status === 'string'
              ? freshUser.kyc_status.toLowerCase()
              : ''
          const normalized =
            rawStatus === 'verified'
              ? 'verified'
              : rawStatus === 'pending'
                ? 'pending'
                : rawStatus === 'rejected'
                  ? 'rejected'
                  : 'unverified'
          setKycStatus(normalized)
          setKycRejectedReason(freshUser.kyc_rejected_reason ?? '')
        }
      } catch {
        // Fallback: tetapkan status pending berdasarkan keberhasilan upload
        setKycStatus('pending')
        setKycRejectedReason('')
      }

      handleRemoveKtpSelection()
      showToast(res.data?.message || 'Dokumen e-KTP berhasil diunggah. Menunggu peninjauan kurator.')
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        (err.response?.data?.errors
          ? Object.values(err.response.data.errors).flat()[0]
          : null) ||
        'Gagal mengunggah berkas e-KTP. Pastikan format .jpg/.jpeg dan ukuran maks 5 MB.'
      setKtpError(msg)
      showToast(msg)
    } finally {
      setIsUploadingKtp(false)
    }
  }

  /* Handler Upload Lisensi Driver — TASK-A08 Tahap 3
   * Fungsi: Mengirim berkas foto lisensi + nomor SIM ke POST /api/profile/upload-license.
   * Tujuan: Mendaftarkan SIM A atau SIM C secara permanen ke profil pelanggan untuk membuka
   *         clearance penyewaan mobil/motor.
   * Logika:
   *   1. Validasi: nomor SIM dan berkas wajib terisi.
   *   2. Bentuk FormData dengan field: type (sim_a|sim_c), license_number, license_photo.
   *   3. Kirim ke api.post('/profile/upload-license').
   *   4. Re-fetch GET /profile agar clearance, sim_a_*, sim_c_* sinkron dari server.
   *   5. Bersihkan state file/preview setelah sukses.
   *   6. Isolasi state: upload SIM A tidak menyentuh state SIM C, dan sebaliknya.
   */
  const handleUploadLicense = async (e, type) => {
    e.preventDefault()

    const isSimA = type === 'sim_a'
    const licenseNumber = isSimA ? simANumber : simCNumber
    const licenseFile = isSimA ? simAFile : simCFile
    const setError = isSimA ? setSimAError : setSimCError
    const setUploading = isSimA ? setIsUploadingSimA : setIsUploadingSimC
    const clearSelection = isSimA ? handleRemoveSimASelection : handleRemoveSimCSelection
    const label = isSimA ? 'SIM A (Mobil)' : 'SIM C (Sepeda Motor)'

    setError('')

    if (!licenseNumber.trim()) {
      setError(`Nomor ${label} wajib diisi sebelum mengajukan berkas.`)
      return
    }
    if (!licenseFile) {
      setError(`Pilih berkas foto fisik ${label} terlebih dahulu.`)
      return
    }

    setUploading(true)
    try {
      const formData = new FormData()
      formData.append('type', type)
      formData.append('license_number', licenseNumber.trim())
      formData.append('license_photo', licenseFile)

      const res = await api.post('/profile/upload-license', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })

      // Re-fetch profil lengkap — response upload hanya mengembalikan partial user object
      // (id, name, sim_a_*, sim_c_* saja, tanpa clearance / kyc_status).
      // Re-fetch memastikan clearance flags dan seluruh data profil sinkron dari server.
      try {
        const profileRes = await api.get('/profile')
        const freshUser = profileRes.data?.user
        if (freshUser) {
          setProfileData(freshUser)
          const rawStatus =
            typeof freshUser.kyc_status === 'string'
              ? freshUser.kyc_status.toLowerCase()
              : ''
          const normalized =
            rawStatus === 'verified'
              ? 'verified'
              : rawStatus === 'pending'
                ? 'pending'
                : rawStatus === 'rejected'
                  ? 'rejected'
                  : 'unverified'
          setKycStatus(normalized)
          setKycRejectedReason(freshUser.kyc_rejected_reason ?? '')
        }
      } catch {
        // Fallback minimal jika re-fetch gagal (jaringan lemah):
        // perbarui hanya field yang kita tahu dari response upload
        const partialUser = res.data?.user
        if (partialUser) {
          setProfileData((prev) => ({ ...(prev || {}), ...partialUser }))
        }
      }

      clearSelection()
      showToast(res.data?.message || `${label} berhasil didaftarkan ke profil akun Anda.`)
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        (err.response?.data?.errors
          ? Object.values(err.response.data.errors).flat()[0]
          : null) ||
        `Gagal mendaftarkan ${label}. Periksa format berkas dan ukuran (maks 5 MB).`
      setError(msg)
      showToast(msg)
    } finally {
      setUploading(false)
    }
  }

  /* Function handleReuploadSubmit:
   * Mengunggah ulang berkas bukti transfer baru untuk reservasi yang ditolak admin.
   * Memicu endpoint POST /api/rentals/{id}/reupload-payment.
   */
  const openReuploadModal = (reservation) => {
    if (reservation?.status !== 'pending' || reservation.dpPaymentStatus !== 'rejected') return

    setReuploadFile(null)
    setReuploadError('')
    setReuploadSuccess('')
    reuploadSubmitLockRef.current = false
    setActiveReuploadModalReservation(reservation)
    setActiveModalReservation(null)
  }

  const closeReuploadModal = () => {
    if (isReuploading) return

    setActiveReuploadModalReservation(null)
    setReuploadFile(null)
    setReuploadError('')
    setReuploadSuccess('')
    reuploadSubmitLockRef.current = false
  }

  const handleReuploadSubmit = async (e) => {
    e.preventDefault()
    if (
      !activeReuploadModalReservation ||
      activeReuploadModalReservation.status !== 'pending' ||
      activeReuploadModalReservation.dpPaymentStatus !== 'rejected' ||
      reuploadSubmitLockRef.current
    ) {
      return
    }
    setReuploadError('')
    setReuploadSuccess('')

    if (!reuploadFile) {
      setReuploadError('Pilih berkas bukti transfer perbaikan (JPG, PNG, atau PDF).')
      return
    }

    reuploadSubmitLockRef.current = true
    setIsReuploading(true)
    let uploadSucceeded = false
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
      uploadSucceeded = true

      const expectedRental = res.data?.rental || { id: activeReuploadModalReservation.rentalId }
      const refreshedRentals = await fetchAllDashboardData({ expectedRental })
      const refreshedRental = Array.isArray(refreshedRentals)
        ? refreshedRentals.find((rental) =>
            rentalMatchesReference(rental, { id: activeReuploadModalReservation.rentalId }),
          )
        : null
      const refreshedDpStatus = Array.isArray(refreshedRental?.payments)
        ? refreshedRental.payments.find((payment) => payment?.payment_type === 'dp')?.status
        : null

      if (typeof refreshedDpStatus !== 'string' || refreshedDpStatus.toLowerCase() !== 'pending') {
        setReuploadSuccess(
          'Bukti berhasil dikirim, tetapi Ledger belum mengonfirmasi status pembayaran terbaru. Tutup dialog lalu perbarui Ledger.',
        )
        return
      }

      showToast(res.data?.message || 'Bukti pembayaran berhasil diunggah ulang!')
      setActiveReuploadModalReservation(null)
      setReuploadFile(null)
      setReuploadSuccess('')
    } catch (err) {
      if (uploadSucceeded) {
        setReuploadSuccess(
          'Bukti berhasil dikirim, tetapi ledger belum dapat diperbarui. Tutup dialog lalu muat ulang halaman.',
        )
      } else {
        setReuploadError(
          err.response?.data?.message ||
            err.response?.data?.errors?.payment_proof?.[0] ||
            'Gagal mengunggah ulang bukti transfer. Coba lagi beberapa saat.',
        )
      }
    } finally {
      setIsReuploading(false)
      if (!uploadSucceeded) reuploadSubmitLockRef.current = false
    }
  }

  // Membuka dialog pembatalan hanya untuk record backend yang memenuhi status pending.
  const requestCancelReservation = (reservation) => {
    if (reservation?.canCancel !== true) return

    cancelReturnFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null
    setCancelError('')
    setConfirmCancelModalReservation(reservation)
  }

  // Menutup dialog dan menghapus error hanya saat permintaan pembatalan tidak sedang berjalan.
  const closeCancelConfirmation = () => {
    if (cancelSubmitLockRef.current) return
    setConfirmCancelModalReservation(null)
    setCancelError('')
  }

  // Mengirim pembatalan setelah konfirmasi; status ledger hanya diperbarui setelah API berhasil.
  const handleCancelReservation = async () => {
    if (cancelSubmitLockRef.current) return

    const reservation = confirmCancelModalReservation
    if (reservation?.canCancel !== true) {
      setCancelError('Reservasi ini tidak lagi memenuhi syarat pembatalan.')
      return
    }

    cancelSubmitLockRef.current = true
    try {
      setIsCancelling(true)
      cancelDialogRef.current?.focus()
      const res = await api.put(`/rentals/${reservation.rentalId}/cancel`)
      setConfirmCancelModalReservation(null)
      setCancelError('')

      const expectedRental = res.data?.rental || { id: reservation.rentalId }
      pendingLedgerStatusExpectationRef.current = {
        rental: expectedRental,
        status: 'cancelled',
      }
      const refreshedRentals = await fetchAllDashboardData({ expectedRental })
      const refreshedRental = Array.isArray(refreshedRentals)
        ? refreshedRentals.find((rental) => rentalMatchesReference(rental, expectedRental))
        : null

      if (refreshedRental?.status?.toLowerCase() === 'cancelled') {
        pendingLedgerStatusExpectationRef.current = null
        showToast(res.data?.message || `Reservasi #${reservation.code} berhasil dibatalkan.`)
      } else {
        setLedgerRefreshError(
          'Pembatalan berhasil dikirim, tetapi Ledger belum mengonfirmasi status terbaru. Coba perbarui Ledger.',
        )
        showToast('Pembatalan berhasil dikirim, tetapi status Ledger belum diperbarui.')
      }
    } catch (err) {
      const errors = err.response?.data?.errors
      const validationMessage =
        errors && typeof errors === 'object'
          ? Object.values(errors)
              .flat()
              .find((message) => typeof message === 'string')
          : null
      setCancelError(
        err.response?.data?.message ||
          validationMessage ||
          'Gagal membatalkan reservasi. Silakan coba lagi.',
      )
    } finally {
      cancelSubmitLockRef.current = false
      setIsCancelling(false)
    }
  }

  // Format string tanggal besok (YYYY-MM-DD) untuk validasi minimal mulai sewa H+1 (TASK-06)
  const tomorrowStr = useMemo(() => {
    const d = new Date()
    d.setDate(d.getDate() + 1)
    const year = d.getFullYear()
    const month = String(d.getMonth() + 1).padStart(2, '0')
    const day = String(d.getDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
  }, [])

  // Buka In-Dashboard Direct Reservation Modal untuk armada terpilih (TASK-06)
  // KYC Guard (TASK-A07 Phase 2): Tampilkan modal khusus verifikasi identitas jika belum terverifikasi.
  const handleOpenDirectBooking = (vehicle) => {
    if (!vehicle || !vehicle.canReserve) return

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

    if (directBookingFilePreview) {
      URL.revokeObjectURL(directBookingFilePreview)
      setDirectBookingFilePreview(null)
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

  // Tutup Modal Direct Booking & bersihkan preview URL memory
  const handleCloseDirectBooking = useCallback(() => {
    if (isSubmittingDirectBooking) return
    if (directBookingFilePreview) {
      URL.revokeObjectURL(directBookingFilePreview)
      setDirectBookingFilePreview(null)
    }
    setDirectBookingVehicle(null)
    setDirectBookingError('')
  }, [directBookingFilePreview, isSubmittingDirectBooking])

  const handleDirectBookingDialogKeyDown = (e) => {
    if (e.key !== 'Tab') return

    const dialog = directBookingDialogRef.current
    if (!dialog) return

    const focusableElements = dialog.querySelectorAll(
      'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
    )
    const firstElement = focusableElements[0]
    const lastElement = focusableElements[focusableElements.length - 1]

    if (!firstElement) {
      e.preventDefault()
      dialog.focus()
    } else if (e.shiftKey && (document.activeElement === firstElement || document.activeElement === dialog)) {
      e.preventDefault()
      lastElement.focus()
    } else if (!e.shiftKey && (document.activeElement === lastElement || document.activeElement === dialog)) {
      e.preventDefault()
      firstElement.focus()
    }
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

    if (startDate < tomorrowStr) {
      return { days: 0, basePrice: 0, discount: 0, totalPrice: 0, dpAmount: 0, isValid: false, error: 'Tanggal mulai sewa minimal mulai besok (H+1).' }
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
  }, [directBookingVehicle, directBookingForm.startDate, directBookingForm.endDate, tomorrowStr])

  // Handler Perubahan Berkas Bukti Pembayaran (Validasi format JPG/JPEG/PNG/PDF maks 5MB)
  const handleDirectBookingProofChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    const allowedMimes = ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf']
    const hasValidExt = /\.(jpe?g|png|pdf)$/i.test(file.name)
    const isAllowed = allowedMimes.includes(file.type) || hasValidExt

    if (!isAllowed) {
      e.target.value = ''
      setDirectBookingError('Format berkas bukti transfer harus berupa JPG, PNG, atau PDF.')
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      e.target.value = ''
      setDirectBookingError('Ukuran berkas bukti transfer maksimal 5 MB.')
      return
    }

    if (directBookingFilePreview) {
      URL.revokeObjectURL(directBookingFilePreview)
    }

    setDirectBookingError('')
    setDirectBookingForm((prev) => ({
      ...prev,
      paymentProof: file,
    }))

    if (file.type.startsWith('image/')) {
      setDirectBookingFilePreview(URL.createObjectURL(file))
    } else {
      setDirectBookingFilePreview(null)
    }
  }

  // Handler Hapus Berkas Bukti Pembayaran
  const handleRemoveDirectBookingProof = () => {
    if (directBookingFilePreview) {
      URL.revokeObjectURL(directBookingFilePreview)
      setDirectBookingFilePreview(null)
    }
    setDirectBookingForm((prev) => ({
      ...prev,
      paymentProof: null,
    }))
    requestAnimationFrame(() => directBookingProofInputRef.current?.focus())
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

    if (directBookingSubmitLockRef.current) return

    try {
      directBookingSubmitLockRef.current = true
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

      // Bersihkan preview URL dan tutup modal direct booking & modal spesifikasi
      if (directBookingFilePreview) {
        URL.revokeObjectURL(directBookingFilePreview)
        setDirectBookingFilePreview(null)
      }
      setDirectBookingVehicle(null)
      setSelectedFleetModal(null)
      setDirectBookingForm({
        startDate: '',
        endDate: '',
        paymentMethod: 'bca',
        paymentProof: null,
        notes: '',
      })

      // Refresh without mock reservations; keep the server-confirmed response if the ledger fetch misses it.
      const bookingResponse = res?.data || {}
      const createdRental =
        bookingResponse.rental || (isRentalReference(bookingResponse) ? bookingResponse : null)
      const refreshedRentals = await fetchAllDashboardData({
        expectedRental: createdRental || pendingLedgerExpectationRef.current,
      })
      const bookingIsInLedger =
        isRentalReference(createdRental) &&
        Array.isArray(refreshedRentals) &&
        refreshedRentals.some((rental) => rentalMatchesReference(rental, createdRental))

      setBookingRefreshNotice(bookingIsInLedger ? null : bookingResponse)
      showToast(
        bookingIsInLedger
          ? `Reservasi #${createdRental.booking_code || createdRental.id} berhasil dibuat dan Ledger diperbarui.`
          : 'Reservasi berhasil dibuat, tetapi data Ledger belum diperbarui. Gunakan tombol coba lagi.',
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
      directBookingSubmitLockRef.current = false
      setIsSubmittingDirectBooking(false)
    }
  }

  const handleRetryLedgerRefresh = async () => {
    if (isRefreshingLedger || isLoadingRentals) return

    setIsRefreshingLedger(true)
    try {
      const createdRental =
        bookingRefreshNotice?.rental ||
        (isRentalReference(bookingRefreshNotice) ? bookingRefreshNotice : null) ||
        pendingLedgerStatusExpectationRef.current?.rental ||
        pendingLedgerExpectationRef.current
      const refreshedRentals = await fetchAllDashboardData({ expectedRental: createdRental })
      const statusExpectation = pendingLedgerStatusExpectationRef.current
      const statusExpectedRental = statusExpectation
        ? refreshedRentals?.find((rental) =>
            rentalMatchesReference(rental, statusExpectation.rental),
          )
        : null
      if (
        statusExpectation &&
        statusExpectedRental?.status?.toLowerCase() !== statusExpectation.status
      ) {
        setLedgerRefreshError(
          'Pembatalan telah dikirim, tetapi Ledger belum mengonfirmasi status terbaru. Coba perbarui kembali.',
        )
        showToast('Status pembatalan belum terkonfirmasi pada Ledger.')
        return
      }
      if (statusExpectation) pendingLedgerStatusExpectationRef.current = null

      const bookingIsInLedger =
        isRentalReference(createdRental) &&
        Array.isArray(refreshedRentals) &&
        refreshedRentals.some((rental) => rentalMatchesReference(rental, createdRental))

      if (bookingIsInLedger) {
        setBookingRefreshNotice(null)
        showToast('Data Ledger berhasil diperbarui.')
      } else if (Array.isArray(refreshedRentals) && !bookingRefreshNotice) {
        showToast('Data Ledger berhasil diperbarui.')
      } else {
        showToast('Data Ledger belum dapat mengonfirmasi transaksi. Silakan coba lagi.')
      }
    } finally {
      setIsRefreshingLedger(false)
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
        if (directBookingVehicle) {
          handleCloseDirectBooking()
          return
        }
        setActiveModalReservation(null)
        setSelectedFleetModal(null)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [directBookingFilePreview, directBookingVehicle, handleCloseDirectBooking, isSubmittingDirectBooking])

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
        activeFleetCategory === 'all' ||
        car.categorySlug === activeFleetCategory ||
        car.categoryId === activeFleetCategory

      const queries = [fleetSearchQuery, searchQuery]
        .map((query) => query.toLowerCase().trim())
        .filter(Boolean)
      const searchableFields = [
        car.name,
        car.brand,
        car.license_plate,
        car.category,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()

      return matchesCat && queries.every((query) => searchableFields.includes(query))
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
              aria-label={
                activeNav === 'fleet'
                  ? 'Cari kendaraan di katalog armada'
                  : 'Cari transaksi atau informasi dashboard'
              }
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
                  Jelajahi armada yang terdaftar. Status unit dan tarif mengikuti data terbaru dari
                  sistem KendaraKu.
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
                      aria-pressed={activeFleetCategory === (cat.slug || cat.id)}
                      className={`whitespace-nowrap rounded-full px-4 py-2 font-mono text-xs font-semibold uppercase transition-all duration-200 ${
                        activeFleetCategory === (cat.slug || cat.id)
                          ? 'bg-[#D90429] text-white shadow-[0_0_12px_rgba(217,4,41,0.4)]'
                          : 'border border-white/10 bg-[#141416] text-[#9DA1AD] hover:border-white/20 hover:text-white'
                      } focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D90429] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B0C0E]`}
                    >
                      {cat.name}
                    </button>
                  ))}
                </div>

                <div className="relative min-w-[240px]">
                  <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#636773]" />
                  <input
                    type="text"
                    aria-label="Cari kendaraan pada katalog armada"
                    placeholder="Saring koleksi armada..."
                    value={fleetSearchQuery}
                    onChange={(e) => setFleetSearchQuery(e.target.value)}
                    className="w-full rounded-full border border-white/10 bg-[#141416] pl-9 pr-4 py-2 text-xs text-[#F5F5F7] placeholder-[#636773] focus:border-[#D90429] focus:outline-none focus:ring-1 focus:ring-[#D90429] focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B0C0E]"
                  />
                </div>
              </div>

              {fleetCategoryError && !isLoadingFleet && (
                <div
                  role="alert"
                  className="flex flex-col gap-3 rounded-xl border border-amber-500/20 bg-amber-500/[0.06] p-4 text-xs text-amber-200 sm:flex-row sm:items-center sm:justify-between"
                >
                  <p>{fleetCategoryError}</p>
                  <button
                    type="button"
                    onClick={fetchFleetCatalog}
                    className="min-h-11 shrink-0 rounded-lg border border-amber-500/30 px-4 font-mono font-semibold text-amber-100 transition hover:bg-amber-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
                  >
                    Coba Lagi
                  </button>
                </div>
              )}

              {fleetError && fleetVehicles.length > 0 && !isLoadingFleet && (
                <div
                  role="alert"
                  className="flex flex-col gap-3 rounded-xl border border-amber-500/20 bg-amber-500/[0.06] p-4 text-xs text-amber-200 sm:flex-row sm:items-center sm:justify-between"
                >
                  <p>{fleetError}</p>
                  <button
                    type="button"
                    onClick={fetchFleetCatalog}
                    className="min-h-11 shrink-0 rounded-lg border border-amber-500/30 px-4 font-mono font-semibold text-amber-100 transition hover:bg-amber-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
                  >
                    Coba Lagi
                  </button>
                </div>
              )}

              {/* Fleet Grid Content */}
              {isLoadingFleet ? (
                <div
                  role="status"
                  aria-label="Memuat katalog armada"
                  className="grid grid-cols-1 gap-6 pt-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
                >
                  {Array.from({ length: 8 }).map((_, i) => (
                    <div
                      key={i}
                      aria-hidden="true"
                      className="h-80 animate-pulse rounded-2xl border border-white/5 bg-[#141416]"
                    />
                  ))}
                </div>
              ) : fleetError && fleetVehicles.length === 0 ? (
                <div
                  role="alert"
                  className="rounded-2xl border border-rose-500/20 bg-[#141416] p-8 text-center"
                >
                  <AlertCircle size={30} aria-hidden="true" className="mx-auto mb-3 text-rose-300" />
                  <h3 className="font-display text-lg font-bold text-[#F5F5F7]">
                    Katalog Tidak Dapat Dimuat
                  </h3>
                  <p className="mx-auto mt-2 max-w-md text-xs leading-5 text-[#9DA1AD]">
                    {fleetError}
                  </p>
                  <button
                    type="button"
                    onClick={fetchFleetCatalog}
                    className="mt-5 min-h-11 rounded-lg bg-[#D90429] px-5 text-xs font-mono font-bold text-white transition hover:bg-[#B00320] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D90429] focus-visible:ring-offset-2 focus-visible:ring-offset-[#141416]"
                  >
                    Coba Lagi
                  </button>
                </div>
              ) : fleetVehicles.length === 0 ? (
                <div
                  role="status"
                  className="rounded-2xl border border-white/[0.08] bg-[#141416] px-8 py-16 text-center"
                >
                  <CarFront size={32} aria-hidden="true" className="mx-auto mb-3 text-[#636773]" />
                  <h3 className="font-display text-lg font-bold text-[#F5F5F7]">
                    Belum Ada Kendaraan Terdaftar
                  </h3>
                  <p className="mx-auto mt-2 max-w-sm text-xs leading-5 text-[#9DA1AD]">
                    Katalog armada belum memiliki unit untuk ditampilkan.
                  </p>
                </div>
              ) : filteredFleet.length > 0 ? (
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 pt-4">
                  {filteredFleet.map((car) => (
                    <article
                      key={car.id}
                      className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-[#141416] transition duration-300 hover:-translate-y-1 hover:border-[#D90429]/50 hover:shadow-2xl hover:shadow-black"
                    >
                      <div className="relative aspect-[16/10] overflow-hidden bg-[#0B0C0E]">
                        <FleetVehicleImage
                          src={car.image_url}
                          alt={car.name}
                          imageClassName="transition duration-500 group-hover:scale-105"
                        />

                        <span className="absolute top-3 left-3 rounded-full bg-black/80 px-2.5 py-1 text-[10px] font-mono font-bold uppercase tracking-wider text-white backdrop-blur">
                          {car.category}
                        </span>

                        <span
                          className={`absolute top-3 right-3 rounded-full px-2.5 py-1 text-[10px] font-mono font-bold ${
                            car.status === 'available'
                              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                              : car.status === 'rented'
                                ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                                : car.status === 'maintenance'
                                  ? 'bg-white/10 text-[#D0D2D8] border border-white/15'
                                  : 'bg-white/10 text-[#D0D2D8] border border-white/15'
                          }`}
                        >
                          {getFleetAvailabilityLabel(car.status)}
                        </span>
                      </div>

                      <div className="flex flex-1 flex-col justify-between p-5">
                        <div>
                          <div className="flex items-center justify-between text-[10px] font-mono text-[#636773]">
                            <span className="uppercase tracking-wider">
                              {car.brand || 'Brand tidak tersedia'}
                            </span>
                            <span>{car.license_plate || 'Pelat tidak tersedia'}</span>
                          </div>

                          <h3 className="mt-1 font-display text-base sm:text-lg font-bold tracking-tight text-[#F5F5F7] group-hover:text-[#D90429] transition-colors">
                            {car.name}
                          </h3>

                          {(car.description || !car.brand) && (
                            <p className="mt-2 text-xs text-[#9DA1AD] line-clamp-2 leading-relaxed">
                              {car.description || 'Deskripsi kendaraan belum tersedia.'}
                            </p>
                          )}
                        </div>

                        <div className="mt-5 pt-4 border-t border-white/[0.08] flex items-center justify-between">
                          <div>
                            <span className="text-[9.5px] font-mono uppercase text-[#636773] block">
                              Tarif Sewa
                            </span>
                            <p className="font-mono text-sm font-bold text-[#F5F5F7]">
                              {car.daily_rate !== null ? (
                                <>
                                  {formatIDR(car.daily_rate)}
                                  <span className="text-[10px] text-[#9DA1AD] font-normal"> / hari</span>
                                </>
                              ) : (
                                <span className="text-xs font-sans font-normal text-[#9DA1AD]">
                                  Tarif belum tersedia
                                </span>
                              )}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => setSelectedFleetModal(car)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/10 bg-white/[0.03] text-xs font-mono font-semibold text-white hover:border-[#D90429] hover:bg-[#D90429] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D90429]"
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
                      setSearchQuery('')
                    }}
                    className="mt-4 text-xs font-mono text-[#D90429] hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D90429]"
                  >
                    Reset Filter Pencarian →
                  </button>
                </div>
              )}
            </section>
          ) : activeNav === 'ledger' ? (
            /* =============================================================== */
            /* VIEW 2: DEDICATED RESERVATION LEDGER VIEW (Operate Mode)        */
            /* =============================================================== */
            <section id="reservation-ledger-section" className="space-y-8 animate-fade-in">
              {(ledgerRefreshError || isLoadingRentals) && !bookingRefreshNotice && (
                <div
                  role={ledgerRefreshError && !isLoadingRentals ? 'alert' : 'status'}
                  aria-live={ledgerRefreshError && !isLoadingRentals ? 'assertive' : 'polite'}
                  className="flex flex-col gap-4 rounded-xl border border-amber-500/30 bg-[#141416] p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <p className="text-sm leading-relaxed text-[#CBD0DC]">
                    {isLoadingRentals
                      ? 'Memperbarui Ledger dari server...'
                      : ledgerRefreshError}
                  </p>
                  {ledgerRefreshError && (
                    <button
                      type="button"
                      onClick={handleRetryLedgerRefresh}
                      disabled={isRefreshingLedger || isLoadingRentals}
                      aria-busy={isRefreshingLedger || isLoadingRentals}
                      className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-white/15 px-4 py-2.5 text-xs font-mono font-semibold text-[#F5F5F7] transition hover:border-[#D90429] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D90429] disabled:cursor-wait disabled:opacity-60"
                    >
                      {isRefreshingLedger || isLoadingRentals ? (
                        <Loader2 size={14} className="animate-spin" aria-hidden="true" />
                      ) : (
                        <ArrowRight size={14} aria-hidden="true" />
                      )}
                      Coba Perbarui Ledger
                    </button>
                  )}
                </div>
              )}

              {bookingRefreshNotice && (
                <div
                  role="status"
                  className="flex flex-col gap-4 rounded-xl border border-amber-500/30 bg-[#141416] p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#F5F5F7]">
                      Reservasi {bookingRefreshNotice.rental?.booking_code
                        ? `#${bookingRefreshNotice.rental.booking_code}`
                        : 'baru'} berhasil dibuat oleh server.
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#CBD0DC]">
                      Data Ledger belum memuat reservasi tersebut. Booking tidak dikirim ulang; coba perbarui daftar.
                    </p>
                    {bookingRefreshNotice.rental?.items?.[0]?.vehicle?.name && (
                      <p className="mt-1 truncate text-[11px] font-mono text-[#9DA1AD]">
                        {bookingRefreshNotice.rental.items[0].vehicle.name}
                        {bookingRefreshNotice.rental.grand_total != null
                          ? ` · Total ${formatIDR(bookingRefreshNotice.rental.grand_total)}`
                          : ''}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={handleRetryLedgerRefresh}
                    disabled={isRefreshingLedger || isLoadingRentals}
                    aria-busy={isRefreshingLedger || isLoadingRentals}
                    className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-white/15 px-4 py-2.5 text-xs font-mono font-semibold text-[#F5F5F7] transition hover:border-[#D90429] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D90429] disabled:cursor-wait disabled:opacity-60"
                  >
                    {isRefreshingLedger || isLoadingRentals ? <Loader2 size={14} className="animate-spin" /> : <ArrowRight size={14} />}
                    {isRefreshingLedger || isLoadingRentals ? 'Memperbarui...' : 'Coba Perbarui Ledger'}
                  </button>
                </div>
              )}

              {/* Editorial Header */}
              <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end border-b border-white/[0.08] pb-6">
                <div>
                  <span className="text-[10px] font-mono tracking-widest uppercase text-[#D90429] font-bold">
                    LEDGER TRANSAKSI &amp; RIWAYAT RESMI
                  </span>
                  <h2
                    ref={ledgerHeadingRef}
                    tabIndex={-1}
                    className="mt-1 text-3xl font-black tracking-tight text-[#F5F5F7] font-display sm:text-5xl focus:outline-none"
                  >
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
                    {hasLoadedLedger ? `${reservations.length} Transaksi` : '—'}
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] uppercase text-[#636773] tracking-wider">
                    Unit Berjalan Aktif
                  </span>
                  <span className="mt-1 block text-lg sm:text-xl font-bold font-telemetry text-[#34D399]">
                    {hasLoadedLedger ? `${activeVehicles.length} Unit` : '—'}
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] uppercase text-[#636773] tracking-wider">
                    Total Nilai Kontrak
                  </span>
                  <span className="mt-1 block text-lg sm:text-xl font-bold font-telemetry text-[#F5F5F7]">
                    {totalContractValue === null ? '—' : formatIDR(totalContractValue)}
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] uppercase text-[#636773] tracking-wider">
                    Uang Muka Terverifikasi
                  </span>
                  <span className="mt-1 block text-lg sm:text-xl font-bold font-telemetry text-[#FBBF24]">
                    {totalDpVerified === null ? '—' : formatIDR(totalDpVerified)}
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
                            {row.dpPaymentStatus === 'rejected' && (
                              <div className="mt-1.5 space-y-1">
                                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D90429]/30 bg-[#D90429]/10 px-2.5 py-1 text-[10.5px] font-mono font-bold text-[#FF647C]">
                                  <AlertCircle size={12} />
                                  BUKTI DP DITOLAK
                                </span>
                                <p className="max-w-[260px] break-words text-[11px] leading-5 text-[#FF9AAA]">
                                  Alasan: {row.rejectionReason || 'Alasan penolakan tidak tersedia.'}
                                </p>
                              </div>
                            )}
                          </td>

                          <td className="py-4 px-6 font-mono text-xs">
                            <span className="font-bold text-[#F5F5F7] block">
                              {row.totalPrice === null ? 'Total belum tersedia' : formatIDR(row.totalPrice)}
                            </span>
                            <span className="text-[10px] text-[#9DA1AD] block mt-0.5">
                              {getDpPaymentStatusLabel(row.dpPaymentStatus)}
                              {row.dpAmount !== null && row.dpAmount !== undefined
                                ? `: ${formatIDR(row.dpAmount)}`
                                : ''}
                            </span>
                          </td>

                          <td className="py-4 px-6 text-right">
                            <div className="flex items-center justify-end gap-2">
                              {row.status === 'pending' && row.dpPaymentStatus === 'rejected' && (
                                <button
                                  type="button"
                                  disabled={isReuploading}
                                  onClick={() => openReuploadModal(row)}
                                  title="Unggah ulang bukti pembayaran yang ditolak"
                                  className="inline-flex items-center gap-1 rounded-lg border border-[#D90429]/40 bg-[#D90429]/10 px-2.5 py-1.5 text-xs font-mono font-semibold text-[#FF647C] transition hover:bg-[#D90429]/20 disabled:opacity-50 cursor-pointer"
                                >
                                  <Upload size={12} />
                                  <span>Unggah Ulang</span>
                                </button>
                              )}
                              {row.canCancel === true && (
                                <button
                                  type="button"
                                  disabled={isCancelling}
                                  onClick={() => requestCancelReservation(row)}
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
                          {isLoadingRentals
                            ? 'Sedang memuat Ledger dari server...'
                            : !hasLoadedLedger
                              ? 'Ledger belum berhasil dimuat.'
                              : 'Tidak ditemukan riwayat reservasi yang sesuai dengan kriteria filter.'}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>

                {/* Table Footer */}
                <div className="px-6 py-4 border-t border-white/[0.08] flex items-center justify-between">
                  <span className="font-mono text-xs text-[#9DA1AD]">
                    {isLoadingRentals
                      ? 'Sedang menyinkronkan Ledger dengan server.'
                      : ledgerRefreshError
                        ? 'Menampilkan data terakhir yang berhasil dimuat; pembaruan terakhir gagal.'
                        : isBackendConnected
                          ? 'Tersinkronisasi langsung dengan database transaksi resmi.'
                          : 'Ledger belum berhasil tersinkronisasi dengan server.'}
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
                  <form
                    onSubmit={handleUpdateCredentials}
                    className="bg-[#141416] border border-white/[0.08] rounded-2xl p-6 relative overflow-hidden flex flex-col justify-between"
                  >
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
                              Pembaruan Kontak & Keamanan
                            </span>
                          </div>
                        </div>
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold tracking-wider uppercase bg-[#D90429]/10 text-[#D90429] border border-[#D90429]/20">
                          {displayProfile.role || 'Customer'}
                        </span>
                      </div>

                      {/* Error Banner */}
                      {credError && (
                        <div
                          role="alert"
                          className="p-3 rounded-xl bg-red-500/[0.08] border border-red-500/25 flex items-start gap-2 text-xs text-red-300 font-mono"
                        >
                          <AlertCircle size={14} className="text-red-400 shrink-0 mt-0.5" />
                          <span className="leading-relaxed">{credError}</span>
                        </div>
                      )}

                      {/* Input: Nama Lengkap */}
                      <div className="space-y-1.5">
                        <label htmlFor="cred-name" className="text-[10.5px] font-mono text-[#9DA1AD] block">
                          Nama Lengkap <span className="text-[#D90429]">*</span>
                        </label>
                        <input
                          id="cred-name"
                          type="text"
                          required
                          value={credName}
                          onChange={(e) => setCredName(e.target.value)}
                          placeholder="Nama lengkap Anda..."
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0C0E] border border-white/10 text-xs font-sans text-[#F5F5F7] placeholder-[#636773] focus:outline-none focus:ring-1 focus:ring-[#D90429] focus:border-[#D90429]/60 transition"
                        />
                      </div>

                      {/* Input: Nomor Telepon / WA */}
                      <div className="space-y-1.5">
                        <label htmlFor="cred-phone" className="text-[10.5px] font-mono text-[#9DA1AD] block">
                          Nomor Telepon / WhatsApp <span className="text-[#D90429]">*</span>
                        </label>
                        <input
                          id="cred-phone"
                          type="tel"
                          required
                          value={credPhone}
                          onChange={(e) => setCredPhone(e.target.value)}
                          placeholder="081234567890..."
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0C0E] border border-white/10 text-xs font-mono text-[#F5F5F7] placeholder-[#636773] focus:outline-none focus:ring-1 focus:ring-[#D90429] focus:border-[#D90429]/60 transition"
                        />
                      </div>

                      {/* Input: Alamat Email */}
                      <div className="space-y-1.5">
                        <label htmlFor="cred-email" className="text-[10.5px] font-mono text-[#9DA1AD] block">
                          Alamat Email Resmi <span className="text-[#D90429]">*</span>
                        </label>
                        <input
                          id="cred-email"
                          type="email"
                          required
                          value={credEmail}
                          onChange={(e) => setCredEmail(e.target.value)}
                          placeholder="email@example.com..."
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0C0E] border border-white/10 text-xs font-mono text-[#F5F5F7] placeholder-[#636773] focus:outline-none focus:ring-1 focus:ring-[#D90429] focus:border-[#D90429]/60 transition"
                        />
                      </div>

                      {/* Password Accordion Toggle */}
                      <div className="pt-2">
                        <button
                          type="button"
                          onClick={() => {
                            setIsChangingPassword(!isChangingPassword)
                            setCredError('')
                          }}
                          className="inline-flex items-center gap-2 text-xs font-mono text-[#9DA1AD] hover:text-[#F5F5F7] transition cursor-pointer"
                        >
                          <KeyRound size={13} className="text-[#D90429]" />
                          <span>{isChangingPassword ? 'Batal Ganti Kata Sandi' : 'Ganti Kata Sandi Akun'}</span>
                        </button>
                      </div>

                      {/* Expanded Password Fields */}
                      {isChangingPassword && (
                        <div className="space-y-3 pt-3 border-t border-white/[0.08] animate-fade-in">
                          <div className="space-y-1.5">
                            <label htmlFor="cred-current-pw" className="text-[10.5px] font-mono text-[#9DA1AD] block">
                              Kata Sandi Saat Ini <span className="text-[#D90429]">*</span>
                            </label>
                            <input
                              id="cred-current-pw"
                              type="password"
                              value={currentPassword}
                              onChange={(e) => setCurrentPassword(e.target.value)}
                              placeholder="Masukkan kata sandi lama..."
                              className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0C0E] border border-white/10 text-xs font-mono text-[#F5F5F7] placeholder-[#636773] focus:outline-none focus:ring-1 focus:ring-[#D90429] focus:border-[#D90429]/60 transition"
                            />
                          </div>

                          <div className="space-y-1.5">
                            <label htmlFor="cred-new-pw" className="text-[10.5px] font-mono text-[#9DA1AD] block">
                              Kata Sandi Baru (Min. 8 Karakter) <span className="text-[#D90429]">*</span>
                            </label>
                            <input
                              id="cred-new-pw"
                              type="password"
                              value={newPassword}
                              onChange={(e) => setNewPassword(e.target.value)}
                              placeholder="Minimal 8 karakter..."
                              className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0C0E] border border-white/10 text-xs font-mono text-[#F5F5F7] placeholder-[#636773] focus:outline-none focus:ring-1 focus:ring-[#D90429] focus:border-[#D90429]/60 transition"
                            />
                          </div>

                          <div className="space-y-1.5">
                            <label htmlFor="cred-confirm-pw" className="text-[10.5px] font-mono text-[#9DA1AD] block">
                              Konfirmasi Kata Sandi Baru <span className="text-[#D90429]">*</span>
                            </label>
                            <input
                              id="cred-confirm-pw"
                              type="password"
                              value={confirmPassword}
                              onChange={(e) => setConfirmPassword(e.target.value)}
                              placeholder="Ulangi kata sandi baru..."
                              className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0C0E] border border-white/10 text-xs font-mono text-[#F5F5F7] placeholder-[#636773] focus:outline-none focus:ring-1 focus:ring-[#D90429] focus:border-[#D90429]/60 transition"
                            />
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Submit Button */}
                    <div className="mt-6 pt-4 border-t border-white/[0.08]">
                      <button
                        type="submit"
                        disabled={isSavingCredentials}
                        className="w-full py-2.5 px-4 rounded-xl bg-[#D90429] hover:bg-[#b00320] disabled:bg-[#D90429]/50 text-white font-mono text-xs font-bold tracking-wider transition-all duration-200 shadow-[0_0_16px_rgba(217,4,41,0.35)] flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed"
                      >
                        {isSavingCredentials ? (
                          <>
                            <Loader2 size={14} className="animate-spin" />
                            <span>Menyimpan Kredensial...</span>
                          </>
                        ) : (
                          <>
                            <Check size={14} />
                            <span>Simpan Perubahan Profil</span>
                          </>
                        )}
                      </button>
                    </div>
                  </form>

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
                        {/* NIK ditampilkan dalam format masked sesuai pii-defense skill:
                            Format: 6 digit awal – 8 bintang – 4 digit akhir.
                            Contoh: 510344********0001 */}
                        <span className="text-sm font-mono font-semibold text-[#F5F5F7] tracking-wider block mt-0.5">
                          {maskNik(displayProfile.id_card_number)}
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

                    {/* ---------------------------------------------------------------- */}
                    {/* UPLOADER e-KTP — Hanya tampil untuk status unverified/rejected  */}
                    {/* Status verified/pending: tampilkan notice, sembunyikan form      */}
                    {/* ---------------------------------------------------------------- */}
                    <div className="mt-6 pt-5 border-t border-white/[0.08]">
                      {kycStatus === 'pending' && (
                        /* Pending notice — tidak ada form upload */
                        <div className="p-3 rounded-xl bg-amber-500/[0.06] border border-amber-500/20 text-[11px] font-sans text-amber-300 flex items-start gap-2">
                          <Clock
                            size={14}
                            className="text-amber-400 shrink-0 mt-0.5 animate-pulse"
                          />
                          <span>
                            Berkas e-KTP Anda sedang diperiksa tim kurator.
                            Estimasi selesai maks. 1×24 jam.
                          </span>
                        </div>
                      )}

                      {(kycStatus === 'unverified' || kycStatus === 'rejected') && (
                        /* Upload form — tersedia untuk unverified & rejected */
                        <form onSubmit={handleUploadKtp} className="space-y-3">
                          {/* Section label */}
                          <span className="text-[10.5px] font-mono text-[#9DA1AD] block">
                            {kycStatus === 'rejected' ? 'Unggah Ulang Berkas e-KTP' : 'Unggah Berkas e-KTP'}
                          </span>

                          {/* Error banner */}
                          {ktpError && (
                            <div
                              role="alert"
                              className="flex items-start gap-2 p-3 rounded-xl bg-red-500/[0.08] border border-red-500/25 text-[11px] font-mono text-red-300"
                            >
                              <AlertCircle size={14} className="text-[#D90429] shrink-0 mt-0.5" />
                              <span>{ktpError}</span>
                            </div>
                          )}

                          {/* File picker area atau pratinjau */}
                          {!ktpPreview ? (
                            /* Drop zone / file picker */
                            <label
                              htmlFor="ktp-upload-input"
                              className="flex flex-col items-center justify-center gap-2 w-full cursor-pointer rounded-xl border border-dashed border-white/20 bg-white/[0.02] hover:bg-white/[0.04] hover:border-white/30 transition p-6 text-center select-none"
                            >
                              <Upload size={18} className="text-[#9DA1AD]" />
                              <span className="text-[11.5px] font-mono text-[#F5F5F7] font-semibold">
                                Pilih Berkas Foto Fisik e-KTP
                              </span>
                              <span className="text-[10px] font-mono text-[#9DA1AD]">
                                Format .JPG / .JPEG · Ukuran maks 5 MB
                              </span>
                              <input
                                id="ktp-upload-input"
                                type="file"
                                accept=".jpg,.jpeg,image/jpeg"
                                onChange={(e) => validateAndSetKtpFile(e.target.files?.[0])}
                                className="sr-only"
                                aria-label="Pilih berkas foto fisik e-KTP untuk diunggah"
                              />
                            </label>
                          ) : (
                            /* Pratinjau berkas yang dipilih */
                            <div className="relative aspect-[16/10] rounded-xl overflow-hidden border border-white/10 bg-[#0B0C0E]">
                              <img
                                src={ktpPreview}
                                alt="Pratinjau berkas e-KTP yang akan diunggah"
                                loading="lazy"
                                className="w-full h-full object-cover"
                              />
                              {/* Tombol hapus pilihan */}
                              <button
                                type="button"
                                onClick={handleRemoveKtpSelection}
                                className="absolute top-2 right-2 p-1.5 rounded-lg bg-black/60 text-white border border-white/20 hover:bg-black/80 transition"
                                aria-label="Hapus foto KTP yang dipilih"
                              >
                                <X size={14} />
                              </button>
                              {/* Metadata berkas */}
                              <div className="absolute bottom-2 left-2 text-[10px] font-mono bg-black/60 backdrop-blur-sm px-2 py-0.5 rounded text-white/80 max-w-[85%] truncate">
                                {ktpFile?.name} ·{' '}
                                {(ktpFile?.size / (1024 * 1024)).toFixed(2)} MB
                              </div>
                            </div>
                          )}

                          {/* Tombol submit */}
                          <button
                            type="submit"
                            disabled={!ktpFile || isUploadingKtp}
                            className="w-full py-2.5 px-4 rounded-xl bg-[#D90429] hover:bg-[#b00320] disabled:bg-[#D90429]/40 text-white font-mono text-xs font-bold flex items-center justify-center gap-2 transition cursor-pointer disabled:cursor-not-allowed shadow-[0_0_16px_rgba(217,4,41,0.3)] disabled:shadow-none"
                          >
                            {isUploadingKtp ? (
                              <>
                                <Loader2 size={14} className="animate-spin" />
                                <span>Mengunggah e-KTP...</span>
                              </>
                            ) : (
                              <>
                                <Upload size={14} />
                                <span>Ajukan Berkas e-KTP</span>
                              </>
                            )}
                          </button>
                        </form>
                      )}
                    </div>
                  </div>
                </div>

                {/* ------------------------------------------------------------- */}
                {/* KELOMPOK 3: LISENSI DRIVER (SIM A & C) (4 Cols)               */}
                {/* Form upload SIM menggunakan handler terisolasi (TASK-A08 Tahap 3) */}
                {/* Upload SIM A tidak menyentuh state SIM C, dan sebaliknya.         */}
                {/* ------------------------------------------------------------- */}
                <div className="lg:col-span-4 space-y-6">

                  {/* ═══════════════════════════════════════════════════════ */}
                  {/* SIM A CARD — Lisensi Mobil & Supercar                   */}
                  {/* ═══════════════════════════════════════════════════════ */}
                  <div className="bg-[#141416] border border-white/[0.08] rounded-2xl p-6 space-y-4">
                    {/* Header: Judul + Multi-sensory Status Badge (a11y-standards) */}
                    <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
                      <div className="flex items-center gap-2.5">
                        <div className="h-8 w-8 rounded-lg bg-white/[0.04] border border-white/10 flex items-center justify-center text-[#F5F5F7]">
                          <CreditCard size={16} aria-hidden="true" />
                        </div>
                        <div>
                          <h2 className="text-sm font-bold text-[#F5F5F7] font-display">
                            Lisensi SIM A (Mobil)
                          </h2>
                          <span className="text-[10px] font-mono text-[#9DA1AD] block">
                            Supercar &amp; Executive Sedan
                          </span>
                        </div>
                      </div>
                      {/* Badge multi-sensory: icon + teks (tidak hanya warna) */}
                      {displayProfile.sim_a_photo_url ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                          <CheckCircle2 size={11} aria-hidden="true" /> TERDAFTAR
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-white/[0.06] text-[#9DA1AD] border border-white/10">
                          <ShieldAlert size={11} aria-hidden="true" /> BELUM ADA
                        </span>
                      )}
                    </div>

                    {/* Nomor SIM A yang sudah terdaftar (dari server) */}
                    <div>
                      <span className="text-[10.5px] font-mono text-[#9DA1AD] block">
                        Nomor SIM A Terdaftar
                      </span>
                      <span className="text-sm font-mono font-semibold text-[#F5F5F7] block mt-0.5 tracking-wider">
                        {displayProfile.sim_a_number || '—'}
                      </span>
                    </div>

                    {/* Preview berkas SIM A yang sudah ada (dari server) */}
                    {displayProfile.sim_a_photo_url && (
                      <div className="space-y-1.5">
                        <span className="text-[10.5px] font-mono text-[#9DA1AD] block">
                          Berkas Fisik SIM A
                        </span>
                        {/* aspect-[16/10] mencegah CLS (web-quality) */}
                        <div className="aspect-[16/10] w-full rounded-xl overflow-hidden border border-white/10 bg-[#0B0C0E] relative group/sima">
                          <img
                            src={displayProfile.sim_a_photo_url}
                            alt="Berkas foto fisik SIM A yang sudah terdaftar"
                            loading="lazy"
                            decoding="async"
                            className="w-full h-full object-cover filter brightness-95 transition group-hover/sima:scale-105"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-50" />
                          <a
                            href={displayProfile.sim_a_photo_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="absolute bottom-2.5 right-2.5 p-1.5 rounded-lg bg-black/60 text-white backdrop-blur-md border border-white/20 text-[10px] font-mono flex items-center gap-1 opacity-0 group-hover/sima:opacity-100 transition focus:opacity-100 focus:outline-none focus:ring-2 focus:ring-[#D90429] focus:ring-offset-1 focus:ring-offset-black"
                          >
                            <ExternalLink size={12} aria-hidden="true" /> Buka Berkas
                          </a>
                        </div>
                      </div>
                    )}

                    {/* ─────────────────────────────────────────────────── */}
                    {/* Form Upload / Update SIM A                          */}
                    {/* Tersedia selalu (SIM bisa diperbarui kapan saja)    */}
                    {/* ─────────────────────────────────────────────────── */}
                    <div className="mt-2 pt-4 border-t border-white/[0.08]">
                      <form
                        onSubmit={(e) => handleUploadLicense(e, 'sim_a')}
                        className="space-y-3"
                        aria-label="Formulir daftar atau perbarui SIM A"
                      >
                        <span className="text-[10.5px] font-mono text-[#9DA1AD] block">
                          {displayProfile.sim_a_photo_url ? 'Perbarui Lisensi SIM A' : 'Daftarkan Lisensi SIM A'}
                        </span>

                        {/* Error banner — role="alert" agar screen reader membacanya (a11y) */}
                        {simAError && (
                          <div
                            role="alert"
                            className="flex items-start gap-2 p-3 rounded-xl bg-red-500/[0.08] border border-red-500/25 text-[11px] font-mono text-red-300"
                          >
                            <AlertCircle size={14} className="text-[#D90429] shrink-0 mt-0.5" aria-hidden="true" />
                            <span>{simAError}</span>
                          </div>
                        )}

                        {/* Input Nomor SIM A dengan label eksplisit (a11y-standards) */}
                        <div>
                          <label
                            htmlFor="sim-a-number-input"
                            className="text-[10.5px] font-mono text-[#9DA1AD] block mb-1"
                          >
                            Nomor SIM A
                          </label>
                          <input
                            id="sim-a-number-input"
                            type="text"
                            inputMode="numeric"
                            value={simANumber}
                            onChange={(e) => setSimANumber(e.target.value)}
                            placeholder="Contoh: 1234567890123456"
                            maxLength={50}
                            className="w-full bg-[#0B0C0E] border border-white/[0.12] rounded-xl px-3 py-2.5 text-xs font-mono text-[#F5F5F7] placeholder:text-[#9DA1AD]/50 focus:outline-none focus:ring-2 focus:ring-[#D90429] focus:ring-offset-2 focus:ring-offset-[#141416] transition"
                            aria-required="true"
                          />
                        </div>

                        {/* File picker atau pratinjau yang dipilih */}
                        {!simAPreview ? (
                          <label
                            htmlFor="sim-a-upload-input"
                            className="flex flex-col items-center justify-center gap-2 w-full cursor-pointer rounded-xl border border-dashed border-white/20 bg-white/[0.02] hover:bg-white/[0.04] hover:border-white/30 transition p-5 text-center select-none focus-within:ring-2 focus-within:ring-[#D90429] focus-within:ring-offset-2 focus-within:ring-offset-[#141416]"
                          >
                            <Upload size={16} className="text-[#9DA1AD]" aria-hidden="true" />
                            <span className="text-[11px] font-mono text-[#F5F5F7] font-semibold">
                              Pilih Foto Fisik SIM A
                            </span>
                            <span className="text-[10px] font-mono text-[#9DA1AD]">
                              Format .JPG / .JPEG / .PNG · Maks 5 MB
                            </span>
                            <input
                              id="sim-a-upload-input"
                              type="file"
                              accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                              onChange={(e) =>
                                validateAndSetSimFile(
                                  e.target.files?.[0],
                                  setSimAFile,
                                  setSimAPreview,
                                  setSimAError,
                                  simAPreview,
                                )
                              }
                              className="sr-only"
                              aria-label="Pilih berkas foto fisik SIM A untuk diunggah"
                            />
                          </label>
                        ) : (
                          /* Pratinjau berkas SIM A yang dipilih */
                          <div className="relative aspect-[16/10] rounded-xl overflow-hidden border border-white/10 bg-[#0B0C0E]">
                            <img
                              src={simAPreview}
                              alt="Pratinjau foto SIM A yang akan diunggah"
                              loading="lazy"
                              className="w-full h-full object-cover"
                            />
                            <button
                              type="button"
                              onClick={handleRemoveSimASelection}
                              className="absolute top-2 right-2 p-1.5 rounded-lg bg-black/60 text-white border border-white/20 hover:bg-black/80 transition focus:outline-none focus:ring-2 focus:ring-[#D90429]"
                              aria-label="Hapus foto SIM A yang dipilih"
                            >
                              <X size={14} aria-hidden="true" />
                            </button>
                            <div className="absolute bottom-2 left-2 text-[10px] font-mono bg-black/60 backdrop-blur-sm px-2 py-0.5 rounded text-white/80 max-w-[80%] truncate">
                              {simAFile?.name} · {(simAFile?.size / (1024 * 1024)).toFixed(2)} MB
                            </div>
                          </div>
                        )}

                        {/* Tombol submit SIM A */}
                        <button
                          type="submit"
                          disabled={!simAFile || !simANumber.trim() || isUploadingSimA}
                          className="w-full py-2.5 px-4 rounded-xl bg-[#D90429] hover:bg-[#b00320] disabled:bg-[#D90429]/40 text-white font-mono text-xs font-bold flex items-center justify-center gap-2 transition cursor-pointer disabled:cursor-not-allowed shadow-[0_0_16px_rgba(217,4,41,0.3)] disabled:shadow-none focus:outline-none focus:ring-2 focus:ring-[#D90429] focus:ring-offset-2 focus:ring-offset-[#141416]"
                        >
                          {isUploadingSimA ? (
                            <>
                              <Loader2 size={14} className="animate-spin" aria-hidden="true" />
                              <span>Mendaftarkan SIM A...</span>
                            </>
                          ) : (
                            <>
                              <Upload size={14} aria-hidden="true" />
                              <span>{displayProfile.sim_a_photo_url ? 'Perbarui SIM A' : 'Daftarkan SIM A'}</span>
                            </>
                          )}
                        </button>
                      </form>
                    </div>
                  </div>

                  {/* ═══════════════════════════════════════════════════════ */}
                  {/* SIM C CARD — Lisensi Motor Maxi & Moge                 */}
                  {/* State SIM C sepenuhnya terisolasi dari state SIM A      */}
                  {/* ═══════════════════════════════════════════════════════ */}
                  <div className="bg-[#141416] border border-white/[0.08] rounded-2xl p-6 space-y-4">
                    {/* Header: Judul + Multi-sensory Status Badge (a11y-standards) */}
                    <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
                      <div className="flex items-center gap-2.5">
                        <div className="h-8 w-8 rounded-lg bg-white/[0.04] border border-white/10 flex items-center justify-center text-[#F5F5F7]">
                          <CreditCard size={16} aria-hidden="true" />
                        </div>
                        <div>
                          <h2 className="text-sm font-bold text-[#F5F5F7] font-display">
                            Lisensi SIM C (Motor)
                          </h2>
                          <span className="text-[10px] font-mono text-[#9DA1AD] block">
                            Maxi Scooter &amp; Moge
                          </span>
                        </div>
                      </div>
                      {displayProfile.sim_c_photo_url ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                          <CheckCircle2 size={11} aria-hidden="true" /> TERDAFTAR
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-white/[0.06] text-[#9DA1AD] border border-white/10">
                          <ShieldAlert size={11} aria-hidden="true" /> BELUM ADA
                        </span>
                      )}
                    </div>

                    {/* Nomor SIM C yang sudah terdaftar (dari server) */}
                    <div>
                      <span className="text-[10.5px] font-mono text-[#9DA1AD] block">
                        Nomor SIM C Terdaftar
                      </span>
                      <span className="text-sm font-mono font-semibold text-[#F5F5F7] block mt-0.5 tracking-wider">
                        {displayProfile.sim_c_number || '—'}
                      </span>
                    </div>

                    {/* Preview berkas SIM C yang sudah ada (dari server) */}
                    {displayProfile.sim_c_photo_url && (
                      <div className="space-y-1.5">
                        <span className="text-[10.5px] font-mono text-[#9DA1AD] block">
                          Berkas Fisik SIM C
                        </span>
                        <div className="aspect-[16/10] w-full rounded-xl overflow-hidden border border-white/10 bg-[#0B0C0E] relative group/simc">
                          <img
                            src={displayProfile.sim_c_photo_url}
                            alt="Berkas foto fisik SIM C yang sudah terdaftar"
                            loading="lazy"
                            decoding="async"
                            className="w-full h-full object-cover filter brightness-95 transition group-hover/simc:scale-105"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-50" />
                          <a
                            href={displayProfile.sim_c_photo_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="absolute bottom-2.5 right-2.5 p-1.5 rounded-lg bg-black/60 text-white backdrop-blur-md border border-white/20 text-[10px] font-mono flex items-center gap-1 opacity-0 group-hover/simc:opacity-100 transition focus:opacity-100 focus:outline-none focus:ring-2 focus:ring-[#D90429] focus:ring-offset-1 focus:ring-offset-black"
                          >
                            <ExternalLink size={12} aria-hidden="true" /> Buka Berkas
                          </a>
                        </div>
                      </div>
                    )}

                    {/* ─────────────────────────────────────────────────── */}
                    {/* Form Upload / Update SIM C                          */}
                    {/* ─────────────────────────────────────────────────── */}
                    <div className="mt-2 pt-4 border-t border-white/[0.08]">
                      <form
                        onSubmit={(e) => handleUploadLicense(e, 'sim_c')}
                        className="space-y-3"
                        aria-label="Formulir daftar atau perbarui SIM C"
                      >
                        <span className="text-[10.5px] font-mono text-[#9DA1AD] block">
                          {displayProfile.sim_c_photo_url ? 'Perbarui Lisensi SIM C' : 'Daftarkan Lisensi SIM C'}
                        </span>

                        {/* Error banner */}
                        {simCError && (
                          <div
                            role="alert"
                            className="flex items-start gap-2 p-3 rounded-xl bg-red-500/[0.08] border border-red-500/25 text-[11px] font-mono text-red-300"
                          >
                            <AlertCircle size={14} className="text-[#D90429] shrink-0 mt-0.5" aria-hidden="true" />
                            <span>{simCError}</span>
                          </div>
                        )}

                        {/* Input Nomor SIM C dengan label eksplisit */}
                        <div>
                          <label
                            htmlFor="sim-c-number-input"
                            className="text-[10.5px] font-mono text-[#9DA1AD] block mb-1"
                          >
                            Nomor SIM C
                          </label>
                          <input
                            id="sim-c-number-input"
                            type="text"
                            inputMode="numeric"
                            value={simCNumber}
                            onChange={(e) => setSimCNumber(e.target.value)}
                            placeholder="Contoh: 9876543210987654"
                            maxLength={50}
                            className="w-full bg-[#0B0C0E] border border-white/[0.12] rounded-xl px-3 py-2.5 text-xs font-mono text-[#F5F5F7] placeholder:text-[#9DA1AD]/50 focus:outline-none focus:ring-2 focus:ring-[#D90429] focus:ring-offset-2 focus:ring-offset-[#141416] transition"
                            aria-required="true"
                          />
                        </div>

                        {/* File picker atau pratinjau */}
                        {!simCPreview ? (
                          <label
                            htmlFor="sim-c-upload-input"
                            className="flex flex-col items-center justify-center gap-2 w-full cursor-pointer rounded-xl border border-dashed border-white/20 bg-white/[0.02] hover:bg-white/[0.04] hover:border-white/30 transition p-5 text-center select-none focus-within:ring-2 focus-within:ring-[#D90429] focus-within:ring-offset-2 focus-within:ring-offset-[#141416]"
                          >
                            <Upload size={16} className="text-[#9DA1AD]" aria-hidden="true" />
                            <span className="text-[11px] font-mono text-[#F5F5F7] font-semibold">
                              Pilih Foto Fisik SIM C
                            </span>
                            <span className="text-[10px] font-mono text-[#9DA1AD]">
                              Format .JPG / .JPEG / .PNG · Maks 5 MB
                            </span>
                            <input
                              id="sim-c-upload-input"
                              type="file"
                              accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                              onChange={(e) =>
                                validateAndSetSimFile(
                                  e.target.files?.[0],
                                  setSimCFile,
                                  setSimCPreview,
                                  setSimCError,
                                  simCPreview,
                                )
                              }
                              className="sr-only"
                              aria-label="Pilih berkas foto fisik SIM C untuk diunggah"
                            />
                          </label>
                        ) : (
                          <div className="relative aspect-[16/10] rounded-xl overflow-hidden border border-white/10 bg-[#0B0C0E]">
                            <img
                              src={simCPreview}
                              alt="Pratinjau foto SIM C yang akan diunggah"
                              loading="lazy"
                              className="w-full h-full object-cover"
                            />
                            <button
                              type="button"
                              onClick={handleRemoveSimCSelection}
                              className="absolute top-2 right-2 p-1.5 rounded-lg bg-black/60 text-white border border-white/20 hover:bg-black/80 transition focus:outline-none focus:ring-2 focus:ring-[#D90429]"
                              aria-label="Hapus foto SIM C yang dipilih"
                            >
                              <X size={14} aria-hidden="true" />
                            </button>
                            <div className="absolute bottom-2 left-2 text-[10px] font-mono bg-black/60 backdrop-blur-sm px-2 py-0.5 rounded text-white/80 max-w-[80%] truncate">
                              {simCFile?.name} · {(simCFile?.size / (1024 * 1024)).toFixed(2)} MB
                            </div>
                          </div>
                        )}

                        {/* Tombol submit SIM C */}
                        <button
                          type="submit"
                          disabled={!simCFile || !simCNumber.trim() || isUploadingSimC}
                          className="w-full py-2.5 px-4 rounded-xl bg-[#D90429] hover:bg-[#b00320] disabled:bg-[#D90429]/40 text-white font-mono text-xs font-bold flex items-center justify-center gap-2 transition cursor-pointer disabled:cursor-not-allowed shadow-[0_0_16px_rgba(217,4,41,0.3)] disabled:shadow-none focus:outline-none focus:ring-2 focus:ring-[#D90429] focus:ring-offset-2 focus:ring-offset-[#141416]"
                        >
                          {isUploadingSimC ? (
                            <>
                              <Loader2 size={14} className="animate-spin" aria-hidden="true" />
                              <span>Mendaftarkan SIM C...</span>
                            </>
                          ) : (
                            <>
                              <Upload size={14} aria-hidden="true" />
                              <span>{displayProfile.sim_c_photo_url ? 'Perbarui SIM C' : 'Daftarkan SIM C'}</span>
                            </>
                          )}
                        </button>
                      </form>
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

                        <div className="flex flex-col items-end gap-1.5">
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
                          {selectedVehicle.dpPaymentStatus === 'rejected' && (
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D90429]/30 bg-[#D90429]/10 px-2.5 py-1 text-[10px] font-mono font-bold text-[#FF647C]">
                              <AlertCircle size={12} />
                              BUKTI DP DITOLAK
                            </span>
                          )}
                        </div>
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
                                <div className="space-y-1.5">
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
                                  {row.dpPaymentStatus === 'rejected' && (
                                    <>
                                      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D90429]/30 bg-[#D90429]/10 px-2.5 py-1 text-[10.5px] font-mono font-bold text-[#FF647C]">
                                        <AlertCircle size={12} />
                                        BUKTI DP DITOLAK
                                      </span>
                                      <p className="max-w-[260px] break-words text-[11px] leading-5 text-[#FF9AAA]">
                                        Alasan: {row.rejectionReason || 'Alasan penolakan tidak tersedia.'}
                                      </p>
                                    </>
                                  )}
                                </div>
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
                  Plat: {selectedFleetModal.license_plate || 'tidak tersedia'} • Kelas:{' '}
                  {selectedFleetModal.category}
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
              <FleetVehicleImage src={selectedFleetModal.image_url} alt={selectedFleetModal.name} />
            </div>

            <p className="text-xs leading-relaxed text-[#9DA1AD]">
              {selectedFleetModal.description || 'Deskripsi kendaraan belum tersedia.'}
            </p>

            {/* Quick Metrics Strip (100% Data Faktual Database - TASK-05) */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono text-xs">
              <div className="rounded-xl border border-white/[0.08] bg-[#0B0C0E] p-3 text-center">
                <span className="text-[9.5px] uppercase text-[#636773] block">Status Unit</span>
                <span
                  className={`font-bold mt-0.5 block ${
                    selectedFleetModal.status === 'available'
                      ? 'text-emerald-400'
                      : selectedFleetModal.status === 'rented'
                        ? 'text-amber-400'
                        : 'text-[#D0D2D8]'
                  }`}
                >
                  {getFleetAvailabilityLabel(selectedFleetModal.status)}
                </span>
              </div>
              <div className="rounded-xl border border-white/[0.08] bg-[#0B0C0E] p-3 text-center">
                <span className="text-[9.5px] uppercase text-[#636773] block">Pelat Nomor</span>
                <span className="font-bold text-[#F5F5F7] mt-0.5 block">
                  {selectedFleetModal.license_plate || 'Tidak tersedia'}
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
                  {selectedFleetModal.daily_rate !== null
                    ? formatIDR(selectedFleetModal.daily_rate)
                    : 'Tarif belum tersedia'}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-white/[0.08]">
              <div>
                <span className="text-[10px] font-mono text-[#636773] block uppercase">
                  Uang Muka Reservasi (DP 30%)
                </span>
                <span className="font-mono text-sm font-bold text-white">
                  {selectedFleetModal.daily_rate !== null
                    ? formatIDR(selectedFleetModal.daily_rate * 0.3)
                    : 'Tarif belum tersedia'}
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
                  ref={directBookingTriggerRef}
                  disabled={!selectedFleetModal.canReserve}
                  onClick={() => handleOpenDirectBooking(selectedFleetModal)}
                  className={`flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-mono font-bold transition-all ${
                    selectedFleetModal.canReserve
                      ? 'bg-[#D90429] hover:bg-[#B00320] text-white shadow-[0_0_12px_rgba(217,4,41,0.5)] cursor-pointer'
                      : 'bg-white/5 border border-white/10 text-[#636773] cursor-not-allowed'
                  }`}
                >
                  <span>
                    {selectedFleetModal.canReserve
                      ? 'Reservasi Sekarang'
                      : selectedFleetModal.status === 'rented'
                        ? 'Unit Sedang Direservasi'
                        : selectedFleetModal.status === 'maintenance'
                          ? 'Unit Dalam Perawatan'
                          : selectedFleetModal.status === 'available'
                            ? 'Tarif Belum Tersedia'
                            : 'Ketersediaan Belum Diketahui'}
                  </span>
                  <ArrowRight size={14} />
                </button>
                <a
                  href={`https://wa.me/6281234567890?text=Halo%20KendaraKu%20Atelier,%20saya%20tertarik%20untuk%20mereservasi%20unit%20${encodeURIComponent(
                    selectedFleetModal.name,
                  )}%20(${selectedFleetModal.license_plate || 'plat-tidak-tersedia'}).`}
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
          aria-labelledby="direct-booking-modal-title"
          aria-describedby="direct-booking-modal-description"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in overflow-y-auto"
          onClick={handleCloseDirectBooking}
        >
          <div
            ref={directBookingDialogRef}
            tabIndex={-1}
            onKeyDown={handleDirectBookingDialogKeyDown}
            className="relative w-full max-w-xl bg-[#141416] border border-white/[0.12] rounded-2xl p-5 sm:p-7 shadow-2xl shadow-black/80 space-y-5 my-8 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header Modal */}
            <div className="flex items-start justify-between gap-4 border-b border-white/[0.08] pb-4">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-widest text-[#D90429] font-bold block mb-1">
                  RESERVASI SEWA LANGSUNG
                </span>
                <h3
                  id="direct-booking-modal-title"
                  className="text-lg sm:text-xl font-bold font-display text-[#F5F5F7] tracking-tight"
                >
                  {directBookingVehicle.name}
                </h3>
                <span id="direct-booking-modal-description" className="text-xs font-mono text-[#9DA1AD]">
                  Plat: {directBookingVehicle.license_plate || 'tidak tersedia'} •{' '}
                  {directBookingVehicle.category}
                </span>
              </div>
              <button
                type="button"
                disabled={isSubmittingDirectBooking}
                onClick={handleCloseDirectBooking}
                aria-label="Tutup Formulir Reservasi"
                className="p-1.5 rounded-lg border border-white/10 text-[#9DA1AD] hover:text-[#F5F5F7] hover:bg-white/[0.04] transition cursor-pointer disabled:opacity-50"
              >
                <X size={18} />
              </button>
            </div>

            {/* Banner Ringkasan Unit */}
            <div className="flex items-center gap-4 p-3 rounded-xl border border-white/[0.08] bg-[#0B0C0E]">
              <div className="h-14 w-20 shrink-0 overflow-hidden rounded-lg border border-white/10">
                <FleetVehicleImage
                  src={directBookingVehicle.image_url}
                  alt={directBookingVehicle.name}
                />
              </div>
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
                  <label htmlFor="direct-booking-start" className="block text-[10.5px] font-mono uppercase tracking-wider text-[#9DA1AD] mb-1.5">
                    Tanggal Mulai Sewa (H+1) *
                  </label>
                  <div className="relative">
                    <input
                      ref={directBookingStartDateRef}
                      id="direct-booking-start"
                      type="date"
                      required
                      min={tomorrowStr}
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
                  <label htmlFor="direct-booking-end" className="block text-[10.5px] font-mono uppercase tracking-wider text-[#9DA1AD] mb-1.5">
                    Tanggal Selesai Sewa *
                  </label>
                  <div className="relative">
                    <input
                      id="direct-booking-end"
                      type="date"
                      required
                      min={directBookingForm.startDate || tomorrowStr}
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

              {/* Kalkulasi Otomatis (Reaktif & Transparan) */}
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
                    <span>Diskon Durasi Bertingkat ({directBookingMetrics.days >= 7 ? '20%' : '10%'}):</span>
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
                <div className="flex items-center justify-between text-[#9DA1AD] text-[11px] pt-1 border-t border-white/[0.04]">
                  <span>Sisa Pelunasan (70% saat serah terima):</span>
                  <span className="text-white/80">
                    {formatIDR(directBookingMetrics.totalPrice - directBookingMetrics.dpAmount)}
                  </span>
                </div>
              </div>

              {/* Pemilihan Rekening Tujuan Transfer (BCA, Mandiri, BNI, QRIS) */}
              <div>
                <span
                  id="direct-booking-payment-method-label"
                  className="block text-[10.5px] font-mono uppercase tracking-wider text-[#9DA1AD] mb-2"
                >
                  Metode Pembayaran Transfer *
                </span>
                <div
                  role="group"
                  aria-labelledby="direct-booking-payment-method-label"
                  className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-mono"
                >
                  {PAYMENT_CHANNELS.map((ch) => {
                    const isSelected = directBookingForm.paymentMethod === ch.id
                    return (
                      <button
                        key={ch.id}
                        type="button"
                        aria-pressed={isSelected}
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
                        <span className="mt-1 block font-mono text-xs font-semibold text-[#D90429]">
                          {ch.accountNumber}
                        </span>
                        <span className="text-[10px] text-[#9DA1AD] block">
                          {ch.accountHolder}
                        </span>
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
                      <div className="flex items-center gap-3 text-left truncate min-w-0">
                        {directBookingFilePreview ? (
                          <img
                            src={directBookingFilePreview}
                            alt="Bukti Transfer Preview"
                            className="w-12 h-12 object-cover rounded-md border border-white/10 shrink-0"
                          />
                        ) : (
                          <div className="p-2 rounded-lg bg-red-500/10 border border-red-500/20 text-[#D90429] shrink-0">
                            <FileText size={20} />
                          </div>
                        )}
                        <div className="truncate min-w-0">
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
                        onClick={handleRemoveDirectBookingProof}
                        className="text-xs font-mono text-red-400 hover:text-red-300 ml-3 shrink-0 cursor-pointer"
                      >
                        Hapus
                      </button>
                    </div>
                  ) : (
                    <label
                      htmlFor="direct-booking-proof"
                      className="flex flex-col items-center justify-center cursor-pointer py-2 focus-within:rounded-lg focus-within:ring-2 focus-within:ring-[#D90429] focus-within:ring-offset-2 focus-within:ring-offset-[#0B0C0E]"
                    >
                      <Upload size={22} className="text-[#636773] mb-2" />
                      <span className="text-xs font-mono text-[#F5F5F7] font-semibold">
                        Pilih Berkas Struk Transfer
                      </span>
                      <span id="direct-booking-proof-help" className="text-[10px] font-mono text-[#9DA1AD] mt-1">
                        Format: JPG, JPEG, PNG, PDF (Maks. 5 MB)
                      </span>
                      <input
                        ref={directBookingProofInputRef}
                        id="direct-booking-proof"
                        type="file"
                        accept="image/jpeg,image/jpg,image/png,application/pdf"
                        aria-describedby="direct-booking-proof-help"
                        aria-required="true"
                        onChange={handleDirectBookingProofChange}
                        className="sr-only"
                      />
                    </label>
                  )}
                </div>
              </div>

              {/* Catatan / Instruksi Pengantaran */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="direct-booking-notes" className="text-[10.5px] font-mono uppercase tracking-wider text-[#9DA1AD]">
                    Catatan Tambahan / Instruksi Pengantaran (Opsional)
                  </label>
                  <span className="text-[10px] font-mono text-[#636773]">
                    {directBookingForm.notes ? directBookingForm.notes.length : 0}/500
                  </span>
                </div>
                <textarea
                  id="direct-booking-notes"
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
                <div
                  id="direct-booking-error"
                  role="alert"
                  aria-live="assertive"
                  aria-atomic="true"
                  className="flex items-start gap-2.5 p-3 rounded-xl border border-red-500/30 bg-red-500/10 text-red-400 text-xs"
                >
                  <AlertTriangle size={16} className="shrink-0 mt-0.5" />
                  <p className="leading-relaxed">{directBookingError}</p>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-3 pt-2 border-t border-white/[0.08]">
                <button
                  type="button"
                  disabled={isSubmittingDirectBooking}
                  onClick={handleCloseDirectBooking}
                  className="px-4 py-2.5 rounded-xl border border-white/10 hover:border-white/20 text-xs font-mono text-[#9DA1AD] hover:text-white transition disabled:opacity-50 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingDirectBooking || !directBookingMetrics.isValid || !directBookingForm.paymentProof}
                  aria-busy={isSubmittingDirectBooking}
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
          aria-hidden={Boolean(confirmCancelModalReservation)}
          inert={Boolean(confirmCancelModalReservation)}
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
                {activeModalReservation.dpPaymentStatus === 'rejected' && (
                  <span className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-[#D90429]/30 bg-[#D90429]/10 px-2.5 py-1 text-[10px] font-mono font-bold text-[#FF647C]">
                    <AlertCircle size={12} />
                    BUKTI DP DITOLAK
                  </span>
                )}
              </div>
            </div>

            {activeModalReservation.dpPaymentStatus === 'rejected' && (
              <div className="rounded-xl border border-[#D90429]/30 bg-[#D90429]/10 p-3.5">
                <span className="text-[10px] font-mono uppercase text-[#FF647C] block">
                  Alasan Penolakan Pembayaran
                </span>
                <p className="mt-1 break-words text-xs font-medium leading-relaxed text-[#F5F5F7]">
                  {activeModalReservation.rejectionReason || 'Alasan penolakan tidak tersedia.'}
                </p>
              </div>
            )}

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
              <div className="flex justify-between text-[#9DA1AD]">
                <span>{getDpPaymentStatusLabel(activeModalReservation.dpPaymentStatus)}</span>
                <span>
                  {activeModalReservation.dpAmount !== null && activeModalReservation.dpAmount !== undefined
                    ? formatIDR(activeModalReservation.dpAmount)
                    : '—'}
                </span>
              </div>
              <div className="flex justify-between text-[#FBBF24]">
                <span>Sisa Pelunasan Tagihan</span>
                <span>{formatIDR(activeModalReservation.balanceDue)}</span>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-between gap-3 pt-3 border-t border-white/[0.08]">
              {activeModalReservation.canCancel === true ? (
                <div className="flex items-center gap-2">
                  {activeModalReservation.dpPaymentStatus === 'rejected' && (
                    <button
                      type="button"
                      onClick={() => openReuploadModal(activeModalReservation)}
                      className="px-3.5 py-2 rounded-xl bg-[#D90429] text-xs font-mono font-bold text-white hover:bg-[#b00320] transition flex items-center gap-1.5 cursor-pointer shadow-md shadow-[#D90429]/20"
                    >
                      <Upload size={14} />
                      <span>Unggah Ulang Bukti</span>
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={isCancelling}
                    onClick={() => requestCancelReservation(activeModalReservation)}
                    className="px-3.5 py-2 rounded-xl border border-red-500/30 bg-red-500/10 text-xs font-mono font-bold text-red-400 hover:bg-red-500/20 hover:border-red-500/50 transition flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
                  >
                    <X size={14} />
                    <span>Batalkan</span>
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

      {/* Dialog pembatalan reservasi: ringkasan transaksi dan konfirmasi eksplisit sebelum PUT. */}
      {confirmCancelModalReservation && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-[#07080A]/85 p-4 backdrop-blur-md animate-fade-in"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeCancelConfirmation()
          }}
        >
          <div
            ref={cancelDialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="cancel-reservation-title"
            aria-describedby="cancel-reservation-description"
            aria-busy={isCancelling}
            tabIndex={-1}
            className="w-full max-w-lg rounded-2xl border border-[#D90429]/30 bg-[#141416] p-6 shadow-2xl shadow-black/80 focus:outline-none focus:ring-2 focus:ring-[#D90429] focus:ring-offset-2 focus:ring-offset-[#0B0C0E] sm:p-8"
          >
            <div className="flex items-start gap-4 border-b border-white/[0.08] pb-5">
              <AlertTriangle size={21} aria-hidden="true" className="mt-1 shrink-0 text-[#FF647C]" />
              <div>
                <span className="block font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#FF647C]">
                  Pembatalan Kontrak Reservasi
                </span>
                <h2
                  id="cancel-reservation-title"
                  className="mt-1 font-display text-xl font-bold tracking-tight text-[#F5F5F7]"
                >
                  Batalkan reservasi ini?
                </h2>
              </div>
            </div>

            <p
              id="cancel-reservation-description"
              className="mt-5 text-sm leading-6 text-[#C3C5CC]"
            >
              Tindakan ini permanen. Setelah dibatalkan, slot kendaraan akan dilepas kembali untuk
              pelanggan lain.
            </p>

            <dl className="mt-5 divide-y divide-white/[0.08] border-y border-white/[0.08] font-mono text-xs">
              <div className="flex items-start justify-between gap-4 py-3">
                <dt className="text-[#9DA1AD]">Kendaraan</dt>
                <dd className="text-right font-semibold text-[#F5F5F7]">
                  {confirmCancelModalReservation.unitTitle}
                  {confirmCancelModalReservation.telemetryPlate
                    ? ` · ${confirmCancelModalReservation.telemetryPlate}`
                    : ''}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-4 py-3">
                <dt className="text-[#9DA1AD]">Tanggal sewa</dt>
                <dd className="text-right font-semibold text-[#F5F5F7]">
                  {confirmCancelModalReservation.rentalPeriod}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-4 py-3">
                <dt className="text-[#9DA1AD]">Total transaksi</dt>
                <dd className="text-right font-semibold text-[#F5F5F7]">
                  {formatIDR(confirmCancelModalReservation.totalPrice)}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-4 py-3">
                <dt className="text-[#9DA1AD]">Nomor booking</dt>
                <dd className="text-right font-semibold text-[#F5F5F7]">
                  {confirmCancelModalReservation.code}
                </dd>
              </div>
            </dl>

            {cancelError && (
              <p
                role="alert"
                aria-live="assertive"
                className="mt-4 rounded-lg border border-[#D90429]/40 bg-[#D90429]/10 px-3.5 py-3 text-xs leading-5 text-[#FF9AAA]"
              >
                {cancelError}
              </p>
            )}

            <div className="mt-6 flex flex-col-reverse justify-end gap-3 sm:flex-row">
              <button
                ref={cancelBackButtonRef}
                type="button"
                disabled={isCancelling}
                onClick={closeCancelConfirmation}
                className="min-h-11 rounded-xl border border-white/15 px-5 py-2.5 font-mono text-xs font-semibold text-[#C3C5CC] transition hover:border-white/30 hover:text-[#F5F5F7] focus:outline-none focus:ring-2 focus:ring-[#D90429] focus:ring-offset-2 focus:ring-offset-[#141416] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Kembali
              </button>
              <button
                type="button"
                disabled={isCancelling || confirmCancelModalReservation.canCancel !== true}
                onClick={handleCancelReservation}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#D90429]/60 bg-[#D90429] px-5 py-2.5 font-mono text-xs font-bold text-white shadow-[0_0_16px_rgba(217,4,41,0.25)] transition hover:bg-[#B00320] focus:outline-none focus:ring-2 focus:ring-[#FF647C] focus:ring-offset-2 focus:ring-offset-[#141416] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isCancelling ? (
                  <>
                    <Loader2 size={14} aria-hidden="true" className="animate-spin" />
                    <span>Membatalkan...</span>
                  </>
                ) : (
                  'Ya, Batalkan Reservasi'
                )}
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
            if (e.target === e.currentTarget) closeReuploadModal()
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
                aria-label="Tutup unggah ulang bukti pembayaran"
                disabled={isReuploading}
                onClick={closeReuploadModal}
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

            {reuploadSuccess && (
              <div
                role="status"
                className="mt-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs leading-5 text-emerald-300 font-sans"
              >
                {reuploadSuccess}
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
                <span className="text-white">Nominal DP dari server:</span>
                <span className="text-emerald-400 font-telemetry text-base">
                  {activeReuploadModalReservation.dpAmount !== null &&
                  activeReuploadModalReservation.dpAmount !== undefined
                    ? formatIDR(activeReuploadModalReservation.dpAmount)
                    : 'Belum tersedia'}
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
                  disabled={isReuploading || Boolean(reuploadSuccess)}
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
                  onClick={closeReuploadModal}
                  className="rounded-xl border border-white/10 px-4 py-2.5 text-xs font-mono text-[#9DA1AD] hover:bg-white/5 cursor-pointer"
                >
                  {reuploadSuccess ? 'Tutup' : 'Batal'}
                </button>
                <button
                  type="submit"
                  disabled={isReuploading || Boolean(reuploadSuccess)}
                  className="flex items-center gap-1.5 rounded-xl bg-[#D90429] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#b00320] transition disabled:bg-neutral-800 disabled:text-neutral-500 disabled:cursor-not-allowed cursor-pointer shadow-lg shadow-[#D90429]/30"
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
