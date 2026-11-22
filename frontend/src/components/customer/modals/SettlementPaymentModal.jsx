/**
 * =============================================================================
 * SETTLEMENT & FINE PAYMENT MODAL (README.md Section 8: POST /api/payments)
 * =============================================================================
 * Enables customers to submit transfer proof for:
 * 1. Settlement (Sisa pelunasan 70% saat serah terima/pengambilan armada).
 * 2. Fine (Denda keterlambatan atau kerusakan pasca inspeksi pengembalian).
 * Adheres strictly to DESIGN.md and AGENTS.md (Dark Luxury Obsidian).
 * =============================================================================
 */

import { useState, useRef, useEffect } from 'react'
import {
  X,
  Upload,
  CreditCard,
  QrCode,
  Copy,
  Check,
  AlertTriangle,
  FileText,
  Loader2,
  CheckCircle2,
} from 'lucide-react'
import api from '../../../api/axios'
import { formatIDR, PAYMENT_CHANNELS } from '../customerUtils'

export default function SettlementPaymentModal({
  isOpen,
  rental,
  paymentType = 'settlement', // 'settlement' | 'fine'
  amountDue = 0,
  onClose,
  onSuccess,
}) {
  const [selectedMethod, setSelectedMethod] = useState('bca')
  const [paymentProofFile, setPaymentProofFile] = useState(null)
  const [filePreview, setFilePreview] = useState(null)
  const [copiedKey, setCopiedKey] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  const fileInputRef = useRef(null)

  useEffect(() => {
    return () => {
      if (filePreview) {
        URL.revokeObjectURL(filePreview)
      }
    }
  }, [filePreview])

  if (!isOpen || !rental) return null

  const isSettlement = paymentType === 'settlement'
  const title = isSettlement ? 'Pelunasan Tagihan Sewa (70%)' : 'Pembayaran Denda Pengembalian'
  const subtitle = isSettlement
    ? 'Unggah bukti transfer pelunasan sisa tagihan saat atau sebelum serah terima armada.'
    : 'Unggah bukti transfer penyelesaian denda fisik/keterlambatan pengembalian unit.'

  const handleCopy = (text, key) => {
    navigator.clipboard.writeText(text)
    setCopiedKey(key)
    setTimeout(() => setCopiedKey(''), 2000)
  }

  const handleFileChange = (e) => {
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

    setPaymentProofFile(file)
    setError('')

    if (file.type.startsWith('image/')) {
      setFilePreview(URL.createObjectURL(file))
    } else {
      setFilePreview('pdf')
    }
  }

  const handleRemoveFile = () => {
    if (filePreview && filePreview !== 'pdf') {
      URL.revokeObjectURL(filePreview)
    }
    setPaymentProofFile(null)
    setFilePreview(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!paymentProofFile) {
      setError('Bukti transfer pembayaran wajib dilampirkan.')
      return
    }

    if (amountDue <= 0) {
      setError('Nominal pembayaran tidak valid.')
      return
    }

    setIsSubmitting(true)
    setError('')

    try {
      const formData = new FormData()
      formData.append('rental_id', rental.id)
      formData.append('payment_type', paymentType)
      formData.append('payment_method', selectedMethod)
      formData.append('amount', amountDue)
      formData.append('payment_proof', paymentProofFile)

      const response = await api.post('/payments', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })

      if (onSuccess) {
        onSuccess(response.data)
      }
      onClose()
    } catch (err) {
      const msg = err.response?.data?.message || 'Gagal mengirim bukti pembayaran. Silakan periksa kembali berkas Anda.'
      setError(msg)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-xl max-h-[90vh] bg-[#141416] border border-white/[0.12] rounded-2xl p-6 sm:p-8 shadow-2xl shadow-black space-y-5 overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Glow ambient background */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 left-1/2 -translate-x-1/2 w-96 h-36 bg-[radial-gradient(circle,rgba(217,4,41,0.15),transparent_70%)]"
        />

        {/* Modal Header */}
        <div className="flex items-start justify-between gap-4 border-b border-white/[0.08] pb-4 relative z-10">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-widest text-[#D90429] font-bold block mb-1">
              OFFICIAL PAYMENT PORTAL
            </span>
            <h3 className="text-xl font-bold font-display text-[#F5F5F7] tracking-tight">
              {title}
            </h3>
            <p className="text-xs text-[#9DA1AD] mt-1 leading-relaxed">
              {subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="p-1.5 rounded-lg border border-white/10 text-[#9DA1AD] hover:text-[#F5F5F7] hover:bg-white/[0.04] transition cursor-pointer disabled:opacity-50"
          >
            <X size={18} />
          </button>
        </div>

        {/* Invoice Summary Strip */}
        <div className="p-3.5 rounded-xl bg-[#0B0C0E] border border-white/[0.06] flex items-center justify-between text-xs font-mono">
          <div>
            <span className="text-[10px] uppercase text-[#636773] block">Nomor Booking</span>
            <span className="font-bold text-white mt-0.5 block">{rental.booking_code || rental.code}</span>
          </div>
          <div className="text-right">
            <span className="text-[10px] uppercase text-[#636773] block">Nominal Tagihan</span>
            <span className="font-bold text-[#FBBF24] text-sm mt-0.5 block">{formatIDR(amountDue)}</span>
          </div>
        </div>

        {error && (
          <div className="p-3.5 rounded-xl border border-red-500/30 bg-red-500/10 flex items-center gap-2.5 text-xs font-mono text-red-400">
            <AlertTriangle size={15} className="shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5 relative z-10">
          {/* Payment Method Selector */}
          <div className="space-y-2">
            <label className="text-xs font-mono text-[#9DA1AD] block">
              Pilih Kanal Pembayaran Resmi
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {PAYMENT_CHANNELS.map((ch) => {
                const isSelected = selectedMethod === ch.id
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => setSelectedMethod(ch.id)}
                    className={`p-2.5 rounded-xl border text-left transition cursor-pointer ${
                      isSelected
                        ? 'border-[#D90429] bg-[#D90429]/10 text-white shadow-[0_0_10px_rgba(217,4,41,0.2)]'
                        : 'border-white/10 bg-[#0B0C0E] text-[#9DA1AD] hover:border-white/20 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      {ch.id === 'qris' ? <QrCode size={14} className="text-[#D90429]" /> : <CreditCard size={14} className="text-[#D90429]" />}
                      {isSelected && <span className="h-1.5 w-1.5 rounded-full bg-[#D90429]" />}
                    </div>
                    <span className="text-[11px] font-mono font-bold block">{ch.name}</span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Account Detail Box */}
          {(() => {
            const activeChannel = PAYMENT_CHANNELS.find((c) => c.id === selectedMethod)
            if (!activeChannel) return null
            return (
              <div className="p-3.5 rounded-xl bg-[#0B0C0E] border border-white/[0.08] flex items-center justify-between font-mono text-xs">
                <div>
                  <span className="text-[10px] uppercase text-[#636773] block">{activeChannel.name}</span>
                  <span className="text-[#F5F5F7] font-bold text-sm tracking-wider mt-0.5 block">
                    {activeChannel.accountNumber}
                  </span>
                  <span className="text-[10px] text-[#9DA1AD] mt-0.5 block">{activeChannel.accountHolder}</span>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy(activeChannel.accountNumber, activeChannel.id)}
                  className="px-3 py-1.5 rounded-lg border border-white/10 hover:border-white/20 text-[11px] font-mono text-white flex items-center gap-1.5 bg-white/[0.04] transition cursor-pointer"
                >
                  {copiedKey === activeChannel.id ? (
                    <>
                      <Check size={12} className="text-emerald-400" />
                      <span className="text-emerald-400">Tersalin</span>
                    </>
                  ) : (
                    <>
                      <Copy size={12} />
                      <span>Salin</span>
                    </>
                  )}
                </button>
              </div>
            )
          })()}

          {/* File Upload Dropzone */}
          <div className="space-y-2">
            <label className="text-xs font-mono text-[#9DA1AD] flex items-center justify-between">
              <span>Unggah Struk Bukti Transfer (Wajib)</span>
              <span className="text-[10px] text-[#636773]">JPG, PNG, PDF (Maks 5MB)</span>
            </label>

            {!paymentProofFile ? (
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border border-dashed border-white/20 hover:border-[#D90429] bg-[#0B0C0E] rounded-xl p-6 text-center cursor-pointer transition group"
              >
                <div className="w-10 h-10 rounded-full bg-white/[0.04] group-hover:bg-[#D90429]/10 flex items-center justify-center mx-auto mb-2 text-[#9DA1AD] group-hover:text-[#D90429] transition">
                  <Upload size={18} />
                </div>
                <span className="text-xs font-mono text-[#F5F5F7] font-semibold block">
                  Klik untuk Memilih Bukti Transfer
                </span>
                <span className="text-[10.5px] text-[#636773] mt-1 block">
                  Pastikan nominal {formatIDR(amountDue)} dan tanggal transfer terlihat jelas
                </span>
              </div>
            ) : (
              <div className="p-3 rounded-xl bg-[#0B0C0E] border border-white/10 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {filePreview === 'pdf' ? (
                    <div className="p-2.5 rounded-lg bg-red-500/10 text-[#D90429]">
                      <FileText size={20} />
                    </div>
                  ) : (
                    <img
                      src={filePreview}
                      alt="Preview struk"
                      className="w-12 h-12 object-cover rounded-lg border border-white/10"
                    />
                  )}
                  <div>
                    <span className="text-xs font-mono font-bold text-white block truncate max-w-[220px]">
                      {paymentProofFile.name}
                    </span>
                    <span className="text-[10px] font-mono text-[#636773]">
                      {(paymentProofFile.size / 1024).toFixed(1)} KB
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleRemoveFile}
                  className="p-1.5 rounded-lg border border-white/10 text-[#9DA1AD] hover:text-white transition cursor-pointer"
                >
                  <X size={15} />
                </button>
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept=".jpg,.jpeg,.png,.pdf"
              onChange={handleFileChange}
              className="hidden"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-white/[0.08]">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-white/10 text-xs font-mono text-[#9DA1AD] hover:text-white transition disabled:opacity-50 cursor-pointer"
            >
              Kembali
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !paymentProofFile}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#D90429] hover:bg-[#B00320] text-xs font-mono font-bold text-white shadow-[0_0_15px_rgba(217,4,41,0.35)] transition cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={14} className="animate-spin" />
                  <span>Mengirimkan Bukti...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 size={14} />
                  <span>Konfirmasi Pembayaran</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
