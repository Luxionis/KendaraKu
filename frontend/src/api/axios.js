/**
 * =============================================================================
 * API CLIENT — KENDARAKU FRONTEND
 * =============================================================================
 * Instance Axios terpusat untuk semua request ke backend Laravel API.
 * Base URL mengarah ke server Laravel (default: http://localhost:8000/api).
 * Dilengkapi dengan interceptor untuk injeksi otomatis Bearer Token Sanctum
 * dan penanganan status 401 (sesi kedaluwarsa).
 * =============================================================================
 */

import axios from 'axios'

const rawApiUrl = (import.meta.env.VITE_API_URL || 'http://localhost:8000/api').replace(/\/+$/, '')
const baseURL = rawApiUrl.endsWith('/api') ? rawApiUrl : `${rawApiUrl}/api`

const api = axios.create({
  baseURL,
  headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
  timeout: 30000,
})

// Request Interceptor: Otomatis lampirkan Sanctum Bearer Token jika tersedia
api.interceptors.request.use(
  (config) => {
    try {
      const token = localStorage.getItem('kendaraku_token')
      if (token) {
        config.headers.Authorization = `Bearer ${token}`
      }
    } catch {
      // Abaikan jika localStorage tidak dapat diakses
    }
    return config
  },
  (error) => Promise.reject(error),
)

// Response Interceptor: Penanganan status 401 pada endpoint terproteksi
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isAuthEndpoint =
      error.config?.url?.includes('/login') ||
      error.config?.url?.includes('/register')

    if (error.response?.status === 401 && !isAuthEndpoint) {
      try {
        localStorage.removeItem('kendaraku_token')
        localStorage.removeItem('kendaraku_user')
      } catch {
        // Abaikan
      }
    }
    return Promise.reject(error)
  },
)

export default api
