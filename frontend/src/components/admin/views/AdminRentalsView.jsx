import React, { useState, useMemo, useEffect } from 'react'
import {
  KeyRound,
  RotateCcw,
  Search,
  Clock,
  Phone,
  FileCheck2,
  ExternalLink,
  CarFront,
  AlertTriangle,
  Lock,
  CheckCircle2,
  Clock3,
  AlertCircle,
  ChevronDown,
} from 'lucide-react'
import { formatIDR, formatWaUrl, resolveStorageUrl } from '../adminUtils'

export const getRentalFinancialMetrics = (rental) => {
  const payments = Array.isArray(rental?.payments) ? rental.payments : []
  const verifiedPaid = payments
    .filter((p) => p?.status === 'verified' && (p?.payment_type === 'dp' || p?.payment_type === 'settlement'))
    .reduce((sum, p) => sum + (Number(p?.amount) || 0), 0)

  const grandTotal = Number(rental?.grand_total) || 0
  const balanceDue = Math.max(0, grandTotal - verifiedPaid)

  const settlementPayment = payments.find((p) => p?.payment_type === 'settlement')
  const hasPendingSettlement = settlementPayment?.status === 'pending'
  const isSettlementRejected = settlementPayment?.status === 'rejected'
  const isFullySettled = (balanceDue <= 0 && verifiedPaid > 0) || settlementPayment?.status === 'verified'

  return {
    verifiedPaid,
    balanceDue,
    isFullySettled,
    hasPendingSettlement,
    isSettlementRejected,
    settlementPayment,
  }
}

