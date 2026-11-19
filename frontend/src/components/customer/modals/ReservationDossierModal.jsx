/**
 * =============================================================================
 * OFFICIAL RESERVATION DOSSIER & INVOICE MODAL
 * =============================================================================
 * Displays complete transaction contract, payment status, rejection notes,
 * and quick actions (reupload proof or cancel).
 * Strictly adheres to DESIGN.md and AGENTS.md (Dark Luxury Obsidian).
 * =============================================================================
 */

import { X, AlertCircle, Upload } from 'lucide-react'
import { formatIDR, getDpPaymentStatusLabel } from '../customerUtils'

export default function ReservationDossierModal({
  reservation,
  onClose,
  onOpenReupload,
  onRequestCancel,
  isCancelling = false,
  confirmCancelModalReservation = null,
}) {
  if (!reservation) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-hidden={Boolean(confirmCancelModalReservation)}
      inert={Boolean(confirmCancelModalReservation)}
      aria-label="Detail Kontrak & Tagihan Reservasi"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-xl bg-[#141416] border border-white/[0.12] rounded-2xl p-6 sm:p-8 shadow-2xl shadow-black/80 space-y-5 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-96 h-36 bg-[radial-gradient(circle,rgba(217,4,41,0.18),transparent_70%)]"
        />

        <div className="flex items-start justify-between gap-4 border-b border-white/[0.08] pb-4 relative z-10">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-widest text-[#D90429] font-bold block mb-1">
              OFFICIAL RESERVATION CONTRACT &amp; INVOICE
            </span>
            <h3 className="text-xl sm:text-2xl font-bold font-display text-[#F5F5F7] tracking-tight">
              {reservation.unitTitle}
            </h3>
            <p className="text-xs font-mono text-[#9DA1AD] mt-0.5">
              Nomor Booking: <span className="text-[#F5F5F7] font-semibold">{reservation.code}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Dossier Reservasi"
            className="p-1.5 rounded-lg border border-white/10 text-[#9DA1AD] hover:text-[#F5F5F7] hover:bg-white/[0.04] transition cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Contract Specifications Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 font-mono text-xs">
          <div className="p-3 rounded-xl bg-[#0B0C0E] border border-white/[0.06]">
            <span className="text-[9.5px] uppercase text-[#636773] block">Nomor Plat</span>
            <span className="font-bold text-[#F5F5F7] mt-0.5 block">{reservation.telemetryPlate}</span>
          </div>
          <div className="p-3 rounded-xl bg-[#0B0C0E] border border-white/[0.06]">
            <span className="text-[9.5px] uppercase text-[#636773] block">Durasi Kontrak</span>
            <span className="font-bold text-[#F5F5F7] mt-0.5 block">{reservation.duration}</span>
          </div>
          <div className="col-span-2 sm:col-span-1 p-3 rounded-xl bg-[#0B0C0E] border border-white/[0.06]">
            <span className="text-[9.5px] uppercase text-[#636773] block">Status Transaksi</span>
            <span className={`font-bold mt-0.5 block ${
              reservation.statusTheme === 'emerald'
                ? 'text-[#34D399]'
                : reservation.statusTheme === 'amber'
                ? 'text-[#FBBF24]'
                : 'text-[#9DA1AD]'
            }`}>
              {reservation.statusLabel}
            </span>
            {reservation.dpPaymentStatus === 'rejected' && (
              <span className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-[#D90429]/30 bg-[#D90429]/10 px-2.5 py-1 text-[10px] font-mono font-bold text-[#FF647C]">
                <AlertCircle size={12} />
                BUKTI DP DITOLAK
              </span>
            )}
          </div>
        </div>

        {reservation.dpPaymentStatus === 'rejected' && (
          <div className="rounded-xl border border-[#D90429]/30 bg-[#D90429]/10 p-3.5">
            <span className="text-[10px] font-mono uppercase text-[#FF647C] block">
              Alasan Penolakan Pembayaran
            </span>
            <p className="mt-1 break-words text-xs font-medium leading-relaxed text-[#F5F5F7]">
              {reservation.rejectionReason || 'Alasan penolakan tidak tersedia.'}
            </p>
          </div>
        )}

        {/* Rental Notes / Special Instruction from DB */}
        {reservation.remarks && (
          <div className="p-3.5 rounded-xl bg-[#0B0C0E] border border-white/[0.06] space-y-1">
            <span className="text-[10px] font-mono uppercase text-[#636773] block">
              Catatan Transaksi / Instruksi Reservasi
            </span>
            <p className="text-xs text-[#F5F5F7] font-medium leading-relaxed">
              {reservation.remarks}
            </p>
          </div>
        )}

        {/* Financial Ledger Breakdown */}
        <div className="border-t border-white/[0.08] pt-4 space-y-2.5 font-mono text-xs">
          <div className="flex justify-between text-[#9DA1AD]">
            <span>Total Nilai Kontrak ({reservation.duration})</span>
            <span className="text-[#F5F5F7] font-semibold">
              {formatIDR(reservation.totalPrice)}
            </span>
          </div>
          <div className="flex justify-between text-[#9DA1AD]">
            <span>{getDpPaymentStatusLabel(reservation.dpPaymentStatus)}</span>
            <span>
              {reservation.dpAmount !== null && reservation.dpAmount !== undefined
                ? formatIDR(reservation.dpAmount)
                : '—'}
            </span>
          </div>
          <div className="flex justify-between text-[#FBBF24]">
            <span>Sisa Pelunasan Tagihan</span>
            <span>{formatIDR(reservation.balanceDue)}</span>
          </div>
        </div>

        {/* Modal Actions */}
        <div className="flex items-center justify-between gap-3 pt-3 border-t border-white/[0.08]">
          {reservation.canCancel === true ? (
            <div className="flex items-center gap-2">
              {reservation.dpPaymentStatus === 'rejected' && (
                <button
                  type="button"
                  onClick={() => onOpenReupload(reservation)}
                  className="px-3.5 py-2 rounded-xl bg-[#D90429] text-xs font-mono font-bold text-white hover:bg-[#b00320] transition flex items-center gap-1.5 cursor-pointer shadow-md shadow-[#D90429]/20"
                >
                  <Upload size={14} />
                  <span>Unggah Ulang Bukti</span>
                </button>
              )}
              <button
                type="button"
                disabled={isCancelling}
                onClick={() => onRequestCancel(reservation)}
                className="px-3.5 py-2 rounded-xl border border-red-500/30 bg-red-500/10 text-xs font-mono font-bold text-red-400 hover:bg-red-500/20 hover:border-red-500/50 transition flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
              >
                <X size={14} />
                <span>Batalkan</span>
              </button>
            </div>
          ) : (
            <span className="text-[11px] font-mono text-[#636773]">
              ID Transaksi: #{reservation.rentalId}
            </span>
          )}

          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] border border-white/10 text-xs font-mono text-[#F5F5F7] transition cursor-pointer"
          >
            Tutup Dossier
          </button>
        </div>
      </div>
    </div>
  )
}
