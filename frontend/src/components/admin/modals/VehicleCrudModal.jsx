import React from 'react'
import { X } from 'lucide-react'

export default function VehicleCrudModal({
  modalState,
  categories,
  onClose,
  onSubmit,
  vehicleForm,
  setVehicleForm,
}) {
  if (!modalState) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md">
      <div className="relative w-full max-w-lg rounded-3xl border border-white/10 bg-[#141416] p-6 shadow-2xl animate-fade-in">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div>
            <span className="font-mono text-[10px] uppercase text-[#D90429] font-bold">
              MANAJEMEN MASTER ARMADA
            </span>
            <h3 className="text-base font-bold text-[#F5F5F7]">
              {modalState.mode === 'create' ? 'Tambah Unit Armada Baru' : 'Perbarui Data Armada'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-2 text-[#9DA1AD] hover:bg-white/10 transition"
            aria-label="Tutup Form Armada"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={onSubmit} className="mt-4 space-y-3">
          <div>
            <label className="block text-[11px] font-mono uppercase text-[#9DA1AD] mb-1">
              Nama Model Kendaraan
            </label>
            <input
              type="text"
              placeholder="Contoh: Toyota All New Avanza"
              value={vehicleForm.name}
              onChange={(e) => setVehicleForm({ ...vehicleForm, name: e.target.value })}
              className="w-full rounded-xl border border-white/10 bg-[#0B0C0E] px-3.5 py-2.5 text-xs text-[#F5F5F7] focus:border-[#D90429] focus:outline-none"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-mono uppercase text-[#9DA1AD] mb-1">
                Kategori
              </label>
              <select
                value={vehicleForm.category_id}
                onChange={(e) => setVehicleForm({ ...vehicleForm, category_id: e.target.value })}
                className="w-full rounded-xl border border-white/10 bg-[#0B0C0E] px-3.5 py-2.5 text-xs text-[#F5F5F7] focus:border-[#D90429] focus:outline-none"
                required
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id} className="bg-[#141416] text-[#F5F5F7]">
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-mono uppercase text-[#9DA1AD] mb-1">
                Plat Nomor Polisi
              </label>
              <input
                type="text"
                placeholder="Contoh: DK 1420 AB"
                value={vehicleForm.license_plate}
                onChange={(e) => setVehicleForm({ ...vehicleForm, license_plate: e.target.value })}
                className="w-full rounded-xl border border-white/10 bg-[#0B0C0E] px-3.5 py-2.5 text-xs uppercase font-mono text-[#F5F5F7] focus:border-[#D90429] focus:outline-none"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-mono uppercase text-[#9DA1AD] mb-1">
                Tarif Sewa Harian (IDR)
              </label>
              <input
                type="number"
                min="50000"
                placeholder="Contoh: 350000"
                value={vehicleForm.daily_rate}
                onChange={(e) => setVehicleForm({ ...vehicleForm, daily_rate: e.target.value })}
                className="w-full rounded-xl border border-white/10 bg-[#0B0C0E] px-3.5 py-2.5 text-xs font-mono text-[#F5F5F7] focus:border-[#D90429] focus:outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-[11px] font-mono uppercase text-[#9DA1AD] mb-1">
                Status Kesiapan
              </label>
              <select
                value={vehicleForm.status}
                onChange={(e) => setVehicleForm({ ...vehicleForm, status: e.target.value })}
                className="w-full rounded-xl border border-white/10 bg-[#0B0C0E] px-3.5 py-2.5 text-xs font-mono text-[#F5F5F7] focus:border-[#D90429] focus:outline-none"
              >
                <option value="available" className="bg-[#141416] text-emerald-400">
                  Available (Tersedia)
                </option>
                <option value="rented" className="bg-[#141416] text-cyan-400">
                  Rented (Sedang Disewa)
                </option>
                <option value="maintenance" className="bg-[#141416] text-amber-400">
                  Maintenance (Servis)
                </option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-mono uppercase text-[#9DA1AD] mb-1">
              URL Foto Armada
            </label>
            <input
              type="url"
              placeholder="https://images.unsplash.com/..."
              value={vehicleForm.image_url}
              onChange={(e) => setVehicleForm({ ...vehicleForm, image_url: e.target.value })}
              className="w-full rounded-xl border border-white/10 bg-[#0B0C0E] px-3.5 py-2.5 text-xs text-[#F5F5F7] focus:border-[#D90429] focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-white/10 px-4 py-2.5 text-xs font-mono text-[#9DA1AD] hover:bg-white/5 transition"
            >
              Batal
            </button>
            <button
              type="submit"
              className="rounded-xl bg-[#D90429] px-5 py-2.5 text-xs font-bold uppercase text-white hover:bg-[#b00320] shadow-md shadow-[#D90429]/30 transition"
            >
              {modalState.mode === 'create' ? 'Daftarkan Armada' : 'Perbarui Unit'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
