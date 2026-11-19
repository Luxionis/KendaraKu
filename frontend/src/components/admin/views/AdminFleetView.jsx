import React from 'react'
import { Search, Edit3, Trash2 } from 'lucide-react'
import { formatIDR } from '../adminUtils'

export default function AdminFleetView({
  vehicles,
  searchQuery,
  setSearchQuery,
  onOpenEditVehicle,
  onDeleteVehicle,
}) {
  const filteredVehicles = vehicles.filter((v) => {
    if (!searchQuery) return true
    return (
      v.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.license_plate.toLowerCase().includes(searchQuery.toLowerCase())
    )
  })

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold font-display text-[#F5F5F7]">
            Inventaris Master Data Armada
          </h2>
          <p className="text-xs text-[#9DA1AD]">
            Kelola katalog kendaraan, plat nomor, tarif sewa harian, dan status servis.
          </p>
        </div>

        {/* Search Input */}
        <div className="flex items-center gap-3">
          <div className="relative min-w-[240px]">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9DA1AD]" />
            <input
              type="text"
              placeholder="Cari armada atau plat DK..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-[#141416] pl-9 pr-4 py-2 text-xs text-[#F5F5F7] placeholder-[#636773] focus:border-[#D90429] focus:outline-none"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filteredVehicles.map((car) => (
          <div
            key={car.id}
            className="group overflow-hidden rounded-2xl border border-white/10 bg-[#141416] p-4 transition hover:border-[#D90429]/40"
          >
            <div className="relative aspect-[16/10] overflow-hidden rounded-xl bg-[#0B0C0E]">
              <img
                src={car.image_url}
                alt={car.name}
                className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
              />
              <span className="absolute top-2 left-2 rounded-full bg-black/80 px-2 py-0.5 text-[10px] font-mono uppercase text-white backdrop-blur">
                {car.category?.name || 'Armada'}
              </span>
              <span
                className={`absolute top-2 right-2 rounded-full px-2 py-0.5 text-[10px] font-mono uppercase ${
                  car.status === 'available'
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                    : car.status === 'rented'
                    ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                    : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                }`}
              >
                {car.status}
              </span>
            </div>

            <div className="mt-3">
              <div className="flex items-center justify-between text-xs font-mono text-[#9DA1AD]">
                <span>{car.license_plate}</span>
                <span className="font-bold text-[#F5F5F7]">{formatIDR(car.daily_rate)}/hari</span>
              </div>
              <h4 className="mt-1 text-sm font-bold text-[#F5F5F7] line-clamp-1">{car.name}</h4>
            </div>

            {/* Action Bar */}
            <div className="mt-4 flex items-center justify-between border-t border-white/5 pt-3">
              <button
                onClick={() => onOpenEditVehicle(car)}
                className="flex items-center gap-1 text-xs font-mono text-[#9DA1AD] hover:text-[#F5F5F7] transition"
              >
                <Edit3 size={13} /> Edit
              </button>

              <button
                onClick={() => onDeleteVehicle(car)}
                className="flex items-center gap-1 text-xs font-mono text-rose-400 hover:text-rose-300 transition"
              >
                <Trash2 size={13} /> Hapus
              </button>
            </div>
          </div>
        ))}
        {filteredVehicles.length === 0 && (
          <div className="col-span-full py-12 text-center text-xs text-[#9DA1AD]">
            Tidak ada armada kendaraan yang sesuai dengan kriteria pencarian.
          </div>
        )}
      </div>
    </div>
  )
}
