/**
 * =============================================================================
 * KENDARAKU BALI ATELIER — CART & CHECKOUT UTILITIES
 * =============================================================================
 * Centralized helpers, payment channels (SSOT), and add-on registries
 * used across Landing Page (App.jsx) and Customer Dashboard.
 * Adheres strictly to DESIGN.md and AGENTS.md (Dark Luxury Obsidian).
 * =============================================================================
 */

import { PAYMENT_CHANNELS as OFFICIAL_PAYMENT_CHANNELS } from '../customer/customerUtils'

export const PAYMENT_CHANNELS = OFFICIAL_PAYMENT_CHANNELS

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

export const formatRupiah = (amount) => `Rp ${new Intl.NumberFormat('id-ID').format(amount || 0)}`

export const dateString = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`

export const today = () => dateString(new Date())

export const futureDate = (days) => {
  const date = new Date()
  date.setDate(date.getDate() + days)
  return dateString(date)
}

export const durationInDays = (start, end) =>
  Math.max(
    1,
    Math.ceil(
      (new Date(`${end}T00:00:00`) - new Date(`${start}T00:00:00`)) / 86400000,
    ),
  )

/**
 * Mendapatkan scoped storage key untuk mengisolasi keranjang per ID pengguna.
 * Menjamin keranjang akun A tidak bocor ke akun B saat berganti login di perangkat yang sama.
 */
export const getCartStorageKey = (user) => {
  return user && user.id ? `kendaraku_cart_${user.id}` : 'kendaraku_cart_guest'
}

/**
 * Menormalisasi objek kendaraan agar seragam baik dari respons REST API backend
 * maupun state lokal FE.
 */
export const normalizeCartVehicle = (v) => {
  if (!v) return null

  const catSlug =
    typeof v.category === 'object' && v.category !== null
      ? v.category.slug || ''
      : typeof v.category === 'string'
        ? v.category
        : ''

  const catName =
    typeof v.category === 'object' && v.category !== null
      ? v.category.name || 'Armada'
      : v.categoryName || catSlug || 'Armada'

  const parsedRate = parseFloat(v.dailyRate ?? v.daily_rate ?? 0) || 0
  const plateNumber = v.plate || v.license_plate || 'DK ATELIER'
  const imgUrl =
    v.image ||
    v.image_url ||
    'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=1200&q=85'

  return {
    id: String(v.id),
    name: v.name,
    category: catSlug,
    categoryName: catName,
    dailyRate: parsedRate,
    daily_rate: parsedRate,
    plate: plateNumber,
    license_plate: plateNumber,
    image: imgUrl,
    image_url: imgUrl,
    status: v.status || (v.available ? 'available' : 'rented'),
  }
}
