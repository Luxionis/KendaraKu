/**
 * =============================================================================
 * CUSTOMER REVIEW & RATING MODAL (README.md Section 8: POST /api/reviews)
 * =============================================================================
 * Allows customers to submit star ratings (1-5) and written testimonials
 * for completed/returned rental units.
 * Adheres strictly to DESIGN.md and AGENTS.md (Dark Luxury Obsidian).
 * =============================================================================
 */

import { useState } from 'react'
import { X, Star, MessageSquare, Loader2, CheckCircle2 } from 'lucide-react'
import api from '../../../api/axios'

export default function ReviewModal({
  isOpen,
  rentalItem,
  onClose,
  onSuccess,
}) {
  const [rating, setRating] = useState(5)
  const [hoverRating, setHoverRating] = useState(0)
  const [comment, setComment] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  if (!isOpen || !rentalItem) return null

  const vehicleName = rentalItem.vehicle?.name || rentalItem.vehicle_name || 'Armada KendaraKu'
  const licensePlate = rentalItem.vehicle?.license_plate || rentalItem.license_plate || ''

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (rating < 1 || rating > 5) {
      setErrorMessage('Silakan pilih rating bintang 1 sampai 5.')
      return
    }

    setIsSubmitting(true)
    setErrorMessage('')

    try {
      const response = await api.post('/reviews', {
        rental_item_id: rentalItem.id,
        rating,
        comment: comment.trim() || null,
      })

      if (onSuccess) {
        onSuccess(response.data)
      }
      onClose()
    } catch (err) {
      const msg = err.response?.data?.message || 'Gagal mengirim ulasan. Silakan coba beberapa saat lagi.'
      setErrorMessage(msg)
    } finally {
      setIsSubmitting(false)
    }
  }

  const ratingLabels = {
    1: 'Mengecewakan',
    2: 'Cukup',
    3: 'Baik & Layak',
    4: 'Sangat Memuaskan',
    5: 'Luar Biasa (VVIP Luxury)',
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Formulir Ulasan & Rating Bintang Armada"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg bg-[#141416] border border-amber-500/30 rounded-2xl p-6 sm:p-8 shadow-2xl shadow-black space-y-6 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Glow ambient background */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-80 h-32 bg-[radial-gradient(circle,rgba(251,191,36,0.18),transparent_70%)]"
        />

        {/* Modal Header */}
        <div className="flex items-start justify-between gap-4 border-b border-white/[0.08] pb-4 relative z-10">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-widest text-[#FBBF24] font-bold block mb-1">
              ULASAN &amp; TESTIMONI ATELIER
            </span>
            <h3 className="text-xl font-bold font-display text-[#F5F5F7] tracking-tight">
              Beri Ulasan Pengalaman Berkendara
            </h3>
            <p className="text-xs font-mono text-[#9DA1AD] mt-1">
              Unit: <span className="text-[#F5F5F7] font-semibold">{vehicleName}</span>
              {licensePlate && (
                <span className="ml-2 px-2 py-0.5 rounded bg-white/[0.06] text-[10px] text-amber-300">
                  {licensePlate}
                </span>
              )}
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

        {errorMessage && (
          <div className="p-3.5 rounded-xl border border-red-500/30 bg-red-500/10 text-xs font-mono text-red-400">
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
          {/* Interactive Star Rating Selector */}
          <div className="text-center space-y-3">
            <label className="text-xs font-mono uppercase text-[#9DA1AD] block">
              Nilai Kepuasan Anda
            </label>
            <div className="flex items-center justify-center gap-2">
              {[1, 2, 3, 4, 5].map((starVal) => {
                const isActive = (hoverRating || rating) >= starVal
                return (
                  <button
                    key={starVal}
                    type="button"
                    onMouseEnter={() => setHoverRating(starVal)}
                    onMouseLeave={() => setHoverRating(0)}
                    onClick={() => setRating(starVal)}
                    className="p-1.5 rounded-xl hover:scale-110 active:scale-95 transition cursor-pointer focus:outline-none focus:ring-2 focus:ring-amber-400/50"
                    aria-label={`Beri rating ${starVal} bintang`}
                  >
                    <Star
                      size={32}
                      className={`transition-colors duration-200 ${
                        isActive
                          ? 'fill-[#FBBF24] text-[#FBBF24] filter drop-shadow-[0_0_8px_rgba(251,191,36,0.6)]'
                          : 'fill-transparent text-white/20'
                      }`}
                    />
                  </button>
                )
              })}
            </div>
            <span className="text-xs font-mono font-bold text-amber-400 block h-4">
              {ratingLabels[hoverRating || rating]}
            </span>
          </div>

          {/* Testimonial Textarea */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label htmlFor="review-comment" className="text-xs font-mono text-[#9DA1AD] flex items-center gap-1.5">
                <MessageSquare size={13} />
                <span>Testimoni &amp; Masukan (Opsional)</span>
              </label>
              <span className="text-[10px] font-mono text-[#636773]">
                {comment.length}/1000
              </span>
            </div>
            <textarea
              id="review-comment"
              rows={4}
              maxLength={1000}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Ceritakan kepuasan Anda mengenai performa mesin, kebersihan kabin, kelengkapan surat, atau ketepatan waktu pengantaran armada..."
              className="w-full bg-[#0B0C0E] border border-white/10 focus:border-amber-500/60 rounded-xl p-3.5 text-xs text-[#F5F5F7] placeholder-[#636773] focus:outline-none transition leading-relaxed resize-none"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-2 border-t border-white/[0.08]">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-white/10 text-xs font-mono text-[#9DA1AD] hover:text-white hover:border-white/20 transition disabled:opacity-50 cursor-pointer"
            >
              Batalkan
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-xs font-mono font-bold text-black shadow-[0_0_15px_rgba(251,191,36,0.35)] transition cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={14} className="animate-spin" />
                  <span>Menerbitkan...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 size={14} />
                  <span>Kirim Ulasan Resmi</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
