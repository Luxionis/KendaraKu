import React, { useState, useMemo } from 'react'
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
} from 'lucide-react'
import { formatIDR, formatWaUrl, resolveStorageUrl } from '../adminUtils'

export default function AdminRentalsView({
  rentals = [],
  onOpenHandoverModal,
  onOpenReturnModal,
}) {
  const [searchQuery, setSearchQuery] = useState('')
  const [filterTab, setFilterTab] = useState('all')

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
        ready++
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
        {filteredRentals.map((rental) => (
          <div
            key={rental.id}
            className={`rounded-2xl border bg-[#141416] p-4 sm:p-5 shadow-lg transition ${
              rental.status === 'approved'
                ? 'border-cyan-500/30 hover:border-cyan-500/50 bg-gradient-to-b from-[#141416] to-[#0e161a]'
                : 'border-white/10 hover:border-white/20'
            }`}
          >
            {/* Header Kontrak */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 border-b border-white/10 pb-3">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm sm:text-base font-black font-display text-[#F5F5F7]">
                    #{rental.booking_code}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[9.5px] font-mono uppercase font-bold ${
                      rental.status === 'active'
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                        : rental.status === 'approved'
                        ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm shadow-cyan-950'
                        : rental.status === 'completed'
                        ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30'
                        : rental.status === 'pending'
                        ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                        : 'bg-neutral-800 text-neutral-400'
                    }`}
                  >
                    {rental.status === 'approved' ? 'SIAP HANDOVER' : rental.status}
                  </span>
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
                </div>

                {/* Tombol Serah Terima Kunci (Memicu Modal BAST) */}
                {rental.status === 'approved' && (
                  <button
                    onClick={() => onOpenHandoverModal(rental)}
                    className="flex items-center gap-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 px-3.5 py-2 text-xs font-bold uppercase tracking-wider text-white shadow-md shadow-cyan-950 transition"
                  >
                    <KeyRound size={13} /> Serah Terima Kunci (BAST)
                  </button>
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
        ))}

        {filteredRentals.length === 0 && (
          <div className="rounded-2xl border border-dashed border-white/10 p-10 text-center text-xs text-[#9DA1AD]">
            Tidak ada transaksi sewa yang sesuai dengan filter atau kata kunci pencarian.
          </div>
        )}
      </div>
    </div>
  )
}
