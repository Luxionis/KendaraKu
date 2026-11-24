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

import { useState, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  FileText,
  IdCard,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  Trash2,
  Upload,
  User,
  X,
} from 'lucide-react'
import api from '../api/axios'

/* 6 Butir Klausul Pokok Syarat & Ketentuan Sewa KendaraKu Bali */
const TERMS_AND_CONDITIONS = [
  {
    num: '01',
    title: 'Identitas & Validasi KYC (UU PDP Compliance)',
    desc: 'Penyewa wajib berusia minimal 18 tahun dan melampirkan foto fisik e-KTP asli (atau Paspor untuk WNA) dengan 16 digit NIK yang valid. Saat serah terima fisik unit, penyewa wajib menunjukkan SIM aktif yang sah: SIM A untuk kendaraan roda empat (mobil) atau SIM C / International Driving Permit (IDP) untuk kendaraan roda dua (motor). Seluruh data identitas dienkripsi dan dilindungi sesuai regulasi privasi UU PDP.',
  },
  {
    num: '02',
    title: 'Skema Pembayaran, Down Payment (DP 30%), & Pelunasan',
    desc: 'Slot reservasi jadwal kendaraan dikonfirmasi setelah penyewa melakukan pembayaran Down Payment (DP) sebesar 30% dari total nilai transaksi ke rekening resmi KendaraKu Bali. Pelunasan sisa 70% wajib diselesaikan di muka pada saat serah terima fisik unit di lokasi penjemputan (Handover).',
  },
  {
    num: '03',
    title: 'Kondisi Pengembalian Kendaraan',
    desc: 'Kendaraan wajib dikembalikan sesuai dengan kondisi saat disewakan sebelumnya, mencakup kebersihan interior & eksterior, volume bahan bakar, kelengkapan surat fisik STNK asli, kunci cadangan, toolkit darurat, serta integritas bodi kendaraan.',
  },
  {
    num: '04',
    title: 'Batas Wilayah Operasional (Khusus Daratan Provinsi Bali)',
    desc: 'Seluruh armada KendaraKu hanya diizinkan beroperasi di daratan wilayah hukum Provinsi Bali. Kendaraan dilarang keras diseberangkan keluar pulau Bali (melalui Pelabuhan Gilimanuk menuju Jawa maupun Pelabuhan Padangbai menuju Lombok/Nusa Tenggara) tanpa izin operasional tertulis dari manajemen KendaraKu.',
  },
  {
    num: '05',
    title: 'Ketentuan Denda Keterlambatan (Overtime Penalty)',
    desc: 'Keterlambatan pengembalian unit melebihi jadwal sewa yang telah disepakati akan dikenakan denda keterlambatan (overtime). Nominal dan rincian denda keterlambatan akan dihitung dan dikonfirmasikan oleh pihak manajemen KendaraKu saat proses serah terima kembali unit.',
  },
  {
    num: '06',
    title: 'Larangan Penyalahgunaan & Perlindungan Aset',
    desc: 'Kendaraan dilarang keras untuk dijual, digadaikan, dipindahtangankan, disewakan kembali ke pihak ketiga (sub-renting), dirusak, dilibatkan dalam sengketa jual-beli, balap liar, tindak pidana, atau tindakan lain yang dapat merugikan pihak KendaraKu secara materiel maupun hukum.',
  },
]

