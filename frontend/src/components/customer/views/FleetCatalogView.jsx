/**
 * =============================================================================
 * VIEW 1: FLEET CATALOG VIEW (TASK-05)
 * =============================================================================
 * Dynamic fleet collection view integrated with Laravel backend /api/vehicles.
 * Strictly adheres to DESIGN.md and AGENTS.md (Dark Luxury Obsidian).
 * =============================================================================
 */

import { useState, useMemo, useEffect } from 'react'
import {
  Search,
  CarFront,
  AlertCircle,
  ArrowRight,
  Plus,
  Calendar,
  CalendarCheck,
  RotateCcw,
} from 'lucide-react'
import FleetVehicleImage from '../FleetVehicleImage'
import { formatIDR, getFleetAvailabilityLabel } from '../customerUtils'
import { today, futureDate, durationInDays } from '../../cart/cartUtils'

export default function FleetCatalogView({
  fleetVehicles = [],
  fleetCategories = [],
  isLoadingFleet = false,
  fleetError = '',
  fleetCategoryError = '',
  fetchFleetCatalog,
  onSelectVehicle,
  onAddToCart,
  tripDates = { start: '', end: '' },
  onApplyTripDates,
  onClearTripDates,
}) {
  const [activeCategory, setActiveCategory] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')

  // Local state untuk kontrol input tanggal sewa
  const [localStartDate, setLocalStartDate] = useState(tripDates?.start || '')
  const [localEndDate, setLocalEndDate] = useState(tripDates?.end || '')

  useEffect(() => {
    setLocalStartDate(tripDates?.start || '')
    setLocalEndDate(tripDates?.end || '')
  }, [tripDates?.start, tripDates?.end])

  const minStartDate = useMemo(() => futureDate(1), [])
  const minEndDate = useMemo(() => {
    return localStartDate ? localStartDate : minStartDate
  }, [localStartDate, minStartDate])

  const isTripFilterActive = Boolean(tripDates?.start && tripDates?.end)
  const tripDuration = useMemo(() => {
    if (!isTripFilterActive) return 0
    return durationInDays(tripDates.start, tripDates.end)
  }, [isTripFilterActive, tripDates?.start, tripDates?.end])

  const handleApplyDates = (e) => {
    if (e && e.preventDefault) e.preventDefault()
    if (!localStartDate || !localEndDate) return
    if (onApplyTripDates) {
      onApplyTripDates({ start: localStartDate, end: localEndDate })
    }
  }

  const handleResetDates = () => {
    setLocalStartDate('')
    setLocalEndDate('')
    if (onClearTripDates) {
      onClearTripDates()
    }
  }

  const filteredFleet = useMemo(() => {
    return fleetVehicles.filter((car) => {
      const matchesCat =
        activeCategory === 'all' ||
        car.categorySlug === activeCategory ||
        car.categoryId === activeCategory

      const query = searchQuery.toLowerCase().trim()
      if (!query) return matchesCat

      const searchableFields = [
        car.name,
        car.brand,
        car.license_plate,
        car.category,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()

      return matchesCat && searchableFields.includes(query)
    })
  }, [fleetVehicles, activeCategory, searchQuery])

  return (
    <section id="katalog" className="space-y-8 animate-fade-in">
      {/* Section Title */}
      <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end border-b border-white/[0.08] pb-6">
        <div>
          <h2 className="mt-1 text-3xl font-black tracking-tight text-[#F5F5F7] font-display sm:text-5xl">
            Koleksi Eksklusif KendaraKu
          </h2>
        </div>

        <p className="max-w-md text-xs leading-6 text-[#9DA1AD] font-sans">
          Pilihan kendaraan yang beragam untuk kebutuhan Anda, hanya di KendaraKu.
        </p>
      </div>

      {/* Real-Time Trip Dates Availability Filter Bar (TASK: Shift-Left UX) */}
      <div className="rounded-2xl border border-white/[0.08] bg-[#141416] p-4 sm:p-5 shadow-lg">
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-white/10 bg-[#0B0C0E] text-[#D90429]">
              <Calendar size={18} />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#D90429]">
                  Jadwal Perjalanan
                </span>
                {isTripFilterActive && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-[9.5px] font-bold text-emerald-400">
                    <CalendarCheck size={11} />
                    {tripDuration} Hari Sewa
                  </span>
                )}
              </div>
              <h3 className="font-display text-sm sm:text-base font-bold text-[#F5F5F7]">
                Pilih Tanggal untuk Cek Ketersediaan Unit Bebas Bentrok
              </h3>
            </div>
          </div>

          <form onSubmit={handleApplyDates} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="flex items-center gap-2">
              <label className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#0B0C0E] px-3 py-2 text-xs font-mono text-[#F5F5F7] focus-within:border-[#D90429]">
                <span className="text-[10px] font-bold uppercase text-[#9DA1AD]">Ambil</span>
                <input
                  type="date"
                  aria-label="Tanggal mulai sewa kendaraan"
                  min={minStartDate}
                  value={localStartDate}
                  onChange={(e) => {
                    const newStart = e.target.value
                    setLocalStartDate(newStart)
                    if (localEndDate && localEndDate < newStart) {
                      setLocalEndDate(newStart)
                    }
                  }}
                  className="bg-transparent text-xs text-[#F5F5F7] [color-scheme:dark] focus:outline-none cursor-pointer"
                />
              </label>

              <span className="text-[#636773] text-xs font-mono">→</span>

              <label className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#0B0C0E] px-3 py-2 text-xs font-mono text-[#F5F5F7] focus-within:border-[#D90429]">
                <span className="text-[10px] font-bold uppercase text-[#9DA1AD]">Kembali</span>
                <input
                  type="date"
                  aria-label="Tanggal selesai sewa kendaraan"
                  min={minEndDate}
                  value={localEndDate}
                  onChange={(e) => setLocalEndDate(e.target.value)}
                  className="bg-transparent text-xs text-[#F5F5F7] [color-scheme:dark] focus:outline-none cursor-pointer"
                />
              </label>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="submit"
                disabled={!localStartDate || !localEndDate}
                className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 rounded-xl bg-[#D90429] px-4 py-2.5 text-xs font-mono font-bold text-white shadow-md shadow-[#D90429]/30 transition hover:bg-[#b00320] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D90429]"
              >
                <span>Cek Jadwal</span>
              </button>

              {isTripFilterActive && (
                <button
                  type="button"
                  onClick={handleResetDates}
                  title="Batalkan filter jadwal tanggal"
                  className="flex items-center justify-center gap-1 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2.5 text-xs font-mono text-[#9DA1AD] hover:border-white/20 hover:text-white transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <RotateCcw size={13} />
                  <span className="hidden sm:inline">Reset</span>
                </button>
              )}
            </div>
          </form>
        </div>

        {isTripFilterActive && (
          <div className="mt-3 pt-3 border-t border-white/5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs font-mono text-emerald-400">
            <p className="flex items-center gap-1.5 text-[11px]">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              Menampilkan armada yang bebas jadwal untuk rentang <strong>{tripDates.start}</strong> s/d <strong>{tripDates.end}</strong>.
            </p>
            <span className="text-[10px] text-[#9DA1AD]">
              Harga & ketersediaan terverifikasi otomatis dengan sistem anti-collision.
            </span>
          </div>
        )}
      </div>

      {/* Category Filter Pills & Search Input Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2 overflow-x-auto pb-2 sm:pb-0 scrollbar-none">
          {fleetCategories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveCategory(cat.slug || cat.id)}
              aria-pressed={activeCategory === (cat.slug || cat.id)}
              className={`whitespace-nowrap rounded-full px-4 py-2 font-mono text-xs font-semibold uppercase transition-all duration-200 cursor-pointer ${
                activeCategory === (cat.slug || cat.id)
                  ? 'bg-[#D90429] text-white shadow-[0_0_12px_rgba(217,4,41,0.4)]'
                  : 'border border-white/10 bg-[#141416] text-[#9DA1AD] hover:border-white/20 hover:text-white'
              } focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D90429] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B0C0E]`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        <div className="relative min-w-[240px]">
          <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#636773]" />
          <input
            type="text"
            aria-label="Cari kendaraan pada katalog armada"
            placeholder="Saring koleksi armada..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-full border border-white/10 bg-[#141416] pl-9 pr-4 py-2 text-xs text-[#F5F5F7] placeholder-[#636773] focus:border-[#D90429] focus:outline-none focus:ring-1 focus:ring-[#D90429] focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B0C0E]"
          />
        </div>
      </div>

      {fleetCategoryError && !isLoadingFleet && (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-xl border border-amber-500/20 bg-amber-500/[0.06] p-4 text-xs text-amber-200 sm:flex-row sm:items-center sm:justify-between"
        >
          <p>{fleetCategoryError}</p>
          <button
            type="button"
            onClick={fetchFleetCatalog}
            className="min-h-11 shrink-0 rounded-lg border border-amber-500/30 px-4 font-mono font-semibold text-amber-100 transition hover:bg-amber-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 cursor-pointer"
          >
            Coba Lagi
          </button>
        </div>
      )}

      {fleetError && fleetVehicles.length > 0 && !isLoadingFleet && (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-xl border border-amber-500/20 bg-amber-500/[0.06] p-4 text-xs text-amber-200 sm:flex-row sm:items-center sm:justify-between"
        >
          <p>{fleetError}</p>
          <button
            type="button"
            onClick={fetchFleetCatalog}
            className="min-h-11 shrink-0 rounded-lg border border-amber-500/30 px-4 font-mono font-semibold text-amber-100 transition hover:bg-amber-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 cursor-pointer"
          >
            Coba Lagi
          </button>
        </div>
      )}

      {/* Fleet Grid Content */}
      {isLoadingFleet ? (
        <div
          role="status"
          aria-label="Memuat katalog armada"
          className="grid grid-cols-1 gap-6 pt-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
        >
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              aria-hidden="true"
              className="h-80 animate-pulse rounded-2xl border border-white/5 bg-[#141416]"
            />
          ))}
        </div>
      ) : fleetError && fleetVehicles.length === 0 ? (
        <div
          role="alert"
          className="rounded-2xl border border-rose-500/20 bg-[#141416] p-8 text-center"
        >
          <AlertCircle size={30} aria-hidden="true" className="mx-auto mb-3 text-rose-300" />
          <h3 className="font-display text-lg font-bold text-[#F5F5F7]">
            Katalog Tidak Dapat Dimuat
          </h3>
          <p className="mx-auto mt-2 max-w-md text-xs leading-5 text-[#9DA1AD]">
            {fleetError}
          </p>
          <button
            type="button"
            onClick={fetchFleetCatalog}
            className="mt-5 min-h-11 rounded-lg bg-[#D90429] px-5 text-xs font-mono font-bold text-white transition hover:bg-[#B00320] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D90429] focus-visible:ring-offset-2 focus-visible:ring-offset-[#141416] cursor-pointer"
          >
            Coba Lagi
          </button>
        </div>
      ) : fleetVehicles.length === 0 ? (
        <div
          role="status"
          className="rounded-2xl border border-white/[0.08] bg-[#141416] px-8 py-16 text-center"
        >
          <CarFront size={32} aria-hidden="true" className="mx-auto mb-3 text-[#636773]" />
          <h3 className="font-display text-lg font-bold text-[#F5F5F7]">
            Belum Ada Kendaraan Terdaftar
          </h3>
          <p className="mx-auto mt-2 max-w-sm text-xs leading-5 text-[#9DA1AD]">
            Katalog armada belum memiliki unit untuk ditampilkan.
          </p>
        </div>
      ) : filteredFleet.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 pt-4">
          {filteredFleet.map((car) => (
            <article
              key={car.id}
              className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-[#141416] transition duration-300 hover:-translate-y-1 hover:border-[#D90429]/50 hover:shadow-2xl hover:shadow-black"
            >
              <div className="relative aspect-[16/10] overflow-hidden bg-[#0B0C0E]">
                <FleetVehicleImage
                  src={car.image_url}
                  alt={car.name}
                  imageClassName="transition duration-500 group-hover:scale-105"
                />

                <span className="absolute top-3 left-3 rounded-full bg-black/80 px-2.5 py-1 text-[10px] font-mono font-bold uppercase tracking-wider text-white backdrop-blur">
                  {car.category}
                </span>

                <span
                  className={`absolute top-3 right-3 rounded-full px-2.5 py-1 text-[10px] font-mono font-bold ${
                    isTripFilterActive
                      ? 'bg-black/90 text-emerald-400 border border-emerald-500/50 shadow-[0_0_10px_rgba(16,185,129,0.2)]'
                      : car.status === 'available'
                        ? 'bg-black/80 text-emerald-400 border border-emerald-500/30'
                        : car.status === 'rented'
                          ? 'bg-black/80 text-amber-400 border border-amber-500/30'
                          : 'bg-black/80 text-[#D0D2D8] border border-white/15'
                  }`}
                >
                  {isTripFilterActive ? '✓ BEBAS JADWAL' : getFleetAvailabilityLabel(car.status)}
                </span>
              </div>

              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <div className="flex items-center justify-between text-[10px] font-mono text-[#636773]">
                    <span>{car.license_plate || 'Pelat tidak tersedia'}</span>
                  </div>

                  <h3 className="mt-1 font-display text-base sm:text-lg font-bold tracking-tight text-[#F5F5F7] group-hover:text-[#D90429] transition-colors">
                    {car.name}
                  </h3>

                  {(car.description || !car.brand) && (
                    <p className="mt-2 text-xs text-[#9DA1AD] line-clamp-2 leading-relaxed">
                      {car.description || 'Deskripsi kendaraan belum tersedia.'}
                    </p>
                  )}
                </div>

                <div className="mt-5 pt-4 border-t border-white/[0.08] flex items-center justify-between">
                  <div>
                    <span className="text-[9.5px] font-mono uppercase text-[#636773] block">
                      Tarif Sewa
                    </span>
                    <p className="font-mono text-sm font-bold text-[#F5F5F7]">
                      {car.daily_rate !== null ? (
                        <>
                          {formatIDR(car.daily_rate)}
                          <span className="text-[10px] text-[#9DA1AD] font-normal"> / hari</span>
                        </>
                      ) : (
                        <span className="text-xs font-sans font-normal text-[#9DA1AD]">
                          Tarif belum tersedia
                        </span>
                      )}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    {onAddToCart && (
                      <button
                        type="button"
                        onClick={() => onAddToCart(car)}
                        disabled={car.status !== 'available'}
                        title={car.status === 'available' ? 'Tambah ke Keranjang Sewa' : 'Unit Tidak Tersedia'}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#D90429]/40 bg-[#D90429]/10 text-xs font-mono font-semibold text-white hover:bg-[#D90429] transition-all cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-[#D90429]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D90429]"
                      >
                        <Plus size={13} />
                        <span className="hidden sm:inline">Sewa</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => onSelectVehicle(car)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/10 bg-white/[0.03] text-xs font-mono font-semibold text-white hover:border-[#D90429] hover:bg-[#D90429] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D90429]"
                    >
                      <span>Detail</span>
                      <ArrowRight size={13} />
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="py-16 text-center rounded-2xl border border-white/[0.08] bg-[#141416] p-8">
          <CarFront size={32} className="mx-auto text-[#636773] mb-3" />
          <h3 className="text-lg font-bold text-[#F5F5F7] font-display">
            {isTripFilterActive ? 'Tidak Ada Armada Bebas di Jadwal Ini' : 'Tidak Ditemukan Unit yang Cocok'}
          </h3>
          <p className="text-xs text-[#9DA1AD] mt-1 max-w-sm mx-auto">
            {isTripFilterActive
              ? `Seluruh armada telah dibooking pelanggan lain pada rentang ${tripDates.start} s/d ${tripDates.end}. Silakan pilih rentang tanggal lain atau batalkan filter jadwal.`
              : 'Silakan ubah filter kategori atau kata kunci pencarian Anda.'}
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            {isTripFilterActive && (
              <button
                type="button"
                onClick={handleResetDates}
                className="rounded-xl bg-[#D90429] px-4 py-2.5 text-xs font-mono font-bold text-white shadow-md shadow-[#D90429]/30 transition hover:bg-[#b00320] cursor-pointer"
              >
                Reset Filter Tanggal
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setActiveCategory('all')
                setSearchQuery('')
              }}
              className="rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-xs font-mono text-[#9DA1AD] hover:text-white hover:border-white/20 transition cursor-pointer"
            >
              Reset Kategori & Pencarian →
            </button>
          </div>
        </div>
      )}
    </section>
  )
}
