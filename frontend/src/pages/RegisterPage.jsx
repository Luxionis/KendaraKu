/**
 * =============================================================================
 * KENDARAKU — HALAMAN REGISTER (PENDAFTARAN ANGGOTA BARU)
 * =============================================================================
 * Antarmuka registrasi berstandar editorial luxury otomotif (DESIGN.md & Impeccable).
 * Mengumpulkan data master pelanggan sesuai skema tabel `users` database Laravel:
 * (name, email, phone, id_card_number, password).
 * Terintegrasi langsung dengan backend Laravel API (POST /api/register) via Sanctum.
 * =============================================================================
 */

import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  IdCard,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  User,
  Zap,
} from 'lucide-react'
import api from '../api/axios'

export default function RegisterPage({ onRegisterSuccess }) {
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

  // State Formulir Registrasi (Sesuai Skema Tabel `users`)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    idCardNumber: '',
    password: '',
    passwordConfirmation: '',
    agreeTerms: false,
  })

  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [feedback, setFeedback] = useState({ type: '', message: '', isOffline: false })

  /* Function handleOfflineFallback:
   * Fallback sesi lokal jika server backend Laravel sedang offline / tidak aktif saat evaluasi.
   */
  const handleOfflineFallback = () => {
    const fallbackUser = {
      isLoggedIn: true,
      id: Date.now(),
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      id_card_number: formData.idCardNumber,
      role: 'customer',
    }

    if (onRegisterSuccess) {
      onRegisterSuccess(fallbackUser, pendingVehicle)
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
      } else {
        navigate('/dashboard')
      }
    }, 600)
  }

  /* Function handleSubmit:
   * Mengirim data registrasi ke API backend Laravel (POST /api/register).
   */
  const handleSubmit = async (e) => {
    e.preventDefault()
    setFeedback({ type: '', message: '', isOffline: false })

    // Validasi Form di Client
    if (
      !formData.name ||
      !formData.email ||
      !formData.phone ||
      !formData.idCardNumber ||
      !formData.password
    ) {
      setFeedback({
        type: 'error',
        message: 'Mohon lengkapi seluruh kolom identitas yang diwajibkan.',
        isOffline: false,
      })
      return
    }

    if (formData.password.length < 8) {
      setFeedback({
        type: 'error',
        message: 'Kata sandi minimal harus terdiri dari 8 karakter.',
        isOffline: false,
      })
      return
    }

    if (formData.password !== formData.passwordConfirmation) {
      setFeedback({
        type: 'error',
        message: 'Konfirmasi kata sandi tidak cocok.',
        isOffline: false,
      })
      return
    }

    if (!formData.agreeTerms) {
      setFeedback({
        type: 'error',
        message: 'Anda wajib menyetujui syarat & protokol reservasi armada.',
        isOffline: false,
      })
      return
    }

    setIsLoading(true)

    try {
      const res = await api.post('/register', {
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        id_card_number: formData.idCardNumber,
        password: formData.password,
        password_confirmation: formData.passwordConfirmation,
      })

      const { user: registeredUser, token } = res.data

      if (token) {
        localStorage.setItem('kendaraku_token', token)
      }

      const sessionUser = {
        ...registeredUser,
        isLoggedIn: true,
      }

      if (onRegisterSuccess) {
        onRegisterSuccess(sessionUser, pendingVehicle)
      }

      setFeedback({
        type: 'success',
        message: pendingVehicle
          ? `Pendaftaran berhasil! ${pendingVehicle.name} otomatis dimasukkan ke keranjang...`
          : 'Pendaftaran anggota berhasil! Mengarahkan ke dashboard...',
        isOffline: false,
      })

      setTimeout(() => {
        if (pendingVehicle) {
          navigate('/')
        } else {
          navigate('/dashboard')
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
      } else if (err.response?.status === 422) {
        const errorData = err.response.data
        const firstErrorKey = errorData?.errors ? Object.keys(errorData.errors)[0] : null
        const errorMsg =
          firstErrorKey && errorData.errors[firstErrorKey][0]
            ? errorData.errors[firstErrorKey][0]
            : errorData?.message || 'Data pendaftaran tidak memenuhi kriteria validasi.'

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
            'Terjadi kendala saat memproses pendaftaran. Silakan coba sesaat lagi.',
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
      <main className="flex-1 max-w-7xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-0 lg:gap-8 items-start px-4 sm:px-6 py-8 lg:py-12">
        {/* Sisi Kiri: Editorial Manifesto & Privilese Anggota */}
        <section className="hidden lg:flex lg:col-span-5 flex-col justify-between rounded-3xl border border-white/[0.08] bg-[#141416] p-8 xl:p-10 relative overflow-hidden shadow-2xl sticky top-28">
          {/* Ambient Glow */}
          <div className="pointer-events-none absolute -top-24 -left-24 h-96 w-96 rounded-full bg-[#D90429]/15 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-[#8D0801]/20 blur-3xl" />

          {/* Background Vehicle Artwork */}
          <div className="absolute inset-0 z-0">
            <img
              src="https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?auto=format&fit=crop&w=1400&q=85"
              alt="Porsche 911 GT3 RS"
              className="w-full h-full object-cover object-center opacity-30 filter brightness-75 scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B0C0E] via-[#0B0C0E]/70 to-transparent" />
          </div>

          <div className="relative z-10">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/60 px-3.5 py-1 text-[10px] font-mono tracking-widest text-[#9DA1AD] uppercase backdrop-blur-md">
              <ShieldCheck size={13} className="text-[#D90429]" />
              Protokol Verifikasi Anggota
            </span>

            <h2 className="mt-8 text-3xl font-black font-display tracking-tight text-[#F5F5F7] leading-tight">
              Akses Eksklusif <br />
              <span className="text-[#D90429]">Koleksi Otomotif Terbaik.</span>
            </h2>

            <p className="mt-3 text-xs text-[#9DA1AD] leading-relaxed font-sans">
              Daftarkan diri Anda untuk menjadi bagian dari komunitas elit penyewa armada berkelas tinggi di Bali dengan garansi transparansi dan privasi mutlak.
            </p>

            {/* List Privilese Anggota */}
            <div className="mt-8 space-y-4 border-t border-white/10 pt-6">
              {[
                ['Reservasi Terkunci DP 30%', 'Kunci jadwal unit favorit Anda cukup dengan uang muka 30% dan pelunasan saat serah terima unit.'],
                ['Antar-Jemput VVIP Ngurah Rai', 'Layanan serah terima unit langsung di bandara atau private villa tanpa antrean.'],
                ['Proteksi Zero-Deductible', 'Akses ke opsi asuransi komprehensif tanpa klausul tersembunyi untuk seluruh armada.'],
              ].map(([title, desc], i) => (
                <div key={i} className="flex items-start gap-3">
                  <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[#D90429]/20 text-[#D90429] mt-0.5">
                    <Check size={12} />
                  </span>
                  <div>
                    <h3 className="text-xs font-bold text-[#F5F5F7]">{title}</h3>
                    <p className="text-[11px] text-[#9DA1AD] leading-relaxed mt-0.5">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="relative z-10 mt-10 pt-6 border-t border-white/10 flex items-center justify-between text-[10px] font-mono text-[#636773]">
            <span>KENDARAKU BALI ATELIER</span>
            <span>IDENTITAS RESMI TERVERIFIKASI</span>
          </div>
        </section>

        {/* Sisi Kanan: Precision Registration Console (Operate Mode) */}
        <section className="lg:col-span-7 w-full max-w-xl mx-auto">
          <div className="rounded-3xl border border-white/[0.1] bg-[#141416]/95 p-6 sm:p-9 backdrop-blur-2xl shadow-2xl shadow-black/80">
            {/* Header Form */}
            <div className="mb-6">
              <span className="text-[10px] font-mono tracking-[0.2em] uppercase text-[#D90429] font-bold">
                Keanggotaan Baru
              </span>
              <h1 className="text-2xl sm:text-3xl font-black font-display tracking-tight text-[#F5F5F7] mt-1">
                Registrasi Anggota
              </h1>
              <p className="mt-1.5 text-xs text-[#9DA1AD] leading-relaxed">
                Lengkapi data identitas resmi sesuai KTP/Paspor untuk kemudahan verifikasi reservasi unit.
              </p>
            </div>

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
                      Selesaikan registrasi akun untuk otomatis mengunci armada ini ke keranjang sewa Anda.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Notification Feedback */}
            {feedback.message && (
              <div
                role="alert"
                className={`mb-6 flex flex-col gap-2 rounded-xl border p-3.5 text-xs leading-relaxed ${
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
                    Lanjutkan Pendaftaran dengan Mode Demo &rarr;
                  </button>
                )}
              </div>
            )}

            {/* Registration Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Row 1: Nama Lengkap */}
              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-[#9DA1AD] mb-1.5">
                  Nama Lengkap (Sesuai KTP / Paspor) <span className="text-[#D90429]">*</span>
                </label>
                <div className="relative">
                  <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#636773]" />
                  <input
                    type="text"
                    required
                    placeholder="Contoh: I Putu Parta Wijaya"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full rounded-xl border border-white/10 bg-[#0B0C0E] pl-10 pr-4 py-3 text-xs font-mono text-[#F5F5F7] placeholder-[#636773] transition focus:border-[#D90429] focus:outline-none focus:ring-1 focus:ring-[#D90429]"
                  />
                </div>
              </div>

              {/* Row 2: Grid Email & No. Telepon */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-wider text-[#9DA1AD] mb-1.5">
                    Alamat Email <span className="text-[#D90429]">*</span>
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

                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-wider text-[#9DA1AD] mb-1.5">
                    No. WhatsApp / Telepon <span className="text-[#D90429]">*</span>
                  </label>
                  <div className="relative">
                    <Phone size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#636773]" />
                    <input
                      type="tel"
                      required
                      placeholder="081234567890"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full rounded-xl border border-white/10 bg-[#0B0C0E] pl-10 pr-4 py-3 text-xs font-mono text-[#F5F5F7] placeholder-[#636773] transition focus:border-[#D90429] focus:outline-none focus:ring-1 focus:ring-[#D90429]"
                    />
                  </div>
                </div>
              </div>

              {/* Row 3: NIK / ID Card Number */}
              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-[#9DA1AD] mb-1.5">
                  Nomor Induk Kependudukan (NIK / No. KTP) <span className="text-[#D90429]">*</span>
                </label>
                <div className="relative">
                  <IdCard size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#636773]" />
                  <input
                    type="text"
                    required
                    maxLength={20}
                    placeholder="5171012345670001"
                    value={formData.idCardNumber}
                    onChange={(e) => setFormData({ ...formData, idCardNumber: e.target.value })}
                    className="w-full rounded-xl border border-white/10 bg-[#0B0C0E] pl-10 pr-4 py-3 text-xs font-mono text-[#F5F5F7] placeholder-[#636773] transition focus:border-[#D90429] focus:outline-none focus:ring-1 focus:ring-[#D90429]"
                  />
                </div>
                <span className="text-[10px] text-[#636773] font-mono mt-1 block">
                  Digunakan untuk validasi kontrak sewa dan verifikasi unit saat penjemputan.
                </span>
              </div>

              {/* Row 4: Grid Kata Sandi & Konfirmasi */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-wider text-[#9DA1AD] mb-1.5">
                    Kata Sandi (Min 8 Karakter) <span className="text-[#D90429]">*</span>
                  </label>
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

                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-wider text-[#9DA1AD] mb-1.5">
                    Konfirmasi Kata Sandi <span className="text-[#D90429]">*</span>
                  </label>
                  <div className="relative">
                    <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#636773]" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      placeholder="••••••••••••"
                      value={formData.passwordConfirmation}
                      onChange={(e) =>
                        setFormData({ ...formData, passwordConfirmation: e.target.value })
                      }
                      className="w-full rounded-xl border border-white/10 bg-[#0B0C0E] pl-10 pr-4 py-3 text-xs font-mono text-[#F5F5F7] placeholder-[#636773] transition focus:border-[#D90429] focus:outline-none focus:ring-1 focus:ring-[#D90429]"
                    />
                  </div>
                </div>
              </div>

              {/* Checkbox Syarat & Ketentuan */}
              <div className="pt-2">
                <label className="flex items-start gap-2.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={formData.agreeTerms}
                    onChange={(e) => setFormData({ ...formData, agreeTerms: e.target.checked })}
                    className="mt-0.5 h-4 w-4 rounded border-white/20 bg-[#0B0C0E] text-[#D90429] focus:ring-[#D90429] focus:ring-offset-0"
                  />
                  <span className="text-xs text-[#9DA1AD] leading-relaxed">
                    Saya menyetujui{' '}
                    <span className="text-[#F5F5F7] font-semibold">Syarat & Ketentuan Sewa</span> serta
                    protokol kepatuhan berkendara di wilayah hukum Provinsi Bali.
                  </span>
                </label>
              </div>

              {/* Submit CTA Button */}
              <button
                type="submit"
                disabled={isLoading}
                className="mt-4 w-full flex items-center justify-center gap-2 rounded-xl bg-[#D90429] py-3.5 text-xs font-extrabold uppercase tracking-widest text-white shadow-xl shadow-[#D90429]/30 transition hover:bg-[#b00320] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D90429] disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <span>Mendaftarkan Akun Anda...</span>
                ) : (
                  <>
                    <span>Daftar Akun Anggota</span>
                    <ArrowRight size={15} />
                  </>
                )}
              </button>
            </form>

            {/* Switch to Login */}
            <div className="mt-6 pt-5 border-t border-white/[0.08] text-center">
              <p className="text-xs text-[#9DA1AD]">
                Sudah memiliki akun anggota?{' '}
                <Link
                  to="/login"
                  state={{ pendingVehicle }}
                  className="font-bold text-[#F5F5F7] hover:text-[#D90429] transition underline decoration-white/20 underline-offset-4"
                >
                  Masuk ke Akun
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
