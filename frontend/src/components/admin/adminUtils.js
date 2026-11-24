/**
 * =============================================================================
 * KENDARAKU BALI ATELIER — ADMIN SHARED UTILITIES
 * =============================================================================
 * Kumpulan pure function pembantu untuk konsol administrasi:
 * pemformatan mata uang, tanggal, sanitasi NIK, path berkas, dan grafik Bézier.
 * =============================================================================
 */

/**
 * Format nominal Rupiah (IDR) standar: Rp 1.500.000
 */
export const formatIDR = (val) => `Rp ${new Intl.NumberFormat('id-ID').format(val || 0)}`

/**
 * Format nominal Rupiah ringkas untuk label sumbu chart (Rp 15jt, Rp 500rb)
 */
export const formatCompactIDR = (val) => {
  if (val >= 1000000000) return `Rp ${(val / 1000000000).toFixed(1)}M`
  if (val >= 1000000) return `Rp ${(val / 1000000).toFixed(1).replace('.0', '')}jt`
  if (val >= 1000) return `Rp ${(val / 1000).toFixed(0)}rb`
  return `Rp ${val}`
}

/**
 * Menghitung kurva Bézier halus (smooth cubic spline) dari koordinat (x, y) untuk SVG
 */
export function generateSmoothPath(points) {
  if (!points || points.length === 0) return ''
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`

  let path = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i === 0 ? 0 : i - 1]
    const p1 = points[i]
    const p2 = points[i + 1]
    const p3 = points[i + 2 < points.length ? i + 2 : i + 1]

    const cp1x = p1.x + (p2.x - p0.x) / 6
    const cp1y = p1.y + (p2.y - p0.y) / 6
    const cp2x = p2.x - (p3.x - p1.x) / 6
    const cp2y = p2.y - (p3.y - p1.y) / 6

    path += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`
  }
  return path
}

/**
 * Menyelesaikan path storage relatif (/storage/...) ke URL endpoint backend Laravel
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

/**
 * Masking 8 digit tengah NIK untuk kepatuhan UU PDP & perlindungan data pribadi
 */
export const maskNik = (nik) => {
  if (!nik || typeof nik !== 'string') return 'Belum terdaftar'
  const clean = nik.trim()
  if (clean.length < 8) return clean
  return `${clean.slice(0, 4)}********${clean.slice(-4)}`
}

/**
 * Menghasilkan URL WhatsApp langsung dengan sanitasi nomor telepon Indonesia (+62)
 */
export const formatWaUrl = (phone) => {
  if (!phone) return null
  let clean = String(phone).replace(/\D/g, '')
  if (clean.startsWith('0')) {
    clean = '62' + clean.slice(1)
  }
  return `https://wa.me/${clean}`
}

/**
 * Memformat string tanggal ISO ke format Indonesia yang rapi (misal: 18 Nov 2026)
 */
export const formatDateID = (dateStr) => {
  if (!dateStr) return '-'
  try {
    const d = new Date(dateStr)
    if (isNaN(d.getTime())) return dateStr
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(d)
  } catch {
    return dateStr
  }
}
