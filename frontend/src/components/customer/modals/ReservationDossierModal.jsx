/**
 * =============================================================================
 * OFFICIAL RESERVATION DOSSIER & INVOICE MODAL
 * =============================================================================
 * Displays complete transaction contract, payment status, rejection notes,
 * quick actions (reupload proof, cancel, pay settlement 70%, pay fine, review unit),
 * and printable official Atelier invoice (Poin Bonus README.md).
 * Strictly adheres to DESIGN.md and AGENTS.md (Dark Luxury Obsidian).
 * =============================================================================
 */

import { X, AlertCircle, Upload, Star, CreditCard, Printer, CheckCircle2 } from 'lucide-react'
import { formatIDR, getDpPaymentStatusLabel } from '../customerUtils'

export default function ReservationDossierModal({
  reservation,
  onClose,
  onOpenReupload,
  onRequestCancel,
  onOpenReview,
  onOpenSettlement,
  onOpenFine,
  isCancelling = false,
  confirmCancelModalReservation = null,
}) {
  if (!reservation) return null

  const rawRental = reservation.rawRental || {}
  const rawItem = reservation.rentalItem || {}
  const payments = Array.isArray(rawRental.payments) ? rawRental.payments : []

  // Mutasi Pembayaran Pelunasan & Denda
  const settlementPayment = payments.find((p) => p.payment_type === 'settlement')
  const finePayment = payments.find((p) => p.payment_type === 'fine')
  const returnRecord = rawItem.returnRecord || rawItem.return_record || null
  const fineAmount = returnRecord ? Number(returnRecord.fine_amount || 0) : 0

  const isReturnedOrCompleted =
    rawItem.status === 'returned' ||
    reservation.rawStatus === 'completed' ||
    reservation.status === 'selesai'

  const review = rawItem.review || reservation.review || null

  const handlePrint = () => {
    window.print()
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-hidden={Boolean(confirmCancelModalReservation)}
      inert={Boolean(confirmCancelModalReservation)}
      aria-label="Detail Kontrak & Tagihan Reservasi"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="printable-invoice relative w-full max-w-xl max-h-[92vh] bg-[#141416] border border-white/[0.12] rounded-2xl p-6 sm:p-8 shadow-2xl shadow-black/80 space-y-5 my-auto overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Glow ambient background (hidden on print) */}
        <div
          aria-hidden="true"
          className="no-print pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-96 h-36 bg-[radial-gradient(circle,rgba(217,4,41,0.18),transparent_70%)]"
        />

        {/* Printable Official Letterhead (Hanya muncul saat cetak nota/PDF) */}
        <div className="hidden print:block border-b-2 border-black pb-4 mb-4 font-mono">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-xl font-bold tracking-tight text-black">PT KENDARAKU BALI ATELIER</h1>
              <p className="text-[10px] text-gray-600">Surat Bukti Kontrak Sewa &amp; Faktur Pembayaran Resmi</p>
              <p className="text-[9px] text-gray-500">Jl. Bypass Ngurah Rai No. 88, Tuban, Kuta, Bali • concierge@kendaraku.com</p>
            </div>
            <div className="text-right">
              <span className="text-xs font-bold text-black block">{reservation.code}</span>
              <span className="text-[9px] text-gray-600 block">Dicetak: {new Date().toLocaleDateString('id-ID')}</span>
            </div>
          </div>
        </div>

        {/* Header Modal */}
        <div className="flex items-start justify-between gap-4 border-b border-white/[0.08] pb-4 relative z-10 print:border-none print:p-0">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-widest text-[#D90429] font-bold block mb-1 print:text-black">
              OFFICIAL RESERVATION CONTRACT &amp; INVOICE
            </span>
            <h3 className="text-xl sm:text-2xl font-bold font-display text-[#F5F5F7] tracking-tight print:text-black">
              {reservation.unitTitle}
            </h3>
            <p className="text-xs font-mono text-[#9DA1AD] mt-0.5 print:text-gray-600">
              Nomor Booking: <span className="text-[#F5F5F7] font-semibold print:text-black">{reservation.code}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Dossier Reservasi"
            className="no-print p-1.5 rounded-lg border border-white/10 text-[#9DA1AD] hover:text-[#F5F5F7] hover:bg-white/[0.04] transition cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Contract Specifications Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 font-mono text-xs">
          <div className="p-3 rounded-xl bg-[#0B0C0E] border border-white/[0.06] print:bg-white print:border-gray-300">
            <span className="text-[9.5px] uppercase text-[#636773] block print:text-gray-500">Nomor Plat</span>
            <span className="font-bold text-[#F5F5F7] mt-0.5 block print:text-black">{reservation.telemetryPlate}</span>
          </div>
          <div className="p-3 rounded-xl bg-[#0B0C0E] border border-white/[0.06] print:bg-white print:border-gray-300">
            <span className="text-[9.5px] uppercase text-[#636773] block print:text-gray-500">Durasi Kontrak</span>
            <span className="font-bold text-[#F5F5F7] mt-0.5 block print:text-black">{reservation.duration}</span>
          </div>
          <div className="col-span-2 sm:col-span-1 p-3 rounded-xl bg-[#0B0C0E] border border-white/[0.06] print:bg-white print:border-gray-300">
            <span className="text-[9.5px] uppercase text-[#636773] block print:text-gray-500">Status Transaksi</span>
            <span className={`font-bold mt-0.5 block print:text-black ${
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
          <div className="rounded-xl border border-[#D90429]/30 bg-[#D90429]/10 p-3.5 print:border-red-500">
            <span className="text-[10px] font-mono uppercase text-[#FF647C] block font-bold">
              Alasan Penolakan Pembayaran
            </span>
            <p className="mt-1 break-words text-xs font-medium leading-relaxed text-[#F5F5F7] print:text-black">
              {reservation.rejectionReason || 'Alasan penolakan tidak tersedia.'}
            </p>
          </div>
        )}

        {/* Rental Notes / Special Instruction from DB */}
        {reservation.remarks && (
          <div className="p-3.5 rounded-xl bg-[#0B0C0E] border border-white/[0.06] space-y-1 print:bg-white print:border-gray-300">
            <span className="text-[10px] font-mono uppercase text-[#636773] block print:text-gray-500">
              Catatan Transaksi / Instruksi Reservasi
            </span>
            <p className="text-xs text-[#F5F5F7] font-medium leading-relaxed print:text-black">
              {reservation.remarks}
            </p>
          </div>
        )}

        {/* Seksi Ulasan & Rating Bintang (README.md Section 8) */}
        {isReturnedOrCompleted && (
          <div className="p-3.5 rounded-xl bg-[#0B0C0E] border border-amber-500/20 space-y-2 font-mono text-xs print:bg-white print:border-gray-300">
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase text-amber-400 font-bold flex items-center gap-1.5">
                <Star size={13} className="fill-amber-400 text-amber-400" />
                Ulasan &amp; Evaluasi Unit Pelanggan
              </span>
              {review && (
                <span className="px-2 py-0.5 rounded bg-amber-400/10 text-amber-300 font-bold text-[10.5px]">
                  ⭐ {review.rating}/5
                </span>
              )}
            </div>

            {review ? (
              <div className="p-2.5 rounded-lg bg-black/40 border border-white/[0.06] text-xs text-[#F5F5F7] leading-relaxed print:text-black">
                <p className="italic">"{review.comment || 'Ulasan bintang terverifikasi tanpa catatan tertulis.'}"</p>
                <span className="text-[9.5px] text-[#636773] mt-1 block">
                  Ulasan resmi Anda telah diterbitkan di katalog armada.
                </span>
              </div>
            ) : (
              <div className="flex items-center justify-between pt-1 no-print">
                <span className="text-[11px] text-[#9DA1AD]">
                  Armada telah selesai disewa. Bagaimana pengalaman berkendara Anda?
                </span>
                <button
                  type="button"
                  onClick={() => onOpenReview && onOpenReview(rawItem)}
                  className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-[11px] font-bold text-black flex items-center gap-1.5 transition cursor-pointer shadow-md shadow-amber-500/20"
                >
                  <Star size={12} className="fill-black" />
                  <span>Beri Ulasan</span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* Seksi Denda Pengembalian (Jika Ada) */}
        {fineAmount > 0 && (
          <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 space-y-2 font-mono text-xs">
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase text-red-400 font-bold flex items-center gap-1.5">
                <AlertCircle size={13} />
                Tagihan Denda Fisik / Keterlambatan
              </span>
              <span className="font-bold text-red-400 text-sm">
                {formatIDR(fineAmount)}
              </span>
            </div>
            <p className="text-[11px] text-[#F5F5F7] print:text-black">
              Catatan Inspeksi: {returnRecord?.damage_notes || 'Keterlambatan pengembalian unit armada.'}
            </p>
            <div className="flex items-center justify-between pt-1 border-t border-red-500/20 no-print">
              {finePayment?.status === 'verified' ? (
                <span className="inline-flex items-center gap-1.5 text-[10.5px] text-emerald-400 font-bold">
                  <CheckCircle2 size={13} />
                  Denda Terbayar &amp; Terverifikasi Sah
                </span>
              ) : finePayment?.status === 'pending' ? (
                <span className="text-[10.5px] text-amber-300 font-bold">
                  ⏳ Bukti Pembayaran Denda Menunggu Verifikasi Admin
                </span>
              ) : (
                <>
                  <span className="text-[10.5px] text-red-300">
                    Mohon selesaikan pelunasan denda agar kontrak tuntas.
                  </span>
                  <button
                    type="button"
                    onClick={() => onOpenFine && onOpenFine(reservation, fineAmount)}
                    className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-[11px] font-bold text-white transition cursor-pointer"
                  >
                    Bayar Denda
                  </button>
                </>
              )}
            </div>
          </div>
        )}

        {/* Financial Ledger Breakdown */}
        <div className="border-t border-white/[0.08] pt-4 space-y-2.5 font-mono text-xs print:border-gray-400">
          <div className="flex justify-between text-[#9DA1AD] print:text-black">
            <span>Total Nilai Kontrak ({reservation.duration})</span>
            <span className="text-[#F5F5F7] font-semibold print:text-black">
              {formatIDR(reservation.totalPrice)}
            </span>
          </div>
          <div className="flex justify-between text-[#9DA1AD] print:text-black">
            <span>{getDpPaymentStatusLabel(reservation.dpPaymentStatus)}</span>
            <span>
              {reservation.dpAmount !== null && reservation.dpAmount !== undefined
                ? formatIDR(reservation.dpAmount)
                : '—'}
            </span>
          </div>
          <div className="flex justify-between text-[#FBBF24] print:text-black font-bold">
            <span>Sisa Pelunasan Tagihan (70%)</span>
            <span>{formatIDR(reservation.balanceDue)}</span>
          </div>

          {/* Status Mutasi Pelunasan */}
          {settlementPayment && (
            <div className="flex justify-between text-[11px] pt-1 border-t border-white/[0.04] print:border-gray-200">
              <span className="text-[#9DA1AD] print:text-gray-600">Status Pelunasan Sisa 70%:</span>
              <span className={`font-bold ${
                settlementPayment.status === 'verified'
                  ? 'text-emerald-400 print:text-black'
                  : settlementPayment.status === 'pending'
                  ? 'text-amber-300 print:text-black'
                  : 'text-red-400 print:text-black'
              }`}>
                {settlementPayment.status === 'verified'
                  ? 'LUNAS TERVERIFIKASI'
                  : settlementPayment.status === 'pending'
                  ? 'BUKTI MENUNGGU VERIFIKASI'
                  : 'DITOLAK'}
              </span>
            </div>
          )}
        </div>

        {/* Printable Official Stamp Footer (Hanya terlihat di Print to PDF) */}
        <div className="hidden print:block pt-8 mt-6 border-t border-gray-400 font-mono text-[10px]">
          <div className="flex justify-between items-end">
            <div>
              <p className="font-bold text-black">PT KENDARAKU BALI ATELIER</p>
              <div className="mt-8 border-b border-black w-40" />
              <p className="mt-1 text-gray-600">Authorized Signature &amp; Stamp</p>
            </div>
            <div className="text-right">
              <p className="font-bold text-black">TANDA TANGAN PENYEWA</p>
              <div className="mt-8 border-b border-black w-40 ml-auto" />
              <p className="mt-1 text-gray-600">Penyewa Resmi Terverifikasi</p>
            </div>
          </div>
        </div>

        {/* Modal Actions (Hidden during print) */}
        <div className="no-print flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-white/[0.08]">
          <div className="flex flex-wrap items-center gap-2">
            {/* Tombol Pelunasan 70% (Saat Approved / Active dan belum lunas) */}
            {['approved', 'active'].includes(reservation.rawStatus) &&
              reservation.balanceDue > 0 &&
              settlementPayment?.status !== 'verified' &&
              settlementPayment?.status !== 'pending' && (
                <button
                  type="button"
                  onClick={() => onOpenSettlement && onOpenSettlement(reservation, reservation.balanceDue)}
                  className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-mono font-bold text-white transition flex items-center gap-1.5 cursor-pointer shadow-md shadow-emerald-600/20"
                >
                  <CreditCard size={14} />
                  <span>Bayar Pelunasan (70%)</span>
                </button>
              )}

            {/* Tombol Cetak Nota PDF */}
            <button
              type="button"
              onClick={handlePrint}
              className="px-3.5 py-2 rounded-xl border border-white/10 hover:border-white/20 bg-white/[0.04] text-xs font-mono text-[#F5F5F7] transition flex items-center gap-1.5 cursor-pointer"
            >
              <Printer size={14} />
              <span>Cetak Nota (PDF)</span>
            </button>

            {/* Aksi Pembatalan atau Unggah Ulang Bukti DP */}
            {reservation.canCancel === true && (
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
            )}
          </div>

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
