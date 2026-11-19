/**
 * =============================================================================
 * CUSTOM LUXURY CONFIRMATION MODAL PEMBATALAN RESERVASI (TASK-04)
 * =============================================================================
 * Replaces window.confirm with bespoke Dark Luxury Obsidian confirmation dialog.
 * Adheres strictly to DESIGN.md and AGENTS.md (Ponytail + Impeccable + A11y).
 * =============================================================================
 */

import { AlertTriangle, Loader2 } from 'lucide-react'
import { formatIDR } from '../customerUtils'

export default function CancelConfirmationModal({
  reservation,
  onClose,
  onConfirm,
  isCancelling = false,
  cancelError = '',
  cancelDialogRef,
  cancelBackButtonRef,
}) {
  if (!reservation) return null

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-[#07080A]/85 p-4 backdrop-blur-md animate-fade-in"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isCancelling) onClose()
      }}
    >
      <div
        ref={cancelDialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="cancel-reservation-title"
        aria-describedby="cancel-reservation-description"
        aria-busy={isCancelling}
        tabIndex={-1}
        className="w-full max-w-lg rounded-2xl border border-[#D90429]/30 bg-[#141416] p-6 shadow-2xl shadow-black/80 focus:outline-none focus:ring-2 focus:ring-[#D90429] focus:ring-offset-2 focus:ring-offset-[#0B0C0E] sm:p-8"
      >
        <div className="flex items-start gap-4 border-b border-white/[0.08] pb-5">
          <AlertTriangle size={21} aria-hidden="true" className="mt-1 shrink-0 text-[#FF647C]" />
          <div>
            <span className="block font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#FF647C]">
              Pembatalan Kontrak Reservasi
            </span>
            <h2
              id="cancel-reservation-title"
              className="mt-1 font-display text-xl font-bold tracking-tight text-[#F5F5F7]"
            >
              Batalkan reservasi ini?
            </h2>
          </div>
        </div>

        <p
          id="cancel-reservation-description"
          className="mt-5 text-sm leading-6 text-[#C3C5CC]"
        >
          Tindakan ini permanen. Setelah dibatalkan, slot kendaraan akan dilepas kembali untuk
          pelanggan lain.
        </p>

        <dl className="mt-5 divide-y divide-white/[0.08] border-y border-white/[0.08] font-mono text-xs">
          <div className="flex items-start justify-between gap-4 py-3">
            <dt className="text-[#9DA1AD]">Kendaraan</dt>
            <dd className="text-right font-semibold text-[#F5F5F7]">
              {reservation.unitTitle}
              {reservation.telemetryPlate
                ? ` · ${reservation.telemetryPlate}`
                : ''}
            </dd>
          </div>
          <div className="flex items-start justify-between gap-4 py-3">
            <dt className="text-[#9DA1AD]">Tanggal sewa</dt>
            <dd className="text-right font-semibold text-[#F5F5F7]">
              {reservation.rentalPeriod}
            </dd>
          </div>
          <div className="flex items-start justify-between gap-4 py-3">
            <dt className="text-[#9DA1AD]">Total transaksi</dt>
            <dd className="text-right font-semibold text-[#F5F5F7]">
              {formatIDR(reservation.totalPrice)}
            </dd>
          </div>
          <div className="flex items-start justify-between gap-4 py-3">
            <dt className="text-[#9DA1AD]">Nomor booking</dt>
            <dd className="text-right font-semibold text-[#F5F5F7]">
              {reservation.code}
            </dd>
          </div>
        </dl>

        {cancelError && (
          <p
            role="alert"
            aria-live="assertive"
            className="mt-4 rounded-lg border border-[#D90429]/40 bg-[#D90429]/10 px-3.5 py-3 text-xs leading-5 text-[#FF9AAA]"
          >
            {cancelError}
          </p>
        )}

        <div className="mt-6 flex flex-col-reverse justify-end gap-3 sm:flex-row">
          <button
            ref={cancelBackButtonRef}
            type="button"
            disabled={isCancelling}
            onClick={onClose}
            className="min-h-11 rounded-xl border border-white/15 px-5 py-2.5 font-mono text-xs font-semibold text-[#C3C5CC] transition hover:border-white/30 hover:text-[#F5F5F7] focus:outline-none focus:ring-2 focus:ring-[#D90429] focus:ring-offset-2 focus:ring-offset-[#141416] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
          >
            Kembali
          </button>
          <button
            type="button"
            disabled={isCancelling || reservation.canCancel !== true}
            onClick={onConfirm}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#D90429]/60 bg-[#D90429] px-5 py-2.5 font-mono text-xs font-bold text-white shadow-[0_0_16px_rgba(217,4,41,0.25)] transition hover:bg-[#B00320] focus:outline-none focus:ring-2 focus:ring-[#FF647C] focus:ring-offset-2 focus:ring-offset-[#141416] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
          >
            {isCancelling ? (
              <>
                <Loader2 size={14} aria-hidden="true" className="animate-spin" />
                <span>Membatalkan...</span>
              </>
            ) : (
              'Ya, Batalkan Reservasi'
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
