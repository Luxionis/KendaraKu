/**
 * =============================================================================
 * PAYMENT PREVIEW MODAL (INVOICE DP 30% & INSTRUKSI PEMBAYARAN)
 * =============================================================================
 * Synchronized payment invoice dialog with 4 official channels:
 * Bank BCA, Bank Mandiri, Bank BNI, and QRIS KendaraKu.
 * Includes checkmark badge, proof upload preview, and direct Laravel API call.
 * Used across Landing Page (App.jsx) and Customer Dashboard.
 * Adheres strictly to DESIGN.md and AGENTS.md (Dark Luxury Obsidian).
 * =============================================================================
 */

import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  X,
  CheckCircle2,
  Check,
  Upload,
  FileText,
  Loader2,
  ArrowRight,
  AlertTriangle,
} from 'lucide-react'
import api from '../../api/axios'
import {
  PAYMENT_CHANNELS,
  ADDONS_REGISTRY,
  formatRupiah,
  durationInDays,
} from './cartUtils'

export default function PaymentPreviewModal({
  isOpen,
  onClose,
  cart = [],
  user,
  onPaymentSuccess,
  isInsideDashboard = false,
  onNavigateToLedger,
}) {
  const [method, setMethod] = useState('bca')
  const [proofFile, setProofFile] = useState(null)
  const [filePreview, setFilePreview] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [bookingResult, setBookingResult] = useState(null)
  const [preflightCollisionError, setPreflightCollisionError] = useState('')
  const [isPreflightChecking, setIsPreflightChecking] = useState(false)

  // Pre-flight availability check on modal open (Safety Net)
  useEffect(() => {
    if (!isOpen || cart.length === 0) {
      setPreflightCollisionError('')
      return
    }

    let isMounted = true
    setIsPreflightChecking(true)
    setPreflightCollisionError('')

    const distinctVehicles = [...new Set(cart.map((item) => item.vehicle?.id).filter(Boolean))]

    Promise.allSettled(
      distinctVehicles.map((id) =>
        api
          .get(`/vehicles/${id}/booked-dates`)
          .then((res) => ({ id, bookedDates: res.data?.booked_dates || [] })),
      ),
    )
      .then((results) => {
        if (!isMounted) return
        const map = {}
        results.forEach((r) => {
          if (r.status === 'fulfilled' && r.value) {
            map[r.value.id] = r.value.bookedDates
          }
        })

        for (const item of cart) {
          const booked = map[item.vehicle.id] || []
          const clash = booked.find(
            (b) => item.startDate <= b.end_date && item.endDate >= b.start_date,
          )
          if (clash) {
            setPreflightCollisionError(
              `Armada "${item.vehicle.name}" telah dipesan pelanggan lain pada rentang ${clash.start_date} s/d ${clash.end_date}. Harap sesuaikan tanggal sebelum transfer.`,
            )
            break
          }
        }
      })
      .finally(() => {
        if (isMounted) setIsPreflightChecking(false)
      })

    return () => {
      isMounted = false
    }
  }, [isOpen, cart])

  // Clean up file preview URL on unmount or file change
  useEffect(() => {
    return () => {
      if (filePreview) {
        URL.revokeObjectURL(filePreview)
      }
    }
  }, [filePreview])

  // Akumulasi total kuantitas unit fisik di keranjang
  const totalUnits = cart.reduce((sum, item) => sum + (item.quantity || 1), 0)

  // Perhitungan Grand Total & DP 30% Multi-Kuantitas
  const { subtotal, addonsTotal, discountTotal } = cart.reduce(
    (acc, item) => {
      const days = durationInDays(item.startDate, item.endDate)
      const qty = item.quantity || 1
      const rate = item.vehicle.dailyRate ?? item.vehicle.daily_rate ?? 0
      const basePrice = rate * days * qty
      const discount = days >= 7 ? basePrice * 0.2 : days >= 3 ? basePrice * 0.1 : 0
      const itemAddons = (item.selectedAddons || []).reduce((sum, addonId) => {
        const addon = ADDONS_REGISTRY.find((a) => a.id === addonId)
        return sum + (addon ? addon.pricePerDay * days * qty : 0)
      }, 0)
      acc.subtotal += basePrice
      acc.discountTotal += discount
      acc.addonsTotal += itemAddons
      return acc
    },
    { subtotal: 0, addonsTotal: 0, discountTotal: 0 },
  )

  const grandTotal = Math.max(0, subtotal - discountTotal + addonsTotal)
  const dpAmount = Math.round(grandTotal * 0.3)

  if (!isOpen) return null

  const handleFileChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (filePreview) {
      URL.revokeObjectURL(filePreview)
      setFilePreview(null)
    }

    setProofFile(file)
    if (file.type.startsWith('image/')) {
      setFilePreview(URL.createObjectURL(file))
    }
    setSubmitError('')
  }

  const handleRemoveProof = () => {
    if (filePreview) {
      URL.revokeObjectURL(filePreview)
      setFilePreview(null)
    }
    setProofFile(null)
  }

  const handleConfirmPayment = async (e) => {
    e.preventDefault()
    setSubmitError('')

    if (!proofFile) {
      setSubmitError('Bukti transfer pembayaran (struk/resi) wajib diunggah untuk verifikasi admin.')
      return
    }

    setIsSubmitting(true)

    try {
      // Serialisasi multi-kuantitas: ekspansi array sesuai kuantitas unit yang dipilih
      const itemsPayload = cart.flatMap((item) => {
        const qty = item.quantity || 1
        const singleItem = {
          vehicle_id: item.vehicle.id,
          start_date: item.startDate,
          end_date: item.endDate,
          addons: (item.selectedAddons || []).map((addonId) => {
            const a = ADDONS_REGISTRY.find((x) => x.id === addonId)
            return {
              id: addonId,
              name: a ? a.name : addonId,
              pricePerDay: a ? a.pricePerDay : 0,
            }
          }),
        }
        return Array.from({ length: qty }, () => singleItem)
      })

      const formData = new FormData()
      formData.append('items', JSON.stringify(itemsPayload))
      formData.append('payment_method', method)
      formData.append('payment_proof', proofFile)

      const res = await api.post('/rentals', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      })

      const createdRental = res.data.rental
      const selectedChannel = PAYMENT_CHANNELS.find((c) => c.id === method)
      const result = {
        bookingCode: createdRental.booking_code,
        grandTotal: Number(createdRental.grand_total),
        dpAmount: createdRental.payments?.[0]?.amount
          ? Number(createdRental.payments[0].amount)
          : dpAmount,
        user: user || { name: 'Customer' },
        itemsCount: createdRental.items?.length || totalUnits,
        method: selectedChannel ? selectedChannel.name : method.toUpperCase(),
        paidAt: new Date().toLocaleString('id-ID'),
      }

      setBookingResult(result)
      if (onPaymentSuccess) {
        onPaymentSuccess(createdRental)
      }
    } catch (err) {
      const errorMsg =
        err.response?.data?.message ||
        err.response?.data?.errors?.payment_proof?.[0] ||
        'Gagal memproses transaksi reservasi. Pastikan koneksi server aktif dan coba lagi.'
      setSubmitError(errorMsg)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Pembayaran DP 30%"
      className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-black/85 p-4 backdrop-blur-md animate-fade-in"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !isSubmitting) onClose()
      }}
    >
      <div className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-white/15 bg-[#141416] p-7 shadow-2xl">
        {bookingResult ? (
          // Success State
          <div className="py-6 text-center">
            <span className="grid h-16 w-16 place-items-center rounded-full bg-emerald-500/10 text-emerald-400 mx-auto">
              <CheckCircle2 size={36} />
            </span>

            <h3 className="mt-4 text-2xl font-black font-display text-[#F5F5F7]">
              Pemesanan Berhasil Dicatat!
            </h3>
            <p className="mt-2 text-xs text-[#9DA1AD] max-w-sm mx-auto leading-relaxed">
              Bukti transfer Down Payment (DP 30%) telah kami terima dan masuk ke antrean verifikasi admin. Anda dapat memantau status persetujuan di Portal Dashboard Pelanggan.
            </p>

            <div className="mt-6 rounded-2xl border border-white/10 bg-[#0B0C0E] p-4 font-mono text-xs text-left space-y-2">
              <div className="flex justify-between border-b border-white/5 pb-2">
                <span className="text-[#9DA1AD]">Nomor Booking</span>
                <span className="font-extrabold text-[#D90429]">{bookingResult.bookingCode}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#9DA1AD]">Nama Penyewa</span>
                <span className="text-white font-bold">{bookingResult.user.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#9DA1AD]">Jumlah Unit</span>
                <span className="text-white">{bookingResult.itemsCount} Kendaraan</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#9DA1AD]">Uang Muka (DP 30%)</span>
                <span className="text-emerald-400 font-bold">{formatRupiah(bookingResult.dpAmount)}</span>
              </div>
              <div className="flex justify-between border-t border-white/5 pt-2">
                <span className="text-[#9DA1AD]">Kanal Transfer</span>
                <span className="text-white font-semibold">{bookingResult.method}</span>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-2">
              {isInsideDashboard ? (
                <button
                  type="button"
                  onClick={() => {
                    onClose()
                    if (onNavigateToLedger) onNavigateToLedger()
                  }}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#D90429] py-3 text-xs font-bold uppercase tracking-wider text-white shadow-xl shadow-[#D90429]/40 hover:bg-[#b00320] transition cursor-pointer"
                >
                  Buka Riwayat Reservasi <ArrowRight size={14} />
                </button>
              ) : (
                <Link
                  to="/dashboard"
                  onClick={onClose}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#D90429] py-3 text-xs font-bold uppercase tracking-wider text-white shadow-xl shadow-[#D90429]/40 hover:bg-[#b00320] transition"
                >
                  Pantau di Dashboard Saya <ArrowRight size={14} />
                </Link>
              )}
              <button
                type="button"
                onClick={onClose}
                className="w-full rounded-xl border border-white/10 bg-white/5 py-2.5 text-xs font-mono text-[#9DA1AD] hover:bg-white/10 hover:text-white transition cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        ) : (
          // Payment Form State
          <form onSubmit={handleConfirmPayment}>
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#D90429]">
                  INVOICE CHECKOUT
                </span>
                <h3 className="text-xl font-bold text-[#F5F5F7] font-display">Pembayaran DP 30%</h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup pembayaran"
                className="rounded-full p-2 text-[#9DA1AD] hover:bg-white/10 hover:text-white transition cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {submitError && (
              <div className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-400 font-sans">
                {submitError}
              </div>
            )}

            {preflightCollisionError && (
              <div
                role="alert"
                className="mt-4 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3.5 text-xs text-rose-300 font-mono flex items-start gap-2.5 animate-pulse"
              >
                <AlertTriangle size={18} className="text-rose-400 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-bold text-rose-200">
                    Peringatan Jadwal Bentrok Terdeteksi!
                  </p>
                  <p className="text-[11px] leading-relaxed text-rose-300/90">
                    {preflightCollisionError}
                  </p>
                  <p className="text-[10px] text-[#9DA1AD]">
                    Mohon kembali ke keranjang untuk menyesuaikan tanggal sewa sebelum melakukan transfer pembayaran.
                  </p>
                </div>
              </div>
            )}

            {/* Invoice Summary */}
            <div className="mt-4 rounded-2xl border border-white/10 bg-[#0B0C0E] p-4 font-mono text-xs">
              <div className="flex justify-between text-[#9DA1AD] mb-1">
                <span>Total Tagihan ({totalUnits} Unit):</span>
                <span>{formatRupiah(grandTotal)}</span>
              </div>
              {discountTotal > 0 && (
                <div className="flex justify-between text-emerald-400 mb-1">
                  <span>Diskon Durasi Terpasang:</span>
                  <span>−{formatRupiah(discountTotal)}</span>
                </div>
              )}
              {addonsTotal > 0 && (
                <div className="flex justify-between text-[#9DA1AD] mb-1">
                  <span>Total Layanan Tambahan:</span>
                  <span>+{formatRupiah(addonsTotal)}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-white/10 pt-2 text-sm font-bold">
                <span className="text-white">Nominal DP 30% Wajib:</span>
                <span className="text-[#D90429] font-telemetry text-base">{formatRupiah(dpAmount)}</span>
              </div>
            </div>

            {/* Synchronized 4 Official Payment Channels (SSOT) */}
            <div className="mt-5">
              <span
                id="payment-channels-group-label"
                className="block text-[11px] font-mono uppercase tracking-wider text-[#9DA1AD] mb-2"
              >
                Pilih Rekening Transfer Tujuan *
              </span>
              <div
                role="group"
                aria-labelledby="payment-channels-group-label"
                className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-mono"
              >
                {PAYMENT_CHANNELS.map((ch) => {
                  const isSelected = method === ch.id
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => setMethod(ch.id)}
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
                      <span className="text-[10px] text-[#9DA1AD] block truncate">
                        {ch.accountHolder}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Upload Bukti Pembayaran DP 30% */}
            <div className="mt-5">
              <label className="block text-[11px] font-mono uppercase tracking-wider text-[#9DA1AD] mb-2">
                Unggah Bukti Transfer DP 30% (Struk/Resi) *
              </label>

              {proofFile ? (
                <div className="flex items-center justify-between rounded-xl border border-white/15 bg-[#0B0C0E] p-3">
                  <div className="flex items-center gap-3 truncate min-w-0">
                    {filePreview ? (
                      <img
                        src={filePreview}
                        alt="Bukti Struk"
                        className="h-12 w-12 rounded-lg object-cover border border-white/10 shrink-0"
                      />
                    ) : (
                      <div className="grid h-12 w-12 place-items-center rounded-lg bg-[#D90429]/10 border border-[#D90429]/20 text-[#D90429] shrink-0">
                        <FileText size={20} />
                      </div>
                    )}
                    <div className="truncate min-w-0 font-mono text-xs text-left">
                      <p className="font-bold text-[#F5F5F7] truncate">{proofFile.name}</p>
                      <p className="text-[10px] text-[#9DA1AD]">
                        {(proofFile.size / 1024 / 1024).toFixed(2)} MB • Berkas Terpilih
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleRemoveProof}
                    className="ml-3 shrink-0 text-xs font-mono text-red-400 hover:text-red-300 transition cursor-pointer"
                  >
                    Ganti
                  </button>
                </div>
              ) : (
                <label className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-white/15 bg-[#0B0C0E] p-6 text-center cursor-pointer transition hover:border-[#D90429]/50 hover:bg-white/[0.02]">
                  <Upload size={24} className="text-[#9DA1AD] mb-2" />
                  <span className="text-xs font-bold text-[#F5F5F7] font-sans">
                    Klik untuk memilih berkas struk transfer
                  </span>
                  <span className="mt-1 text-[10px] font-mono text-[#9DA1AD]">
                    Format JPG, PNG, atau PDF (Maksimal 5MB)
                  </span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/jpg,application/pdf"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
              )}
            </div>

            {/* Submit Action Button */}
            <button
              type="submit"
              disabled={
                isSubmitting ||
                !proofFile ||
                Boolean(preflightCollisionError) ||
                isPreflightChecking
              }
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#D90429] py-3.5 text-xs font-extrabold uppercase tracking-widest text-white shadow-xl shadow-[#D90429]/40 transition hover:bg-[#b00320] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D90429]"
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={15} className="animate-spin" />
                  <span>Memproses Reservasi...</span>
                </>
              ) : isPreflightChecking ? (
                <>
                  <Loader2 size={15} className="animate-spin" />
                  <span>Memeriksa Ketersediaan...</span>
                </>
              ) : Boolean(preflightCollisionError) ? (
                <>
                  <AlertTriangle size={15} />
                  <span>Jadwal Bentrok - Sesuaikan Tanggal</span>
                </>
              ) : (
                <>
                  <span>Kirim Bukti & Finalisasi Pemesanan</span>
                  <ArrowRight size={15} />
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
