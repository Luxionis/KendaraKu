/**
 * =============================================================================
 * VIEW 2: DEDICATED RESERVATION LEDGER VIEW (TASK-03 / TASK-07)
 * =============================================================================
 * Complete contract ledger table, financial metrics, and quick action triggers.
 * Strictly adheres to DESIGN.md and AGENTS.md (Dark Luxury Obsidian).
 * =============================================================================
 */

import { useState, useMemo, useEffect } from 'react'
import {
  ArrowRight,
  Loader2,
  AlertCircle,
  Upload,
  X,
  ExternalLink,
  CheckCircle2,
  Clock3,
  ChevronDown,
} from 'lucide-react'
import { formatIDR, getDpPaymentStatusLabel } from '../customerUtils'

export default function ReservationLedgerView({
  reservations = [],
  isLoadingRentals = false,
  hasLoadedLedger = false,
  ledgerRefreshError = '',
  isRefreshingLedger = false,
  bookingRefreshNotice = null,
  isBackendConnected = true,
  isCancelling = false,
  isReuploading = false,
  onRetryRefresh,
  onSelectReservation,
  onRequestCancel,
  onOpenReupload,
  onNavigateFleet,
  ledgerHeadingRef,
  searchQuery = '',
}) {
  const [statusFilter, setStatusFilter] = useState('Semua')
  const [visibleCount, setVisibleCount] = useState(10)

  // Reset kuota tampil ke 10 setiap kali filter status atau pencarian berubah
  useEffect(() => {
    setVisibleCount(10)
  }, [statusFilter, searchQuery])

  const activeVehicles = useMemo(() => {
    return reservations.filter((item) => item.status === 'berlangsung')
  }, [reservations])

  const totalContractValue = useMemo(() => {
    if (!hasLoadedLedger) return null
    if (reservations.some((reservation) => reservation.totalPrice === null)) return null
    return reservations.reduce((sum, reservation) => sum + reservation.totalPrice, 0)
  }, [hasLoadedLedger, reservations])

  const totalDpVerified = useMemo(() => {
    if (!hasLoadedLedger) return null
    if (
      reservations.some(
        (reservation) =>
          reservation.dpPaymentStatus === null ||
          (reservation.dpPaymentStatus === 'verified' && reservation.dpPaid === null),
      )
    ) {
      return null
    }

    return reservations.reduce(
      (sum, reservation) =>
        sum +
        (reservation.dpPaymentStatus === 'verified' ? reservation.dpPaid : 0),
      0,
    )
  }, [hasLoadedLedger, reservations])

  const filteredReservations = useMemo(() => {
    return reservations.filter((item) => {
      const matchesTab =
        statusFilter === 'Semua' ||
        (statusFilter === 'Berlangsung' && item.status === 'berlangsung') ||
        (statusFilter === 'Menunggu DP' && item.status === 'pending') ||
        (statusFilter === 'Selesai' && (item.status === 'selesai' || item.status === 'cancelled'))

      const q = searchQuery.toLowerCase().trim()
      if (!q) return matchesTab

      const matchesSearch =
        item.code?.toLowerCase().includes(q) ||
        item.telemetryPlate?.toLowerCase().includes(q) ||
        item.unitTitle?.toLowerCase().includes(q) ||
        item.remarks?.toLowerCase().includes(q)

      return matchesTab && matchesSearch
    })
  }, [reservations, statusFilter, searchQuery])

  // Pengurutan data reservasi: Tanggal sewa / ID descending (terbaru ke terlama)
  const sortedReservations = useMemo(() => {
    return [...filteredReservations].sort((a, b) => {
      const timeA = a.startDate ? new Date(a.startDate).getTime() : a.rentalId || 0
      const timeB = b.startDate ? new Date(b.startDate).getTime() : b.rentalId || 0
      if (timeB !== timeA) return timeB - timeA
      return (b.rentalId || 0) - (a.rentalId || 0)
    })
  }, [filteredReservations])

  const visibleReservations = useMemo(() => {
    return sortedReservations.slice(0, visibleCount)
  }, [sortedReservations, visibleCount])

  return (
    <section id="reservation-ledger-section" className="space-y-8 animate-fade-in">
      {(ledgerRefreshError || isLoadingRentals) && !bookingRefreshNotice && (
        <div
          role={ledgerRefreshError && !isLoadingRentals ? 'alert' : 'status'}
          aria-live={ledgerRefreshError && !isLoadingRentals ? 'assertive' : 'polite'}
          className="flex flex-col gap-4 rounded-xl border border-amber-500/30 bg-[#141416] p-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <p className="text-sm leading-relaxed text-[#CBD0DC]">
            {isLoadingRentals
              ? 'Memperbarui Ledger dari server...'
              : ledgerRefreshError}
          </p>
          {ledgerRefreshError && (
            <button
              type="button"
              onClick={onRetryRefresh}
              disabled={isRefreshingLedger || isLoadingRentals}
              aria-busy={isRefreshingLedger || isLoadingRentals}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-white/15 px-4 py-2.5 text-xs font-mono font-semibold text-[#F5F5F7] transition hover:border-[#D90429] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D90429] disabled:cursor-wait disabled:opacity-60 cursor-pointer"
            >
              {isRefreshingLedger || isLoadingRentals ? (
                <Loader2 size={14} className="animate-spin" aria-hidden="true" />
              ) : (
                <ArrowRight size={14} aria-hidden="true" />
              )}
              Coba Perbarui Ledger
            </button>
          )}
        </div>
      )}

      {bookingRefreshNotice && (
        <div
          role="status"
          className="flex flex-col gap-4 rounded-xl border border-amber-500/30 bg-[#141416] p-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="min-w-0">
            <p className="text-sm font-semibold text-[#F5F5F7]">
              Reservasi {bookingRefreshNotice.rental?.booking_code
                ? `#${bookingRefreshNotice.rental.booking_code}`
                : 'baru'} berhasil dibuat oleh server.
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[#CBD0DC]">
              Data Ledger belum memuat reservasi tersebut. Booking tidak dikirim ulang; coba perbarui daftar.
            </p>
            {bookingRefreshNotice.rental?.items?.[0]?.vehicle?.name && (
              <p className="mt-1 truncate text-[11px] font-mono text-[#9DA1AD]">
                {bookingRefreshNotice.rental.items[0].vehicle.name}
                {bookingRefreshNotice.rental.grand_total != null
                  ? ` · Total ${formatIDR(bookingRefreshNotice.rental.grand_total)}`
                  : ''}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onRetryRefresh}
            disabled={isRefreshingLedger || isLoadingRentals}
            aria-busy={isRefreshingLedger || isLoadingRentals}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-white/15 px-4 py-2.5 text-xs font-mono font-semibold text-[#F5F5F7] transition hover:border-[#D90429] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D90429] disabled:cursor-wait disabled:opacity-60 cursor-pointer"
          >
            {isRefreshingLedger || isLoadingRentals ? <Loader2 size={14} className="animate-spin" /> : <ArrowRight size={14} />}
            {isRefreshingLedger || isLoadingRentals ? 'Memperbarui...' : 'Coba Perbarui Ledger'}
          </button>
        </div>
      )}

      {/* Editorial Header */}
      <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end border-b border-white/[0.08] pb-6">
        <div>
          <h2
            ref={ledgerHeadingRef}
            tabIndex={-1}
            className="mt-1 text-3xl font-black tracking-tight text-[#F5F5F7] font-display sm:text-5xl focus:outline-none"
          >
            Log Kontrak &amp; Reservasi
          </h2>
        </div>

        <p className="max-w-md text-xs leading-6 text-[#9DA1AD] font-sans">
          Catatan mutasi kontrak sewa, status verifikasi uang muka (DP 30%), jadwal unit, dan
          arsip digital transaksi armada Anda bersama KendaraKu Bali Atelier.
        </p>
      </div>

      {/* Financial & Fleet Summary Strip */}
      <div className="rounded-2xl border border-white/[0.08] bg-[#141416] p-5 sm:p-6 grid grid-cols-2 lg:grid-cols-4 gap-6 font-mono">
        <div>
          <span className="block text-[10px] uppercase text-[#636773] tracking-wider">
            Total Reservasi
          </span>
          <span className="mt-1 block text-lg sm:text-xl font-bold font-telemetry text-[#F5F5F7]">
            {hasLoadedLedger ? `${reservations.length} Transaksi` : '—'}
          </span>
        </div>
        <div>
          <span className="block text-[10px] uppercase text-[#636773] tracking-wider">
            Unit Berjalan Aktif
          </span>
          <span className="mt-1 block text-lg sm:text-xl font-bold font-telemetry text-[#34D399]">
            {hasLoadedLedger ? `${activeVehicles.length} Unit` : '—'}
          </span>
        </div>
        <div>
          <span className="block text-[10px] uppercase text-[#636773] tracking-wider">
            Total Nilai Kontrak
          </span>
          <span className="mt-1 block text-lg sm:text-xl font-bold font-telemetry text-[#F5F5F7]">
            {totalContractValue === null ? '—' : formatIDR(totalContractValue)}
          </span>
        </div>
        <div>
          <span className="block text-[10px] uppercase text-[#636773] tracking-wider">
            Uang Muka Terverifikasi
          </span>
          <span className="mt-1 block text-lg sm:text-xl font-bold font-telemetry text-[#FBBF24]">
            {totalDpVerified === null ? '—' : formatIDR(totalDpVerified)}
          </span>
        </div>
      </div>

      {/* Segmented Status Filter Tabs & Sub-Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="Filter Status Reservasi"
          className="flex items-center gap-1 p-1 rounded-full bg-[#141416] border border-white/[0.08] self-start sm:self-auto overflow-x-auto scrollbar-none"
        >
          {['Semua', 'Berlangsung', 'Menunggu DP', 'Selesai'].map((tab) => (
            <button
              key={tab}
              role="tab"
              aria-selected={statusFilter === tab}
              onClick={() => setStatusFilter(tab)}
              className={`px-4 py-1.5 rounded-full font-mono text-xs transition-all duration-200 whitespace-nowrap cursor-pointer ${
                statusFilter === tab
                  ? 'bg-[#D90429] text-white font-semibold shadow-[0_0_12px_rgba(217,4,41,0.4)]'
                  : 'text-[#9DA1AD] hover:text-[#F5F5F7] hover:bg-white/[0.04]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <span className="text-xs font-mono text-[#9DA1AD]">
          Menampilkan {Math.min(visibleCount, sortedReservations.length)} dari {sortedReservations.length} transaksi
          {sortedReservations.length !== reservations.length && ` (total ${reservations.length})`}
        </span>
      </div>

      {/* High-Density Ledger Table */}
      <div className="overflow-x-auto w-full bg-[#141416] rounded-2xl border border-white/[0.08]">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-white/[0.08] text-[10px] font-mono uppercase tracking-wider text-[#636773]">
              <th scope="col" className="py-3.5 px-6 font-semibold">
                ARMADA &amp; NOMOR BOOKING
              </th>
              <th scope="col" className="py-3.5 px-6 font-semibold">
                RENTANG WAKTU SEWA
              </th>
              <th scope="col" className="py-3.5 px-6 font-semibold">
                STATUS TRANSAKSI
              </th>
              <th scope="col" className="py-3.5 px-6 font-semibold">
                RINCIAN KEUANGAN
              </th>
              <th scope="col" className="py-3.5 px-6 font-semibold text-right">
                AKSI
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-white/[0.04] text-xs font-sans">
            {visibleReservations.length > 0 ? (
              visibleReservations.map((row) => (
                <tr
                  key={row.id}
                  className="hover:bg-white/[0.02] transition-colors"
                >
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-3">
                      <img
                        src={row.image}
                        alt={row.unitTitle}
                        className="h-10 w-14 rounded-lg object-cover border border-white/10 shrink-0"
                      />
                      <div>
                        <span className="font-display font-bold text-sm text-[#F5F5F7] tracking-tight block">
                          {row.unitTitle}
                        </span>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="font-mono text-[10px] text-[#D90429] font-bold">
                            {row.code}
                          </span>
                          <span className="text-white/20">•</span>
                          <span className="font-mono text-[10px] text-[#636773]">
                            {row.telemetryPlate}
                          </span>
                        </div>
                      </div>
                    </div>
                  </td>

                  <td className="py-4 px-6 font-mono text-xs text-[#F5F5F7]">
                    <span className="font-semibold block">{row.durationDetail}</span>
                    <span className="text-[11px] text-[#9DA1AD]">{row.rentalPeriod}</span>
                  </td>

                  <td className="py-4 px-6">
                    <div>
                      {row.statusTheme === 'emerald' && (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10.5px] font-mono font-bold text-[#34D399] bg-[#34D399]/10 border border-[#34D399]/30">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#34D399] animate-pulse" />
                          {row.statusLabel}
                        </span>
                      )}
                      {row.statusTheme === 'amber' && (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10.5px] font-mono font-bold text-[#FBBF24] bg-[#FBBF24]/10 border border-[#FBBF24]/30">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#FBBF24]" />
                          {row.statusLabel}
                        </span>
                      )}
                      {row.statusTheme === 'gray' && (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10.5px] font-mono font-bold text-[#9DA1AD] bg-white/[0.04] border border-white/10">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#9DA1AD]" />
                          {row.statusLabel}
                        </span>
                      )}
                    </div>

                    {/* Layer 2: Penegasan Status Finansial (Settlement 100% vs Terkunci DP 30%) */}
                    {row.status !== 'dibatalkan' && (
                      <div className="mt-1.5 flex flex-wrap gap-1">
                        {row.isFullyPaid ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[9.5px] font-mono font-bold text-[#34D399] bg-[#34D399]/10 border border-[#34D399]/30 shadow-sm">
                            <CheckCircle2 size={11} className="text-[#34D399]" />
                            LUNAS (SETTLEMENT 100%)
                          </span>
                        ) : row.paymentClearance === 'settlement_pending' ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[9.5px] font-mono font-bold text-amber-300 bg-amber-500/10 border border-amber-500/30">
                            <Clock3 size={11} className="text-amber-400 animate-spin" />
                            VERIFIKASI PELUNASAN
                          </span>
                        ) : row.paymentClearance === 'settlement_rejected' ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[9.5px] font-mono font-bold text-[#FF647C] bg-[#D90429]/10 border border-[#D90429]/30">
                            <AlertCircle size={11} />
                            PELUNASAN DITOLAK
                          </span>
                        ) : (row.status === 'disetujui' || row.status === 'berlangsung') && row.paymentClearance === 'dp_verified' ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[9.5px] font-mono font-bold text-sky-400 bg-sky-500/10 border border-sky-500/25">
                            <span className="h-1.5 w-1.5 rounded-full bg-sky-400" />
                            TERKUNCI DP 30% (SISA 70%)
                          </span>
                        ) : null}
                      </div>
                    )}

                    {row.review && (
                      <div className="mt-1">
                        <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded">
                          ⭐ Diulas {row.review.rating}/5
                        </span>
                      </div>
                    )}
                    {!row.review && (row.rawStatus === 'completed' || row.rentalItem?.status === 'returned') && (
                      <div className="mt-1">
                        <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold text-amber-300/80 bg-white/[0.04] border border-amber-500/20 px-2 py-0.5 rounded">
                          ⭐ Siap Diulas
                        </span>
                      </div>
                    )}
                    {row.dpPaymentStatus === 'rejected' && (
                      <div className="mt-1.5 space-y-1">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D90429]/30 bg-[#D90429]/10 px-2.5 py-1 text-[10.5px] font-mono font-bold text-[#FF647C]">
                          <AlertCircle size={12} />
                          BUKTI DP DITOLAK
                        </span>
                        <p className="max-w-[260px] break-words text-[11px] leading-5 text-[#FF9AAA]">
                          Alasan: {row.rejectionReason || 'Alasan penolakan tidak tersedia.'}
                        </p>
                      </div>
                    )}
                  </td>

                  <td className="py-4 px-6 font-mono text-xs">
                    <span className="font-bold text-[#F5F5F7] block">
                      {row.totalPrice === null ? 'Total belum tersedia' : formatIDR(row.totalPrice)}
                    </span>
                    <span className="text-[10px] text-[#9DA1AD] block mt-0.5">
                      {getDpPaymentStatusLabel(row.dpPaymentStatus)}
                      {row.dpAmount !== null && row.dpAmount !== undefined
                        ? `: ${formatIDR(row.dpAmount)}`
                        : ''}
                    </span>
                    {row.isFullyPaid ? (
                      <span className="text-[10px] text-[#34D399] font-semibold block mt-0.5">
                        ✓ Lunas 100% (Settlement)
                      </span>
                    ) : row.balanceDue > 0 ? (
                      <span className="text-[10px] text-sky-400/90 block mt-0.5">
                        Sisa tagihan: {formatIDR(row.balanceDue)}
                      </span>
                    ) : null}
                  </td>

                  <td className="py-4 px-6 text-right">
                    <div className="flex items-center justify-end gap-2">
                      {row.status === 'pending' && row.dpPaymentStatus === 'rejected' && (
                        <button
                          type="button"
                          disabled={isReuploading}
                          onClick={() => onOpenReupload(row)}
                          title="Unggah ulang bukti pembayaran yang ditolak"
                          className="inline-flex items-center gap-1 rounded-lg border border-[#D90429]/40 bg-[#D90429]/10 px-2.5 py-1.5 text-xs font-mono font-semibold text-[#FF647C] transition hover:bg-[#D90429]/20 disabled:opacity-50 cursor-pointer"
                        >
                          <Upload size={12} />
                          <span>Unggah Ulang</span>
                        </button>
                      )}
                      {row.canCancel === true && (
                        <button
                          type="button"
                          disabled={isCancelling}
                          onClick={() => onRequestCancel(row)}
                          title="Batalkan Reservasi Ini"
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-red-500/20 bg-red-500/10 text-xs font-mono text-red-400 hover:bg-red-500/20 hover:border-red-500/40 transition-all disabled:opacity-50 cursor-pointer"
                        >
                          <X size={12} />
                          <span>Batal</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => onSelectReservation(row)}
                        title="Lihat Lebih Lanjut"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/10 bg-white/[0.03] text-xs font-mono font-semibold text-white hover:border-[#D90429] hover:bg-[#D90429] transition-all cursor-pointer"
                      >
                        <ExternalLink size={12} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={5} className="py-14 text-center text-[#9DA1AD] font-mono text-xs">
                  {isLoadingRentals
                    ? 'Sedang memuat Ledger dari server...'
                    : !hasLoadedLedger
                      ? 'Ledger belum berhasil dimuat.'
                      : 'Tidak ditemukan riwayat reservasi yang sesuai dengan kriteria filter.'}
                </td>
              </tr>
            )}
          </tbody>
        </table>

        {/* Strip Kontrol Paginasi 10-Item Progressive Load More */}
        {sortedReservations.length > 0 && (
          <div className="px-6 py-3 border-t border-white/[0.08] bg-[#0E0E10] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs font-mono text-[#9DA1AD]">
            <span>
              Menampilkan <strong className="text-[#F5F5F7]">{Math.min(visibleCount, sortedReservations.length)}</strong> dari <strong className="text-[#F5F5F7]">{sortedReservations.length}</strong> reservasi
            </span>

            {visibleCount < sortedReservations.length && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setVisibleCount((prev) => prev + 10)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white font-bold transition shadow-sm hover:border-[#D90429]/40 cursor-pointer"
                >
                  <ChevronDown size={14} className="text-[#D90429]" />
                  <span>Muat 10 Reservasi Selanjutnya</span>
                </button>
                <button
                  type="button"
                  onClick={() => setVisibleCount(sortedReservations.length)}
                  className="px-3 py-1.5 rounded-xl bg-white/[0.02] hover:bg-white/5 border border-white/5 text-[#9DA1AD] hover:text-white transition cursor-pointer"
                >
                  Tampilkan Semua ({sortedReservations.length})
                </button>
              </div>
            )}
          </div>
        )}

        {/* Table Footer */}
        <div className="px-6 py-4 border-t border-white/[0.08] flex items-center justify-between">
          <span className="font-mono text-xs text-[#9DA1AD]">
            {isLoadingRentals
              ? 'Sedang menyinkronkan Ledger dengan server.'
              : ledgerRefreshError
                ? 'Menampilkan data terakhir yang berhasil dimuat; pembaruan terakhir gagal.'
                : isBackendConnected
                  ? 'Tercatat langsung oleh server KendaraKu.'
                  : 'Belum berhasil tersinkronisasi dengan server.'}
          </span>
          <button
            type="button"
            onClick={onNavigateFleet}
            className="text-xs font-mono text-[#D90429] hover:underline cursor-pointer transition-colors"
          >
            Tambah Sewa Armada Baru &rarr;
          </button>
        </div>
      </div>
    </section>
  )
}
