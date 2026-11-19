import React from 'react'
import { KeyRound, RotateCcw } from 'lucide-react'
import { formatIDR } from '../adminUtils'

export default function AdminRentalsView({
  rentals,
  onHandover,
  onOpenReturnModal,
}) {
  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold font-display text-[#F5F5F7]">
            Serah Terima &amp; Monitoring Sewa Aktif
          </h2>
          <p className="text-xs text-[#9DA1AD]">
            Kelola serah terima kunci (Handover) dan pantau unit armada di lapangan.
          </p>
        </div>
        <span className="rounded-xl border border-white/10 bg-[#141416] px-3.5 py-2 text-xs font-mono text-[#9DA1AD]">
          Total Transaksi: {rentals.length}
        </span>
      </div>

      <div className="space-y-4">
        {rentals.map((rental) => (
          <div key={rental.id} className="rounded-3xl border border-white/10 bg-[#141416] p-6 shadow-xl">
            {/* Header Kontrak */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
              <div>
                <div className="flex items-center gap-2.5">
                  <span className="text-base font-black font-display text-[#F5F5F7]">
                    #{rental.booking_code}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-mono uppercase ${
                      rental.status === 'active'
                        ? 'bg-emerald-500/20 text-emerald-400 font-bold'
                        : rental.status === 'approved'
                        ? 'bg-cyan-500/20 text-cyan-400 font-bold'
                        : rental.status === 'completed'
                        ? 'bg-purple-500/20 text-purple-400'
                        : rental.status === 'pending'
                        ? 'bg-amber-500/20 text-amber-400'
                        : 'bg-neutral-800 text-neutral-400'
                    }`}
                  >
                    {rental.status}
                  </span>
                </div>
                <span className="text-xs text-[#9DA1AD]">
                  Penyewa: <strong className="text-[#F5F5F7]">{rental.user?.name}</strong> • KTP/Paspor: {rental.user?.id_card_number || '-'} • Telp: {rental.user?.phone}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <div className="text-right">
                  <span className="block text-[10px] font-mono uppercase text-[#9DA1AD]">Nilai Kontrak</span>
                  <span className="font-telemetry text-base font-black text-[#F5F5F7]">
                    {formatIDR(rental.grand_total)}
                  </span>
                </div>

                {/* Tombol Handover Serah Terima Kunci */}
                {rental.status === 'approved' && (
                  <button
                    onClick={() => onHandover(rental.id, rental.booking_code)}
                    className="flex items-center gap-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-lg shadow-cyan-950 transition"
                  >
                    <KeyRound size={15} /> Serah Terima Kunci (Aktifkan)
                  </button>
                )}
              </div>
            </div>

            {/* Rincian Unit Master-Detail */}
            <div className="mt-4">
              <span className="block text-[10px] font-mono uppercase tracking-wider text-[#9DA1AD] mb-2">
                Rincian Armada Disewa ({rental.items?.length || 0} Unit):
              </span>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {rental.items?.map((item) => (
                  <div key={item.id} className="rounded-2xl border border-white/5 bg-[#0B0C0E] p-4 font-mono text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[#F5F5F7] truncate">{item.vehicle?.name || 'Unit Armada'}</span>
                      <span className="rounded bg-white/5 px-2 py-0.5 text-[10px] text-[#D90429] font-bold">
                        {item.vehicle?.license_plate}
                      </span>
                    </div>
                    <div className="mt-2 space-y-1 text-[11px] text-[#9DA1AD]">
                      <div className="flex justify-between">
                        <span>Jadwal:</span>
                        <span className="text-[#F5F5F7]">{item.start_date} s/d {item.end_date}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Durasi &amp; Subtotal:</span>
                        <span className="text-[#F5F5F7]">{item.total_days} Hari • {formatIDR(item.subtotal)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Status Fisik:</span>
                        <span className={`font-bold uppercase ${item.status === 'returned' ? 'text-purple-400' : 'text-emerald-400'}`}>
                          {item.status}
                        </span>
                      </div>
                    </div>

                    {/* Tombol Return Khusus Item Jika Transaksi Sedang Aktif */}
                    {rental.status === 'active' && item.status !== 'returned' && (
                      <button
                        onClick={() => onOpenReturnModal(item)}
                        className="mt-3 w-full flex items-center justify-center gap-1 rounded-xl border border-white/10 bg-white/5 py-1.5 text-[11px] font-bold text-[#F5F5F7] hover:bg-white/10 hover:border-[#D90429] transition"
                      >
                        <RotateCcw size={12} /> Proses Pengembalian Unit Ini
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
        {rentals.length === 0 && (
          <div className="rounded-3xl border border-dashed border-white/10 p-12 text-center text-xs text-[#9DA1AD]">
            Belum ada transaksi sewa aktif di database.
          </div>
        )}
      </div>
    </div>
  )
}
