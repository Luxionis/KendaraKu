/**
 * =============================================================================
 * VIEW 4: PROFIL SAYA & DOKUMEN LEGALITAS (TASK-A08)
 * =============================================================================
 * Self-contained customer profile, credentials management, immutable KTP dossier,
 * and driver license clearance matrix (SIM A & SIM C).
 * Strictly adheres to DESIGN.md and AGENTS.md (Dark Luxury Obsidian + PII Defense).
 * =============================================================================
 */

import { useState, useEffect, useMemo } from 'react'
import {
  User,
  ShieldCheck,
  CheckCircle2,
  Lock,
  CarFront,
  FileText,
  CreditCard,
  Upload,
  X,
  AlertCircle,
  AlertTriangle,
  Clock,
  ShieldAlert,
  Loader2,
  Check,
  KeyRound,
  ExternalLink,
  ArrowRight,
  Eye,
  EyeOff,
} from 'lucide-react'
import api from '../../../api/axios'
import { resolveStorageUrl } from '../customerUtils'

// Helper PII Defense: Masking 8 digit tengah NIK (e.g. 5103********0001)
const maskNik = (nik) => {
  if (!nik || typeof nik !== 'string') return 'Belum terdaftar'
  const clean = nik.trim()
  if (clean.length < 8) return clean
  return `${clean.slice(0, 4)}********${clean.slice(-4)}`
}

