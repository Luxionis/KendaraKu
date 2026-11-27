/**
 * =============================================================================
 * KENDARAKU BALI ATELIER — BESPOKE CUSTOMER PORTAL DASHBOARD
 * =============================================================================
 * Production-grade, ultra-luxury digital atelier interface for KendaraKu.
 * Refactored into a high-performance, modular orchestrator adhering strictly
 * to DESIGN.md and AGENTS.md (Ponytail + Impeccable + Web Quality):
 * - Visual Direction: "Dark Luxury Minimalism" + "Kinetic Automotive Atelier"
 * - Deep obsidian continuity (#0B0C0E), hairline borders, sculpted glassmorphism
 * - Typographic hierarchy: Syne (Display), Space Grotesk (Telemetry / Mono)
 * - Strict Anti-Slop: Zero fake telemetry, no artificial passcodes
 * - Fully modular architecture:
 *     • Views: DashboardOverviewView, FleetCatalogView, ReservationLedgerView, CustomerProfileView
 *     • Modals: FleetSpecificationModal, DirectReservationModal, ReservationDossierModal,
 *               CancelConfirmationModal, ReuploadPaymentModal, KycVerificationGateModal
 * =============================================================================
 */

import { useState, useMemo, useEffect, useRef, useCallback } from 'react'
import { Link } from 'react-router-dom'
import {
  LayoutDashboard,
  Home,
  CarFront,
  Clock3,
  Search,
  LogOut,
  Lock,
  User,
} from 'lucide-react'
import api from '../api/axios'

// Utilities & Shared Helpers
import {
  toFiniteNumber,
  isRentalReference,
  rentalMatchesReference,
  FALLBACK_CATEGORIES,
} from '../components/customer/customerUtils'

// Modular Sub-Views
import DashboardOverviewView from '../components/customer/views/DashboardOverviewView'
import FleetCatalogView from '../components/customer/views/FleetCatalogView'
import ReservationLedgerView from '../components/customer/views/ReservationLedgerView'
import CustomerProfileView from '../components/customer/views/CustomerProfileView'

// Modular Dialog Modals
import FleetSpecificationModal from '../components/customer/modals/FleetSpecificationModal'
import DirectReservationModal from '../components/customer/modals/DirectReservationModal'
import ReservationDossierModal from '../components/customer/modals/ReservationDossierModal'
import CancelConfirmationModal from '../components/customer/modals/CancelConfirmationModal'
import ReuploadPaymentModal from '../components/customer/modals/ReuploadPaymentModal'
import KycVerificationGateModal from '../components/customer/modals/KycVerificationGateModal'
import ReviewModal from '../components/customer/modals/ReviewModal'
import SettlementPaymentModal from '../components/customer/modals/SettlementPaymentModal'

// Modular Cart Components & Utilities
import MultiItemCartDrawer from '../components/cart/MultiItemCartDrawer'
import PaymentPreviewModal from '../components/cart/PaymentPreviewModal'
import LogoutCartConfirmModal from '../components/cart/LogoutCartConfirmModal'
import {
  getCartStorageKey,
  normalizeCartVehicle,
  futureDate,
} from '../components/cart/cartUtils'

