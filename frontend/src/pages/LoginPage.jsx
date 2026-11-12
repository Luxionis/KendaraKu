/**
 * =============================================================================
 * KENDARAKU — HALAMAN LOGIN (PORTAL MASUK ANGGOTA / ADMIN)
 * =============================================================================
 * Antarmuka autentikasi berstandar editorial luxury otomotif (DESIGN.md & Impeccable).
 * Mengusung split-canvas layout: visual showcase kinetik di sisi kiri dan konsol
 * formulir berdensitas tinggi (Surface Mode: Operate) di sisi kanan.
 * Terintegrasi penuh dengan backend Laravel API (POST /api/login) via Laravel Sanctum.
 * =============================================================================
 */

import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
  Zap,
} from 'lucide-react'
import api from '../api/axios'

export default function LoginPage({ onLoginSuccess }) {
  const navigate = useNavigate()
  const location = useLocation()
  const pendingVehicle = location.state?.pendingVehicle

  // Sesi pengguna aktif yang tersimpan di localStorage (jika ada)
  const [currentSession, setCurrentSession] = useState(() => {
    try {
      const saved = localStorage.getItem('kendaraku_user')
      if (saved) {
        const u = JSON.parse(saved)
        return u && u.isLoggedIn ? u : null
      }
      return null
    } catch {
      return null
    }
  })

  // State Formulir
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false,
  })
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [feedback, setFeedback] = useState({ type: '', message: '', isOffline: false })

  /* Function handleQuickFill:
   * Mengisi otomatis kredensial seeder untuk mempermudah demonstrasi dan evaluasi tugas besar.
   */
  const handleQuickFill = (role) => {
    if (role === 'admin') {
      setFormData({
        email: 'admin@kendaraku.com',
        password: 'password123',
        rememberMe: true,
      })
      setFeedback({
        type: 'info',
        message: 'Kredensial Administrator KendaraKu terpasang.',
        isOffline: false,
      })
    } else {
      setFormData({
        email: 'customer@kendaraku.com',
        password: 'password123',
        rememberMe: true,
      })
      setFeedback({
        type: 'info',
        message: 'Kredensial Pelanggan VVIP terpasang.',
        isOffline: false,
      })
    }
  }

  /* Function handleOfflineFallback:
   * Fallback sesi lokal jika server backend Laravel sedang offline / tidak aktif saat evaluasi.
   */
  const handleOfflineFallback = () => {
    const isAdmin = formData.email.includes('admin')
    const fallbackUser = {
      isLoggedIn: true,
      id: isAdmin ? 1 : 2,
      name: isAdmin ? 'Administrator KendaraKu' : 'Pelanggan VVIP',
      email: formData.email,
      phone: '081234567890',
      id_card_number: '5171012345670001',
      role: isAdmin ? 'admin' : 'customer',
    }

    if (onLoginSuccess) {
      onLoginSuccess(fallbackUser, pendingVehicle)
    }

    setFeedback({
      type: 'success',
      message: pendingVehicle
        ? `Sesi demo offline aktif! ${pendingVehicle.name} otomatis dimasukkan ke keranjang...`
        : 'Sesi demo offline aktif. Mengarahkan...',
      isOffline: false,
    })

    setTimeout(() => {
      if (pendingVehicle) {
        navigate('/')
      } else if (fallbackUser.role === 'admin') {
        navigate('/admin')
      } else if (fallbackUser.role === 'customer') {
        navigate('/dashboard')
      } else {
        navigate('/')
      }
    }, 600)
  }

  /* Function handleSubmit:
   * Mengirim kredensial ke API backend Laravel (POST /api/login) dan menyimpan Bearer Token Sanctum.
   */
  const handleSubmit = async (e) => {
    e.preventDefault()
    setFeedback({ type: '', message: '', isOffline: false })

    if (!formData.email || !formData.password) {
      setFeedback({
        type: 'error',
        message: 'Harap lengkapi alamat email dan kata sandi Anda.',
        isOffline: false,
      })
      return
    }

    setIsLoading(true)

    try {
      const res = await api.post('/login', {
        email: formData.email,
        password: formData.password,
      })

      const { user: authedUser, token } = res.data

      if (token) {
        localStorage.setItem('kendaraku_token', token)
      }

      const sessionUser = {
        ...authedUser,
        isLoggedIn: true,
      }

      if (onLoginSuccess) {
        onLoginSuccess(sessionUser, pendingVehicle)
      }

      setFeedback({
        type: 'success',
        message: pendingVehicle
          ? `Autentikasi berhasil! ${pendingVehicle.name} otomatis dimasukkan ke keranjang...`
          : 'Autentikasi berhasil. Mengarahkan ke atelier...',
        isOffline: false,
      })

      setTimeout(() => {
        if (pendingVehicle) {
          navigate('/')
        } else if (sessionUser.role === 'admin') {
          navigate('/admin')
        } else if (sessionUser.role === 'customer') {
          navigate('/dashboard')
        } else {
          navigate('/')
        }
      }, 600)
    } catch (err) {
      const isNetworkIssue =
        !err.response ||
        err.message?.includes('Network Error') ||
        err.code === 'ERR_NETWORK'

      if (isNetworkIssue) {
        setFeedback({
          type: 'error',
          message:
            'Koneksi API backend tidak merespons (server Laravel belum aktif). Anda dapat menyalakan backend atau melanjutkan dengan Mode Demo.',
          isOffline: true,
        })
      } else if (err.response?.status === 401) {
        setFeedback({
          type: 'error',
          message:
            err.response.data?.message ||
            'Kredensial email atau kata sandi tidak cocok.',
          isOffline: false,
        })
      } else if (err.response?.status === 422) {
        const errorData = err.response.data
        const firstErrorKey = errorData?.errors ? Object.keys(errorData.errors)[0] : null
        const errorMsg =
          firstErrorKey && errorData.errors[firstErrorKey][0]
            ? errorData.errors[firstErrorKey][0]
            : errorData?.message || 'Data login tidak memenuhi ketentuan validasi.'

        setFeedback({
          type: 'error',
          message: errorMsg,
          isOffline: false,
        })
      } else {
        setFeedback({
          type: 'error',
          message:
            err.response?.data?.message ||
            'Terjadi kendala saat memproses autentikasi. Silakan coba sesaat lagi.',
          isOffline: false,
        })
      }
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#0B0C0E] text-[#F5F5F7] flex flex-col justify-between selection:bg-[#D90429] selection:text-white">
      {/* 1. Minimalist Top Atelier Header */}
      <header className="w-full px-6 py-5 border-b border-white/[0.08] bg-[#0B0C0E]/80 backdrop-blur-xl sticky top-0 z-40">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link
            to="/"
            className="group flex items-center gap-3 text-left focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#D90429] rounded-full py-1 pr-3 transition"
          >
            <span className="grid h-8 w-8 place-items-center rounded-full bg-[#D90429] text-white shadow-[0_0_16px_rgba(217,4,41,0.4)] transition-transform duration-300 group-hover:scale-105">
              <Zap size={15} className="fill-white" />
            </span>
            <div className="flex flex-col">
              <span className="text-sm font-black tracking-tight text-[#F5F5F7] font-display leading-tight">
                KENDARA<span className="text-[#D90429]">KU</span>
              </span>
              <span className="text-[8.5px] font-mono tracking-[0.25em] text-[#9DA1AD] uppercase -mt-0.5">
                BALI ATELIER
              </span>
            </div>
          </Link>

          <Link
            to="/"
            className="flex items-center gap-2 text-xs font-mono font-medium tracking-wider text-[#9DA1AD] hover:text-[#F5F5F7] transition px-3 py-1.5 rounded-full border border-white/[0.08] hover:border-white/20 bg-white/[0.02]"
          >
            <ArrowLeft size={14} />
            <span>Kembali ke Beranda</span>
          </Link>
        </div>
      </header>

      {/* 2. Split Canvas Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-0 lg:gap-8 items-center px-4 sm:px-6 py-8 lg:py-12">
        {/* Sisi Kiri: Editorial Showcase Visual (Persuade Mode) */}
        <section className="hidden lg:flex lg:col-span-6 xl:col-span-7 flex-col justify-between h-full min-h-[580px] rounded-3xl border border-white/[0.08] bg-[#141416] p-8 xl:p-10 relative overflow-hidden shadow-2xl">
          {/* Ambient Crimson Glow */}
          <div className="pointer-events-none absolute -top-24 -left-24 h-96 w-96 rounded-full bg-[#D90429]/15 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-[#8D0801]/20 blur-3xl" />

          {/* Background Vehicle Artwork */}
          <div className="absolute inset-0 z-0">
            <img
              src="https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=1400&q=85"
              alt="Bugatti Chiron Sport"
              className="w-full h-full object-cover object-center opacity-35 filter brightness-75 scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B0C0E] via-[#0B0C0E]/60 to-transparent" />
          </div>

          {/* Top Tag Telemetry */}
          <div className="relative z-10 flex items-center justify-between">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/60 px-3.5 py-1 text-[10px] font-mono tracking-widest text-[#9DA1AD] uppercase backdrop-blur-md">
              <ShieldCheck size={13} className="text-[#D90429]" />
              256-Bit Encrypted Portal
            </span>
            <span className="text-[11px] font-mono tracking-widest text-white/40 uppercase">
              DK 1 CHR // APEX FLEET
            </span>
          </div>

          {/* Center / Bottom Editorial Quote */}
          <div className="relative z-10 mt-auto pt-24">
            <span className="text-[11px] font-mono tracking-[0.25em] uppercase text-[#D90429] font-bold block mb-2">
              Keahlian & Kehormatan
            </span>
            <h2 className="text-3xl xl:text-4xl font-black font-display tracking-tight text-[#F5F5F7] leading-tight">
              Akselerasi Murni, <br />
              <span className="text-white/60">Privilese Tanpa Batas.</span>
            </h2>
            <p className="mt-4 text-xs xl:text-sm text-[#9DA1AD] leading-relaxed max-w-md font-sans">
              Masuk ke akun KendaraKu Anda untuk mengelola jadwal sewa, status verifikasi uang muka, dan riwayat reservasi armada eksotis di Pulau Dewata.
            </p>

            {/* Quick Metrics */}
            <div className="mt-6 pt-6 border-t border-white/10 grid grid-cols-3 gap-4">
              <div>
                <span className="block text-[10px] font-mono uppercase text-[#636773]">Total Armada</span>
                <span className="text-base font-bold font-telemetry text-[#F5F5F7]">41 Unit</span>
              </div>
              <div>
                <span className="block text-[10px] font-mono uppercase text-[#636773]">Kategori</span>
                <span className="text-base font-bold font-telemetry text-[#F5F5F7]">9 Kelas</span>
              </div>
              <div>
                <span className="block text-[10px] font-mono uppercase text-[#636773]">Protokol Layanan</span>
                <span className="text-base font-bold font-telemetry text-emerald-400">VVIP White-Glove</span>
              </div>
            </div>
          </div>
        </section>

        {/* Sisi Kanan: Precision Form Console (Operate Mode) */}
        <section className="lg:col-span-6 xl:col-span-5 w-full max-w-md mx-auto">
          <div className="rounded-3xl border border-white/[0.1] bg-[#141416]/95 p-6 sm:p-8 backdrop-blur-2xl shadow-2xl shadow-black/80">
            {/* Header Form */}
            <div className="mb-6">
              <span className="text-[10px] font-mono tracking-[0.2em] uppercase text-[#D90429] font-bold">
                Autentikasi Anggota
              </span>
              <h1 className="text-2xl sm:text-3xl font-black font-display tracking-tight text-[#F5F5F7] mt-1">
                Selamat Datang
              </h1>
              <p className="mt-1.5 text-xs text-[#9DA1AD] leading-relaxed">
                Masukkan email dan kata sandi terdaftar untuk masuk ke portal.
              </p>
            </div>

            {/* Banner Sesi Aktif (Jika sudah login sebelumnya) */}
            {currentSession && (
              <div className="mb-6 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-xs font-sans">
                <span className="font-mono text-[10px] uppercase font-bold text-emerald-400 block tracking-wider">
                  Sesi Aktif Terdeteksi
                </span>
                <p className="mt-1 text-emerald-200">
                  Anda sedang masuk sebagai <strong>{currentSession.name}</strong> ({currentSession.role === 'admin' ? 'Administrator' : 'Customer VIP'}).
                </p>
                <div className="mt-3 flex items-center gap-2 font-mono text-[11px]">
                  <Link
                    to={currentSession.role === 'admin' ? '/admin' : '/dashboard'}
                    className="rounded-lg bg-emerald-600 px-3 py-1.5 font-bold text-white hover:bg-emerald-500 transition shadow-sm"
                  >
                    Buka Dashboard &rarr;
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      localStorage.removeItem('kendaraku_user')
                      localStorage.removeItem('kendaraku_token')
                      setCurrentSession(null)
                    }}
                    className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-[#9DA1AD] hover:text-white hover:bg-white/10 transition cursor-pointer"
                  >
                    Ganti Akun Lain
                  </button>
                </div>
              </div>
            )}

            {/* Intent Preservation Banner (Jika diarahkan dari tombol '+ Sewa') */}
            {pendingVehicle && (
              <div className="mb-6 overflow-hidden rounded-2xl border border-[#D90429]/40 bg-[#D90429]/10 p-3.5 backdrop-blur-md animate-in fade-in slide-in-from-top-2 duration-300">
                <div className="flex items-center gap-3.5">
                  <img
                    src={pendingVehicle.image}
                    alt={pendingVehicle.name}
                    className="h-14 w-20 shrink-0 rounded-xl object-cover border border-white/10"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-[#D90429] px-2 py-0.5 text-[9px] font-mono font-extrabold uppercase text-white shadow-[0_0_8px_rgba(217,4,41,0.5)]">
                        Reservasi Tertunda
                      </span>
                      <span className="text-[10px] font-mono text-white/50">{pendingVehicle.plate}</span>
                    </div>
                    <h4 className="mt-0.5 text-xs font-bold text-white font-display truncate">
                      {pendingVehicle.name}
                    </h4>
                    <p className="text-[10.5px] text-[#CBD0DC]">
                      Masuk untuk melanjutkan reservasi dan mengamankan unit ini ke keranjang sewa.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Quick Demo Switcher Pills */}
            <div className="mb-6 rounded-2xl border border-white/[0.08] bg-[#0B0C0E]/70 p-3">
              <div className="flex items-center justify-between text-[10px] font-mono text-[#9DA1AD] uppercase tracking-wider mb-2">
                <span>Akses Cepat Pengujian (Seeder):</span>
                <span className="text-[#D90429] font-bold">1-Klik</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleQuickFill('admin')}
                  className="rounded-xl border border-white/[0.08] bg-white/[0.02] hover:bg-white/[0.06] hover:border-white/20 py-2 px-3 text-left transition"
                >
                  <span className="block text-[11px] font-bold text-white">Admin</span>
                  <span className="block text-[9.5px] font-mono text-[#9DA1AD] truncate">admin@kendaraku.com</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickFill('customer')}
                  className="rounded-xl border border-white/[0.08] bg-white/[0.02] hover:bg-white/[0.06] hover:border-white/20 py-2 px-3 text-left transition"
                >
                  <span className="block text-[11px] font-bold text-white">Customer</span>
                  <span className="block text-[9.5px] font-mono text-[#9DA1AD] truncate">customer@kendaraku.com</span>
                </button>
              </div>
            </div>

            {/* Notification Feedback */}
            {feedback.message && (
              <div
                role="alert"
                className={`mb-5 flex flex-col gap-2 rounded-xl border p-3.5 text-xs leading-relaxed ${
                  feedback.type === 'error'
                    ? 'border-red-500/30 bg-red-500/10 text-red-300'
                    : feedback.type === 'success'
                    ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                    : 'border-white/20 bg-white/5 text-[#CBD0DC]'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  {feedback.type === 'error' ? (
                    <AlertCircle size={16} className="mt-0.5 shrink-0 text-red-400" />
                  ) : (
                    <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-emerald-400" />
                  )}
                  <span>{feedback.message}</span>
                </div>
                {feedback.isOffline && (
                  <button
                    type="button"
                    onClick={handleOfflineFallback}
                    className="self-start text-[11px] font-mono font-bold text-amber-300 underline underline-offset-4 hover:text-amber-200 transition"
                  >
                    Lanjutkan Masuk dengan Mode Demo &rarr;
                  </button>
                )}
              </div>
            )}

            {/* Form Inputs */}
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Field Email */}
              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-[#9DA1AD] mb-1.5">
                  Alamat Email Resmi
                </label>
                <div className="relative">
                  <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#636773]" />
                  <input
                    type="email"
                    required
                    placeholder="nama@domain.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full rounded-xl border border-white/10 bg-[#0B0C0E] pl-10 pr-4 py-3 text-xs font-mono text-[#F5F5F7] placeholder-[#636773] transition focus:border-[#D90429] focus:outline-none focus:ring-1 focus:ring-[#D90429]"
                  />
                </div>
              </div>

              {/* Field Password */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-[11px] font-mono uppercase tracking-wider text-[#9DA1AD]">
                    Kata Sandi Akun
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setFeedback({
                        type: 'info',
                        message: 'Pemulihan sandi dapat dilakukan melalui Concierge KendaraKu.',
                        isOffline: false,
                      })
                    }
                    className="text-[10px] font-mono text-[#9DA1AD] hover:text-[#D90429] transition"
                  >
                    Lupa sandi?
                  </button>
                </div>
                <div className="relative">
                  <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#636773]" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="••••••••••••"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="w-full rounded-xl border border-white/10 bg-[#0B0C0E] pl-10 pr-11 py-3 text-xs font-mono text-[#F5F5F7] placeholder-[#636773] transition focus:border-[#D90429] focus:outline-none focus:ring-1 focus:ring-[#D90429]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Sembunyikan sandi' : 'Tampilkan sandi'}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#636773] hover:text-[#F5F5F7] transition"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {/* Remember Me Option */}
              <div className="flex items-center justify-between pt-1">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={formData.rememberMe}
                    onChange={(e) => setFormData({ ...formData, rememberMe: e.target.checked })}
                    className="h-4 w-4 rounded border-white/20 bg-[#0B0C0E] text-[#D90429] focus:ring-[#D90429] focus:ring-offset-0"
                  />
                  <span className="text-xs text-[#9DA1AD]">Ingat sesi perangkat ini</span>
                </label>
              </div>

              {/* Submit CTA Button */}
              <button
                type="submit"
                disabled={isLoading}
                className="mt-2 w-full flex items-center justify-center gap-2 rounded-xl bg-[#D90429] py-3.5 text-xs font-extrabold uppercase tracking-widest text-white shadow-xl shadow-[#D90429]/30 transition hover:bg-[#b00320] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D90429] disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <span>Memverifikasi Identitas...</span>
                ) : (
                  <>
                    <span>Masuk ke Atelier</span>
                    <ArrowRight size={15} />
                  </>
                )}
              </button>
            </form>

            {/* Switch to Register */}
            <div className="mt-6 pt-5 border-t border-white/[0.08] text-center">
              <p className="text-xs text-[#9DA1AD]">
                Belum memiliki akun keanggotaan?{' '}
                <Link
                  to="/register"
                  state={{ pendingVehicle }}
                  className="font-bold text-[#F5F5F7] hover:text-[#D90429] transition underline decoration-white/20 underline-offset-4"
                >
                  Daftar Akun Baru
                </Link>
              </p>
            </div>
          </div>
        </section>
      </main>

      {/* 3. Minimalist Footer Notice */}
      <footer className="w-full px-6 py-4 border-t border-white/[0.06] text-center text-[10px] font-mono text-[#636773]">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>&copy; {new Date().getFullYear()} KENDARAKU BALI ATELIER. HAK CIPTA DILINDUNGI.</span>
          <span className="text-[#9DA1AD]">PROTOKOL PRIVASI & ENKRIPSI VVIP</span>
        </div>
      </footer>
    </div>
  )
}