export default function AdminRentalsView({
  rentals = [],
  onOpenHandoverModal,
  onOpenReturnModal,
}) {
  const [searchQuery, setSearchQuery] = useState('')
  const [filterTab, setFilterTab] = useState('all')
  const [visibleCount, setVisibleCount] = useState(10)

  // Reset kuota tampil ke 10 setiap kali filter atau pencarian berubah
  useEffect(() => {
    setVisibleCount(10)
  }, [filterTab, searchQuery])

  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], [])

  // Kalkulasi Metrik KPI Telemetri Operasional
  const metrics = useMemo(() => {
    let active = 0
    let ready = 0
    let dueToday = 0
    let overdue = 0

    rentals.forEach((r) => {
      if (r.status === 'active') {
        active++
        const hasDueToday = r.items?.some((i) => i.end_date === todayStr && i.status !== 'returned')
        const hasOverdue = r.items?.some((i) => i.end_date < todayStr && i.status !== 'returned')
        if (hasDueToday) dueToday++
        if (hasOverdue) overdue++
      } else if (r.status === 'approved') {
        const { isFullySettled } = getRentalFinancialMetrics(r)
        if (isFullySettled) {
          ready++
        }
      }
    })

    return { active, ready, dueToday, overdue }
  }, [rentals, todayStr])

  // Filtering data berdasarkan tab status dan input pencarian
  const filteredRentals = useMemo(() => {
    return rentals.filter((rental) => {
      // 1. Filter Status / Schedule Tab
      if (filterTab === 'approved' && rental.status !== 'approved') return false
      if (filterTab === 'active' && rental.status !== 'active') return false
      if (filterTab === 'completed' && rental.status !== 'completed') return false
      if (filterTab === 'due_today') {
        const isDueToday = rental.status === 'active' && rental.items?.some(
          (i) => i.end_date === todayStr && i.status !== 'returned'
        )
        if (!isDueToday) return false
      }
      if (filterTab === 'overdue') {
        const isOverdue = rental.status === 'active' && rental.items?.some(
          (i) => i.end_date < todayStr && i.status !== 'returned'
        )
        if (!isOverdue) return false
      }

      // 2. Filter Search Query
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase().trim()
        const matchCode = rental.booking_code?.toLowerCase().includes(query)
        const matchCustomer = rental.user?.name?.toLowerCase().includes(query)
        const matchPhone = rental.user?.phone?.includes(query)
        const matchVehicle = rental.items?.some(
          (i) =>
            i.vehicle?.name?.toLowerCase().includes(query) ||
            i.vehicle?.license_plate?.toLowerCase().includes(query)
        )
        if (!matchCode && !matchCustomer && !matchPhone && !matchVehicle) return false
      }

      return true
    })
  }, [rentals, filterTab, searchQuery, todayStr])

  // Pengurutan data rental: Timestamp descending (terbaru ke terlama)
  const sortedRentals = useMemo(() => {
    return [...filteredRentals].sort((a, b) => {
      const timeA = a.created_at ? new Date(a.created_at).getTime() : a.id || 0
      const timeB = b.created_at ? new Date(b.created_at).getTime() : b.id || 0
      return timeB - timeA
    })
  }, [filteredRentals])

  const visibleRentals = useMemo(() => {
    return sortedRentals.slice(0, visibleCount)
  }, [sortedRentals, visibleCount])

  // Helper kalkulasi sisa hari sewa
  const getScheduleBadge = (endDateStr, itemStatus, rentalStatus) => {
    if (rentalStatus !== 'active' || itemStatus === 'returned') return null

    const today = new Date(todayStr)
    const endDate = new Date(endDateStr)
    const diffTime = endDate - today
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

    if (diffDays < 0) {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/20 px-2.5 py-0.5 text-[10px] font-mono font-bold text-rose-400 border border-rose-500/30 animate-pulse">
          <AlertTriangle size={11} /> Terlambat {Math.abs(diffDays)} Hari
        </span>
      )
    }
    if (diffDays === 0) {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 px-2.5 py-0.5 text-[10px] font-mono font-bold text-amber-400 border border-amber-500/30 animate-pulse">
          <Clock size={11} /> Jatuh Tempo Hari Ini
        </span>
      )
    }
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-cyan-500/10 px-2.5 py-0.5 text-[10px] font-mono font-bold text-cyan-400 border border-cyan-500/20">
        <Clock size={11} /> Sisa {diffDays} Hari Lagi
      </span>
    )
  }

  return (
    <div className="space-y-4 animate-fade-in text-[#F5F5F7]">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg sm:text-xl font-bold font-display text-[#F5F5F7]">
            Serah Terima &amp; Monitoring Sewa Aktif
          </h2>
          <p className="text-[11px] text-[#9DA1AD]">
            Pengesahan BAST digital, pelacakan KM/BBM awal, dan kontrol pengembalian unit.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-xl border border-white/10 bg-[#141416] px-3 py-1.5 text-xs font-mono text-[#9DA1AD]">
            Menampilkan: <strong className="text-white">{filteredRentals.length}</strong> dari {rentals.length} Kontrak
          </span>
        </div>
      </div>

      {/* KPI Telemetry Cards (Compact High-Density Strip) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
        {/* Card 1: Sewa Aktif */}
        <div className="flex items-center justify-between p-3 rounded-xl border border-white/10 bg-[#141416]">
          <div>
            <span className="text-[10px] font-mono uppercase text-[#9DA1AD] block">
              Armada di Jalan
            </span>
            <span className="text-lg font-black font-display text-white">
              {metrics.active}
              <span className="text-[10px] font-mono font-normal text-[#9DA1AD] ml-1">Kontrak</span>
            </span>
          </div>
          <div className="h-8 w-8 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
            <CarFront size={16} />
          </div>
        </div>

        {/* Card 2: Siap Serah Terima */}
        <div className="flex items-center justify-between p-3 rounded-xl border border-cyan-500/20 bg-cyan-950/20">
          <div>
            <span className="text-[10px] font-mono uppercase text-cyan-400 block">
              Siap Handover
            </span>
            <span className="text-lg font-black font-display text-cyan-300">
              {metrics.ready}
              <span className="text-[10px] font-mono font-normal text-cyan-500 ml-1">Antrean</span>
            </span>
          </div>
          <div className="h-8 w-8 rounded-lg bg-cyan-500/20 text-cyan-400 flex items-center justify-center">
            <KeyRound size={16} />
          </div>
        </div>

        {/* Card 3: Jatuh Tempo Hari Ini */}
        <div className="flex items-center justify-between p-3 rounded-xl border border-amber-500/20 bg-[#141416]">
          <div>
            <span className="text-[10px] font-mono uppercase text-amber-400 block">
              Kembali Hari Ini
            </span>
            <span className="text-lg font-black font-display text-amber-400">
              {metrics.dueToday}
              <span className="text-[10px] font-mono font-normal text-[#9DA1AD] ml-1">Unit</span>
            </span>
          </div>
          <div className="h-8 w-8 rounded-lg bg-amber-500/10 text-amber-400 flex items-center justify-center">
            <Clock size={16} />
          </div>
        </div>

        {/* Card 4: Keterlambatan Overdue */}
        <div className="flex items-center justify-between p-3 rounded-xl border border-rose-500/20 bg-[#141416]">
          <div>
            <span className="text-[10px] font-mono uppercase text-rose-400 block">
              Terlambat / Overdue
            </span>
            <span className="text-lg font-black font-display text-rose-400">
              {metrics.overdue}
              <span className="text-[10px] font-mono font-normal text-[#9DA1AD] ml-1">Unit</span>
            </span>
          </div>
          <div className="h-8 w-8 rounded-lg bg-rose-500/10 text-rose-400 flex items-center justify-center">
            <AlertTriangle size={16} />
          </div>
        </div>
      </div>

      {/* Filter & Search Toolbar (Compact) */}
      <div className="flex flex-col lg:flex-row gap-2.5 items-stretch lg:items-center justify-between p-2.5 rounded-xl border border-white/10 bg-[#141416]">
        {/* Quick Search */}
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-2.5 text-[#9DA1AD]" />
          <input
            type="text"
            placeholder="Cari no booking #KK, nama penyewa, atau nomor polisi..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-lg border border-white/10 bg-[#0B0C0E] py-1.5 pl-9 pr-3 text-xs font-mono text-white placeholder-zinc-500 focus:border-cyan-500 focus:outline-none"
          />
        </div>

        {/* Segmented Filter Buttons */}
        <div className="flex flex-wrap gap-1">
          {[
            { id: 'all', label: 'Semua' },
            { id: 'approved', label: 'Siap Handover' },
            { id: 'active', label: 'Sewa Aktif' },
            { id: 'due_today', label: 'Jatuh Tempo Hari Ini' },
            { id: 'overdue', label: 'Overdue' },
            { id: 'completed', label: 'Selesai' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilterTab(tab.id)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold transition ${
                filterTab === tab.id
                  ? 'bg-cyan-600 text-white shadow-sm'
                  : 'bg-[#0B0C0E] border border-white/5 text-[#9DA1AD] hover:border-white/15 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Daftar Kontrak Transaksi */}
      <div className="space-y-3">
        {visibleRentals.map((rental) => {
          const { verifiedPaid, balanceDue, isFullySettled, hasPendingSettlement, isSettlementRejected } =
            getRentalFinancialMetrics(rental)

          const cardBorderClass =
            rental.status === 'approved'
              ? isFullySettled
                ? 'border-cyan-500/40 hover:border-cyan-500/60 bg-gradient-to-b from-[#141416] to-[#0a181c]'
                : hasPendingSettlement
                ? 'border-amber-500/35 hover:border-amber-500/50 bg-gradient-to-b from-[#141416] to-[#1a140a]'
                : isSettlementRejected
                ? 'border-rose-500/30 hover:border-rose-500/50 bg-[#141416]'
                : 'border-sky-500/30 hover:border-sky-500/50 bg-gradient-to-b from-[#141416] to-[#0a141c]'
              : 'border-white/10 hover:border-white/20'

          return (
            <div
              key={rental.id}
              className={`rounded-2xl border bg-[#141416] p-4 sm:p-5 shadow-lg transition ${cardBorderClass}`}
            >
              {/* Header Kontrak */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 border-b border-white/10 pb-3">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm sm:text-base font-black font-display text-[#F5F5F7]">
                      #{rental.booking_code}
                    </span>

                    {/* Operational & Financial Clearance Status Badges */}
                    {rental.status === 'active' && (
                      <span className="rounded-full px-2.5 py-0.5 text-[9.5px] font-mono uppercase font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 inline-flex items-center gap-1.5">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                        SEDANG AKTIF
                      </span>
                    )}

                    {rental.status === 'approved' && isFullySettled && (
                      <span className="rounded-full px-2.5 py-0.5 text-[9.5px] font-mono uppercase font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm shadow-cyan-950 inline-flex items-center gap-1.5">
                        <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 animate-pulse" />
                        LUNAS — SIAP HANDOVER
                      </span>
                    )}

                    {rental.status === 'approved' && !isFullySettled && hasPendingSettlement && (
                      <span className="rounded-full px-2.5 py-0.5 text-[9.5px] font-mono uppercase font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40 inline-flex items-center gap-1.5">
                        <Clock3 size={11} className="text-amber-400 animate-spin" />
                        PELUNASAN MENUNGGU VERIFIKASI
                      </span>
                    )}

                    {rental.status === 'approved' && !isFullySettled && isSettlementRejected && (
                      <span className="rounded-full px-2.5 py-0.5 text-[9.5px] font-mono uppercase font-bold bg-rose-500/20 text-[#FF647C] border border-rose-500/30 inline-flex items-center gap-1.5">
                        <AlertCircle size={11} />
                        PELUNASAN DITOLAK
                      </span>
                    )}

                    {rental.status === 'approved' && !isFullySettled && !hasPendingSettlement && !isSettlementRejected && (
                      <span className="rounded-full px-2.5 py-0.5 text-[9.5px] font-mono uppercase font-bold bg-sky-500/20 text-sky-300 border border-sky-500/40 inline-flex items-center gap-1.5">
                        <span className="h-1.5 w-1.5 rounded-full bg-sky-400" />
                        TERKUNCI DP 30% (SISA 70%)
                      </span>
                    )}

                    {rental.status === 'completed' && (
                      <span className="rounded-full px-2.5 py-0.5 text-[9.5px] font-mono uppercase font-bold bg-purple-500/20 text-purple-400 border border-purple-500/30">
                        SELESAI
                      </span>
                    )}

                    {rental.status === 'pending' && (
                      <span className="rounded-full px-2.5 py-0.5 text-[9.5px] font-mono uppercase font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30">
                        MENUNGGU DP
                      </span>
                    )}

                    {!['active', 'approved', 'completed', 'pending'].includes(rental.status) && (
                      <span className="rounded-full px-2 py-0.5 text-[9.5px] font-mono uppercase font-bold bg-neutral-800 text-neutral-400">
                        {rental.status}
                      </span>
                    )}
                  </div>

                  {/* Info Penyewa & Hotline */}
                  <div className="mt-0.5 flex items-center gap-2.5 text-xs text-[#9DA1AD] flex-wrap">
                    <span>
                      Penyewa: <strong className="text-[#F5F5F7]">{rental.user?.name}</strong> • NIK: {rental.user?.id_card_number || '-'}
                    </span>
                    {rental.user?.phone && (
                      <a
                        href={formatWaUrl(
                          rental.user.phone,
                          `Halo Kak ${rental.user.name}, ini dari tim dispatch KendaraKu Bali Atelier mengenai reservasi #${rental.booking_code}.`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-mono text-emerald-400 hover:text-emerald-300 transition"
                      >
                        <Phone size={11} /> WhatsApp
                      </a>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <span className="block text-[9.5px] font-mono uppercase text-[#9DA1AD]">Nilai Kontrak</span>
                    <span className="font-telemetry text-sm sm:text-base font-black text-[#F5F5F7]">
                      {formatIDR(rental.grand_total)}
                    </span>
                    {rental.status !== 'cancelled' && (
                      <span className="block text-[10px] font-mono mt-0.5">
                        {isFullySettled ? (
                          <span className="text-emerald-400 font-semibold inline-flex items-center gap-1">
                            <CheckCircle2 size={10} /> Lunas 100%
                          </span>
                        ) : balanceDue > 0 ? (
                          <span className="text-sky-300 font-medium">Sisa: {formatIDR(balanceDue)}</span>
                        ) : null}
                      </span>
                    )}
                  </div>

                  {/* Tombol Serah Terima Kunci (BAST) dengan Strict Settlement Guard */}
                  {rental.status === 'approved' && (
                    isFullySettled ? (
                      <button
                        type="button"
                        onClick={() => onOpenHandoverModal(rental)}
                        className="flex items-center gap-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 px-3.5 py-2 text-xs font-bold uppercase tracking-wider text-white shadow-md shadow-cyan-950 transition cursor-pointer"
                        title="Armada lunas 100%. Klik untuk mengisi BAST dan serah terima kunci."
                      >
                        <KeyRound size={13} /> Serah Terima Kunci (BAST)
                      </button>
                    ) : (
                      <div className="flex flex-col items-end gap-1">
                        <button
                          type="button"
                          disabled
                          aria-disabled="true"
                          className="flex items-center gap-1.5 rounded-xl bg-neutral-800/80 border border-white/10 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-neutral-400 cursor-not-allowed select-none opacity-80"
                          title={`Serah terima terkunci. Sisa tagihan belum lunas: ${formatIDR(balanceDue)}`}
                        >
                          <Lock size={12} className="text-amber-400" />
                          <span>BAST Terkunci</span>
                        </button>
                        <span className="text-[9.5px] font-mono text-amber-300/90 text-right">
                          {hasPendingSettlement
                            ? 'Verifikasi pelunasan di menu Pembayaran'
                            : `Wajib pelunasan ${formatIDR(balanceDue)}`}
                        </span>
                      </div>
                    )
                  )}
                </div>
              </div>

            {/* Rincian Unit Master-Detail */}
            <div className="mt-3">
              <span className="block text-[10px] font-mono uppercase tracking-wider text-[#9DA1AD] mb-2">
                Rincian Armada Disewa ({rental.items?.length || 0} Unit):
              </span>
              <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {rental.items?.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-white/5 bg-[#0B0C0E] p-3 font-mono text-xs space-y-2"
                  >
                    {/* Item Title & License Plate */}
                    <div className="flex items-center justify-between pb-1.5 border-b border-white/5">
                      <span className="font-bold text-[#F5F5F7] truncate">{item.vehicle?.name || 'Unit Armada'}</span>
                      <span className="rounded bg-white/5 px-2 py-0.5 text-[10px] text-[#D90429] font-bold">
                        {item.vehicle?.license_plate}
                      </span>
                    </div>

                    {/* Schedule & Timing Info */}
                    <div className="space-y-0.5 text-[10.5px] text-[#9DA1AD]">
                      <div className="flex justify-between items-center">
                        <span>Jadwal:</span>
                        <span className="text-[#F5F5F7] font-semibold">{item.start_date} s/d {item.end_date}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span>Durasi:</span>
                        <span className="text-[#F5F5F7]">{item.total_days} Hari • {formatIDR(item.subtotal)}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span>Status Fisik:</span>
                        <span className={`font-bold uppercase ${item.status === 'returned' ? 'text-purple-400' : item.status === 'active' ? 'text-emerald-400' : 'text-cyan-400'}`}>
                          {item.status}
                        </span>
                      </div>
                    </div>

                    {/* Schedule Countdown Badge */}
                    {getScheduleBadge(item.end_date, item.status, rental.status)}

                    {/* Berita Acara Serah Terima (BAST Info Pill jika sudah diserahkan) */}
                    {item.handover && (
                      <div className="p-2 rounded-lg border border-cyan-500/20 bg-cyan-950/20 space-y-1 text-[10px]">
                        <div className="flex items-center justify-between text-cyan-300 font-bold">
                          <span className="flex items-center gap-1">
                            <FileCheck2 size={11} /> BAST Serah Terima
                          </span>
                          <span>{item.handover.initial_mileage?.toLocaleString('id-ID')} KM</span>
                        </div>
                        <div className="flex justify-between text-[#9DA1AD]">
                          <span>BBM: <strong className="text-white">{item.handover.initial_fuel_level}</strong></span>
                          <span>STNK: <strong className="text-emerald-400">{item.handover.stnk_verified ? 'OK' : '—'}</strong></span>
                        </div>
                        <div className="truncate text-[9.5px] text-[#9DA1AD]">
                          Titik: {item.handover.handover_location}
                        </div>
                        {item.handover.handover_photo_url && (
                          <a
                            href={resolveStorageUrl(item.handover.handover_photo_url)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[9.5px] text-cyan-400 hover:underline pt-0.5"
                          >
                            <ExternalLink size={9} /> Buka Foto BAST
                          </a>
                        )}
                      </div>
                    )}

                    {/* Tombol Return Khusus Item Jika Transaksi Sedang Aktif */}
                    {rental.status === 'active' && item.status !== 'returned' && (
                      <button
                        onClick={() => onOpenReturnModal(item)}
                        className="w-full flex items-center justify-center gap-1 rounded-lg border border-white/10 bg-white/5 py-1.5 text-[10.5px] font-bold text-[#F5F5F7] hover:bg-white/10 hover:border-[#D90429] transition"
                      >
                        <RotateCcw size={11} /> Proses Pengembalian Unit Ini
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
          )
        })}

        {filteredRentals.length === 0 && (
          <div className="rounded-2xl border border-dashed border-white/10 p-10 text-center text-xs text-[#9DA1AD]">
            Tidak ada transaksi sewa yang sesuai dengan filter atau kata kunci pencarian.
          </div>
        )}
      </div>

      {/* Strip Kontrol Paginasi 10-Item Progressive Load More */}
      {sortedRentals.length > 0 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 text-xs font-mono text-[#9DA1AD]">
          <span>
            Menampilkan <strong className="text-[#F5F5F7]">{Math.min(visibleCount, sortedRentals.length)}</strong> dari <strong className="text-[#F5F5F7]">{sortedRentals.length}</strong> kontrak sewa
          </span>

          {visibleCount < sortedRentals.length && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + 10)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white font-bold transition shadow-sm hover:border-cyan-500/40 cursor-pointer"
              >
                <ChevronDown size={14} className="text-cyan-400" />
                <span>Muat 10 Kontrak Selanjutnya</span>
              </button>
              <button
                type="button"
                onClick={() => setVisibleCount(sortedRentals.length)}
                className="px-3 py-2 rounded-xl bg-white/[0.02] hover:bg-white/5 border border-white/5 text-[#9DA1AD] hover:text-white transition cursor-pointer"
              >
                Tampilkan Semua ({sortedRentals.length})
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