export default function CustomerProfileView({
  profileData,
  activeUser,
  _isLoadingProfile = false,
  kycStatus = 'unverified',
  kycRejectedReason = '',
  onProfileUpdated,
  showToast,
  onBackToOverview,
}) {
  // Computed display profile
  const displayProfile = useMemo(() => {
    return {
      name: profileData?.name || activeUser?.name || 'Customer Atelier',
      email: profileData?.email || activeUser?.email || '',
      phone: profileData?.phone || activeUser?.phone || '',
      role: profileData?.role || activeUser?.role || 'Customer',
      id_card_number: profileData?.id_card_number || activeUser?.id_card_number || '',
      ktp_photo_url: profileData?.ktp_photo_url || profileData?.ktp_photo_path || activeUser?.ktp_photo_url || activeUser?.ktp_photo_path || null,
      kyc_status: kycStatus,
      kyc_rejected_reason: kycRejectedReason || profileData?.kyc_rejected_reason || '',
      sim_a_number: profileData?.sim_a_number || activeUser?.sim_a_number || '',
      sim_a_photo_url: profileData?.sim_a_photo_url || profileData?.sim_a_photo_path || activeUser?.sim_a_photo_url || activeUser?.sim_a_photo_path || null,
      sim_c_number: profileData?.sim_c_number || activeUser?.sim_c_number || '',
      sim_c_photo_url: profileData?.sim_c_photo_url || profileData?.sim_c_photo_path || activeUser?.sim_c_photo_url || activeUser?.sim_c_photo_path || null,
      clearance: profileData?.clearance || {
        can_rent_car: kycStatus === 'verified' && Boolean(profileData?.sim_a_photo_url || profileData?.sim_a_photo_path || activeUser?.sim_a_photo_url || activeUser?.sim_a_photo_path),
        can_rent_motorcycle: kycStatus === 'verified' && Boolean(profileData?.sim_c_photo_url || profileData?.sim_c_photo_path || activeUser?.sim_c_photo_url || activeUser?.sim_c_photo_path),
        can_rent_with_chauffeur: kycStatus === 'verified',
        is_profile_complete: kycStatus === 'verified' && Boolean(profileData?.sim_a_photo_url || profileData?.sim_a_photo_path || profileData?.sim_c_photo_url || profileData?.sim_c_photo_path),
      },
    }
  }, [profileData, activeUser, kycStatus, kycRejectedReason])

  // Image load error fallback states
  const [isKtpImgError, setIsKtpImgError] = useState(false)
  const [isSimAImgError, setIsSimAImgError] = useState(false)
  const [isSimCImgError, setIsSimCImgError] = useState(false)

  // Reset image errors when document URLs change
  useEffect(() => {
    setIsKtpImgError(false)
  }, [displayProfile.ktp_photo_url])

  useEffect(() => {
    setIsSimAImgError(false)
  }, [displayProfile.sim_a_photo_url])

  useEffect(() => {
    setIsSimCImgError(false)
  }, [displayProfile.sim_c_photo_url])

  // State Formulir Kredensial Akun (TASK-A08 Tahap 2)
  const [credName, setCredName] = useState('')
  const [credPhone, setCredPhone] = useState('')
  const [credEmail, setCredEmail] = useState('')
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [isChangingPassword, setIsChangingPassword] = useState(false)
  const [isSavingCredentials, setIsSavingCredentials] = useState(false)
  const [credError, setCredError] = useState('')

  // State Formulir Upload SIM A & SIM C — TASK-A08 Tahap 3
  const [simANumber, setSimANumber] = useState('')
  const [simAFile, setSimAFile] = useState(null)
  const [simAPreview, setSimAPreview] = useState(null)
  const [simAError, setSimAError] = useState('')
  const [isUploadingSimA, setIsUploadingSimA] = useState(false)

  useEffect(() => {
    return () => {
      if (simAPreview) URL.revokeObjectURL(simAPreview)
    }
  }, [simAPreview])

  const [simCNumber, setSimCNumber] = useState('')
  const [simCFile, setSimCFile] = useState(null)
  const [simCPreview, setSimCPreview] = useState(null)
  const [simCError, setSimCError] = useState('')
  const [isUploadingSimC, setIsUploadingSimC] = useState(false)

  useEffect(() => {
    return () => {
      if (simCPreview) URL.revokeObjectURL(simCPreview)
    }
  }, [simCPreview])

  // Sinkronisasi data saat profil berubah
  useEffect(() => {
    if (profileData) {
      setCredName(profileData.name || '')
      setCredPhone(profileData.phone || '')
      setCredEmail(profileData.email || '')
      if (profileData.sim_a_number) setSimANumber((prev) => prev || profileData.sim_a_number)
      if (profileData.sim_c_number) setSimCNumber((prev) => prev || profileData.sim_c_number)
    } else if (activeUser) {
      setCredName(activeUser.name || '')
      setCredPhone(activeUser.phone || '')
      setCredEmail(activeUser.email || '')
      if (activeUser.sim_a_number) setSimANumber((prev) => prev || activeUser.sim_a_number)
      if (activeUser.sim_c_number) setSimCNumber((prev) => prev || activeUser.sim_c_number)
    }
  }, [profileData, activeUser])

  // State Unggah Berkas e-KTP & Proteksi Privasi (UU PDP)
  const [isKtpRevealed, setIsKtpRevealed] = useState(false)
  const [isSimARevealed, setIsSimARevealed] = useState(false)
  const [isSimCRevealed, setIsSimCRevealed] = useState(false)
  const [ktpFile, setKtpFile] = useState(null)
  const [ktpPreview, setKtpPreview] = useState(null)
  const [ktpError, setKtpError] = useState('')
  const [isUploadingKtp, setIsUploadingKtp] = useState(false)

  useEffect(() => {
    return () => {
      if (ktpPreview) URL.revokeObjectURL(ktpPreview)
    }
  }, [ktpPreview])

  // Validasi Berkas Foto Fisik e-KTP (.jpg/.jpeg maks 5MB)
  const validateAndSetKtpFile = (file) => {
    setKtpError('')
    if (!file) return

    const validExts = ['jpg', 'jpeg']
    const ext = file.name.split('.').pop()?.toLowerCase()
    const isJpgMime = file.type === 'image/jpeg' || file.type === 'image/jpg'
    const isJpgExt = validExts.includes(ext)

    if (!isJpgMime && !isJpgExt) {
      setKtpError('Format berkas tidak sah. Sistem hanya menerima foto dalam format .JPG atau .JPEG.')
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setKtpError('Ukuran berkas terlalu besar. Batas maksimum ukuran foto e-KTP adalah 5 MB.')
      return
    }

    if (ktpPreview) {
      URL.revokeObjectURL(ktpPreview)
    }
    setKtpFile(file)
    setKtpPreview(URL.createObjectURL(file))
  }

  const handleRemoveKtpSelection = () => {
    if (ktpPreview) {
      URL.revokeObjectURL(ktpPreview)
    }
    setKtpFile(null)
    setKtpPreview(null)
    setKtpError('')
  }

  // Validasi berkas foto SIM (JPG/JPEG/PNG, maks 5 MB)
  const validateAndSetSimFile = (file, setFile, setPreview, setError, currentPreview) => {
    setError('')
    if (!file) return

    const ext = file.name.split('.').pop()?.toLowerCase()
    const validExts = ['jpg', 'jpeg', 'png']
    const validMimes = ['image/jpeg', 'image/jpg', 'image/png']
    const isValidExt = validExts.includes(ext)
    const isValidMime = validMimes.includes(file.type)

    if (!isValidExt && !isValidMime) {
      setError('Format berkas tidak sah. Sistem hanya menerima foto .JPG, .JPEG, atau .PNG.')
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('Ukuran berkas terlalu besar. Batas maksimum foto lisensi adalah 5 MB.')
      return
    }

    if (currentPreview) URL.revokeObjectURL(currentPreview)
    setFile(file)
    setPreview(URL.createObjectURL(file))
  }

  const handleRemoveSimASelection = () => {
    if (simAPreview) URL.revokeObjectURL(simAPreview)
    setSimAFile(null)
    setSimAPreview(null)
    setSimAError('')
  }

  const handleRemoveSimCSelection = () => {
    if (simCPreview) URL.revokeObjectURL(simCPreview)
    setSimCFile(null)
    setSimCPreview(null)
    setSimCError('')
  }

  const handleUpdateCredentials = async (e) => {
    e.preventDefault()
    setCredError('')

    if (!credName.trim()) {
      setCredError('Nama lengkap wajib diisi.')
      return
    }
    if (!credPhone.trim()) {
      setCredError('Nomor telepon/WhatsApp wajib diisi.')
      return
    }
    if (!credEmail.trim()) {
      setCredError('Alamat email resmi wajib diisi.')
      return
    }

    if (isChangingPassword || newPassword) {
      if (!currentPassword) {
        setCredError('Kata sandi saat ini wajib diisi untuk verifikasi keamanan pergantian password.')
        return
      }
      if (newPassword.length < 8) {
        setCredError('Kata sandi baru minimal 8 karakter.')
        return
      }
      if (newPassword !== confirmPassword) {
        setCredError('Konfirmasi kata sandi baru tidak cocok.')
        return
      }
    }

    setIsSavingCredentials(true)
    try {
      const payload = {
        name: credName.trim(),
        phone: credPhone.trim(),
        email: credEmail.trim(),
      }

      if ((isChangingPassword || newPassword) && newPassword) {
        payload.current_password = currentPassword
        payload.password = newPassword
        payload.password_confirmation = confirmPassword
      }

      const res = await api.put('/profile', payload)
      const updatedUser = res.data?.user

      if (updatedUser) {
        onProfileUpdated?.(updatedUser)
        try {
          const saved = localStorage.getItem('kendaraku_user')
          if (saved) {
            const parsed = JSON.parse(saved)
            parsed.name = updatedUser.name
            parsed.phone = updatedUser.phone
            parsed.email = updatedUser.email
            localStorage.setItem('kendaraku_user', JSON.stringify(parsed))
          }
        } catch {
          // ignore error
        }
      }

      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
      setIsChangingPassword(false)
      showToast(res.data?.message || 'Profil akun berhasil diperbarui.')
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        (err.response?.data?.errors
          ? Object.values(err.response.data.errors).flat()[0]
          : null) ||
        'Gagal memperbarui profil. Silakan periksa kembali data Anda.'
      setCredError(msg)
      showToast(msg)
    } finally {
      setIsSavingCredentials(false)
    }
  }

  const handleUploadKtp = async (e) => {
    e.preventDefault()
    if (kycStatus === 'verified') {
      showToast('Dokumen e-KTP Anda telah terverifikasi resmi dan terkunci.')
      return
    }
    if (!ktpFile) {
      setKtpError('Silakan pilih berkas foto fisik e-KTP terlebih dahulu.')
      return
    }

    setIsUploadingKtp(true)
    setKtpError('')
    try {
      const formData = new FormData()
      formData.append('ktp_photo', ktpFile)

      const res = await api.post('/profile/upload-ktp', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      })

      try {
        const profileRes = await api.get('/profile')
        const freshUser = profileRes.data?.user
        if (freshUser) {
          onProfileUpdated?.(freshUser)
        }
      } catch {
        // Fallback
      }

      handleRemoveKtpSelection()
      showToast(res.data?.message || 'Dokumen e-KTP berhasil diunggah. Menunggu peninjauan Admin.')
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        (err.response?.data?.errors
          ? Object.values(err.response.data.errors).flat()[0]
          : null) ||
        'Gagal mengunggah berkas e-KTP. Pastikan format .jpg/.jpeg dan ukuran maks 5 MB.'
      setKtpError(msg)
      showToast(msg)
    } finally {
      setIsUploadingKtp(false)
    }
  }

  const handleUploadLicense = async (e, type) => {
    e.preventDefault()

    const isSimA = type === 'sim_a'
    const licenseNumber = isSimA ? simANumber : simCNumber
    const licenseFile = isSimA ? simAFile : simCFile
    const setError = isSimA ? setSimAError : setSimCError
    const setUploading = isSimA ? setIsUploadingSimA : setIsUploadingSimC
    const clearSelection = isSimA ? handleRemoveSimASelection : handleRemoveSimCSelection
    const label = isSimA ? 'SIM A (Mobil)' : 'SIM C (Sepeda Motor)'

    setError('')

    if (!licenseNumber.trim()) {
      setError(`Nomor ${label} wajib diisi sebelum mengajukan berkas.`)
      return
    }
    if (!licenseFile) {
      setError(`Pilih berkas foto fisik ${label} terlebih dahulu.`)
      return
    }

    setUploading(true)
    try {
      const formData = new FormData()
      formData.append('type', type)
      formData.append('license_number', licenseNumber.trim())
      formData.append('license_photo', licenseFile)

      const res = await api.post('/profile/upload-license', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })

      try {
        const profileRes = await api.get('/profile')
        const freshUser = profileRes.data?.user
        if (freshUser) {
          onProfileUpdated?.(freshUser)
        }
      } catch {
        const partialUser = res.data?.user
        if (partialUser) {
          onProfileUpdated?.(partialUser)
        }
      }

      clearSelection()
      showToast(res.data?.message || `${label} berhasil didaftarkan ke profil akun Anda.`)
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        (err.response?.data?.errors
          ? Object.values(err.response.data.errors).flat()[0]
          : null) ||
        `Gagal mendaftarkan ${label}. Periksa format berkas dan ukuran (maks 5 MB).`
      setError(msg)
      showToast(msg)
    } finally {
      setUploading(false)
    }
  }

  return (
    <section
      id="profil-legalitas"
      aria-label="Profil Saya dan Dokumen Legalitas"
      className="space-y-8 animate-fade-in"
    >
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-2 border-b border-white/[0.08]">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold font-display text-[#F5F5F7] tracking-tight">
            Profil Saya
          </h1>
          <p className="text-xs text-[#9DA1AD] mt-1 font-sans">
            Kelola identitas personal, tinjau dossier e-KTP resmi, dan status kelayakan lisensi berkendara (Clearance Matrix).
          </p>
        </div>

        {/* Back to Overview Button */}
        <button
          type="button"
          onClick={onBackToOverview}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-xs font-mono text-[#9DA1AD] hover:text-[#F5F5F7] transition cursor-pointer self-start sm:self-auto"
        >
          <ArrowRight size={14} className="rotate-180" />
          <span>Kembali</span>
        </button>
      </div>

      {/* Bento Grid: 3 Main Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* ------------------------------------------------------------- */}
        {/* KELOMPOK 1: KREDENSIAL AKUN & KONTAK (4 Cols)                */}
        {/* ------------------------------------------------------------- */}
        <div className="lg:col-span-4 space-y-6">
          <form
            onSubmit={handleUpdateCredentials}
            className="bg-[#141416] border border-white/[0.08] rounded-2xl p-6 relative overflow-hidden flex flex-col justify-between"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
                <div className="flex items-center gap-2.5">
                  <div className="h-8 w-8 rounded-lg bg-white/[0.04] border border-white/10 flex items-center justify-center text-[#F5F5F7]">
                    <User size={16} />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-[#F5F5F7] font-display">
                      Kredensial Akun
                    </h2>
                    <span className="text-[10px] font-mono text-[#9DA1AD] block">
                      Pembaruan Kontak & Keamanan
                    </span>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold tracking-wider uppercase bg-[#D90429]/10 text-[#D90429] border border-[#D90429]/20">
                  {displayProfile.role || 'Customer'}
                </span>
              </div>

              {/* Error Banner */}
              {credError && (
                <div
                  role="alert"
                  className="p-3 rounded-xl bg-red-500/[0.08] border border-red-500/25 flex items-start gap-2 text-xs text-red-300 font-mono"
                >
                  <AlertCircle size={14} className="text-red-400 shrink-0 mt-0.5" />
                  <span className="leading-relaxed">{credError}</span>
                </div>
              )}

              {/* Input: Nama Lengkap */}
              <div className="space-y-1.5">
                <label htmlFor="cred-name" className="text-[10.5px] font-mono text-[#9DA1AD] block">
                  Nama Lengkap <span className="text-[#D90429]">*</span>
                </label>
                <input
                  id="cred-name"
                  type="text"
                  required
                  value={credName}
                  onChange={(e) => setCredName(e.target.value)}
                  placeholder="Nama lengkap Anda..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0C0E] border border-white/10 text-xs font-sans text-[#F5F5F7] placeholder-[#636773] focus:outline-none focus:ring-1 focus:ring-[#D90429] focus:border-[#D90429]/60 transition"
                />
              </div>

              {/* Input: Nomor Telepon / WA */}
              <div className="space-y-1.5">
                <label htmlFor="cred-phone" className="text-[10.5px] font-mono text-[#9DA1AD] block">
                  Nomor Telepon / WhatsApp <span className="text-[#D90429]">*</span>
                </label>
                <input
                  id="cred-phone"
                  type="tel"
                  required
                  value={credPhone}
                  onChange={(e) => setCredPhone(e.target.value)}
                  placeholder="081234567890..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0C0E] border border-white/10 text-xs font-mono text-[#F5F5F7] placeholder-[#636773] focus:outline-none focus:ring-1 focus:ring-[#D90429] focus:border-[#D90429]/60 transition"
                />
              </div>

              {/* Input: Alamat Email */}
              <div className="space-y-1.5">
                <label htmlFor="cred-email" className="text-[10.5px] font-mono text-[#9DA1AD] block">
                  Alamat Email Resmi <span className="text-[#D90429]">*</span>
                </label>
                <input
                  id="cred-email"
                  type="email"
                  required
                  value={credEmail}
                  onChange={(e) => setCredEmail(e.target.value)}
                  placeholder="email@example.com..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0C0E] border border-white/10 text-xs font-mono text-[#F5F5F7] placeholder-[#636773] focus:outline-none focus:ring-1 focus:ring-[#D90429] focus:border-[#D90429]/60 transition"
                />
              </div>

              {/* Password Accordion Toggle */}
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsChangingPassword(!isChangingPassword)
                    setCredError('')
                  }}
                  className="inline-flex items-center gap-2 text-xs font-mono text-[#9DA1AD] hover:text-[#F5F5F7] transition cursor-pointer"
                >
                  <KeyRound size={13} className="text-[#D90429]" />
                  <span>{isChangingPassword ? 'Batal Ganti Kata Sandi' : 'Ganti Kata Sandi Akun'}</span>
                </button>
              </div>

              {/* Expanded Password Fields */}
              {isChangingPassword && (
                <div className="space-y-3 pt-3 border-t border-white/[0.08] animate-fade-in">
                  <div className="space-y-1.5">
                    <label htmlFor="cred-current-pw" className="text-[10.5px] font-mono text-[#9DA1AD] block">
                      Kata Sandi Saat Ini <span className="text-[#D90429]">*</span>
                    </label>
                    <input
                      id="cred-current-pw"
                      type="password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      placeholder="Masukkan kata sandi lama..."
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0C0E] border border-white/10 text-xs font-mono text-[#F5F5F7] placeholder-[#636773] focus:outline-none focus:ring-1 focus:ring-[#D90429] focus:border-[#D90429]/60 transition"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="cred-new-pw" className="text-[10.5px] font-mono text-[#9DA1AD] block">
                      Kata Sandi Baru (Min. 8 Karakter) <span className="text-[#D90429]">*</span>
                    </label>
                    <input
                      id="cred-new-pw"
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Minimal 8 karakter..."
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0C0E] border border-white/10 text-xs font-mono text-[#F5F5F7] placeholder-[#636773] focus:outline-none focus:ring-1 focus:ring-[#D90429] focus:border-[#D90429]/60 transition"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="cred-confirm-pw" className="text-[10.5px] font-mono text-[#9DA1AD] block">
                      Konfirmasi Kata Sandi Baru <span className="text-[#D90429]">*</span>
                    </label>
                    <input
                      id="cred-confirm-pw"
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Ulangi kata sandi baru..."
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0C0E] border border-white/10 text-xs font-mono text-[#F5F5F7] placeholder-[#636773] focus:outline-none focus:ring-1 focus:ring-[#D90429] focus:border-[#D90429]/60 transition"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Submit Button */}
            <div className="mt-6 pt-4 border-t border-white/[0.08]">
              <button
                type="submit"
                disabled={isSavingCredentials}
                className="w-full py-2.5 px-4 rounded-xl bg-[#D90429] hover:bg-[#b00320] disabled:bg-[#D90429]/50 text-white font-mono text-xs font-bold tracking-wider transition-all duration-200 shadow-[0_0_16px_rgba(217,4,41,0.35)] flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed"
              >
                {isSavingCredentials ? (
                  <>
                    <Loader2 size={14} className="animate-spin" />
                    <span>Menyimpan Kredensial...</span>
                  </>
                ) : (
                  <>
                    <Check size={14} />
                    <span>Simpan Perubahan Profil</span>
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Rental Clearance Matrix Card */}
          <div className="bg-[#141416] border border-white/[0.08] rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2.5 pb-3 border-b border-white/[0.08]">
              <div className="h-8 w-8 rounded-lg bg-[#D90429]/10 border border-[#D90429]/20 flex items-center justify-center text-[#D90429]">
                <ShieldCheck size={16} />
              </div>
              <div>
                <h2 className="text-sm font-bold text-[#F5F5F7] font-display">
                  Status Izin Sewa (Clearance)
                </h2>
                <span className="text-[10px] font-mono text-[#9DA1AD] block">
                  Matriks Otorisasi Atelier
                </span>
              </div>
            </div>

            <div className="space-y-2.5">
              {/* Car Clearance */}
              <div className="p-3 rounded-xl bg-[#0B0C0E] border border-white/[0.06] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CarFront size={15} className="text-[#9DA1AD]" />
                  <span className="text-xs font-mono text-[#F5F5F7]">Sewa Mobil (Self-Drive)</span>
                </div>
                {displayProfile.clearance?.can_rent_car ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    <CheckCircle2 size={11} /> Diizinkan
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-white/[0.04] text-[#9DA1AD] border border-white/10">
                    <Lock size={10} /> Butuh SIM A
                  </span>
                )}
              </div>

              {/* Motorcycle Clearance */}
              <div className="p-3 rounded-xl bg-[#0B0C0E] border border-white/[0.06] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono text-[#9DA1AD]">🛵</span>
                  <span className="text-xs font-mono text-[#F5F5F7]">Sewa Motor (Self-Drive)</span>
                </div>
                {displayProfile.clearance?.can_rent_motorcycle ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    <CheckCircle2 size={11} /> Diizinkan
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-white/[0.04] text-[#9DA1AD] border border-white/10">
                    <Lock size={10} /> Butuh SIM C
                  </span>
                )}
              </div>

              {/* Chauffeur Clearance */}
              <div className="p-3 rounded-xl bg-[#0B0C0E] border border-white/[0.06] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <User size={15} className="text-[#9DA1AD]" />
                  <span className="text-xs font-mono text-[#F5F5F7]">Layanan Chauffeur</span>
                </div>
                {displayProfile.clearance?.can_rent_with_chauffeur ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    <CheckCircle2 size={11} /> Diizinkan
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-white/[0.04] text-[#9DA1AD] border border-white/10">
                    <Lock size={10} /> Butuh e-KTP
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* ------------------------------------------------------------- */}
        {/* KELOMPOK 2: KETERANGAN E-KTP UTAMA (4 Cols)                      */}
        {/* ------------------------------------------------------------- */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-[#141416] border border-white/[0.08] rounded-2xl p-6 relative overflow-hidden flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
                <div className="flex items-center gap-2.5">
                  <div className="h-8 w-8 rounded-lg bg-white/[0.04] border border-white/10 flex items-center justify-center text-[#F5F5F7]">
                    <FileText size={16} />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-[#F5F5F7] font-display">
                      Keterangan e-KTP
                    </h2>
                  </div>
                </div>

                {/* Multi-sensory Status Badge */}
                {kycStatus === 'verified' ? (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-mono font-bold tracking-wider bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 uppercase">
                    <Lock size={11} /> TERVERIFIKASI
                  </span>
                ) : kycStatus === 'pending' ? (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-mono font-bold tracking-wider bg-amber-500/10 text-amber-400 border border-amber-500/30 uppercase">
                    <Clock size={11} className="animate-pulse" /> MENUNGGU VERIFIKASI ADMIN
                  </span>
                ) : kycStatus === 'rejected' ? (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-mono font-bold tracking-wider bg-red-500/10 text-[#D90429] border border-red-500/30 uppercase">
                    <AlertTriangle size={11} /> DITOLAK
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-mono font-bold tracking-wider bg-white/[0.06] text-[#9DA1AD] border border-white/10 uppercase">
                    <ShieldAlert size={11} /> BELUM ADA
                  </span>
                )}
              </div>

              {/* NIK Field */}
              <div>
                <span className="text-[10.5px] font-mono text-[#9DA1AD] block">Nomor Induk Kependudukan (NIK)</span>
                <span className="text-sm font-mono font-semibold text-[#F5F5F7] tracking-wider block mt-0.5">
                  {maskNik(displayProfile.id_card_number)}
                </span>
              </div>

              {/* Photo Preview Container */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10.5px] font-mono text-[#9DA1AD] block">Foto Fisik e-KTP</span>
                  {displayProfile.ktp_photo_url && (
                    <button
                      type="button"
                      onClick={() => setIsKtpRevealed((prev) => !prev)}
                      className="inline-flex items-center gap-1.5 text-[10.5px] font-mono text-[#D90429] hover:text-[#ff3b56] transition cursor-pointer"
                    >
                      {isKtpRevealed ? <EyeOff size={13} /> : <Eye size={13} />}
                      <span>{isKtpRevealed ? 'Samarkan KTP' : 'Buka KTP'}</span>
                    </button>
                  )}
                </div>

                <div className="aspect-[16/10] w-full rounded-xl overflow-hidden border border-white/10 bg-[#0B0C0E] relative flex items-center justify-center group/ktp">
                  {displayProfile.ktp_photo_url ? (
                    <>
                      {!isKtpImgError ? (
                        <>
                          <img
                            src={resolveStorageUrl(displayProfile.ktp_photo_url)}
                            alt="Berkas Fisik e-KTP"
                            loading="lazy"
                            onError={(e) => {
                              const currentSrc = e.currentTarget.src
                              if (currentSrc.includes('://') && !e.currentTarget.dataset.retried) {
                                e.currentTarget.dataset.retried = 'true'
                                try {
                                  e.currentTarget.src = new URL(currentSrc).pathname
                                  return
                                } catch {
                                  // ignore
                                }
                              }
                              setIsKtpImgError(true)
                            }}
                            className={`w-full h-full object-cover transition-all duration-300 ${
                              isKtpRevealed
                                ? 'filter brightness-95 filter-none group-hover/ktp:scale-105'
                                : 'filter blur-xl brightness-50 scale-110 select-none pointer-events-none'
                            }`}
                          />

                          {/* Obscured Overlay with Action Button */}
                          {!isKtpRevealed ? (
                            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-black/40 backdrop-blur-[2px] p-4 text-center">
                              <EyeOff size={22} className="text-white/70 mb-1.5 animate-pulse" />
                              <span className="text-[10px] font-mono uppercase tracking-wider text-white font-semibold">
                                Privasi
                              </span>
                              <span className="text-[9.5px] font-sans text-[#9DA1AD] mt-0.5 max-w-[200px]">
                                Identitas e-KTP dilindungi demi keamanan data pribadi Anda.
                              </span>
                              <button
                                type="button"
                                onClick={() => setIsKtpRevealed(true)}
                                className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 text-[11px] font-mono font-semibold text-white transition backdrop-blur-md cursor-pointer shadow-lg hover:border-[#D90429]/50"
                              >
                                <Eye size={13} />
                                <span>Tampilkan Dokumen</span>
                              </button>
                            </div>
                          ) : (
                            <>
                              <button
                                type="button"
                                onClick={() => setIsKtpRevealed(false)}
                                className="absolute top-2.5 right-2.5 z-20 p-1.5 rounded-lg bg-black/70 hover:bg-black/90 text-[#F5F5F7] border border-white/20 text-[10px] font-mono flex items-center gap-1 backdrop-blur-md transition cursor-pointer"
                                title="Samarkan kembali berkas e-KTP"
                              >
                                <EyeOff size={12} />
                                <span>Samarkan</span>
                              </button>
                              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-60 pointer-events-none" />
                              <a
                                href={resolveStorageUrl(displayProfile.ktp_photo_url)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="absolute bottom-2.5 right-2.5 z-20 p-1.5 rounded-lg bg-black/60 hover:bg-black/80 text-white backdrop-blur-md border border-white/20 text-[10px] font-mono flex items-center gap-1 opacity-0 group-hover/ktp:opacity-100 transition"
                              >
                                <ExternalLink size={12} /> Buka Berkas
                              </a>
                            </>
                          )}
                        </>
                      ) : (
                        <div className="flex flex-col items-center justify-center p-6 text-center space-y-2 bg-[#0B0C0E] w-full h-full">
                          <AlertTriangle size={24} className="text-amber-400" />
                          <span className="font-mono text-xs text-amber-300 font-bold">
                            Berkas e-KTP Belum Dapat Ditampilkan
                          </span>
                          <p className="text-[11px] text-[#9DA1AD] max-w-xs">
                            Server sedang memproses berkas fisik atau URL membutuhkan penyegaran.
                          </p>
                          <div className="flex items-center gap-2 pt-1">
                            <button
                              type="button"
                              onClick={() => setIsKtpImgError(false)}
                              className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[10.5px] font-mono text-white transition cursor-pointer"
                            >
                              Coba Muat Ulang
                            </button>
                            <a
                              href={resolveStorageUrl(displayProfile.ktp_photo_url)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-2.5 py-1 rounded-lg border border-white/20 text-[10.5px] font-mono text-[#CBD0DC] hover:text-white transition"
                            >
                              Buka di Tab Baru
                            </a>
                          </div>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="text-center p-4">
                      <FileText size={28} className="text-[#9DA1AD] mx-auto mb-2 opacity-40" />
                      <span className="text-[11px] font-mono text-[#9DA1AD] block">
                        Belum ada berkas e-KTP terunggah
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Rejection / Verified Notice */}
              {kycStatus === 'verified' && (
                <div className="p-3 rounded-xl bg-emerald-500/[0.06] border border-emerald-500/20 text-[11px] font-sans text-emerald-300 flex items-start gap-2">
                  <Lock size={14} className="text-emerald-400 shrink-0 mt-0.5" />
                  <span>Data KTP telah disetujui Admin dan dilindungi secara hukum (Immutable).</span>
                </div>
              )}
              {kycStatus === 'rejected' && (
                <div className="p-3 rounded-xl bg-red-500/[0.06] border border-red-500/20 text-[11px] font-mono text-red-300 space-y-1">
                  <span className="font-bold uppercase tracking-wider block text-red-400 text-[10px]">
                    Catatan:
                  </span>
                  <p className="leading-relaxed">
                    {displayProfile.kyc_rejected_reason || 'Foto e-KTP tidak memenuhi standar kurasi atelier.'}
                  </p>
                </div>
              )}
            </div>

            {/* Uploader e-KTP */}
            <div className="mt-6 pt-5 border-t border-white/[0.08]">
              {kycStatus === 'pending' && (
                <div className="p-3 rounded-xl bg-amber-500/[0.06] border border-amber-500/20 text-[11px] font-sans text-amber-300 flex items-start gap-2">
                  <Clock
                    size={14}
                    className="text-amber-400 shrink-0 mt-0.5 animate-pulse"
                  />
                  <span>
                    Berkas e-KTP Anda sedang diperiksa tim Admin.
                  </span>
                </div>
              )}

              {(kycStatus === 'unverified' || kycStatus === 'rejected') && (
                <form onSubmit={handleUploadKtp} className="space-y-3">
                  <span className="text-[10.5px] font-mono text-[#9DA1AD] block">
                    {kycStatus === 'rejected' ? 'Unggah Ulang Berkas e-KTP' : 'Unggah Berkas e-KTP'}
                  </span>

                  {ktpError && (
                    <div
                      role="alert"
                      className="flex items-start gap-2 p-3 rounded-xl bg-red-500/[0.08] border border-red-500/25 text-[11px] font-mono text-red-300"
                    >
                      <AlertCircle size={14} className="text-[#D90429] shrink-0 mt-0.5" />
                      <span>{ktpError}</span>
                    </div>
                  )}

                  {!ktpPreview ? (
                    <label
                      htmlFor="ktp-upload-input"
                      className="flex flex-col items-center justify-center gap-2 w-full cursor-pointer rounded-xl border border-dashed border-white/20 bg-white/[0.02] hover:bg-white/[0.04] hover:border-white/30 transition p-6 text-center select-none"
                    >
                      <Upload size={18} className="text-[#9DA1AD]" />
                      <span className="text-[11.5px] font-mono text-[#F5F5F7] font-semibold">
                        Pilih Berkas Foto Fisik e-KTP
                      </span>
                      <span className="text-[10px] font-mono text-[#9DA1AD]">
                        Format .JPG / .JPEG · Ukuran maks 5 MB
                      </span>
                      <input
                        id="ktp-upload-input"
                        type="file"
                        accept=".jpg,.jpeg,image/jpeg"
                        onChange={(e) => validateAndSetKtpFile(e.target.files?.[0])}
                        className="sr-only"
                        aria-label="Pilih berkas foto fisik e-KTP untuk diunggah"
                      />
                    </label>
                  ) : (
                    <div className="relative aspect-[16/10] rounded-xl overflow-hidden border border-white/10 bg-[#0B0C0E]">
                      <img
                        src={ktpPreview}
                        alt="Pratinjau berkas e-KTP yang akan diunggah"
                        loading="lazy"
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={handleRemoveKtpSelection}
                        className="absolute top-2 right-2 p-1.5 rounded-lg bg-black/60 text-white border border-white/20 hover:bg-black/80 transition cursor-pointer"
                        aria-label="Hapus foto KTP yang dipilih"
                      >
                        <X size={14} />
                      </button>
                      <div className="absolute bottom-2 left-2 text-[10px] font-mono bg-black/60 backdrop-blur-sm px-2 py-0.5 rounded text-white/80 max-w-[85%] truncate">
                        {ktpFile?.name} ·{' '}
                        {(ktpFile?.size / (1024 * 1024)).toFixed(2)} MB
                      </div>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={!ktpFile || isUploadingKtp}
                    className="w-full py-2.5 px-4 rounded-xl bg-[#D90429] hover:bg-[#b00320] disabled:bg-[#D90429]/40 text-white font-mono text-xs font-bold flex items-center justify-center gap-2 transition cursor-pointer disabled:cursor-not-allowed shadow-[0_0_16px_rgba(217,4,41,0.3)] disabled:shadow-none"
                  >
                    {isUploadingKtp ? (
                      <>
                        <Loader2 size={14} className="animate-spin" />
                        <span>Mengunggah e-KTP...</span>
                      </>
                    ) : (
                      <>
                        <Upload size={14} />
                        <span>Ajukan Berkas e-KTP</span>
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* ------------------------------------------------------------- */}
        {/* KELOMPOK 3: LISENSI DRIVER (SIM A & C) (4 Cols)               */}
        {/* ------------------------------------------------------------- */}
        <div className="lg:col-span-4 space-y-6">
          {/* SIM A CARD */}
          <div className="bg-[#141416] border border-white/[0.08] rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
              <div className="flex items-center gap-2.5">
                <div className="h-8 w-8 rounded-lg bg-white/[0.04] border border-white/10 flex items-center justify-center text-[#F5F5F7]">
                  <CreditCard size={16} aria-hidden="true" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-[#F5F5F7] font-display">
                    Lisensi SIM A (Mobil)
                  </h2>
                  <span className="text-[10px] font-mono text-[#9DA1AD] block">
                    Supercar &amp; Executive Sedan
                  </span>
                </div>
              </div>
              {displayProfile.sim_a_photo_url ? (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                  <CheckCircle2 size={11} aria-hidden="true" /> TERDAFTAR
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-white/[0.06] text-[#9DA1AD] border border-white/10">
                  <ShieldAlert size={11} aria-hidden="true" /> BELUM ADA
                </span>
              )}
            </div>

            <div>
              <span className="text-[10.5px] font-mono text-[#9DA1AD] block">
                Nomor SIM A Terdaftar
              </span>
              <span className="text-sm font-mono font-semibold text-[#F5F5F7] block mt-0.5 tracking-wider">
                {displayProfile.sim_a_number || '—'}
              </span>
            </div>

            {displayProfile.sim_a_photo_url && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10.5px] font-mono text-[#9DA1AD] block">
                    Berkas Fisik SIM A
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsSimARevealed((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 text-[10.5px] font-mono text-[#D90429] hover:text-[#ff3b56] transition cursor-pointer"
                  >
                    {isSimARevealed ? <EyeOff size={13} /> : <Eye size={13} />}
                    <span>{isSimARevealed ? 'Samarkan SIM A' : 'Buka SIM A'}</span>
                  </button>
                </div>
                <div className="aspect-[16/10] w-full rounded-xl overflow-hidden border border-white/10 bg-[#0B0C0E] relative flex items-center justify-center group/sima">
                  {!isSimAImgError ? (
                    <>
                      <img
                        src={resolveStorageUrl(displayProfile.sim_a_photo_url)}
                        alt="Berkas foto fisik SIM A yang sudah terdaftar"
                        loading="lazy"
                        decoding="async"
                        onError={(e) => {
                          const currentSrc = e.currentTarget.src
                          if (currentSrc.includes('://') && !e.currentTarget.dataset.retried) {
                            e.currentTarget.dataset.retried = 'true'
                            try {
                              e.currentTarget.src = new URL(currentSrc).pathname
                              return
                            } catch {
                              // ignore
                            }
                          }
                          setIsSimAImgError(true)
                        }}
                        className={`w-full h-full object-cover transition-all duration-300 ${
                          isSimARevealed
                            ? 'filter brightness-95 filter-none group-hover/sima:scale-105'
                            : 'filter blur-xl brightness-50 scale-110 select-none pointer-events-none'
                        }`}
                      />

                      {/* Obscured Overlay with Action Button */}
                      {!isSimARevealed ? (
                        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-black/40 backdrop-blur-[2px] p-4 text-center">
                          <EyeOff size={22} className="text-white/70 mb-1.5 animate-pulse" />
                          <span className="text-[10px] font-mono uppercase tracking-wider text-white font-semibold">
                            Privasi
                          </span>
                          <span className="text-[9.5px] font-sans text-[#9DA1AD] mt-0.5 max-w-[200px]">
                            Dokumen lisensi driver SIM A dilindungi demi keamanan data pribadi Anda.
                          </span>
                          <button
                            type="button"
                            onClick={() => setIsSimARevealed(true)}
                            className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 text-[11px] font-mono font-semibold text-white transition backdrop-blur-md cursor-pointer shadow-lg hover:border-[#D90429]/50"
                          >
                            <Eye size={13} />
                            <span>Tampilkan Dokumen</span>
                          </button>
                        </div>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => setIsSimARevealed(false)}
                            className="absolute top-2.5 right-2.5 z-20 p-1.5 rounded-lg bg-black/70 hover:bg-black/90 text-[#F5F5F7] border border-white/20 text-[10px] font-mono flex items-center gap-1 backdrop-blur-md transition cursor-pointer"
                            title="Samarkan kembali berkas SIM A"
                          >
                            <EyeOff size={12} />
                            <span>Samarkan</span>
                          </button>
                          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-60 pointer-events-none" />
                          <a
                            href={resolveStorageUrl(displayProfile.sim_a_photo_url)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="absolute bottom-2.5 right-2.5 z-20 p-1.5 rounded-lg bg-black/60 hover:bg-black/80 text-white backdrop-blur-md border border-white/20 text-[10px] font-mono flex items-center gap-1 opacity-0 group-hover/sima:opacity-100 transition focus:opacity-100 focus:outline-none focus:ring-2 focus:ring-[#D90429] focus:ring-offset-1 focus:ring-offset-black"
                          >
                            <ExternalLink size={12} aria-hidden="true" /> Buka Berkas
                          </a>
                        </>
                      )}
                    </>
                  ) : (
                    <div className="flex flex-col items-center justify-center p-4 text-center space-y-1.5 bg-[#0B0C0E] w-full h-full">
                      <AlertTriangle size={20} className="text-amber-400" />
                      <span className="font-mono text-xs text-amber-300 font-bold">
                        Gagal Memuat Berkas SIM A
                      </span>
                      <div className="flex items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => setIsSimAImgError(false)}
                          className="px-2 py-1 rounded bg-white/10 hover:bg-white/20 text-[10px] font-mono text-white transition cursor-pointer"
                        >
                          Coba Lagi
                        </button>
                        <a
                          href={resolveStorageUrl(displayProfile.sim_a_photo_url)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2 py-1 rounded border border-white/20 text-[10px] font-mono text-[#CBD0DC] hover:text-white transition"
                        >
                          Buka Tab Baru
                        </a>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="mt-2 pt-4 border-t border-white/[0.08]">
              <form
                onSubmit={(e) => handleUploadLicense(e, 'sim_a')}
                className="space-y-3"
                aria-label="Formulir daftar atau perbarui SIM A"
              >
                <span className="text-[10.5px] font-mono text-[#9DA1AD] block">
                  {displayProfile.sim_a_photo_url ? 'Perbarui Lisensi SIM A' : 'Daftarkan Lisensi SIM A'}
                </span>

                {simAError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 p-3 rounded-xl bg-red-500/[0.08] border border-red-500/25 text-[11px] font-mono text-red-300"
                  >
                    <AlertCircle size={14} className="text-[#D90429] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{simAError}</span>
                  </div>
                )}

                <div>
                  <label
                    htmlFor="sim-a-number-input"
                    className="text-[10.5px] font-mono text-[#9DA1AD] block mb-1"
                  >
                    Nomor SIM A
                  </label>
                  <input
                    id="sim-a-number-input"
                    type="text"
                    inputMode="numeric"
                    value={simANumber}
                    onChange={(e) => setSimANumber(e.target.value)}
                    placeholder="Contoh: 1234567890123456"
                    maxLength={50}
                    className="w-full bg-[#0B0C0E] border border-white/[0.12] rounded-xl px-3 py-2.5 text-xs font-mono text-[#F5F5F7] placeholder:text-[#9DA1AD]/50 focus:outline-none focus:ring-2 focus:ring-[#D90429] focus:ring-offset-2 focus:ring-offset-[#141416] transition"
                    aria-required="true"
                  />
                </div>

                {!simAPreview ? (
                  <label
                    htmlFor="sim-a-upload-input"
                    className="flex flex-col items-center justify-center gap-2 w-full cursor-pointer rounded-xl border border-dashed border-white/20 bg-white/[0.02] hover:bg-white/[0.04] hover:border-white/30 transition p-5 text-center select-none focus-within:ring-2 focus-within:ring-[#D90429] focus-within:ring-offset-2 focus-within:ring-offset-[#141416]"
                  >
                    <Upload size={16} className="text-[#9DA1AD]" aria-hidden="true" />
                    <span className="text-[11px] font-mono text-[#F5F5F7] font-semibold">
                      Pilih Foto Fisik SIM A
                    </span>
                    <span className="text-[10px] font-mono text-[#9DA1AD]">
                      Format .JPG / .JPEG / .PNG · Maks 5 MB
                    </span>
                    <input
                      id="sim-a-upload-input"
                      type="file"
                      accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                      onChange={(e) =>
                        validateAndSetSimFile(
                          e.target.files?.[0],
                          setSimAFile,
                          setSimAPreview,
                          setSimAError,
                          simAPreview,
                        )
                      }
                      className="sr-only"
                      aria-label="Pilih berkas foto fisik SIM A untuk diunggah"
                    />
                  </label>
                ) : (
                  <div className="relative aspect-[16/10] rounded-xl overflow-hidden border border-white/10 bg-[#0B0C0E]">
                    <img
                      src={simAPreview}
                      alt="Pratinjau foto SIM A yang akan diunggah"
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={handleRemoveSimASelection}
                      className="absolute top-2 right-2 p-1.5 rounded-lg bg-black/60 text-white border border-white/20 hover:bg-black/80 transition focus:outline-none focus:ring-2 focus:ring-[#D90429] cursor-pointer"
                      aria-label="Hapus foto SIM A yang dipilih"
                    >
                      <X size={14} aria-hidden="true" />
                    </button>
                    <div className="absolute bottom-2 left-2 text-[10px] font-mono bg-black/60 backdrop-blur-sm px-2 py-0.5 rounded text-white/80 max-w-[80%] truncate">
                      {simAFile?.name} · {(simAFile?.size / (1024 * 1024)).toFixed(2)} MB
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={!simAFile || !simANumber.trim() || isUploadingSimA}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#D90429] hover:bg-[#b00320] disabled:bg-[#D90429]/40 text-white font-mono text-xs font-bold flex items-center justify-center gap-2 transition cursor-pointer disabled:cursor-not-allowed shadow-[0_0_16px_rgba(217,4,41,0.3)] disabled:shadow-none focus:outline-none focus:ring-2 focus:ring-[#D90429] focus:ring-offset-2 focus:ring-offset-[#141416]"
                >
                  {isUploadingSimA ? (
                    <>
                      <Loader2 size={14} className="animate-spin" aria-hidden="true" />
                      <span>Mendaftarkan SIM A...</span>
                    </>
                  ) : (
                    <>
                      <Upload size={14} aria-hidden="true" />
                      <span>{displayProfile.sim_a_photo_url ? 'Perbarui SIM A' : 'Daftarkan SIM A'}</span>
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>

          {/* SIM C CARD */}
          <div className="bg-[#141416] border border-white/[0.08] rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
              <div className="flex items-center gap-2.5">
                <div className="h-8 w-8 rounded-lg bg-white/[0.04] border border-white/10 flex items-center justify-center text-[#F5F5F7]">
                  <CreditCard size={16} aria-hidden="true" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-[#F5F5F7] font-display">
                    Lisensi SIM C (Motor)
                  </h2>
                  <span className="text-[10px] font-mono text-[#9DA1AD] block">
                    Maxi Scooter &amp; Moge
                  </span>
                </div>
              </div>
              {displayProfile.sim_c_photo_url ? (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                  <CheckCircle2 size={11} aria-hidden="true" /> TERDAFTAR
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-white/[0.06] text-[#9DA1AD] border border-white/10">
                  <ShieldAlert size={11} aria-hidden="true" /> BELUM ADA
                </span>
              )}
            </div>

            <div>
              <span className="text-[10.5px] font-mono text-[#9DA1AD] block">
                Nomor SIM C Terdaftar
              </span>
              <span className="text-sm font-mono font-semibold text-[#F5F5F7] block mt-0.5 tracking-wider">
                {displayProfile.sim_c_number || '—'}
              </span>
            </div>

            {displayProfile.sim_c_photo_url && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10.5px] font-mono text-[#9DA1AD] block">
                    Berkas Fisik SIM C
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsSimCRevealed((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 text-[10.5px] font-mono text-[#D90429] hover:text-[#ff3b56] transition cursor-pointer"
                  >
                    {isSimCRevealed ? <EyeOff size={13} /> : <Eye size={13} />}
                    <span>{isSimCRevealed ? 'Samarkan SIM C' : 'Buka SIM C'}</span>
                  </button>
                </div>
                <div className="aspect-[16/10] w-full rounded-xl overflow-hidden border border-white/10 bg-[#0B0C0E] relative flex items-center justify-center group/simc">
                  {!isSimCImgError ? (
                    <>
                      <img
                        src={resolveStorageUrl(displayProfile.sim_c_photo_url)}
                        alt="Berkas foto fisik SIM C yang sudah terdaftar"
                        loading="lazy"
                        decoding="async"
                        onError={(e) => {
                          const currentSrc = e.currentTarget.src
                          if (currentSrc.includes('://') && !e.currentTarget.dataset.retried) {
                            e.currentTarget.dataset.retried = 'true'
                            try {
                              e.currentTarget.src = new URL(currentSrc).pathname
                              return
                            } catch {
                              // ignore
                            }
                          }
                          setIsSimCImgError(true)
                        }}
                        className={`w-full h-full object-cover transition-all duration-300 ${
                          isSimCRevealed
                            ? 'filter brightness-95 filter-none group-hover/simc:scale-105'
                            : 'filter blur-xl brightness-50 scale-110 select-none pointer-events-none'
                        }`}
                      />

                      {/* Obscured Overlay with Action Button */}
                      {!isSimCRevealed ? (
                        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-black/40 backdrop-blur-[2px] p-4 text-center">
                          <EyeOff size={22} className="text-white/70 mb-1.5 animate-pulse" />
                          <span className="text-[10px] font-mono uppercase tracking-wider text-white font-semibold">
                            Privasi
                          </span>
                          <span className="text-[9.5px] font-sans text-[#9DA1AD] mt-0.5 max-w-[200px]">
                            Dokumen lisensi driver SIM C dilindungi demi keamanan data pribadi Anda.
                          </span>
                          <button
                            type="button"
                            onClick={() => setIsSimCRevealed(true)}
                            className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 text-[11px] font-mono font-semibold text-white transition backdrop-blur-md cursor-pointer shadow-lg hover:border-[#D90429]/50"
                          >
                            <Eye size={13} />
                            <span>Tampilkan Dokumen</span>
                          </button>
                        </div>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => setIsSimCRevealed(false)}
                            className="absolute top-2.5 right-2.5 z-20 p-1.5 rounded-lg bg-black/70 hover:bg-black/90 text-[#F5F5F7] border border-white/20 text-[10px] font-mono flex items-center gap-1 backdrop-blur-md transition cursor-pointer"
                            title="Samarkan kembali berkas SIM C"
                          >
                            <EyeOff size={12} />
                            <span>Samarkan</span>
                          </button>
                          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-60 pointer-events-none" />
                          <a
                            href={resolveStorageUrl(displayProfile.sim_c_photo_url)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="absolute bottom-2.5 right-2.5 z-20 p-1.5 rounded-lg bg-black/60 hover:bg-black/80 text-white backdrop-blur-md border border-white/20 text-[10px] font-mono flex items-center gap-1 opacity-0 group-hover/simc:opacity-100 transition focus:opacity-100 focus:outline-none focus:ring-2 focus:ring-[#D90429] focus:ring-offset-1 focus:ring-offset-black"
                          >
                            <ExternalLink size={12} aria-hidden="true" /> Buka Berkas
                          </a>
                        </>
                      )}
                    </>
                  ) : (
                    <div className="flex flex-col items-center justify-center p-4 text-center space-y-1.5 bg-[#0B0C0E] w-full h-full">
                      <AlertTriangle size={20} className="text-amber-400" />
                      <span className="font-mono text-xs text-amber-300 font-bold">
                        Gagal Memuat Berkas SIM C
                      </span>
                      <div className="flex items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => setIsSimCImgError(false)}
                          className="px-2 py-1 rounded bg-white/10 hover:bg-white/20 text-[10px] font-mono text-white transition cursor-pointer"
                        >
                          Coba Lagi
                        </button>
                        <a
                          href={resolveStorageUrl(displayProfile.sim_c_photo_url)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2 py-1 rounded border border-white/20 text-[10px] font-mono text-[#CBD0DC] hover:text-white transition"
                        >
                          Buka Tab Baru
                        </a>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="mt-2 pt-4 border-t border-white/[0.08]">
              <form
                onSubmit={(e) => handleUploadLicense(e, 'sim_c')}
                className="space-y-3"
                aria-label="Formulir daftar atau perbarui SIM C"
              >
                <span className="text-[10.5px] font-mono text-[#9DA1AD] block">
                  {displayProfile.sim_c_photo_url ? 'Perbarui Lisensi SIM C' : 'Daftarkan Lisensi SIM C'}
                </span>

                {simCError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 p-3 rounded-xl bg-red-500/[0.08] border border-red-500/25 text-[11px] font-mono text-red-300"
                  >
                    <AlertCircle size={14} className="text-[#D90429] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{simCError}</span>
                  </div>
                )}

                <div>
                  <label
                    htmlFor="sim-c-number-input"
                    className="text-[10.5px] font-mono text-[#9DA1AD] block mb-1"
                  >
                    Nomor SIM C
                  </label>
                  <input
                    id="sim-c-number-input"
                    type="text"
                    inputMode="numeric"
                    value={simCNumber}
                    onChange={(e) => setSimCNumber(e.target.value)}
                    placeholder="Contoh: 9876543210987654"
                    maxLength={50}
                    className="w-full bg-[#0B0C0E] border border-white/[0.12] rounded-xl px-3 py-2.5 text-xs font-mono text-[#F5F5F7] placeholder:text-[#9DA1AD]/50 focus:outline-none focus:ring-2 focus:ring-[#D90429] focus:ring-offset-2 focus:ring-offset-[#141416] transition"
                    aria-required="true"
                  />
                </div>

                {!simCPreview ? (
                  <label
                    htmlFor="sim-c-upload-input"
                    className="flex flex-col items-center justify-center gap-2 w-full cursor-pointer rounded-xl border border-dashed border-white/20 bg-white/[0.02] hover:bg-white/[0.04] hover:border-white/30 transition p-5 text-center select-none focus-within:ring-2 focus-within:ring-[#D90429] focus-within:ring-offset-2 focus-within:ring-offset-[#141416]"
                  >
                    <Upload size={16} className="text-[#9DA1AD]" aria-hidden="true" />
                    <span className="text-[11px] font-mono text-[#F5F5F7] font-semibold">
                      Pilih Foto Fisik SIM C
                    </span>
                    <span className="text-[10px] font-mono text-[#9DA1AD]">
                      Format .JPG / .JPEG / .PNG · Maks 5 MB
                    </span>
                    <input
                      id="sim-c-upload-input"
                      type="file"
                      accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                      onChange={(e) =>
                        validateAndSetSimFile(
                          e.target.files?.[0],
                          setSimCFile,
                          setSimCPreview,
                          setSimCError,
                          simCPreview,
                        )
                      }
                      className="sr-only"
                      aria-label="Pilih berkas foto fisik SIM C untuk diunggah"
                    />
                  </label>
                ) : (
                  <div className="relative aspect-[16/10] rounded-xl overflow-hidden border border-white/10 bg-[#0B0C0E]">
                    <img
                      src={simCPreview}
                      alt="Pratinjau foto SIM C yang akan diunggah"
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={handleRemoveSimCSelection}
                      className="absolute top-2 right-2 p-1.5 rounded-lg bg-black/60 text-white border border-white/20 hover:bg-black/80 transition focus:outline-none focus:ring-2 focus:ring-[#D90429] cursor-pointer"
                      aria-label="Hapus foto SIM C yang dipilih"
                    >
                      <X size={14} aria-hidden="true" />
                    </button>
                    <div className="absolute bottom-2 left-2 text-[10px] font-mono bg-black/60 backdrop-blur-sm px-2 py-0.5 rounded text-white/80 max-w-[80%] truncate">
                      {simCFile?.name} · {(simCFile?.size / (1024 * 1024)).toFixed(2)} MB
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={!simCFile || !simCNumber.trim() || isUploadingSimC}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#D90429] hover:bg-[#b00320] disabled:bg-[#D90429]/40 text-white font-mono text-xs font-bold flex items-center justify-center gap-2 transition cursor-pointer disabled:cursor-not-allowed shadow-[0_0_16px_rgba(217,4,41,0.3)] disabled:shadow-none focus:outline-none focus:ring-2 focus:ring-[#D90429] focus:ring-offset-2 focus:ring-offset-[#141416]"
                >
                  {isUploadingSimC ? (
                    <>
                      <Loader2 size={14} className="animate-spin" aria-hidden="true" />
                      <span>Mendaftarkan SIM C...</span>
                    </>
                  ) : (
                    <>
                      <Upload size={14} aria-hidden="true" />
                      <span>{displayProfile.sim_c_photo_url ? 'Perbarui SIM C' : 'Daftarkan SIM C'}</span>
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
