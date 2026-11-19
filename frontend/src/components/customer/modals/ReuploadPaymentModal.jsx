/**
 * =============================================================================
 * MODAL UNGGAH ULANG BUKTI TRANSFER (TASK-03)
 * =============================================================================
 * Allows customer to re-upload payment proof after admin rejection.
 * Strictly adheres to DESIGN.md and AGENTS.md (Dark Luxury Obsidian).
 * =============================================================================
 */

import { useState, useRef } from 'react'
import { X, Upload, Check, Loader2 } from 'lucide-react'
import api from '../../../api/axios'
import { formatIDR } from '../customerUtils'

export default function ReuploadPaymentModal({
  reservation,
  onClose,
  onSuccess,
}) {
  const [file, setFile] = useState(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const submitLockRef = useRef(false)

  if (!reservation) return null

  const handleClose = () => {
    if (isSubmitting) return
    setFile(null)
    setError('')
    setSuccess('')
    submitLockRef.current = false
    onClose()
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (
      !reservation ||
      reservation.status !== 'pending' ||
      reservation.dpPaymentStatus !== 'rejected' ||
      submitLockRef.current
    ) {
      return
    }

    setError('')
    setSuccess('')

    if (!file) {
      setError('Pilih berkas bukti transfer perbaikan (JPG, PNG, atau PDF).')
      return
    }

    submitLockRef.current = true
    setIsSubmitting(true)
    let uploadSucceeded = false

    try {
      const formData = new FormData()
      formData.append('payment_proof', file)

      const res = await api.post(
        `/rentals/${reservation.rentalId}/reupload-payment`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        },
      )
      uploadSucceeded = true

      onSuccess(res.data, reservation.rentalId)
      handleClose()
    } catch (err) {
      if (uploadSucceeded) {
        setSuccess(
          'Bukti berhasil dikirim, tetapi ledger belum dapat diperbarui. Tutup dialog lalu muat ulang halaman.',
        )
      } else {
        setError(
          err.response?.data?.message ||
            err.response?.data?.errors?.payment_proof?.[0] ||
            'Gagal mengunggah ulang bukti transfer. Coba lagi beberapa saat.',
        )
      }
    } finally {
      setIsSubmitting(false)
      if (!uploadSucceeded) submitLockRef.current = false
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/80 p-4 backdrop-blur-md animate-fade-in"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) handleClose()
      }}
    >
      <div className="relative w-full max-w-lg rounded-3xl border border-white/10 bg-[#141416] p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div>
            <span className="font-mono text-[10px] uppercase font-bold tracking-widest text-[#D90429]">
              PERBAIKAN PEMBAYARAN
            </span>
            <h3 className="text-lg font-bold text-[#F5F5F7] font-display">
              Unggah Ulang Bukti Transfer
            </h3>
          </div>
          <button
            type="button"
            aria-label="Tutup unggah ulang bukti pembayaran"
            disabled={isSubmitting}
            onClick={handleClose}
            className="rounded-full p-2 text-[#9DA1AD] hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {error && (
          <div className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-400 font-sans">
            {error}
          </div>
        )}

        {success && (
          <div
            role="status"
            className="mt-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs leading-5 text-emerald-300 font-sans"
          >
            {success}
          </div>
        )}

        {/* Info Tagihan */}
        <div className="mt-4 rounded-2xl border border-white/10 bg-[#0B0C0E] p-4 font-mono text-xs space-y-2">
          <div className="flex justify-between text-[#9DA1AD]">
            <span>Kode Booking:</span>
            <span className="font-bold text-[#F5F5F7]">{reservation.code}</span>
          </div>
          <div className="flex justify-between text-[#9DA1AD]">
            <span>Armada:</span>
            <span className="text-white">{reservation.unitTitle}</span>
          </div>
          <div className="flex justify-between border-t border-white/5 pt-2 text-sm font-bold">
            <span className="text-white">Nominal DP dari server:</span>
            <span className="text-emerald-400 font-telemetry text-base">
              {reservation.dpAmount !== null && reservation.dpAmount !== undefined
                ? formatIDR(reservation.dpAmount)
                : 'Belum tersedia'}
            </span>
          </div>
        </div>

        {/* Rekening Tujuan */}
        <div className="mt-4">
          <span className="block text-[10px] font-mono uppercase tracking-wider text-[#9DA1AD] mb-1.5">
            Rekening Transfer Resmi KendaraKu
          </span>
          <div className="grid grid-cols-2 gap-2 text-xs font-mono">
            <div className="rounded-xl border border-white/10 bg-[#0B0C0E] p-3">
              <span className="block font-bold text-white">Bank BCA</span>
              <span className="text-[#D90429] font-bold mt-0.5 block">7720-9182-33</span>
              <span className="text-[10px] text-[#9DA1AD]">PT KendaraKu Bali Atelier</span>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#0B0C0E] p-3">
              <span className="block font-bold text-white">Bank BNI</span>
              <span className="text-[#D90429] font-bold mt-0.5 block">0829-1029-384</span>
              <span className="text-[10px] text-[#9DA1AD]">PT KendaraKu Bali Atelier</span>
            </div>
          </div>
        </div>

        {/* Dropzone File */}
        <form onSubmit={handleSubmit} className="mt-4">
          <label className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed p-5 text-center transition ${
            file
              ? 'border-emerald-500/50 bg-emerald-500/5'
              : 'border-white/20 bg-[#0B0C0E] hover:border-[#D90429]/60'
          }`}>
            <Upload size={22} className={file ? 'text-emerald-400' : 'text-[#D90429]'} />
            <span className="mt-2 text-xs font-bold text-[#F5F5F7]">
              {file ? file.name : 'Pilih Berkas Struk Baru'}
            </span>
            <span className="mt-0.5 text-[10px] text-[#9DA1AD]">
              JPG, PNG, atau PDF · Maksimal 5 MB
            </span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/jpg,application/pdf"
              disabled={isSubmitting || Boolean(success)}
              onChange={(e) => {
                const f = e.target.files?.[0] || null
                setFile(f)
                if (f) setError('')
              }}
              className="sr-only"
            />
          </label>

          <div className="mt-6 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={handleClose}
              className="rounded-xl border border-white/10 px-4 py-2.5 text-xs font-mono text-[#9DA1AD] hover:bg-white/5 cursor-pointer"
            >
              {success ? 'Tutup' : 'Batal'}
            </button>
            <button
              type="submit"
              disabled={isSubmitting || Boolean(success)}
              className="flex items-center gap-1.5 rounded-xl bg-[#D90429] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#b00320] transition disabled:bg-neutral-800 disabled:text-neutral-500 disabled:cursor-not-allowed cursor-pointer shadow-lg shadow-[#D90429]/30"
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={14} className="animate-spin" />
                  <span>Mengirim...</span>
                </>
              ) : (
                <>
                  <Check size={14} />
                  <span>Kirim Bukti Baru</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
