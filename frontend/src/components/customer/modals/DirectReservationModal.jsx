/**
 * =============================================================================
 * IN-DASHBOARD DIRECT RESERVATION MODAL (TASK-06 / TASK-A07)
 * =============================================================================
 * Enables seamless in-dashboard vehicle reservation without returning to landing.
 * Adheres strictly to DESIGN.md and AGENTS.md (Dark Luxury Obsidian).
 * =============================================================================
 */

import { useState, useMemo, useRef, useEffect, useCallback } from 'react'
import {
  X,
  Upload,
  Check,
  AlertTriangle,
  FileText,
  Loader2,
  ArrowRight,
} from 'lucide-react'
import api from '../../../api/axios'
import FleetVehicleImage from '../FleetVehicleImage'
import { formatIDR, PAYMENT_CHANNELS } from '../customerUtils'

export default function DirectReservationModal({
  vehicle,
  onClose,
  onSuccess,
  kycStatus,
  onKycGateTrigger,
  initialDates = null,
}) {
  const tomorrowStr = useMemo(() => {
    const tomorrow = new Date()
    tomorrow.setDate(tomorrow.getDate() + 1)
    const y = tomorrow.getFullYear()
    const m = String(tomorrow.getMonth() + 1).padStart(2, '0')
    const d = String(tomorrow.getDate()).padStart(2, '0')
    return `${y}-${m}-${d}`
  }, [])

  const defaultDates = useMemo(() => {
    const dStart = new Date()
    dStart.setDate(dStart.getDate() + 1)
    const dEnd = new Date()
    dEnd.setDate(dEnd.getDate() + 2)

    const formatYMD = (d) => {
      const year = d.getFullYear()
      const month = String(d.getMonth() + 1).padStart(2, '0')
      const day = String(d.getDate()).padStart(2, '0')
      return `${year}-${month}-${day}`
    }

    return {
      start: initialDates?.start || formatYMD(dStart),
      end: initialDates?.end || formatYMD(dEnd),
    }
  }, [initialDates?.start, initialDates?.end])

  const [form, setForm] = useState({
    startDate: defaultDates.start,
    endDate: defaultDates.end,
    paymentMethod: 'bca',
    paymentProof: null,
    notes: '',
  })

  useEffect(() => {
    if (vehicle) {
      setForm((prev) => ({
        ...prev,
        startDate: initialDates?.start || defaultDates.start,
        endDate: initialDates?.end || defaultDates.end,
      }))
    }
  }, [vehicle, initialDates?.start, initialDates?.end, defaultDates.start, defaultDates.end])
  const [filePreview, setFilePreview] = useState(null)
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [bookedDates, setBookedDates] = useState([])

  const startDateRef = useRef(null)
  const dialogRef = useRef(null)
  const proofInputRef = useRef(null)
  const submitLockRef = useRef(false)

  // Fetch booked dates for collision avoidance
  useEffect(() => {
    if (!vehicle?.id) return
    let isMounted = true
    api.get(`/vehicles/${vehicle.id}/booked-dates`)
      .then((res) => {
        if (isMounted) {
          setBookedDates(res.data?.booked_dates || [])
        }
      })
      .catch(() => {
        // Fallback gracefully on network issue
      })
    return () => {
      isMounted = false
    }
  }, [vehicle?.id])

  // Focus start date when modal opens
  useEffect(() => {
    if (vehicle) {
      startDateRef.current?.focus()
    }
  }, [vehicle])

  // Clean up object URL on unmount or file change
  useEffect(() => {
    return () => {
      if (filePreview) {
        URL.revokeObjectURL(filePreview)
      }
    }
  }, [filePreview])

  const handleClose = useCallback(() => {
    if (isSubmitting) return
    if (filePreview) {
      URL.revokeObjectURL(filePreview)
      setFilePreview(null)
    }
    setError('')
    onClose()
  }, [filePreview, isSubmitting, onClose])

  // Accessible tab navigation trap
  const handleDialogKeyDown = (e) => {
    if (e.key === 'Escape' && !isSubmitting) {
      e.preventDefault()
      handleClose()
      return
    }

    if (e.key !== 'Tab') return

    const dialog = dialogRef.current
    if (!dialog) return

    const focusableElements = dialog.querySelectorAll(
      'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
    )
    const firstElement = focusableElements[0]
    const lastElement = focusableElements[focusableElements.length - 1]

    if (!firstElement) {
      e.preventDefault()
      dialog.focus()
    } else if (e.shiftKey && (document.activeElement === firstElement || document.activeElement === dialog)) {
      e.preventDefault()
      lastElement.focus()
    } else if (!e.shiftKey && (document.activeElement === lastElement || document.activeElement === dialog)) {
      e.preventDefault()
      firstElement.focus()
    }
  }

  // Reactive price calculations
  const metrics = useMemo(() => {
    if (!vehicle) {
      return { days: 0, basePrice: 0, discount: 0, totalPrice: 0, dpAmount: 0, isValid: false, error: '' }
    }

    const startDate = form.startDate
    const endDate = form.endDate
    if (!startDate || !endDate) {
      return { days: 0, basePrice: 0, discount: 0, totalPrice: 0, dpAmount: 0, isValid: false, error: 'Silakan tentukan rentang tanggal sewa.' }
    }

    if (startDate < tomorrowStr) {
      return { days: 0, basePrice: 0, discount: 0, totalPrice: 0, dpAmount: 0, isValid: false, error: 'Tanggal mulai sewa minimal mulai besok (H+1).' }
    }

    if (endDate < startDate) {
      return { days: 0, basePrice: 0, discount: 0, totalPrice: 0, dpAmount: 0, isValid: false, error: 'Tanggal selesai sewa harus sama atau setelah tanggal mulai.' }
    }

    // Anti-overlapping datepicker collision guard
    const collision = bookedDates.find((b) => {
      return startDate <= b.end_date && endDate >= b.start_date
    })
    if (collision) {
      return {
        days: 0,
        basePrice: 0,
        discount: 0,
        totalPrice: 0,
        dpAmount: 0,
        isValid: false,
        error: `Armada telah terbooking pada rentang ${collision.start_date} s/d ${collision.end_date}. Silakan pilih rentang tanggal lain.`,
      }
    }

    const startD = new Date(`${startDate}T00:00:00`)
    const endD = new Date(`${endDate}T00:00:00`)
    const diffDays = Math.max(1, Math.round((endD - startD) / 86400000))

    const dailyRate = Number(vehicle.daily_rate || 0)
    const basePrice = dailyRate * diffDays

    let discount = 0
    if (diffDays >= 7) {
      discount = basePrice * 0.20
    } else if (diffDays >= 3) {
      discount = basePrice * 0.10
    }

    const totalPrice = Math.max(0, basePrice - discount)
    const dpAmount = Math.round(totalPrice * 0.30)

    return {
      days: diffDays,
      basePrice,
      discount,
      totalPrice,
      dpAmount,
      isValid: true,
      error: '',
    }
  }, [vehicle, form.startDate, form.endDate, tomorrowStr, bookedDates])

  const handleProofChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    const allowedMimes = ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf']
    const hasValidExt = /\.(jpe?g|png|pdf)$/i.test(file.name)
    const isAllowed = allowedMimes.includes(file.type) || hasValidExt

    if (!isAllowed) {
      e.target.value = ''
      setError('Format berkas bukti transfer harus berupa JPG, PNG, atau PDF.')
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      e.target.value = ''
      setError('Ukuran berkas bukti transfer maksimal 5 MB.')
      return
    }

    if (filePreview) {
      URL.revokeObjectURL(filePreview)
    }

    setError('')
    setForm((prev) => ({
      ...prev,
      paymentProof: file,
    }))

    if (file.type.startsWith('image/')) {
      setFilePreview(URL.createObjectURL(file))
    } else {
      setFilePreview(null)
    }
  }

  const handleRemoveProof = () => {
    if (filePreview) {
      URL.revokeObjectURL(filePreview)
      setFilePreview(null)
    }
    setForm((prev) => ({
      ...prev,
      paymentProof: null,
    }))
    requestAnimationFrame(() => proofInputRef.current?.focus())
  }

  const handleSubmit = async (e) => {
    if (e && e.preventDefault) e.preventDefault()
    if (!vehicle) return

    if (kycStatus !== 'verified') {
      onKycGateTrigger?.()
      return
    }

    if (!metrics.isValid) {
      setError(metrics.error || 'Periksa kembali formulir tanggal sewa.')
      return
    }

    if (!form.paymentMethod) {
      setError('Silakan pilih salah satu metode transfer pembayaran.')
      return
    }

    if (!form.paymentProof) {
      setError('Bukti transfer pembayaran (struk DP 30%) wajib diunggah.')
      return
    }

    if (submitLockRef.current) return

    try {
      submitLockRef.current = true
      setIsSubmitting(true)
      setError('')

      const formData = new FormData()
      formData.append('vehicle_id', vehicle.id)
      formData.append('start_date', form.startDate)
      formData.append('end_date', form.endDate)
      formData.append('payment_method', form.paymentMethod)
      formData.append('payment_proof', form.paymentProof)
      if (form.notes && form.notes.trim()) {
        formData.append('notes', form.notes.trim())
      }

      const res = await api.post('/rentals', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      })

      if (filePreview) {
        URL.revokeObjectURL(filePreview)
        setFilePreview(null)
      }

      onSuccess(res?.data || {})
    } catch (err) {
      console.error('Direct booking submission error:', err)
      const resp = err.response?.data
      if (resp?.errors) {
        const errorList = Object.values(resp.errors).flat()
        setError(errorList.join(' ') || 'Validasi formulir reservasi gagal.')
      } else if (resp?.message) {
        setError(resp.message)
      } else {
        setError('Gagal memproses reservasi sewa. Periksa koneksi internet Anda atau coba lagi.')
      }
    } finally {
      setIsSubmitting(false)
      submitLockRef.current = false
    }
  }

  if (!vehicle) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="direct-booking-modal-title"
      aria-describedby="direct-booking-modal-description"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in overflow-y-auto"
      onClick={handleClose}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        onKeyDown={handleDialogKeyDown}
        className="relative w-full max-w-xl bg-[#141416] border border-white/[0.12] rounded-2xl p-5 sm:p-7 shadow-2xl shadow-black/80 space-y-5 my-8 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Modal */}
        <div className="flex items-start justify-between gap-4 border-b border-white/[0.08] pb-4">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-widest text-[#D90429] font-bold block mb-1">
              RESERVASI SEWA LANGSUNG
            </span>
            <h3
              id="direct-booking-modal-title"
              className="text-lg sm:text-xl font-bold font-display text-[#F5F5F7] tracking-tight"
            >
              {vehicle.name}
            </h3>
            <span id="direct-booking-modal-description" className="text-xs font-mono text-[#9DA1AD]">
              Plat: {vehicle.license_plate || 'tidak tersedia'} •{' '}
              {vehicle.category}
            </span>
          </div>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={handleClose}
            aria-label="Tutup Formulir Reservasi"
            className="p-1.5 rounded-lg border border-white/10 text-[#9DA1AD] hover:text-[#F5F5F7] hover:bg-white/[0.04] transition cursor-pointer disabled:opacity-50"
          >
            <X size={18} />
          </button>
        </div>

        {/* Banner Ringkasan Unit */}
        <div className="flex items-center gap-4 p-3 rounded-xl border border-white/[0.08] bg-[#0B0C0E]">
          <div className="h-14 w-20 shrink-0 overflow-hidden rounded-lg border border-white/10">
            <FleetVehicleImage
              src={vehicle.image_url}
              alt={vehicle.name}
            />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono uppercase tracking-wider text-[#9DA1AD]">
                Tarif Harian
              </span>
              <span className="text-xs font-mono font-bold text-[#D90429]">
                {formatIDR(vehicle.daily_rate)} / hari
              </span>
            </div>
            <p className="text-xs text-[#F5F5F7] font-semibold truncate mt-0.5">
              {vehicle.name}
            </p>
            <span className="inline-flex items-center gap-1 text-[10px] font-mono text-emerald-400 mt-0.5">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              Unit Siap Dipesan
            </span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Pilihan Tanggal Mulai & Selesai */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="direct-booking-start" className="block text-[10.5px] font-mono uppercase tracking-wider text-[#9DA1AD] mb-1.5">
                Tanggal Mulai Sewa (H+1) *
              </label>
              <div className="relative">
                <input
                  ref={startDateRef}
                  id="direct-booking-start"
                  type="date"
                  required
                  min={tomorrowStr}
                  value={form.startDate}
                  onChange={(e) => {
                    const newStart = e.target.value
                    setForm((prev) => ({
                      ...prev,
                      startDate: newStart,
                      endDate: prev.endDate && prev.endDate < newStart ? newStart : prev.endDate,
                    }))
                  }}
                  className="w-full rounded-xl border border-white/10 bg-[#0B0C0E] px-3.5 py-2.5 text-xs font-mono text-[#F5F5F7] [color-scheme:dark] focus:border-[#D90429] focus:outline-none focus:ring-1 focus:ring-[#D90429]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="direct-booking-end" className="block text-[10.5px] font-mono uppercase tracking-wider text-[#9DA1AD] mb-1.5">
                Tanggal Selesai Sewa *
              </label>
              <div className="relative">
                <input
                  id="direct-booking-end"
                  type="date"
                  required
                  min={form.startDate || tomorrowStr}
                  value={form.endDate}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      endDate: e.target.value,
                    }))
                  }
                  className="w-full rounded-xl border border-white/10 bg-[#0B0C0E] px-3.5 py-2.5 text-xs font-mono text-[#F5F5F7] [color-scheme:dark] focus:border-[#D90429] focus:outline-none focus:ring-1 focus:ring-[#D90429]"
                />
              </div>
            </div>
          </div>

          {/* Indikator Jadwal Terbooking Aktif Unit Ini */}
          {bookedDates.length > 0 && (
            <div className="rounded-xl border border-amber-500/20 bg-amber-500/10 p-3 space-y-1 text-xs font-mono text-amber-300">
              <span className="font-bold flex items-center gap-1.5 text-[11px] text-amber-400">
                <AlertTriangle size={13} />
                Jadwal Terbooking Unit Ini:
              </span>
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                {bookedDates.map((b, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center px-2 py-0.5 rounded bg-black/40 border border-amber-500/30 text-[10.5px] text-amber-200"
                  >
                    {b.start_date} s/d {b.end_date}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Kalkulasi Otomatis (Reaktif & Transparan) */}
          <div className="rounded-xl border border-white/[0.08] bg-[#0B0C0E] p-3.5 space-y-2 text-xs font-mono">
            <div className="flex items-center justify-between text-[#9DA1AD]">
              <span>Durasi Sewa:</span>
              <span className="font-bold text-white">
                {metrics.days > 0 ? `${metrics.days} Hari` : '—'}
              </span>
            </div>
            <div className="flex items-center justify-between text-[#9DA1AD]">
              <span>Tarif Dasar ({metrics.days} Hari):</span>
              <span className="text-white">
                {formatIDR(metrics.basePrice)}
              </span>
            </div>
            {metrics.discount > 0 && (
              <div className="flex items-center justify-between text-emerald-400">
                <span>Diskon Durasi Bertingkat ({metrics.days >= 7 ? '20%' : '10%'}):</span>
                <span>−{formatIDR(metrics.discount)}</span>
              </div>
            )}
            <div className="flex items-center justify-between text-[#9DA1AD] pt-1.5 border-t border-white/[0.06]">
              <span>Total Biaya Sewa:</span>
              <span className="font-bold text-white">
                {formatIDR(metrics.totalPrice)}
              </span>
            </div>
            <div className="flex items-center justify-between text-[#F5F5F7] pt-1.5 border-t border-white/[0.08]">
              <span className="font-bold text-white flex items-center gap-1.5">
                <span>Uang Muka Wajib (DP 30%):</span>
              </span>
              <span className="text-sm font-bold font-telemetry text-[#D90429]">
                {formatIDR(metrics.dpAmount)}
              </span>
            </div>
            <div className="flex items-center justify-between text-[#9DA1AD] text-[11px] pt-1 border-t border-white/[0.04]">
              <span>Sisa Pelunasan (70% saat serah terima):</span>
              <span className="text-white/80">
                {formatIDR(metrics.totalPrice - metrics.dpAmount)}
              </span>
            </div>
          </div>

          {/* Pemilihan Rekening Tujuan Transfer */}
          <div>
            <span
              id="direct-booking-payment-method-label"
              className="block text-[10.5px] font-mono uppercase tracking-wider text-[#9DA1AD] mb-2"
            >
              Metode Pembayaran Transfer *
            </span>
            <div
              role="group"
              aria-labelledby="direct-booking-payment-method-label"
              className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-mono"
            >
              {PAYMENT_CHANNELS.map((ch) => {
                const isSelected = form.paymentMethod === ch.id
                return (
                  <button
                    key={ch.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        paymentMethod: ch.id,
                      }))
                    }
                    className={`rounded-xl border p-3 text-left transition cursor-pointer ${
                      isSelected
                        ? 'border-[#D90429] bg-[#D90429]/10 text-white'
                        : 'border-white/10 bg-[#0B0C0E] text-[#9DA1AD] hover:border-white/20'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[#F5F5F7]">{ch.name}</span>
                      {isSelected && <Check size={14} className="text-[#D90429]" />}
                    </div>
                    <span className="mt-1 block font-mono text-xs font-semibold text-[#D90429]">
                      {ch.accountNumber}
                    </span>
                    <span className="text-[10px] text-[#9DA1AD] block">
                      {ch.accountHolder}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Upload Bukti Pembayaran DP 30% */}
          <div>
            <label className="block text-[10.5px] font-mono uppercase tracking-wider text-[#9DA1AD] mb-1.5">
              Unggah Bukti Transfer DP 30% (Struk/Resi) *
            </label>
            <div className="rounded-xl border border-dashed border-white/15 bg-[#0B0C0E] p-4 text-center">
              {form.paymentProof ? (
                <div className="flex items-center justify-between bg-white/[0.04] p-3 rounded-lg border border-white/10">
                  <div className="flex items-center gap-3 text-left truncate min-w-0">
                    {filePreview ? (
                      <img
                        src={filePreview}
                        alt="Bukti Transfer Preview"
                        className="w-12 h-12 object-cover rounded-md border border-white/10 shrink-0"
                      />
                    ) : (
                      <div className="p-2 rounded-lg bg-red-500/10 border border-red-500/20 text-[#D90429] shrink-0">
                        <FileText size={20} />
                      </div>
                    )}
                    <div className="truncate min-w-0">
                      <p className="text-xs font-mono font-bold text-[#F5F5F7] truncate">
                        {form.paymentProof.name}
                      </p>
                      <span className="text-[10px] font-mono text-[#9DA1AD]">
                        {(form.paymentProof.size / 1024 / 1024).toFixed(2)} MB • Berkas Terpilih
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleRemoveProof}
                    className="text-xs font-mono text-red-400 hover:text-red-300 ml-3 shrink-0 cursor-pointer"
                  >
                    Hapus
                  </button>
                </div>
              ) : (
                <label
                  htmlFor="direct-booking-proof"
                  className="flex flex-col items-center justify-center cursor-pointer py-2 focus-within:rounded-lg focus-within:ring-2 focus-within:ring-[#D90429] focus-within:ring-offset-2 focus-within:ring-offset-[#0B0C0E]"
                >
                  <Upload size={22} className="text-[#636773] mb-2" />
                  <span className="text-xs font-mono text-[#F5F5F7] font-semibold">
                    Pilih Berkas Struk Transfer
                  </span>
                  <span id="direct-booking-proof-help" className="text-[10px] font-mono text-[#9DA1AD] mt-1">
                    Format: JPG, JPEG, PNG, PDF (Maks. 5 MB)
                  </span>
                  <input
                    ref={proofInputRef}
                    id="direct-booking-proof"
                    type="file"
                    accept="image/jpeg,image/jpg,image/png,application/pdf"
                    aria-describedby="direct-booking-proof-help"
                    aria-required="true"
                    onChange={handleProofChange}
                    className="sr-only"
                  />
                </label>
              )}
            </div>
          </div>

          {/* Catatan / Instruksi Pengantaran */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="direct-booking-notes" className="text-[10.5px] font-mono uppercase tracking-wider text-[#9DA1AD]">
                Catatan Tambahan / Instruksi Pengantaran (Opsional)
              </label>
              <span className="text-[10px] font-mono text-[#636773]">
                {form.notes ? form.notes.length : 0}/500
              </span>
            </div>
            <textarea
              id="direct-booking-notes"
              rows={2}
              maxLength={500}
              placeholder="Contoh: Pengantaran ke Villa Amori Ubud pukul 10.00 WITA, atau penjemputan bandara DPS..."
              value={form.notes}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  notes: e.target.value,
                }))
              }
              className="w-full rounded-xl border border-white/10 bg-[#0B0C0E] px-3.5 py-2.5 text-xs text-[#F5F5F7] placeholder-[#636773] focus:border-[#D90429] focus:outline-none focus:ring-1 focus:ring-[#D90429] resize-none"
            />
          </div>

          {/* Error Alert Box */}
          {error && (
            <div
              id="direct-booking-error"
              role="alert"
              aria-live="assertive"
              aria-atomic="true"
              className="flex items-start gap-2.5 p-3 rounded-xl border border-red-500/30 bg-red-500/10 text-red-400 text-xs"
            >
              <AlertTriangle size={16} className="shrink-0 mt-0.5" />
              <p className="leading-relaxed">{error}</p>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-2 border-t border-white/[0.08]">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={handleClose}
              className="px-4 py-2.5 rounded-xl border border-white/10 hover:border-white/20 text-xs font-mono text-[#9DA1AD] hover:text-white transition disabled:opacity-50 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !metrics.isValid || !form.paymentProof}
              aria-busy={isSubmitting}
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#D90429] hover:bg-[#B00320] text-xs font-mono font-bold text-white shadow-[0_0_12px_rgba(217,4,41,0.5)] transition disabled:opacity-50 cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={14} className="animate-spin" />
                  <span>Memproses Reservasi...</span>
                </>
              ) : (
                <>
                  <span>Konfirmasi &amp; Kirim Bukti DP</span>
                  <ArrowRight size={14} />
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