export default function CustomerDashboard({
  user,
  onLogout,
  cart: externalCart,
  setCart: externalSetCart,
  onAddToCart: externalAddToCart,
  onUpdateQuantity: externalUpdateQuantity,
  onUpdateItemDates: externalUpdateItemDates,
  onToggleAddon: externalToggleAddon,
  onRemoveItem: externalRemoveItem,
}) {
  // Sesi Pengguna Aktif & Role Guard
  const activeUser = useMemo(() => {
    if (user && typeof user === 'object') return user
    try {
      const saved = localStorage.getItem('kendaraku_user')
      if (saved) return JSON.parse(saved)
    } catch {
      // ignore
    }
    return null
  }, [user])

  const isUserLoggedIn = Boolean(activeUser && activeUser.isLoggedIn)

  // Navigation & Search State
  const [activeNav, setActiveNav] = useState('dashboard') // 'dashboard' | 'fleet' | 'ledger' | 'profile'
  const [searchQuery, setSearchQuery] = useState('')
  const [toastMessage, setToastMessage] = useState('')
  const searchInputRef = useRef(null)

  // User Profile & KYC State
  const [profileData, setProfileData] = useState(null)
  const [kycStatus, setKycStatus] = useState('unverified')
  const [kycRejectedReason, setKycRejectedReason] = useState('')
  const [isLoadingProfile, setIsLoadingProfile] = useState(false)

  // Reservations & Ledger State
  const [reservations, setReservations] = useState([])
  const [isLoadingRentals, setIsLoadingRentals] = useState(true)
  const [isBackendConnected, setIsBackendConnected] = useState(true)
  const [hasLoadedLedger, setHasLoadedLedger] = useState(false)
  const [ledgerRefreshError, setLedgerRefreshError] = useState('')
  const [isRefreshingLedger, setIsRefreshingLedger] = useState(false)
  const [bookingRefreshNotice, setBookingRefreshNotice] = useState(null)

  // Fleet Catalog State
  const [fleetVehicles, setFleetVehicles] = useState([])
  const [fleetCategories, setFleetCategories] = useState(FALLBACK_CATEGORIES)
  const [isLoadingFleet, setIsLoadingFleet] = useState(true)
  const [fleetError, setFleetError] = useState('')
  const [fleetCategoryError, setFleetCategoryError] = useState('')

  // Modal Dialog States
  const [selectedFleetModal, setSelectedFleetModal] = useState(null)
  const [directBookingVehicle, setDirectBookingVehicle] = useState(null)
  const [activeModalReservation, setActiveModalReservation] = useState(null)
  const [confirmCancelModalReservation, setConfirmCancelModalReservation] = useState(null)
  const [activeReuploadModalReservation, setActiveReuploadModalReservation] = useState(null)
  const [isKycGateModalOpen, setIsKycGateModalOpen] = useState(false)
  const [activeReviewItem, setActiveReviewItem] = useState(null)
  const [activeSettlementModal, setActiveSettlementModal] = useState(null)

  // Cart State (Synchronized via user-scoped storage key kendaraku_cart_userId)
  const cartKey = useMemo(() => getCartStorageKey(activeUser), [activeUser])
  const [internalCart, setInternalCart] = useState(() => {
    try {
      const saved = localStorage.getItem(getCartStorageKey(activeUser))
      return saved ? JSON.parse(saved) : []
    } catch {
      return []
    }
  })

  const cart = externalCart !== undefined ? externalCart : internalCart
  const setCart = externalSetCart || setInternalCart

  // Auto-persist cart if internally managed
  useEffect(() => {
    if (externalCart === undefined) {
      try {
        localStorage.setItem(cartKey, JSON.stringify(cart))
      } catch {
        // ignore
      }
    }
  }, [cart, cartKey, externalCart])

  const totalCartUnits = useMemo(
    () => cart.reduce((sum, item) => sum + (item.quantity || 1), 0),
    [cart],
  )

  const [isCartOpen, setIsCartOpen] = useState(false)
  const [isPaymentOpen, setIsPaymentOpen] = useState(false)
  const [isLogoutConfirmOpen, setIsLogoutConfirmOpen] = useState(false)
  const [tripFilterDates, setTripFilterDates] = useState({ start: '', end: '' })

  const handleAddToCart = (vehicle) => {
    if (externalAddToCart) {
      externalAddToCart(vehicle)
      return
    }
    const norm = normalizeCartVehicle(vehicle)
    setCart((prev) => {
      const existing = prev.find((item) => item.vehicle.id === norm.id)
      if (existing) {
        showToast(`Kuantitas ${norm.name} bertambah (+1) di keranjang!`)
        return prev.map((item) =>
          item.vehicle.id === norm.id
            ? { ...item, quantity: (item.quantity || 1) + 1 }
            : item,
        )
      }
      const newItem = {
        cartItemId: `${norm.id}-${Date.now()}`,
        vehicle: norm,
        startDate: tripFilterDates.start || futureDate(1),
        endDate: tripFilterDates.end || futureDate(2),
        selectedAddons: [],
        quantity: 1,
      }
      showToast(`${norm.name} ditambahkan ke keranjang!`)
      return [...prev, newItem]
    })
    setIsCartOpen(true)
  }

  const handleUpdateQuantity = (cartItemId, newQty) => {
    if (externalUpdateQuantity) {
      externalUpdateQuantity(cartItemId, newQty)
      return
    }
    if (newQty < 1) return
    setCart((prev) =>
      prev.map((item) =>
        item.cartItemId === cartItemId ? { ...item, quantity: Math.max(1, newQty) } : item,
      ),
    )
  }

  const handleUpdateItemDates = (cartItemId, startDate, endDate) => {
    if (externalUpdateItemDates) {
      externalUpdateItemDates(cartItemId, startDate, endDate)
      return
    }
    setCart((prev) =>
      prev.map((item) =>
        item.cartItemId === cartItemId ? { ...item, startDate, endDate } : item,
      ),
    )
  }

  const handleToggleAddon = (cartItemId, addonId) => {
    if (externalToggleAddon) {
      externalToggleAddon(cartItemId, addonId)
      return
    }
    setCart((prev) =>
      prev.map((item) => {
        if (item.cartItemId !== cartItemId) return item
        const exists = (item.selectedAddons || []).includes(addonId)
        return {
          ...item,
          selectedAddons: exists
            ? item.selectedAddons.filter((id) => id !== addonId)
            : [...(item.selectedAddons || []), addonId],
        }
      }),
    )
  }

  const handleRemoveItem = (cartItemId) => {
    if (externalRemoveItem) {
      externalRemoveItem(cartItemId)
      return
    }
    setCart((prev) => prev.filter((item) => item.cartItemId !== cartItemId))
  }

  // Logout Interception Handler (Rule 1 & Rule 3)
  const handleTriggerLogout = () => {
    setIsUserMenuOpen(false)
    if (cart.length > 0) {
      setIsLogoutConfirmOpen(true)
    } else {
      if (onLogout) onLogout()
    }
  }

  const handleConfirmLogoutWithClearCart = () => {
    setIsLogoutConfirmOpen(false)
    try {
      localStorage.removeItem(cartKey)
    } catch {
      // ignore
    }
    setCart([])
    if (onLogout) onLogout()
  }

  // Cancel Action State & Accessibility Refs
  const [isCancelling, setIsCancelling] = useState(false)
  const [cancelError, setCancelError] = useState('')
  const cancelDialogRef = useRef(null)
  const cancelBackButtonRef = useRef(null)
  const cancelReturnFocusRef = useRef(null)
  const cancelDialogWasOpenRef = useRef(false)
  const cancelSubmitLockRef = useRef(false)
  const directBookingTriggerRef = useRef(null)
  const ledgerHeadingRef = useRef(null)
  const ledgerRequestSequenceRef = useRef(0)
  const pendingLedgerExpectationRef = useRef(null)
  const pendingLedgerStatusExpectationRef = useRef(null)

  // User dropdown menu popup
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false)
  const userMenuRef = useRef(null)

  const showToast = useCallback((msg) => {
    setToastMessage(msg)
    setTimeout(() => setToastMessage(''), 3000)
  }, [])

  // Close user menu popup when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setIsUserMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // Accessibility: Cancel Dialog Tab Trap, Escape, and Focus Restore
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

  // Global Keyboard Shortcuts (Ctrl + K to search, Escape to close modals)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        searchInputRef.current?.focus()
      }
      if (e.key === 'Escape') {
        if (isCartOpen) {
          setIsCartOpen(false)
          return
        }
        if (isPaymentOpen) {
          setIsPaymentOpen(false)
          return
        }
        if (isLogoutConfirmOpen) {
          setIsLogoutConfirmOpen(false)
          return
        }
        if (directBookingVehicle) {
          setDirectBookingVehicle(null)
          return
        }
        if (isKycGateModalOpen) {
          setIsKycGateModalOpen(false)
          return
        }
        setActiveModalReservation(null)
        setSelectedFleetModal(null)
        setActiveReuploadModalReservation(null)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [directBookingVehicle, isKycGateModalOpen, isCartOpen, isPaymentOpen, isLogoutConfirmOpen])

  // Focus management on route/nav switches
  useEffect(() => {
    if (activeNav === 'ledger' && !selectedFleetModal && !directBookingVehicle) {
      ledgerHeadingRef.current?.focus()
    }
  }, [activeNav, selectedFleetModal, directBookingVehicle])

  /* =========================================================================
   * DATA FETCHING PARALEL: GET /api/categories, GET /api/vehicles (dengan anti-collision filter)
   * ========================================================================= */
  const fetchFleetCatalog = useCallback(async (customDates = null) => {
    setIsLoadingFleet(true)
    setFleetError('')
    setFleetCategoryError('')

    const dates = customDates !== null ? customDates : tripFilterDates
    const vehicleParams = { all: 'true' }
    if (dates?.start && dates?.end) {
      vehicleParams.start_date = dates.start
      vehicleParams.end_date = dates.end
    }

    try {
      const [categoriesRes, vehiclesRes] = await Promise.allSettled([
        api.get('/categories'),
        api.get('/vehicles', { params: vehicleParams }),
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
  }, [tripFilterDates])

  const handleApplyTripDates = useCallback(
    async (dates) => {
      setTripFilterDates(dates)
      await fetchFleetCatalog(dates)
      showToast(`Menampilkan armada bebas jadwal: ${dates.start} s/d ${dates.end}`)
    },
    [fetchFleetCatalog, showToast],
  )

  const handleClearTripDates = useCallback(async () => {
    setTripFilterDates({ start: '', end: '' })
    await fetchFleetCatalog({ start: '', end: '' })
    showToast('Filter jadwal dibatalkan. Menampilkan seluruh armada.')
  }, [fetchFleetCatalog, showToast])

  /* =========================================================================
   * DATA FETCHING PARALEL: GET /api/rentals, GET /api/profile, fetchFleetCatalog
   * ========================================================================= */
  const fetchAllDashboardData = useCallback(
    async ({ expectedRental = pendingLedgerExpectationRef.current } = {}) => {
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

        // 1. Sinkronisasi Profil & KYC (TASK-A07 & TASK-A08)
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
        if (rentalsRes.status !== 'fulfilled' || !Array.isArray(rentalsRes.value.data)) {
          setIsBackendConnected(false)
          setLedgerRefreshError(
            'Ledger gagal diperbarui. Data terakhir yang berhasil dimuat tetap ditampilkan.',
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
            const dpPaymentStatus = ['pending', 'verified', 'rejected'].includes(rawDpPaymentStatus)
              ? rawDpPaymentStatus
              : null

            const settlementPayment = Array.isArray(rental?.payments)
              ? rental.payments.find((payment) => payment?.payment_type === 'settlement')
              : null
            const rawSettlementStatus =
              typeof settlementPayment?.status === 'string'
                ? settlementPayment.status.toLowerCase()
                : null
            const settlementPaymentStatus = ['pending', 'verified', 'rejected'].includes(
              rawSettlementStatus,
            )
              ? rawSettlementStatus
              : null
            const settlementPaymentAmount = toFiniteNumber(settlementPayment?.amount)

            const finePayment = Array.isArray(rental?.payments)
              ? rental.payments.find((payment) => payment?.payment_type === 'fine')
              : null
            const rawFineStatus =
              typeof finePayment?.status === 'string' ? finePayment.status.toLowerCase() : null
            const finePaymentStatus = ['pending', 'verified', 'rejected'].includes(rawFineStatus)
              ? rawFineStatus
              : null
            const finePaymentAmount = toFiniteNumber(finePayment?.amount)

            const rentalNotes = typeof rental?.notes === 'string' ? rental.notes : ''
            const rejectionReason =
              dpPaymentStatus === 'rejected'
                ? (typeof dpPayment?.notes === 'string' && dpPayment.notes.trim()) ||
                  rentalNotes.match(/Bukti bayar ditolak:\s*([^|]+)/i)?.[1]?.trim() ||
                  null
                : settlementPaymentStatus === 'rejected'
                ? (typeof settlementPayment?.notes === 'string' && settlementPayment.notes.trim()) ||
                  null
                : null
            const dpPaymentAmount = toFiniteNumber(dpPayment?.amount)
            const verifiedDp = dpPaymentStatus === 'verified' ? dpPaymentAmount : null
            const verifiedSettlement =
              settlementPaymentStatus === 'verified' ? settlementPaymentAmount : null
            const totalRentalPrice = toFiniteNumber(rental.grand_total)
            const balanceDue =
              totalRentalPrice !== null && verifiedDp !== null
                ? Math.max(0, totalRentalPrice - verifiedDp - (verifiedSettlement || 0))
                : null

            // Financial Clearance Status:
            // - 'settled': Lunas 100% (Settlement terverifikasi atau balanceDue <= 0)
            // - 'settlement_pending': Bukti pelunasan 70% sudah diunggah, menunggu verifikasi admin
            // - 'settlement_rejected': Bukti pelunasan ditolak
            // - 'dp_verified': DP 30% terverifikasi, sisa 70% belum dibayar
            // - 'dp_pending': DP 30% menunggu verifikasi admin
            // - 'dp_rejected': Bukti DP ditolak
            // - 'unpaid': Belum ada bukti pembayaran
            const isFullyPaid =
              settlementPaymentStatus === 'verified' ||
              (balanceDue !== null && balanceDue <= 0 && verifiedDp !== null)
            const paymentClearance = isFullyPaid
              ? 'settled'
              : settlementPaymentStatus === 'pending'
              ? 'settlement_pending'
              : settlementPaymentStatus === 'rejected'
              ? 'settlement_rejected'
              : dpPaymentStatus === 'verified'
              ? 'dp_verified'
              : dpPaymentStatus === 'pending'
              ? 'dp_pending'
              : dpPaymentStatus === 'rejected'
              ? 'dp_rejected'
              : 'unpaid'
            const awaitingCancellationConfirmation =
              pendingLedgerStatusExpectationRef.current?.status === 'cancelled' &&
              rentalMatchesReference(rental, pendingLedgerStatusExpectationRef.current.rental)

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
                    : rentalStatus === 'approved' || rentalStatus === 'booked'
                    ? 'disetujui'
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
                  statusTheme:
                    isItemActive || rentalStatus === 'approved' || rentalStatus === 'booked'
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
                  settlementPayment,
                  settlementPaymentStatus,
                  settlementPaymentAmount,
                  finePayment,
                  finePaymentStatus,
                  finePaymentAmount,
                  isFullyPaid,
                  paymentClearance,
                  rentalItem: item,
                  rawRental: rental,
                  review: item.review || null,
                  returnRecord: item.returnRecord || item.return_record || null,
                  fineAmount: Number(item.returnRecord?.fine_amount || item.return_record?.fine_amount || 0),
                })
              })
            }
          })

          setReservations(transformed)
        } else {
          setReservations([])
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
    },
    [activeModalReservation, fetchFleetCatalog],
  )

  useEffect(() => {
    fetchAllDashboardData()
  }, [fetchAllDashboardData])

  // Handler Refresh Manual Ledger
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

  // Handler Pembatalan Reservasi (TASK-04)
  const requestCancelReservation = (reservation) => {
    if (reservation?.canCancel !== true) return
    cancelReturnFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null
    setCancelError('')
    setConfirmCancelModalReservation(reservation)
  }

  const closeCancelConfirmation = () => {
    if (cancelSubmitLockRef.current) return
    setConfirmCancelModalReservation(null)
    setCancelError('')
  }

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

  // Handler Buka Form Reservasi Langsung In-Dashboard (TASK-06 / TASK-A07)
  const handleOpenDirectBooking = (vehicle) => {
    if (!vehicle || !vehicle.canReserve) return

    if (kycStatus !== 'verified') {
      setIsKycGateModalOpen(true)
      return
    }

    setDirectBookingVehicle(vehicle)
  }

  const handleDirectBookingSuccess = async (bookingResponse) => {
    setDirectBookingVehicle(null)
    setSelectedFleetModal(null)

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

    setActiveNav('ledger')
  }

  // Handler Sukses Re-upload Bukti Transfer (TASK-03)
  const handleReuploadSuccess = async (resData, rentalId) => {
    setActiveReuploadModalReservation(null)
    const expectedRental = resData?.rental || { id: rentalId }
    await fetchAllDashboardData({ expectedRental })
    showToast(resData?.message || 'Bukti pembayaran berhasil diunggah ulang!')
  }

  // Handler Navigasi Gate KYC ke Modul Profil
  const handleNavigateToProfile = () => {
    setIsKycGateModalOpen(false)
    setActiveNav('profile')
    window.scrollTo({ top: 0, behavior: 'smooth' })
    showToast('Profil Saya & Dokumen Legalitas')
  }

  // Role Guard: Administrator dialihkan ke /admin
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

  // Auth Guard: Belum login dialihkan ke /login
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
      {/* SCULPTED VERTICAL SIDEBAR COMMAND STRIP                               */}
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
              showToast('Dashboard')
            }}
            title="Dashboard Overview"
            aria-label="Dashboard Overview"
            className={`relative p-3 rounded-xl transition-all duration-200 ease-out group cursor-pointer ${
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
          <button
            type="button"
            onClick={() => {
              if (activeNav !== 'fleet' && kycStatus !== 'verified') {
                setIsKycGateModalOpen(true)
                return
              }
              setActiveNav(activeNav === 'fleet' ? 'dashboard' : 'fleet')
              window.scrollTo({ top: 0, behavior: 'smooth' })
              showToast(activeNav === 'fleet' ? 'Dashboard' : 'Koleksi Armada Eksklusif')
            }}
            title="Katalog Koleksi Armada"
            aria-label="Katalog Koleksi Armada"
            className={`relative p-3 rounded-xl transition-all duration-200 ease-out group cursor-pointer ${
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
              showToast(activeNav === 'ledger' ? 'Dashboard' : 'Log Riwayat Reservasi')
            }}
            title="Log Reservasi"
            aria-label="Log Reservasi"
            className={`relative p-3 rounded-xl transition-all duration-200 ease-out group cursor-pointer ${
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

          {/* Item 4: Toggle-able Profile & Legalities Button (TASK-A08) */}
          <button
            type="button"
            onClick={() => {
              setActiveNav(activeNav === 'profile' ? 'dashboard' : 'profile')
              window.scrollTo({ top: 0, behavior: 'smooth' })
              showToast(activeNav === 'profile' ? 'Dashboard' : 'Profil Saya & Dokumen Legalitas')
            }}
            title="Profil Saya & Dokumen Legalitas"
            aria-label="Profil Saya & Dokumen Legalitas"
            className={`relative p-3 rounded-xl transition-all duration-200 ease-out group cursor-pointer ${
              activeNav === 'profile'
                ? 'bg-[#D90429] text-white shadow-[0_0_14px_rgba(217,4,41,0.5)]'
                : 'text-[#9DA1AD] hover:text-[#F5F5F7] hover:bg-white/[0.04]'
            }`}
          >
            <User size={19} className="stroke-[1.8]" />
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
            className="group relative p-2.5 rounded-xl border border-white/[0.08] bg-[#141416]/50 text-[#9DA1AD] hover:text-[#F5F5F7] hover:border-white/20 hover:bg-white/[0.06] transition-all duration-200 ease-out shadow-sm cursor-pointer"
          >
            <Home size={18} className="stroke-[1.8]" />
          </Link>

          {/* User Avatar with Hover & Click Logout Tooltip */}
          <div ref={userMenuRef} className="relative group">
            <button
              type="button"
              onClick={() => setIsUserMenuOpen((prev) => !prev)}
              title={`Akun: ${activeUser?.name || 'Customer VIP'} (Klik untuk menu)`}
              aria-label="Profil Pengguna & Sesi"
              aria-expanded={isUserMenuOpen}
              className={`h-9 w-9 rounded-full bg-[#1C1D21] border flex items-center justify-center font-mono text-xs font-bold text-[#F5F5F7] transition-all cursor-pointer ${
                isUserMenuOpen
                  ? 'border-[#D90429] ring-2 ring-[#D90429]/40 shadow-[0_0_12px_rgba(217,4,41,0.35)]'
                  : 'border-white/20 hover:border-[#D90429]'
              }`}
            >
              {activeUser?.name ? activeUser.name.slice(0, 2).toUpperCase() : 'CU'}
            </button>
            <span
              className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-[#0B0C0E] animate-pulse pointer-events-none"
              aria-label="Status Online"
            />

            {/* Floating Tooltip Menu */}
            <div
              className={`absolute left-full bottom-0 pl-3.5 z-50 transition-opacity duration-150 ${
                isUserMenuOpen ? 'flex' : 'hidden group-hover:flex'
              }`}
            >
              <div className="relative flex flex-col bg-[#141416] border border-white/10 rounded-xl p-3 shadow-2xl min-w-[165px] backdrop-blur-md">
                <span className="absolute -left-3.5 inset-y-0 w-3.5 cursor-pointer" aria-hidden="true" />

                <span className="text-[11px] font-mono text-[#F5F5F7] font-semibold truncate">
                  {activeUser?.name || 'Customer'}
                </span>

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
                  <User size={13} className="text-[#D90429]" />
                  <span>Profil & Legalitas</span>
                </button>

                {onLogout && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      handleTriggerLogout()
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

          {/* Cart Trigger Pill Button */}
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            aria-label={`Buka keranjang sewa (${totalCartUnits} unit)`}
            className="group relative flex items-center gap-2.5 rounded-full border border-white/[0.12] bg-[#141416] px-3.5 py-2 text-xs font-mono font-semibold tracking-wider text-[#F5F5F7] transition-all hover:border-[#D90429]/60 hover:bg-[#D90429]/10 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#D90429] cursor-pointer shrink-0"
          >
            <CarFront size={16} className="text-[#D90429] transition-transform duration-200 group-hover:-translate-y-0.5" />
            <span className="hidden sm:inline text-[11px] uppercase tracking-wider">Keranjang</span>
            {totalCartUnits > 0 ? (
              <span className="grid h-4.5 min-w-4.5 place-items-center rounded-full bg-[#D90429] px-1 text-[9.5px] font-extrabold text-white font-mono shadow-[0_0_10px_rgba(217,4,41,0.5)]">
                {totalCartUnits}
              </span>
            ) : (
              <span className="text-white/30 text-[10px]">0</span>
            )}
          </button>
        </header>

        {/* Dashboard Content Container */}
        <div className="px-6 sm:px-10 py-8 space-y-8 max-w-7xl w-full mx-auto">
          {activeNav === 'fleet' ? (
            <FleetCatalogView
              fleetVehicles={fleetVehicles}
              fleetCategories={fleetCategories}
              isLoadingFleet={isLoadingFleet}
              fleetError={fleetError}
              fleetCategoryError={fleetCategoryError}
              fetchFleetCatalog={fetchFleetCatalog}
              onSelectVehicle={(car) => setSelectedFleetModal(car)}
              onAddToCart={handleAddToCart}
              tripDates={tripFilterDates}
              onApplyTripDates={handleApplyTripDates}
              onClearTripDates={handleClearTripDates}
            />
          ) : activeNav === 'ledger' ? (
            <ReservationLedgerView
              reservations={reservations}
              searchQuery={searchQuery}
              isLoadingRentals={isLoadingRentals}
              hasLoadedLedger={hasLoadedLedger}
              ledgerRefreshError={ledgerRefreshError}
              isRefreshingLedger={isRefreshingLedger}
              bookingRefreshNotice={bookingRefreshNotice}
              isBackendConnected={isBackendConnected}
              isCancelling={isCancelling}
              isReuploading={Boolean(activeReuploadModalReservation)}
              onRetryRefresh={handleRetryLedgerRefresh}
              onSelectReservation={(row) => setActiveModalReservation(row)}
              onRequestCancel={requestCancelReservation}
              onOpenReupload={(row) => setActiveReuploadModalReservation(row)}
              onNavigateFleet={() => {
                if (kycStatus !== 'verified') {
                  setIsKycGateModalOpen(true)
                  return
                }
                setActiveNav('fleet')
                window.scrollTo({ top: 0, behavior: 'smooth' })
              }}
              ledgerHeadingRef={ledgerHeadingRef}
            />
          ) : activeNav === 'profile' ? (
            <CustomerProfileView
              profileData={profileData}
              activeUser={activeUser}
              isLoadingProfile={isLoadingProfile}
              kycStatus={kycStatus}
              kycRejectedReason={kycRejectedReason}
              onProfileUpdated={(freshUser) => {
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
                try {
                  const saved = JSON.parse(localStorage.getItem('kendaraku_user') || '{}')
                  localStorage.setItem('kendaraku_user', JSON.stringify({ ...saved, ...freshUser }))
                } catch {
                  // ignore storage error
                }
              }}
              showToast={showToast}
              onBackToOverview={() => {
                setActiveNav('dashboard')
                window.scrollTo({ top: 0, behavior: 'smooth' })
                showToast('Dashboard')
              }}
            />
          ) : (
            <DashboardOverviewView
              user={activeUser}
              isBackendConnected={isBackendConnected}
              isLoadingRentals={isLoadingRentals}
              reservations={reservations}
              kycStatus={kycStatus}
              onNavigateNav={(nav) => {
                setActiveNav(nav)
                window.scrollTo({ top: 0, behavior: 'smooth' })
              }}
              onSelectReservation={(row) => setActiveModalReservation(row)}
              onKycGateTrigger={() => setIsKycGateModalOpen(true)}
              showToast={showToast}
            />
          )}
        </div>
      </main>

      {/* ===================================================================== */}
      {/* MODAL DIALOG PORTALS                                                  */}
      {/* ===================================================================== */}

      {/* Modal 1: Spesifikasi Armada Lengkap */}
      <FleetSpecificationModal
        vehicle={selectedFleetModal}
        onClose={() => setSelectedFleetModal(null)}
        onReserve={handleOpenDirectBooking}
        onAddToCart={handleAddToCart}
        directBookingTriggerRef={directBookingTriggerRef}
      />

      {/* Modal: Drawer Keranjang Multi-Armada */}
      <MultiItemCartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        onUpdateQuantity={handleUpdateQuantity}
        onUpdateItemDates={handleUpdateItemDates}
        onToggleAddon={handleToggleAddon}
        onRemoveItem={handleRemoveItem}
        onCheckout={() => {
          setIsCartOpen(false)
          setIsPaymentOpen(true)
        }}
        onExploreClick={() => {
          setActiveNav('fleet')
          window.scrollTo({ top: 0, behavior: 'smooth' })
        }}
      />

      {/* Modal: Invoice Pembayaran DP 30% Multi-Armada */}
      <PaymentPreviewModal
        isOpen={isPaymentOpen}
        onClose={() => setIsPaymentOpen(false)}
        cart={cart}
        user={activeUser}
        isInsideDashboard={true}
        onPaymentSuccess={(createdRental) => {
          setCart([])
          try {
            localStorage.removeItem(cartKey)
          } catch {
            // ignore
          }
          showToast('Pemesanan sukses! Berkas bukti transfer DP 30% sedang ditinjau admin.')
          fetchRentals()
          fetchStats()
        }}
        onNavigateToLedger={() => {
          setActiveNav('ledger')
          window.scrollTo({ top: 0, behavior: 'smooth' })
        }}
      />

      {/* Modal: Logout Interception Guard (Pencegahan Sesi Keranjang Bocor) */}
      <LogoutCartConfirmModal
        isOpen={isLogoutConfirmOpen}
        onClose={() => setIsLogoutConfirmOpen(false)}
        onConfirm={handleConfirmLogoutWithClearCart}
        cart={cart}
      />

      {/* Modal 2: Direct Reservation Modal In-Dashboard */}
      <DirectReservationModal
        vehicle={directBookingVehicle}
        initialDates={tripFilterDates}
        onClose={() => setDirectBookingVehicle(null)}
        onSuccess={handleDirectBookingSuccess}
        kycStatus={kycStatus}
        onKycGateTrigger={() => {
          setDirectBookingVehicle(null)
          setIsKycGateModalOpen(true)
        }}
      />

      {/* Modal 3: Dossier & Invoice Kontrak Resmi */}
      <ReservationDossierModal
        reservation={activeModalReservation}
        onClose={() => setActiveModalReservation(null)}
        onOpenReupload={(row) => {
          setActiveModalReservation(null)
          setActiveReuploadModalReservation(row)
        }}
        onRequestCancel={requestCancelReservation}
        onOpenReview={(item) => setActiveReviewItem(item)}
        onOpenSettlement={(row, amount) => {
          setActiveSettlementModal({
            rental: row.rawRental || { id: row.rentalId, booking_code: row.code },
            paymentType: 'settlement',
            amountDue: amount,
          })
        }}
        onOpenFine={(row, amount) => {
          setActiveSettlementModal({
            rental: row.rawRental || { id: row.rentalId, booking_code: row.code },
            paymentType: 'fine',
            amountDue: amount,
          })
        }}
        isCancelling={isCancelling}
        confirmCancelModalReservation={confirmCancelModalReservation}
      />

      {/* Modal 4: Konfirmasi Pembatalan Luxury Dialog */}
      <CancelConfirmationModal
        reservation={confirmCancelModalReservation}
        onClose={closeCancelConfirmation}
        onConfirm={handleCancelReservation}
        isCancelling={isCancelling}
        cancelError={cancelError}
        cancelDialogRef={cancelDialogRef}
        cancelBackButtonRef={cancelBackButtonRef}
      />

      {/* Modal 5: Unggah Ulang Bukti Transfer Ditolak */}
      <ReuploadPaymentModal
        reservation={activeReuploadModalReservation}
        onClose={() => setActiveReuploadModalReservation(null)}
        onSuccess={handleReuploadSuccess}
      />

      {/* Modal 6: Bespoke KYC Verification Gate Modal */}
      <KycVerificationGateModal
        isOpen={isKycGateModalOpen}
        kycStatus={kycStatus}
        kycRejectedReason={kycRejectedReason}
        onClose={() => setIsKycGateModalOpen(false)}
        onNavigateToProfile={handleNavigateToProfile}
      />

      {/* Modal 7: Ulasan & Testimoni Pelanggan (README.md Section 8) */}
      <ReviewModal
        isOpen={Boolean(activeReviewItem)}
        rentalItem={activeReviewItem}
        onClose={() => setActiveReviewItem(null)}
        onSuccess={() => {
          showToast('Terima kasih! Ulasan dan rating bintang berhasil diterbitkan.', 'success')
          fetchAllDashboardData()
        }}
      />

      {/* Modal 8: Pelunasan Sisa 70% & Pembayaran Denda (README.md Section 8) */}
      <SettlementPaymentModal
        isOpen={Boolean(activeSettlementModal)}
        rental={activeSettlementModal?.rental}
        paymentType={activeSettlementModal?.paymentType}
        amountDue={activeSettlementModal?.amountDue}
        onClose={() => setActiveSettlementModal(null)}
        onSuccess={() => {
          showToast('Bukti transfer berhasil dikirim. Menunggu verifikasi admin.', 'success')
          fetchAllDashboardData()
        }}
      />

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
    </div>
  )
}