export default function RegisterPage({ onRegisterSuccess }) {
  const navigate = useNavigate()
  const location = useLocation()
  const pendingVehicle = location.state?.pendingVehicle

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

  // State Berkas Foto Fisik e-KTP (TASK-A05)
  const [ktpFile, setKtpFile] = useState(null)
  const [ktpPreview, setKtpPreview] = useState(null)
  const [ktpError, setKtpError] = useState('')
  const [isDragging, setIsDragging] = useState(false)
  const [isTermsOpen, setIsTermsOpen] = useState(false)

  /* Cleanup Memory Object URL saat Komponen Unmount atau Berkas Diganti */
  useEffect(() => {
    return () => {
      if (ktpPreview) {
        URL.revokeObjectURL(ktpPreview)
      }
    }
  }, [ktpPreview])

  /* Modal S&K Accessibility: Escape Key Listener & Body Scroll Lock */
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsTermsOpen(false)
      }
    }

    if (isTermsOpen) {
      window.addEventListener('keydown', handleKeyDown)
      document.body.style.overflow = 'hidden'
    }

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = 'unset'
    }
  }, [isTermsOpen])

  /* Function validateAndSetKtpFile:
   * Memvalidasi format ketat (.jpg/.jpeg) dan ukuran (maks 5MB) untuk foto fisik e-KTP.
   */
  const validateAndSetKtpFile = (file) => {
    setKtpError('')
    if (!file) return

    // 1. Validasi Ekstensi & MIME: Khusus .jpg atau .jpeg
    const validExtensions = ['jpg', 'jpeg']
    const fileExtension = file.name.split('.').pop()?.toLowerCase()
    const isJpgMime = file.type === 'image/jpeg' || file.type === 'image/jpg'
    const isJpgExt = validExtensions.includes(fileExtension)

    if (!isJpgMime && !isJpgExt) {
      setKtpError('Format berkas tidak sah. Sistem hanya menerima foto dalam format .JPG atau .JPEG.')
      return
    }

    // 2. Validasi Batas Ukuran: Maksimal 5 MB
    const maxSizeBytes = 5 * 1024 * 1024
    if (file.size > maxSizeBytes) {
      setKtpError('Ukuran berkas terlalu besar. Batas maksimum ukuran foto e-KTP adalah 5 MB.')
      return
    }

    if (ktpPreview) {
      URL.revokeObjectURL(ktpPreview)
    }

    setKtpFile(file)
    setKtpPreview(URL.createObjectURL(file))
  }

  const handleFileSelect = (e) => {
    const file = e.target.files?.[0]
    validateAndSetKtpFile(file)
  }

  const handleRemoveKtpFile = () => {
    if (ktpPreview) {
      URL.revokeObjectURL(ktpPreview)
    }
    setKtpFile(null)
    setKtpPreview(null)
    setKtpError('')
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = () => {
    setIsDragging(false)
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files?.[0]
    validateAndSetKtpFile(file)
  }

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
      ktp_photo_url: ktpPreview || 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=400&q=80',
      kyc_status: 'pending',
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
    setKtpError('')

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

    // Validasi Wajib Melampirkan Foto e-KTP (TASK-A05)
    if (!ktpFile) {
      setKtpError('Foto fisik e-KTP wajib dilampirkan untuk verifikasi legalitas akun.')
      setFeedback({
        type: 'error',
        message: 'Mohon lampirkan foto fisik e-KTP Anda sebelum melanjutkan pendaftaran.',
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

    // Konstruksi Payload Multipart FormData (TASK-A05)
    const payload = new FormData()
    payload.append('name', formData.name)
    payload.append('email', formData.email)
    payload.append('phone', formData.phone)
    payload.append('id_card_number', formData.idCardNumber)
    payload.append('password', formData.password)
    payload.append('password_confirmation', formData.passwordConfirmation)
    payload.append('ktp_photo', ktpFile)

    try {
      const res = await api.post('/register', payload, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      })

      const { user: registeredUser, token } = res.data

      if (token) {
        localStorage.setItem('kendaraku_token', token)
      }

      const sessionUser = {
        ...registeredUser,
        isLoggedIn: true,
        kyc_status: registeredUser.kyc_status || 'pending',
        ktp_photo_url: registeredUser.ktp_photo_url || ktpPreview,
      }

      if (onRegisterSuccess) {
        onRegisterSuccess(sessionUser, pendingVehicle)
      }

      setFeedback({
        type: 'success',
        message: pendingVehicle
          ? `Pendaftaran berhasil! Akun Anda sedang dalam kurasi KYC. ${pendingVehicle.name} otomatis dimasukkan ke keranjang...`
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
            <img
              src="/KendaraKu Logo SVG.svg"
              alt="KendaraKu Logo"
              className="h-8 w-8 object-contain transition-transform duration-300 group-hover:scale-105"
            />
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
                ['Reservasi Hanya dengan DP 30%', 'Kunci jadwal unit favorit Anda cukup dengan uang muka 30% dan pelunasan saat serah terima unit.'],
                ['Antar-Jemput Khusus Untuk Anda yang Tidak Suka Repot', 'Layanan serah terima unit langsung di bandara atau private villa tanpa antrean.'],
                ['Beragam Pilihan Armada', 'Tersedia banyak pilihan kendaraan untuk Anda. Butuh yang Berkelas? Kencang? Nyaman? Irit? Lega? Exclusive? semua ada hanya di KendaraKu.']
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
        </section>

        {/* Sisi Kanan: Precision Registration Console (Operate Mode) */}
        <section className="lg:col-span-7 w-full max-w-xl mx-auto">
          <div className="rounded-3xl border border-white/[0.1] bg-[#141416]/95 p-6 sm:p-9 backdrop-blur-2xl shadow-2xl shadow-black/80">
            {/* Header Form */}
            <div className="mb-6">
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

              {/* Row 3: NIK / ID Card Number & Physical e-KTP Dropper */}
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

                {/* ===================================================================== */}
                {/* ATELIER e-KTP PHOTO DROPPER & MICRO-PREVIEW (TASK-A05)                */}
                {/* Validasi ketat format .jpg/.jpeg maks 5MB, preview instan & ganti foto */}
                {/* ===================================================================== */}
                <div className="mt-3">
                  <span className="block text-[11px] font-mono uppercase tracking-wider text-[#9DA1AD] mb-1.5">
                    Foto Fisik e-KTP Asli <span className="text-[#D90429]">*</span>
                  </span>

                  {!ktpFile ? (
                    // Kondisi Belum Memilih Berkas (Dropzone)
                    <label
                      onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}
                      onDrop={handleDrop}
                      className={`group relative flex flex-col items-center justify-center rounded-2xl border border-dashed p-4 transition cursor-pointer ${
                        isDragging
                          ? 'border-[#D90429] bg-[#D90429]/10'
                          : ktpError
                          ? 'border-red-500/60 bg-red-500/5'
                          : 'border-white/15 bg-[#0B0C0E] hover:border-[#D90429]/60 hover:bg-white/[0.02]'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="grid h-10 w-10 place-items-center rounded-xl bg-white/[0.04] text-[#D90429] group-hover:scale-105 transition-transform">
                          <Upload size={18} />
                        </div>
                        <div className="text-left">
                          <span className="text-xs font-bold text-[#F5F5F7] block group-hover:text-white">
                            Pilih Berkas Foto e-KTP
                          </span>
                          <span className="text-[10px] font-mono text-[#9DA1AD] block mt-0.5">
                            Khusus format <strong className="text-white">.JPG</strong> atau <strong className="text-white">.JPEG</strong> · Maks. 5 MB
                          </span>
                        </div>
                      </div>

                      <input
                        type="file"
                        accept=".jpg,.jpeg,image/jpeg"
                        onChange={handleFileSelect}
                        className="sr-only"
                      />
                    </label>
                  ) : (
                    // Kondisi Berkas Terpilih (Micro-Preview Card)
                    <div className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={ktpPreview}
                          alt="Pratinjau KTP"
                          className="h-12 w-16 rounded-lg object-cover border border-white/10 shrink-0 shadow-sm"
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-mono font-semibold text-[#F5F5F7] truncate max-w-[200px] sm:max-w-xs mt-0.5">
                            {ktpFile.name}
                          </p>
                          <span className="text-[9.5px] font-mono text-[#9DA1AD] block">
                            {(ktpFile.size / (1024 * 1024)).toFixed(2)} MB · Ekstensi Terverifikasi (.JPG/.JPEG)
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <label className="cursor-pointer rounded-lg px-2.5 py-1.5 text-[10px] font-mono font-bold text-[#9DA1AD] hover:bg-white/10 hover:text-white transition">
                          <span>Ganti</span>
                          <input
                            type="file"
                            accept=".jpg,.jpeg,image/jpeg"
                            onChange={handleFileSelect}
                            className="sr-only"
                          />
                        </label>
                        <button
                          type="button"
                          onClick={handleRemoveKtpFile}
                          aria-label="Hapus foto KTP"
                          className="rounded-lg p-1.5 text-[#636773] hover:bg-red-500/10 hover:text-red-400 transition cursor-pointer"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  )}

                  {ktpError && (
                    <span className="text-[10.5px] text-red-400 font-mono mt-1.5 flex items-center gap-1.5">
                      <AlertCircle size={12} className="shrink-0" />
                      {ktpError}
                    </span>
                  )}

                  <span className="text-[10px] text-[#636773] font-mono mt-1.5 block">
                    Foto e-KTP fisik digunakan kurator resmi untuk validasi identitas dan kontrak hukum sebelum sewa unit disetujui.
                  </span>
                </div>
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
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault()
                        setIsTermsOpen(true)
                      }}
                      className="font-semibold text-[#F5F5F7] underline underline-offset-4 decoration-white/30 hover:text-[#D90429] hover:decoration-[#D90429] transition duration-200 cursor-pointer inline"
                    >
                      Syarat & Ketentuan Sewa
                    </button>{' '}
                    serta protokol kepatuhan berkendara di wilayah hukum Provinsi Bali.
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
        </div>
      </footer>

      {/* ===================================================================== */}
      {/* MODAL SYARAT & KETENTUAN SEWA (DARK LUXURY OBSIDIAN)                  */}
      {/* ===================================================================== */}
      {isTermsOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="terms-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in"
          onClick={() => setIsTermsOpen(false)}
        >
          <div
            className="relative w-full max-w-2xl max-h-[85vh] flex flex-col rounded-3xl border border-white/10 bg-[#141416] text-[#F5F5F7] shadow-2xl shadow-black/90 overflow-hidden animate-in fade-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header Modal */}
            <div className="flex items-center justify-between border-b border-white/[0.08] px-6 py-5 bg-[#0e0f12]">
              <div className="flex items-center gap-3">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#D90429]/15 text-[#D90429] border border-[#D90429]/30">
                  <ShieldCheck size={18} />
                </span>
                <div>
                  <h2
                    id="terms-modal-title"
                    className="text-base sm:text-lg font-bold font-display tracking-tight text-[#F5F5F7]"
                  >
                    Syarat & Ketentuan Sewa KendaraKu
                  </h2>
                  <p className="text-[11px] font-mono text-[#9DA1AD]">
                    Protokol Legalitas & Tata Tertib Berlalu Lintas di Provinsi Bali
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsTermsOpen(false)}
                className="grid h-8 w-8 place-items-center rounded-full border border-white/10 bg-white/5 text-[#9DA1AD] hover:bg-white/10 hover:text-white transition"
                aria-label="Tutup dialog Syarat & Ketentuan"
              >
                <X size={16} />
              </button>
            </div>

            {/* Body Scrollable */}
            <div className="flex-1 overflow-y-auto px-6 py-6 space-y-5 text-xs text-[#CBD0DC] leading-relaxed">
              <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4 text-[11.5px] text-[#9DA1AD] leading-relaxed">
                Seluruh penyewa diwajibkan membaca dan mematuhi protokol operasional di bawah ini demi kenyamanan, keselamatan, dan kepatuhan hukum selama mengendarai armada KendaraKu di wilayah hukum Bali.
              </div>

              <div className="space-y-3.5">
                {TERMS_AND_CONDITIONS.map((term) => (
                  <div
                    key={term.num}
                    className="rounded-2xl border border-white/[0.06] bg-[#0B0C0E]/70 p-4 transition hover:border-white/15"
                  >
                    <div className="flex items-start gap-3">
                      <span className="font-mono text-xs font-bold text-[#D90429] px-2 py-0.5 rounded bg-[#D90429]/10 border border-[#D90429]/20 shrink-0 mt-0.5">
                        {term.num}
                      </span>
                      <div>
                        <h3 className="text-xs font-bold text-[#F5F5F7] tracking-tight">
                          {term.title}
                        </h3>
                        <p className="mt-1.5 text-[11.5px] text-[#9DA1AD] leading-relaxed">
                          {term.desc}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Footer Modal Actions */}
            <div className="flex flex-col-reverse sm:flex-row items-center justify-between gap-3 border-t border-white/[0.08] px-6 py-4 bg-[#0e0f12]">
              <span className="text-[11px] font-mono text-[#636773]">
                Dokumen Resmi • KendaraKu Bali Atelier
              </span>

              <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
                <button
                  type="button"
                  onClick={() => setIsTermsOpen(false)}
                  className="w-full sm:w-auto rounded-xl border border-white/10 px-4 py-2 text-xs font-semibold text-[#9DA1AD] hover:bg-white/5 hover:text-white transition"
                >
                  Tutup
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFormData((prev) => ({ ...prev, agreeTerms: true }))
                    setIsTermsOpen(false)
                  }}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-[#D90429] px-5 py-2 text-xs font-bold text-white shadow-lg shadow-[#D90429]/30 hover:bg-[#b00320] transition active:scale-95"
                >
                  <Check size={14} />
                  <span>Saya Mengerti & Setujui</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
