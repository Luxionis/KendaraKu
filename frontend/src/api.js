import axios from 'axios'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api',
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth_token')

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})

export function responseRows(response) {
  const rows = response.data?.data ?? response.data
  return Array.isArray(rows) ? rows : []
}

export function apiErrorMessage(error) {
  const validationMessage = Object.values(error.response?.data?.errors ?? {})[0]?.[0]

  return validationMessage
    ?? error.response?.data?.message
    ?? error.message
    ?? 'Tidak dapat terhubung ke server. Silakan coba lagi.'
}

export function mapVehicle(vehicle) {
  const category = typeof vehicle.category === 'object'
    ? vehicle.category?.name
    : vehicle.category || vehicle.category_name

  return {
    id: vehicle.id,
    name: vehicle.name,
    brand: vehicle.brand || vehicle.name.split(' ')[0],
    category: category || 'Lainnya',
    seats: Number(vehicle.seats || vehicle.capacity || 5),
    transmission: vehicle.transmission || 'Informasi belum tersedia',
    fuel: vehicle.fuel || 'Informasi belum tersedia',
    price: Number(vehicle.daily_rate),
    available: vehicle.status === 'available',
    popularity: Number(vehicle.popularity || 0),
    image: vehicle.image_url || 'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=1000&q=85',
    description: vehicle.description || 'Hubungi tim kami untuk informasi lengkap mengenai kendaraan ini.',
    specs: [
      ['Kapasitas', `${Number(vehicle.seats || vehicle.capacity || 5)} penumpang`],
      ['Transmisi', vehicle.transmission || 'Informasi belum tersedia'],
      ['Bahan bakar', vehicle.fuel || 'Informasi belum tersedia'],
      ['Plat nomor', vehicle.license_plate || 'Informasi tersedia saat konfirmasi'],
    ],
  }
}
