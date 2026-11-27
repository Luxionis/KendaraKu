/**
 * =============================================================================
 * KENDARAKU BALI ATELIER — CUSTOMER DASHBOARD UTILITIES & HELPERS
 * =============================================================================
 * Standard formatting and label helpers across customer dashboard modules.
 * Adheres strictly to DESIGN.md and AGENTS.md (Ponytail + Impeccable).
 * =============================================================================
 */

export const toFiniteNumber = (value) => {
  if (value === null || value === undefined || (typeof value === 'string' && !value.trim())) {
    return null
  }
  const parsedValue = Number(value)
  return Number.isFinite(parsedValue) ? parsedValue : null
}

export const formatIDR = (val) => {
  const amount = toFiniteNumber(val)
  return amount === null ? '—' : `Rp ${new Intl.NumberFormat('id-ID').format(amount)}`
}

export const getDpPaymentStatusLabel = (status) => {
  if (status === 'pending') return 'Bukti DP menunggu verifikasi'
  if (status === 'verified') return 'DP terverifikasi'
  if (status === 'rejected') return 'Bukti DP ditolak'
  return 'Status DP tidak tersedia'
}

export const getFleetAvailabilityLabel = (status) => {
  if (status === 'available') return 'TERSEDIA'
  if (status === 'rented') return 'DIRESERVASI'
  if (status === 'maintenance') return 'PERAWATAN'
  return 'STATUS TIDAK TERSEDIA'
}

/**
 * Menyelesaikan status ketersediaan armada secara aman (safe resolver).
 * Mendukung objek dari REST API backend (status string) maupun fallback mockup (available boolean).
 */
export const resolveVehicleStatus = (car) => {
  if (car?.status) return car.status
  if (typeof car?.available === 'boolean') {
    return car.available ? 'available' : 'rented'
  }
  return 'available'
}

export const isRentalReference = (rental) =>
  Boolean(rental && ((rental.id !== null && rental.id !== undefined) || rental.booking_code))

export const rentalMatchesReference = (rental, reference) =>
  Boolean(
    rental &&
      reference &&
      ((reference.id !== null &&
        reference.id !== undefined &&
        String(rental.id) === String(reference.id)) ||
        (reference.booking_code && rental.booking_code === reference.booking_code)),
  )

export const FALLBACK_CATEGORIES = [
  { id: 'all', name: 'Semua Koleksi', slug: 'all' },
  { id: 'sedan', name: 'Executive Sedan', slug: 'sedan' },
  { id: 'suv', name: 'Luxury SUV', slug: 'suv' },
  { id: 'supercar', name: 'Exotic Supercar', slug: 'supercar' },
]

export const PAYMENT_CHANNELS = [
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

/**
 * Menyelesaikan path berkas penyimpanan lokal/relatif (/storage/kyc/ktp/xxx)
 * ke URL backend Laravel yang valid (http://localhost:8000/storage/kyc/ktp/xxx).
 */
export const resolveStorageUrl = (path) => {
  if (!path || typeof path !== 'string') return ''
  const cleanPath = path.trim().replace(/\\/g, '/')
  if (cleanPath.startsWith('http://') || cleanPath.startsWith('https://') || cleanPath.startsWith('data:')) {
    return cleanPath
  }
  const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:8000/api'
  const backendBase = apiBase.replace(/\/api\/?$/, '')
  let normalizedPath = cleanPath.startsWith('/') ? cleanPath : `/${cleanPath}`
  if (!normalizedPath.startsWith('/storage/')) {
    normalizedPath = `/storage${normalizedPath}`
  }
  return `${backendBase}${normalizedPath}`
}
