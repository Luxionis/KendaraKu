import React from 'react'
import { X } from 'lucide-react'

export default function RejectPaymentModal({
  payment,
  onClose,
  onSubmit,
  reason,
  setReason,
}) {
  if (!payment) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md">
      <div className="relative w-full max-w-md rounded-3xl border border-white/10 bg-[#141416] p-6 shadow-2xl animate-fade-in">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div>
            <span className="font-mono text-[10px] uppercase text-rose-500 font-bold">
              PENOLAKAN BUKTI BAYAR
            </span>
            <h3 className="text-base font-bold text-[#F5F5F7]">Mutasi #{payment.id}</h3>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-2 text-[#9DA1AD] hover:bg-white/10 transition"
            aria-label="Tutup Form Penolakan Pembayaran"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={onSubmit} className="mt-4 space-y-4">
          <p className="text-xs text-[#9DA1AD]">
            Masukkan alasan penolakan agar penyewa dapat mengunggah ulang bukti pembayaran yang benar:
          </p>
          <textarea
            rows="3"
            placeholder="Contoh: Nominal transfer kurang, bukti terpotong, atau rekening penerima tidak sesuai..."
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-[#0B0C0E] px-3.5 py-2.5 text-xs text-[#F5F5F7] focus:border-rose-500 focus:outline-none"
            required
          />

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-white/10 px-4 py-2.5 text-xs font-mono text-[#9DA1AD] hover:bg-white/5 transition"
            >
              Batal
            </button>
            <button
              type="submit"
              className="rounded-xl bg-rose-600 px-5 py-2.5 text-xs font-bold uppercase text-white hover:bg-rose-500 transition shadow-sm"
            >
              Konfirmasi Tolak
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
