/**
 * =============================================================================
 * LOGOUT CART CONFIRM MODAL (INTERCEPTION GUARD)
 * =============================================================================
 * Intercepts user logout when the rental cart still contains active items.
 * Enforces explicit customer confirmation to clear cart before ending session.
 * Fully isolated to customer role (zero interference with admin logout).
 * Adheres strictly to DESIGN.md and AGENTS.md (Dark Luxury Obsidian & WCAG AA).
 * =============================================================================
 */

import React, { useEffect, useRef } from 'react'
import { AlertTriangle, X, Trash2, ArrowRight } from 'lucide-react'
import { formatRupiah, durationInDays } from './cartUtils'

export default function LogoutCartConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  cart = [],
}) {
  const dialogRef = useRef(null)
  const cancelButtonRef = useRef(null)

  // Accessible keyboard trap (Escape to cancel)
  useEffect(() => {
    if (!isOpen) return

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onClose()
      }
    }

    const timer = setTimeout(() => {
      cancelButtonRef.current?.focus()
    }, 50)

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  const totalUnits = cart.reduce((sum, item) => sum + (item.quantity || 1), 0)

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="logout-cart-guard-title"
      aria-describedby="logout-cart-guard-desc"
      className="fixed inset-0 z-[70] flex items-center justify-center overflow-y-auto bg-black/85 p-4 backdrop-blur-md animate-fade-in"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div
        ref={dialogRef}
        className="relative w-full max-w-md overflow-hidden rounded-3xl border border-amber-500/30 bg-[#141416] p-7 shadow-2xl shadow-black/80 space-y-6"
      >
        {/* Header with Alert Indicator */}
        <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-400">
              <AlertTriangle size={20} />
            </div>
            <div>
              <span className="font-mono text-[9px] font-bold uppercase tracking-widest text-amber-400 block">
                PERINGATAN SESI KERANJANG
              </span>
              <h3
                id="logout-cart-guard-title"
                className="text-lg font-bold text-[#F5F5F7] font-display"
              >
                Keranjang Masih Berisi Unit
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal peringatan"
            className="rounded-full p-1.5 text-[#9DA1AD] hover:bg-white/10 hover:text-white transition cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        {/* Informative Warning Body */}
        <p id="logout-cart-guard-desc" className="text-xs leading-relaxed text-[#CBD0DC]">
          Anda saat ini masih memiliki{' '}
          <span className="font-bold text-white font-mono">{totalUnits} unit armada</span> di dalam
          keranjang sewa. Mengakhiri sesi akun akan mengosongkan seluruh antrean unit di keranjang
          perangkat ini agar data Anda tidak terbawa ke akun lain.
        </p>

        {/* Mini Preview Strip of Items in Cart */}
        <div className="max-h-44 space-y-2 overflow-y-auto rounded-2xl border border-white/10 bg-[#0B0C0E] p-3 text-xs font-mono">
          <span className="text-[10px] uppercase text-[#636773] block mb-1">
            Daftar Unit di Keranjang:
          </span>
          {cart.map((item) => {
            const days = durationInDays(item.startDate, item.endDate)
            const rate = item.vehicle.dailyRate ?? item.vehicle.daily_rate ?? 0
            const plate = item.vehicle.plate || item.vehicle.license_plate || 'DK ATELIER'
            return (
              <div
                key={item.cartItemId}
                className="flex items-center justify-between border-b border-white/5 py-1.5 last:border-b-0"
              >
                <div className="truncate min-w-0 pr-2">
                  <p className="font-bold text-[#F5F5F7] truncate">{item.vehicle.name}</p>
                  <span className="text-[10px] text-[#9DA1AD]">
                    {plate} • {days} hari ({item.quantity || 1} unit)
                  </span>
                </div>
                <span className="text-[11px] font-bold text-[#D90429] shrink-0">
                  {formatRupiah(rate * days * (item.quantity || 1))}
                </span>
              </div>
            )
          })}
        </div>

        {/* Action Controls */}
        <div className="flex flex-col-reverse sm:flex-row items-center gap-2.5 pt-2">
          <button
            ref={cancelButtonRef}
            type="button"
            onClick={onClose}
            className="w-full sm:w-1/2 rounded-xl border border-white/10 bg-[#1C1D21] py-3 text-xs font-mono font-semibold text-[#CBD0DC] hover:bg-white/10 hover:text-white transition cursor-pointer"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="w-full sm:w-1/2 flex items-center justify-center gap-2 rounded-xl bg-[#D90429] py-3 text-xs font-mono font-bold text-white shadow-lg shadow-[#D90429]/30 hover:bg-[#b00320] transition cursor-pointer"
          >
            <Trash2 size={13} />
            <span>Kosongkan &amp; Keluar</span>
          </button>
        </div>
      </div>
    </div>
  )
}
