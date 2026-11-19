import React from 'react'
import { X } from 'lucide-react'
import { formatIDR } from '../adminUtils'

export default function ReturnInspectionModal({
  item,
  onClose,
  onSubmit,
  returnForm,
  setReturnForm,
}) {
  if (!item) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md">
      <div className="relative w-full max-w-md rounded-3xl border border-white/10 bg-[#141416] p-6 shadow-2xl animate-fade-in">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div>
            <span className="font-mono text-[10px] uppercase text-[#D90429] font-bold">
              AUDIT PENGEMBALIAN UNIT
            </span>
            <h3 className="text-base font-bold text-[#F5F5F7]">{item.vehicle?.name}</h3>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-2 text-[#9DA1AD] hover:bg-white/10 transition"
            aria-label="Tutup Form Pengembalian"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={onSubmit} className="mt-4 space-y-4">
          <div className="rounded-xl border border-white/5 bg-[#0B0C0E] p-3 text-xs font-mono text-[#9DA1AD] space-y-1">
            <div className="flex justify-between">
              <span>Plat Nomor:</span>
              <strong className="text-[#D90429]">{item.vehicle?.license_plate}</strong>
            </div>
            <div className="flex justify-between">
              <span>Jadwal Seharusnya:</span>
              <span className="text-[#F5F5F7]">{item.end_date}</span>
            </div>
            <div className="flex justify-between">
              <span>Tarif Harian:</span>
              <span className="text-[#F5F5F7]">{formatIDR(item.vehicle?.daily_rate)}/hari</span>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-mono uppercase text-[#9DA1AD] mb-1">
              Tanggal Pengembalian Fisik
            </label>
            <input
              type="date"
              value={returnForm.return_date}
              onChange={(e) => setReturnForm({ ...returnForm, return_date: e.target.value })}
              className="w-full rounded-xl border border-white/10 bg-[#0B0C0E] px-3.5 py-2.5 text-xs font-mono text-[#F5F5F7] [color-scheme:dark] focus:border-[#D90429] focus:outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-[11px] font-mono uppercase text-[#9DA1AD] mb-1">
              Denda Kerusakan Fisik (Opsional)
            </label>
            <input
              type="number"
              min="0"
              placeholder="Rp 0 jika kondisi mulus"
              value={returnForm.damage_fine}
              onChange={(e) => setReturnForm({ ...returnForm, damage_fine: e.target.value })}
              className="w-full rounded-xl border border-white/10 bg-[#0B0C0E] px-3.5 py-2.5 text-xs font-mono text-[#F5F5F7] focus:border-[#D90429] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] font-mono uppercase text-[#9DA1AD] mb-1">
              Catatan Kondisi Armada
            </label>
            <textarea
              rows="3"
              placeholder="Contoh: BBM penuh, lecet minor bumper kiri, interior bersih..."
              value={returnForm.damage_notes}
              onChange={(e) => setReturnForm({ ...returnForm, damage_notes: e.target.value })}
              className="w-full rounded-xl border border-white/10 bg-[#0B0C0E] px-3.5 py-2.5 text-xs text-[#F5F5F7] placeholder-[#636773] focus:border-[#D90429] focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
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
              Simpan &amp; Ubah Unit Available
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
