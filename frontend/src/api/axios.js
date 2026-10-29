/**
 * =============================================================================
 * API CLIENT — KENDARAKU FRONTEND
 * =============================================================================
 * Instance Axios terpusat untuk semua request ke backend Laravel API.
 * Base URL mengarah ke server Laravel (default: http://localhost:8000).
 *
 * Penggunaan di komponen:
 *   import api from '@/api/axios'
 *   const { data } = await api.get('/categories')
 *
 * Interceptor autentikasi (Bearer token Sanctum) akan ditambahkan
 * pada fase integrasi AuthController berikutnya.
 * =============================================================================
 */

import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api',
  headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
  timeout: 10000,
})

export default api

