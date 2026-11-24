/**
 * =============================================================================
 * VIEW 3: DASHBOARD OVERVIEW (DEFAULT VIEW)
 * =============================================================================
 * Active vehicle cockpit stage, dynamic interactive mini calendar,
 * and recent reservation log preview.
 * Strictly adheres to DESIGN.md and AGENTS.md (Dark Luxury Obsidian).
 * =============================================================================
 */

import { useState, useMemo, useEffect } from 'react'
import {
  CarFront,
  ChevronLeft,
  ChevronRight,
  Clock3,
  ExternalLink,
  ArrowRight,
  Loader2,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react'
import { formatIDR } from '../customerUtils'

export default function DashboardOverviewView({
  user,
  isBackendConnected = true,
  isLoadingRentals = false,
  reservations = [],
  kycStatus = 'unverified',
  onNavigateNav,
  onSelectReservation,
  onKycGateTrigger,
  showToast,
}) {
  const [selectedVehicle, setSelectedVehicle] = useState(null)
  const [calendarMonth, setCalendarMonth] = useState(() => new Date().getMonth())
  const [calendarYear, setCalendarYear] = useState(() => new Date().getFullYear())

  // Helper konversi tanggal aman zona waktu lokal (menghindari offset UTC pada string YYYY-MM-DD)
  const toLocalDate = (dateVal) => {
    if (!dateVal) return null
    if (typeof dateVal === 'string' && /^\d{4}-\d{2}-\d{2}/.test(dateVal)) {
      const [y, m, d] = dateVal.slice(0, 10).split('-').map(Number)
      return new Date(y, m - 1, d, 0, 0, 0, 0)
    }
    const dt = new Date(dateVal)
    if (isNaN(dt.getTime())) return null
    return new Date(dt.getFullYear(), dt.getMonth(), dt.getDate(), 0, 0, 0, 0)
  }

  // Koleksi armada yang statusnya sedang 'berlangsung' disewa atau disetujui (Active / Approved Rented Fleet)
  const activeVehicles = useMemo(() => {
    return reservations.filter(
      (item) =>
        item.status === 'berlangsung' ||
        item.rawStatus === 'active' ||
        item.rawStatus === 'approved' ||
        item.rawStatus === 'booked',
    )
  }, [reservations])

  // Set default selected vehicle saat data reservations dimuat
  useEffect(() => {
    if (activeVehicles.length > 0) {
      setSelectedVehicle((prev) => {
        if (prev && activeVehicles.some((v) => v.id === prev.id)) return prev
        return activeVehicles[0]
      })
    } else if (reservations.length > 0) {
      setSelectedVehicle((prev) => {
        if (prev && reservations.some((v) => v.id === prev.id)) return prev
        return reservations[0]
      })
    } else {
      setSelectedVehicle(null)
    }
  }, [activeVehicles, reservations])

  // Index posisi armada aktif terpilih di carousel panggung
  const activeVehicleIndex = useMemo(() => {
    if (!selectedVehicle || activeVehicles.length === 0) return 0
    const idx = activeVehicles.findIndex((v) => v.id === selectedVehicle.id)
    return idx >= 0 ? idx : 0
  }, [activeVehicles, selectedVehicle])

  const nextCar = () => {
    if (activeVehicles.length === 0) return
    const nextIdx = (activeVehicleIndex + 1) % activeVehicles.length
    const nextVeh = activeVehicles[nextIdx]
    setSelectedVehicle(nextVeh)
    if (nextVeh.startDate) {
      const d = toLocalDate(nextVeh.startDate)
      if (d) {
        setCalendarMonth(d.getMonth())
        setCalendarYear(d.getFullYear())
      }
    }
    showToast?.(`Menampilkan armada aktif: ${nextVeh.unitTitle}`)
  }

  const prevCar = () => {
    if (activeVehicles.length === 0) return
    const prevIdx = (activeVehicleIndex - 1 + activeVehicles.length) % activeVehicles.length
    const prevVeh = activeVehicles[prevIdx]
    setSelectedVehicle(prevVeh)
    if (prevVeh.startDate) {
      const d = toLocalDate(prevVeh.startDate)
      if (d) {
        setCalendarMonth(d.getMonth())
        setCalendarYear(d.getFullYear())
      }
    }
    showToast?.(`Menampilkan armada aktif: ${prevVeh.unitTitle}`)
  }

  // Matriks Hari Kalender Dinamis
  const currentMonthData = useMemo(() => {
    const monthDate = new Date(calendarYear, calendarMonth, 1)
    const monthName = new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric' }).format(
      monthDate,
    )

    const firstDayOfWeek = monthDate.getDay()
    const startOffset = (firstDayOfWeek + 6) % 7
    const totalDays = new Date(calendarYear, calendarMonth + 1, 0).getDate()

    const dayBookingsMap = {}
    const selectedDays = []

    // Seluruh reservasi valid yang tidak dibatalkan
    const validBookings = reservations.filter((r) => r.rawStatus !== 'cancelled')

    validBookings.forEach((r) => {
      const start = toLocalDate(r.startDate)
      const end = toLocalDate(r.endDate)
      if (!start || !end) return

      for (let day = 1; day <= totalDays; day++) {
        const checkDay = new Date(calendarYear, calendarMonth, day, 0, 0, 0, 0)
        const checkTime = checkDay.getTime()

        if (checkTime >= start.getTime() && checkTime <= end.getTime()) {
          if (!dayBookingsMap[day]) dayBookingsMap[day] = []
          dayBookingsMap[day].push(r)

          if (selectedVehicle && r.id === selectedVehicle.id) {
            selectedDays.push(day)
          }
        }
      }
    })

    // Fallback: pastikan tanggal armada terpilih selalu tersorot jika berada di bulan ini
    if (selectedVehicle && selectedDays.length === 0) {
      const selStart = toLocalDate(selectedVehicle.startDate)
      const selEnd = toLocalDate(selectedVehicle.endDate)
      if (selStart && selEnd) {
        for (let day = 1; day <= totalDays; day++) {
          const checkDay = new Date(calendarYear, calendarMonth, day, 0, 0, 0, 0)
          const checkTime = checkDay.getTime()
          if (checkTime >= selStart.getTime() && checkTime <= selEnd.getTime()) {
            selectedDays.push(day)
          }
        }
      }
    }

    return {
      name: monthName.charAt(0).toUpperCase() + monthName.slice(1),
      startOffset,
      totalDays,
      dayBookingsMap,
      selectedDays,
      validBookingsCount: validBookings.length,
    }
  }, [calendarYear, calendarMonth, reservations, selectedVehicle])

  const prevMonth = () => {
    setCalendarMonth((prev) => {
      if (prev === 0) {
        setCalendarYear((y) => y - 1)
        return 11
      }
      return prev - 1
    })
  }

  const nextMonth = () => {
    setCalendarMonth((prev) => {
      if (prev === 11) {
        setCalendarYear((y) => y + 1)
        return 0
      }
      return prev + 1
    })
  }

  return (
    <>
      {/* Editorial Welcome Banner */}
      <section
        aria-label="Welcome Banner"
        className="flex flex-col sm:flex-row sm:items-end justify-between gap-4"
      >
        <div>
          <h1 className="text-4xl sm:text-5xl font-bold font-display text-[#F5F5F7] tracking-tight">
            Halo, {user?.name || 'Customer'}
          </h1>
          <p className="text-xs text-[#9DA1AD] mt-1 font-sans">
            {isBackendConnected
              ? 'Data riwayat Anda, tersinkronisasi langsung dengan sistem reservasi KendaraKu.'
              : 'Dashboard Pengelolaan Armada KendaraKu khusus untuk Anda.'}
          </p>
        </div>
      </section>

      {/* Active Vehicle Cockpit & Mini Calendar (Bento Grid) */}
      <section
        id="cockpit-telemetry-section"
        role="region"
        aria-label="Active Vehicle Cockpit & Mini Calendar"
        className="grid grid-cols-1 lg:grid-cols-12 gap-6"
      >
        {/* Left Column: Active Vehicle Cockpit Stage */}
        {isLoadingRentals ? (
          <div className="lg:col-span-8 bg-[#141416] border border-white/[0.08] rounded-2xl p-8 min-h-[360px] flex flex-col items-center justify-center text-center">
            <Loader2 size={32} className="animate-spin text-[#D90429] mb-3" />
            <span className="font-mono text-xs text-[#9DA1AD]">
              Memuat data reservasi armada...
            </span>
          </div>
        ) : selectedVehicle ? (
          <div className="lg:col-span-8 bg-[#141416] border border-white/[0.08] rounded-2xl p-6 relative overflow-hidden flex flex-col justify-between group hover:border-white/[0.12] transition-all duration-300">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-20 -right-20 w-80 h-80 bg-[radial-gradient(circle,rgba(217,4,41,0.14),transparent_70%)]"
            />

            <div className="relative z-10">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold font-display text-[#F5F5F7] tracking-tight">
                    {selectedVehicle.unitTitle}
                  </h2>
                  <div className="flex items-center gap-2 mt-1 font-mono text-[11px] text-[#9DA1AD]">
                    <span className="text-[#F5F5F7] font-semibold">{selectedVehicle.telemetryPlate}</span>
                    <span>•</span>
                    <span>{selectedVehicle.categoryName || 'Kelas Eksklusif'}</span>
                    <span>•</span>
                    <span>{selectedVehicle.duration}</span>
                  </div>
                </div>

                <div className="flex flex-col items-end gap-1.5">
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-mono font-bold ${
                      selectedVehicle.statusTheme === 'emerald'
                        ? 'text-[#34D399] bg-[#34D399]/10 border border-[#34D399]/30'
                        : selectedVehicle.statusTheme === 'amber'
                        ? 'text-[#FBBF24] bg-[#FBBF24]/10 border border-[#FBBF24]/30'
                        : 'text-[#9DA1AD] bg-white/[0.04] border border-white/10'
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        selectedVehicle.statusTheme === 'emerald'
                          ? 'bg-[#34D399] animate-pulse'
                          : selectedVehicle.statusTheme === 'amber'
                          ? 'bg-[#FBBF24]'
                          : 'bg-[#9DA1AD]'
                      }`}
                    />
                    {selectedVehicle.statusLabel}
                  </span>

                  {/* Dual Badge Kejelasan Finansial: DP vs Settlement */}
                  {selectedVehicle.isFullyPaid ? (
                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-0.5 text-[9.5px] font-mono font-bold text-emerald-400">
                      <CheckCircle2 size={11} className="text-emerald-400" />
                      LUNAS (SETTLEMENT 100%)
                    </span>
                  ) : selectedVehicle.paymentClearance === 'settlement_pending' ? (
                    <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 text-[9.5px] font-mono font-bold text-amber-300 animate-pulse">
                      <Clock3 size={11} />
                      PELUNASAN MENUNGGU VERIFIKASI
                    </span>
                  ) : selectedVehicle.paymentClearance === 'settlement_rejected' ? (
                    <span className="inline-flex items-center gap-1 rounded-full border border-[#D90429]/30 bg-[#D90429]/10 px-2.5 py-0.5 text-[9.5px] font-mono font-bold text-[#FF647C]">
                      <AlertCircle size={11} />
                      PELUNASAN DITOLAK
                    </span>
                  ) : selectedVehicle.paymentClearance === 'dp_verified' ? (
                    <span className="inline-flex items-center gap-1 rounded-full border border-sky-500/30 bg-sky-500/10 px-2.5 py-0.5 text-[9.5px] font-mono font-bold text-sky-400">
                      TERKUNCI DP 30% {selectedVehicle.balanceDue > 0 ? `(Sisa: ${formatIDR(selectedVehicle.balanceDue)})` : ''}
                    </span>
                  ) : selectedVehicle.dpPaymentStatus === 'rejected' ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D90429]/30 bg-[#D90429]/10 px-2.5 py-1 text-[10px] font-mono font-bold text-[#FF647C]">
                      <AlertCircle size={12} />
                      BUKTI DP DITOLAK
                    </span>
                  ) : selectedVehicle.dpPaymentStatus === 'pending' ? (
                    <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[9.5px] font-mono text-amber-300">
                      DP MENUNGGU VERIFIKASI
                    </span>
                  ) : null}
                </div>
              </div>
            </div>

            {/* Vehicle Stage Visual with Revolving Controls */}
            <div className="relative my-5 rounded-xl overflow-hidden border border-white/[0.06] bg-[#0B0C0E]/60 aspect-[16/7] sm:aspect-[21/8] flex items-center justify-center group/stage">
              {activeVehicles.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={prevCar}
                    aria-label="Armada aktif sebelumnya"
                    title="Armada aktif sebelumnya"
                    className="absolute left-2.5 sm:left-4 z-30 top-1/2 -translate-y-1/2 grid h-9 w-9 sm:h-10 sm:w-10 place-items-center rounded-full border border-white/20 bg-black/60 text-white backdrop-blur-xl shadow-lg transition-all duration-300 hover:border-white/40 hover:bg-[#D90429] hover:scale-105 active:scale-95 group focus-visible:outline-none cursor-pointer"
                  >
                    <ChevronLeft
                      size={18}
                      className="transition-transform duration-200 group-hover:-translate-x-0.5"
                    />
                  </button>

                  <button
                    type="button"
                    onClick={nextCar}
                    aria-label="Armada aktif berikutnya"
                    title="Armada aktif berikutnya"
                    className="absolute right-2.5 sm:right-4 z-30 top-1/2 -translate-y-1/2 grid h-9 w-9 sm:h-10 sm:w-10 place-items-center rounded-full border border-white/20 bg-black/60 text-white backdrop-blur-xl shadow-lg transition-all duration-300 hover:border-white/40 hover:bg-[#D90429] hover:scale-105 active:scale-95 group focus-visible:outline-none cursor-pointer"
                  >
                    <ChevronRight
                      size={18}
                      className="transition-transform duration-200 group-hover:translate-x-0.5"
                    />
                  </button>
                </>
              )}

              <img
                key={selectedVehicle.id}
                src={selectedVehicle.image}
                alt={selectedVehicle.unitTitle}
                className="w-full h-full object-cover object-center filter brightness-95 contrast-105 transition-all duration-500 group-hover:scale-[1.02]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#141416] via-transparent to-transparent opacity-80 pointer-events-none" />
            </div>

            {/* Card Footer */}
            <div className="pt-3.5 border-t border-white/[0.08] flex items-center justify-between text-xs font-mono text-[#9DA1AD]">
              <div className="flex items-center gap-2">
                <Clock3 size={13} className="text-[#D90429]" />
                <span>{selectedVehicle.countdownNotice}</span>
              </div>
              <button
                type="button"
                onClick={() => onSelectReservation(selectedVehicle)}
                className="text-[#D90429] hover:underline flex items-center gap-1 font-mono text-[11px] cursor-pointer"
              >
                <span>Lihat Lebih Lengkap</span>
                <ExternalLink size={12} />
              </button> 
            </div>
          </div>
        ) : (
          /* Zero-Slop Empty State */
          <div className="lg:col-span-8 bg-[#141416] border border-white/[0.08] rounded-2xl p-8 sm:p-12 relative overflow-hidden flex flex-col items-center justify-center text-center">
            <div className="h-16 w-16 rounded-full bg-white/[0.04] border border-white/10 grid place-items-center mb-4 text-[#D90429]">
              <CarFront size={28} />
            </div>
            <span className="text-[10px] font-mono tracking-widest uppercase text-[#D90429] font-bold">
              STATUS ARMADA AKTIF
            </span>
            <h3 className="text-xl sm:text-2xl font-bold font-display text-[#F5F5F7] mt-1">
              Belum Ada Armada yang Sedang Disewa
            </h3>
            <p className="mt-2 text-xs sm:text-sm text-[#9DA1AD] max-w-md leading-relaxed font-sans">
              Seluruh koleksi hypercar, sports car, dan executive sedan kami siap mengiringi perjalanan eksklusif Anda di Pulau Dewata.
            </p>
            <button
              type="button"
              onClick={() => {
                if (kycStatus !== 'verified') {
                  onKycGateTrigger?.()
                  return
                }
                onNavigateNav('fleet')
                window.scrollTo({ top: 0, behavior: 'smooth' })
              }}
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#D90429] px-6 py-2.5 font-mono text-xs font-bold text-white shadow-[0_0_16px_rgba(217,4,41,0.4)] transition hover:bg-[#b00320] active:scale-95 cursor-pointer"
            >
              <span>Jelajahi Koleksi Eksklusif</span>
              <ArrowRight size={14} />
            </button>
          </div>
        )}

        {/* Right Column: Mini Calendar */}
        <div className="lg:col-span-4 w-full bg-[#141416] border border-white/[0.08] rounded-2xl p-6 flex flex-col justify-between hover:border-white/[0.12] transition-all duration-300">
          <div className="flex items-center justify-between pb-4 border-b border-white/[0.08]">
            <h3 className="font-display font-bold text-base text-[#F5F5F7] tracking-tight">
              {currentMonthData.name}
            </h3>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={prevMonth}
                title="Bulan Sebelumnya"
                aria-label="Bulan Sebelumnya"
                className="p-1.5 rounded-lg border border-white/[0.08] text-[#9DA1AD] hover:text-[#F5F5F7] hover:bg-white/[0.04] transition-all cursor-pointer"
              >
                <ChevronLeft size={15} />
              </button>
              <button
                type="button"
                onClick={nextMonth}
                title="Bulan Berikutnya"
                aria-label="Bulan Berikutnya"
                className="p-1.5 rounded-lg border border-white/[0.08] text-[#9DA1AD] hover:text-[#F5F5F7] hover:bg-white/[0.04] transition-all cursor-pointer"
              >
                <ChevronRight size={15} />
              </button>
            </div>
          </div>

          <div className="my-4">
            <div className="grid grid-cols-7 text-center font-mono text-[11px] text-[#636773] font-semibold mb-2.5">
              <span>Sen</span>
              <span>Sel</span>
              <span>Rab</span>
              <span>Kam</span>
              <span>Jum</span>
              <span>Sab</span>
              <span>Min</span>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center font-mono text-xs">
              {Array.from({ length: currentMonthData.startOffset }).map((_, idx) => (
                <div key={`empty-${idx}`} className="h-8 flex items-center justify-center text-white/10">
                  -
                </div>
              ))}

              {Array.from({ length: currentMonthData.totalDays }).map((_, idx) => {
                const dayNum = idx + 1
                const isSelected = currentMonthData.selectedDays.includes(dayNum)
                const otherBookings = currentMonthData.dayBookingsMap[dayNum] || []
                const hasBooking = isSelected || otherBookings.length > 0
                const tooltipText = isSelected
                  ? `Armada Terpilih: ${selectedVehicle?.unitTitle} (${selectedVehicle?.telemetryPlate})`
                  : otherBookings.length > 0
                  ? `Reservasi: ${otherBookings.map((b) => `${b.unitTitle} [${b.code}]`).join(', ')}`
                  : undefined

                return (
                  <div
                    key={`day-${dayNum}`}
                    title={tooltipText}
                    onClick={() => {
                      if (otherBookings.length > 0) {
                        setSelectedVehicle(otherBookings[0])
                        showToast?.(`Beralih ke armada: ${otherBookings[0].unitTitle}`)
                      }
                    }}
                    className={`h-8 flex items-center justify-center rounded-lg transition-all ${
                      isSelected
                        ? 'bg-[#D90429] text-white font-bold shadow-[0_0_10px_rgba(217,4,41,0.5)] cursor-pointer'
                        : hasBooking
                        ? 'bg-white/10 text-white font-bold border border-white/20 hover:border-[#D90429] cursor-pointer'
                        : 'text-[#9DA1AD] hover:text-[#F5F5F7] hover:bg-white/[0.04]'
                    }`}
                  >
                    {dayNum}
                  </div>
                )
              })}
            </div>
          </div>

          <div className="pt-4 border-t border-white/[0.08] space-y-2">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-[#9DA1AD] flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#D90429] shadow-[0_0_6px_rgba(217,4,41,0.6)]" />
                Armada Terpilih
              </span>
              <span className="text-[#F5F5F7] font-semibold truncate max-w-[170px]" title={selectedVehicle?.unitTitle}>
                {selectedVehicle?.unitTitle
                  ? `${selectedVehicle.unitTitle} (${selectedVehicle.rentalPeriod})`
                  : 'Tidak Ada Jadwal'}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-[#9DA1AD] flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-white/40" />
                Total Jadwal Terdaftar
              </span>
              <span className="text-[#9DA1AD]">
                {currentMonthData.validBookingsCount} Jadwal Terdaftar
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Compact Reservation Ledger Section at bottom of Overview */}
      <section
        id="reservation-ledger-preview"
        role="region"
        aria-label="Reservation Ledger Preview"
        className="space-y-4 pt-2"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
          <div>
            <h2 className="text-xl font-bold font-display text-[#F5F5F7] tracking-tight">
              Log Reservasi &amp; Riwayat Anda
            </h2>
            <p className="text-xs text-[#9DA1AD] mt-1 font-sans">
              Seluruh rincian pengalaman dan status sewa armada Anda bersama KendaraKu.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                onNavigateNav('ledger')
                window.scrollTo({ top: 0, behavior: 'smooth' })
              }}
              className="text-xs font-mono font-bold text-[#D90429] hover:underline cursor-pointer"
            >
              Lihat Seluruh Reservasi &rarr;
            </button>
          </div>
        </div>

        <div className="overflow-x-auto w-full bg-[#141416] rounded-2xl border border-white/[0.08]">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/[0.08] text-[10px] font-mono uppercase tracking-wider text-[#636773]">
                <th scope="col" className="py-3.5 px-6 font-semibold">
                  ARMADA
                </th>
                <th scope="col" className="py-3.5 px-6 font-semibold">
                  DURASI SEWA
                </th>
                <th scope="col" className="py-3.5 px-6 font-semibold">
                  STATUS TRANSAKSI
                </th>
                <th scope="col" className="py-3.5 px-6 font-semibold">
                  KETERANGAN
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-white/[0.04] text-xs font-sans">
              {reservations.length > 0 ? (
                reservations.slice(0, 5).map((row) => {
                  const isSelected = selectedVehicle?.id === row.id

                  return (
                    <tr
                      key={row.id}
                      onClick={() => {
                        setSelectedVehicle(row)
                        if (row.startDate) {
                          const d = toLocalDate(row.startDate)
                          if (d) {
                            setCalendarMonth(d.getMonth())
                            setCalendarYear(d.getFullYear())
                          }
                        }
                        showToast?.(`Menampilkan jadwal armada: ${row.unitTitle}`)
                      }}
                      className={`cursor-pointer transition-colors ${
                        isSelected ? 'bg-white/[0.03]' : 'hover:bg-white/[0.02]'
                      }`}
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
                            <span className="font-mono text-[11px] text-[#636773]">
                              {row.code}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td className="py-4 px-6 font-mono text-xs text-[#F5F5F7]">
                        <span className="font-semibold block">{row.durationDetail}</span>
                        <span className="text-[11px] text-[#9DA1AD]">{row.rentalPeriod}</span>
                      </td>

                      <td className="py-4 px-6">
                        <div className="space-y-1.5">
                          {row.statusTheme === 'emerald' && (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10.5px] font-mono font-bold text-[#34D399] bg-[#34D399]/10 border border-[#34D399]/30">
                              <span className="h-1.5 w-1.5 rounded-full bg-[#34D399]" />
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

                          {/* Sub-Badge Kejelasan Finansial: DP vs Settlement */}
                          {row.isFullyPaid ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[9.5px] font-mono font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/25">
                              <CheckCircle2 size={10} className="text-emerald-400" />
                              LUNAS (SETTLEMENT 100%)
                            </span>
                          ) : row.paymentClearance === 'settlement_pending' ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[9.5px] font-mono font-bold text-amber-300 bg-amber-500/10 border border-amber-500/25 animate-pulse">
                              <Clock3 size={10} />
                              PELUNASAN MENUNGGU VERIFIKASI
                            </span>
                          ) : row.paymentClearance === 'settlement_rejected' ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[9.5px] font-mono font-bold text-[#FF647C] bg-[#D90429]/10 border border-[#D90429]/25">
                              <AlertCircle size={10} />
                              PELUNASAN DITOLAK
                            </span>
                          ) : row.paymentClearance === 'dp_verified' ? (
                            <div className="flex flex-col gap-0.5">
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[9.5px] font-mono font-bold text-sky-400 bg-sky-500/10 border border-sky-500/25">
                                TERKUNCI DP 30%
                              </span>
                              {row.balanceDue > 0 && (
                                <span className="text-[10px] font-mono text-[#9DA1AD]">
                                  Sisa 70%: {formatIDR(row.balanceDue)}
                                </span>
                              )}
                            </div>
                          ) : row.dpPaymentStatus === 'rejected' ? (
                            <>
                              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D90429]/30 bg-[#D90429]/10 px-2.5 py-1 text-[10.5px] font-mono font-bold text-[#FF647C]">
                                <AlertCircle size={12} />
                                BUKTI DP DITOLAK
                              </span>
                              <p className="max-w-[260px] break-words text-[11px] leading-5 text-[#FF9AAA]">
                                Alasan: {row.rejectionReason || 'Alasan penolakan tidak tersedia.'}
                              </p>
                            </>
                          ) : row.dpPaymentStatus === 'pending' ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[9.5px] font-mono text-amber-300 bg-amber-500/10 border border-amber-500/20">
                              DP MENUNGGU VERIFIKASI
                            </span>
                          ) : null}
                        </div>
                      </td>

                      <td className="py-4 px-6">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs text-[#9DA1AD] font-sans truncate max-w-[200px]">
                            {row.remarks}
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation()
                              onSelectReservation(row)
                            }}
                            title="Lihat Rincian Kontrak & Invoice"
                            className="p-1 rounded text-[#636773] hover:text-[#F5F5F7] transition cursor-pointer"
                          >
                            <ExternalLink size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })
              ) : (
                <tr>
                  <td colSpan={4} className="py-12 text-center text-[#9DA1AD] font-mono text-xs">
                    Tidak ada riwayat reservasi yang sesuai dengan kriteria pencarian.
                  </td>
                </tr>
              )}
            </tbody>
          </table>

          <div className="px-6 py-4 border-t border-white/[0.08] flex items-center justify-between">
            <span className="font-mono text-xs text-[#9DA1AD]">
              Menampilkan {Math.min(reservations.length, 5)} dari {reservations.length} transaksi sewa
            </span>
            <button
              type="button"
              onClick={() => {
                onNavigateNav('ledger')
                window.scrollTo({ top: 0, behavior: 'smooth' })
              }}
              className="text-xs font-mono text-[#D90429] hover:underline cursor-pointer transition-colors"
            >
              Lihat Seluruh Rincian Transaksi &rarr;
            </button>
          </div>
        </div>
      </section>
    </>
  )
}
