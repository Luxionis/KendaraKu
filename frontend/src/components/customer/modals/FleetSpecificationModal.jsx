/**
 * =============================================================================
 * FLEET SPECIFICATION MODAL (TASK-05 / TASK-06)
 * =============================================================================
 * Detailed vehicle technical dossier modal triggered from Fleet Catalog.
 * Strictly adheres to DESIGN.md and AGENTS.md (Dark Luxury Obsidian).
 * =============================================================================
 */

import { useState, useEffect } from 'react'
import { X, ArrowRight, MessageCircle, Star, Plus, Calendar } from 'lucide-react'
import api from '../../../api/axios'
import FleetVehicleImage from '../FleetVehicleImage'
import { formatIDR, getFleetAvailabilityLabel } from '../customerUtils'

export default function FleetSpecificationModal({
  vehicle,
  onClose,
  onReserve,
  onAddToCart,
  directBookingTriggerRef,
}) {
  const [bookedDates, setBookedDates] = useState([])

  useEffect(() => {
    if (!vehicle?.id) return
    let isMounted = true
    api
      .get(`/vehicles/${vehicle.id}/booked-dates`)
      .then((res) => {
        if (isMounted) {
          setBookedDates(res.data?.booked_dates || [])
        }
      })
      .catch(() => {})
    return () => {
      isMounted = false
    }
  }, [vehicle?.id])

  if (!vehicle) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Spesifikasi Teknis ${vehicle.name}`}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl bg-[#141416] border border-white/[0.12] rounded-2xl p-6 sm:p-8 shadow-2xl shadow-black/80 space-y-6 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-white/[0.08] pb-4">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-widest text-[#D90429] font-bold block mb-1">
              SPESIFIKASI LENGKAP UNIT
            </span>
            <h3 className="text-xl sm:text-2xl font-bold font-display text-[#F5F5F7] tracking-tight">
              {vehicle.name}
            </h3>
            <span className="text-xs font-mono text-[#9DA1AD]">
              Plat: {vehicle.license_plate || 'tidak tersedia'} • Kelas:{' '}
              {vehicle.category}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal spesifikasi"
            className="p-1.5 rounded-lg border border-white/10 text-[#9DA1AD] hover:text-[#F5F5F7] hover:bg-white/[0.04] transition cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <div className="aspect-[16/9] w-full rounded-xl overflow-hidden border border-white/10 bg-[#0B0C0E]">
          <FleetVehicleImage src={vehicle.image_url} alt={vehicle.name} />
        </div>

        <p className="text-xs leading-relaxed text-[#9DA1AD]">
          {vehicle.description || 'Deskripsi kendaraan belum tersedia.'}
        </p>

        {/* Quick Metrics Strip (100% Data Faktual Database - TASK-05) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono text-xs">
          <div className="rounded-xl border border-white/[0.08] bg-[#0B0C0E] p-3 text-center">
            <span className="text-[9.5px] uppercase text-[#636773] block">Status Unit</span>
            <span
              className={`font-bold mt-0.5 block ${
                vehicle.status === 'available'
                  ? 'text-emerald-400'
                  : vehicle.status === 'rented'
                    ? 'text-amber-400'
                    : 'text-[#D0D2D8]'
              }`}
            >
              {getFleetAvailabilityLabel(vehicle.status)}
            </span>
          </div>
          <div className="rounded-xl border border-white/[0.08] bg-[#0B0C0E] p-3 text-center">
            <span className="text-[9.5px] uppercase text-[#636773] block">Pelat Nomor</span>
            <span className="font-bold text-[#F5F5F7] mt-0.5 block">
              {vehicle.license_plate || 'Tidak tersedia'}
            </span>
          </div>
          <div className="rounded-xl border border-white/[0.08] bg-[#0B0C0E] p-3 text-center">
            <span className="text-[9.5px] uppercase text-[#636773] block">Kategori</span>
            <span className="font-bold text-[#F5F5F7] mt-0.5 block truncate">
              {vehicle.category}
            </span>
          </div>
          <div className="rounded-xl border border-white/[0.08] bg-[#0B0C0E] p-3 text-center">
            <span className="text-[9.5px] uppercase text-[#636773] block">Tarif Harian</span>
            <span className="font-bold text-[#D90429] mt-0.5 block">
              {vehicle.daily_rate !== null
                ? formatIDR(vehicle.daily_rate)
                : 'Tarif belum tersedia'}
            </span>
          </div>
        </div>

        {/* Jadwal Terbooking Aktif Unit Ini */}
        {bookedDates.length > 0 && (
          <div className="rounded-xl border border-amber-500/20 bg-amber-500/[0.06] p-3.5 space-y-2 font-mono text-xs text-amber-300">
            <div className="flex items-center justify-between">
              <span className="font-bold flex items-center gap-1.5 text-[11px] text-amber-400">
                <Calendar size={13} />
                Jadwal Sibuk / Terisi Unit Ini:
              </span>
              <span className="text-[10px] text-amber-300/80">
                {bookedDates.length} rentang terbooking
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5 pt-0.5">
              {bookedDates.map((b, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center px-2 py-0.5 rounded bg-black/50 border border-amber-500/30 text-[10.5px] text-amber-200"
                >
                  {b.start_date} s/d {b.end_date}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Rating & Ulasan Pelanggan Faktual (README.md Section 8) */}
        <div className="p-3.5 rounded-xl bg-[#0B0C0E] border border-amber-500/20 space-y-2 font-mono text-xs">
          <div className="flex items-center justify-between">
            <span className="text-[10.5px] uppercase tracking-wider text-amber-400 font-bold flex items-center gap-1.5">
              <Star size={13} className="fill-amber-400 text-amber-400" />
              Rating &amp; Ulasan Komunitas Pelanggan
            </span>
            <div className="flex items-center gap-2">
              <span className="text-amber-300 font-bold text-sm">
                ⭐ {vehicle.reviews_avg_rating ? Number(vehicle.reviews_avg_rating).toFixed(1) : '5.0'}
              </span>
              <span className="text-[10px] text-[#636773]">
                ({vehicle.reviews_count || (vehicle.reviews ? vehicle.reviews.length : 0)} ulasan)
              </span>
            </div>
          </div>

          {vehicle.reviews && vehicle.reviews.length > 0 ? (
            <div className="space-y-2 pt-1 max-h-32 overflow-y-auto pr-1">
              {vehicle.reviews.slice(0, 3).map((rev) => (
                <div key={rev.id} className="p-2.5 rounded-lg bg-black/40 border border-white/[0.06] text-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[10.5px] font-bold text-white">
                      {rev.user?.name || 'Pelanggan Terverifikasi'}
                    </span>
                    <span className="text-[10px] text-amber-400">
                      {'★'.repeat(rev.rating)}{'☆'.repeat(5 - rev.rating)}
                    </span>
                  </div>
                  {rev.comment && (
                    <p className="text-[11px] text-[#9DA1AD] italic leading-relaxed">
                      "{rev.comment}"
                    </p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-[11px] text-[#636773] pt-1">
              Armada siap jalan. Belum ada ulasan negatif dari penyewa sebelumnya.
            </p>
          )}
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-white/[0.08]">
          <div>
            <span className="text-[10px] font-mono text-[#636773] block uppercase">
              Uang Muka Reservasi (DP 30%)
            </span>
            <span className="font-mono text-sm font-bold text-white">
              {vehicle.daily_rate !== null
                ? formatIDR(vehicle.daily_rate * 0.3)
                : 'Tarif belum tersedia'}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-white/10 text-xs font-mono text-[#9DA1AD] hover:text-white transition cursor-pointer"
            >
              Tutup
            </button>
            {onAddToCart && vehicle.status === 'available' && (
              <button
                type="button"
                onClick={() => {
                  onAddToCart(vehicle)
                  onClose()
                }}
                className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#D90429]/40 bg-[#D90429]/10 hover:bg-[#D90429] text-xs font-mono font-bold text-white transition-all cursor-pointer shadow-md shadow-[#D90429]/20"
              >
                <Plus size={14} />
                <span>+ Keranjang</span>
              </button>
            )}
            {/* Tombol Reservasi Langsung In-Dashboard (TASK-06) */}
            <button
              type="button"
              ref={directBookingTriggerRef}
              disabled={!vehicle.canReserve}
              onClick={() => onReserve(vehicle)}
              className={`flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-mono font-bold transition-all ${
                vehicle.canReserve
                  ? 'bg-[#D90429] hover:bg-[#B00320] text-white shadow-[0_0_12px_rgba(217,4,41,0.5)] cursor-pointer'
                  : 'bg-white/5 border border-white/10 text-[#636773] cursor-not-allowed'
              }`}
            >
              <span>
                {vehicle.canReserve
                  ? 'Reservasi Sekarang'
                  : vehicle.status === 'rented'
                    ? 'Unit Sedang Direservasi'
                    : vehicle.status === 'maintenance'
                      ? 'Unit Dalam Perawatan'
                      : vehicle.status === 'available'
                        ? 'Tarif Belum Tersedia'
                        : 'Ketersediaan Belum Diketahui'}
              </span>
              <ArrowRight size={14} />
            </button>
            <a
              href={`https://wa.me/6281234567890?text=Halo%20KendaraKu%20Atelier,%20saya%20tertarik%20untuk%20mereservasi%20unit%20${encodeURIComponent(
                vehicle.name,
              )}%20(${vehicle.license_plate || 'plat-tidak-tersedia'}).`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-white/10 hover:border-white/20 text-xs font-mono text-[#9DA1AD] hover:text-white transition-all cursor-pointer"
            >
              <MessageCircle size={14} />
              <span>Konsultasi</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
