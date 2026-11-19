import React from 'react'
import { formatIDR } from '../adminUtils'

export default function AdminReturnsView({ returnsList }) {
  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold font-display text-[#F5F5F7]">
            Audit Pengembalian &amp; Rekapan Denda
          </h2>
          <p className="text-xs text-[#9DA1AD]">
            Laporan histori pengembalian unit armada, audit keterlambatan, dan denda fisik.
          </p>
        </div>
        <span className="rounded-xl border border-white/10 bg-[#141416] px-3.5 py-2 text-xs font-mono text-[#9DA1AD]">
          Total Pengembalian: {returnsList.length}
        </span>
      </div>

      <div className="overflow-x-auto rounded-3xl border border-white/10 bg-[#141416]">
        <table className="w-full text-left text-xs font-mono">
          <thead className="border-b border-white/10 bg-[#0B0C0E]/50 text-[#9DA1AD] uppercase text-[10px] tracking-wider">
            <tr>
              <th className="p-4">Unit Armada &amp; Plat</th>
              <th className="p-4">Customer &amp; Invoice</th>
              <th className="p-4">Tanggal Kembali</th>
              <th className="p-4">Keterlambatan</th>
              <th className="p-4">Kondisi &amp; Catatan Fisik</th>
              <th className="p-4 text-right">Total Denda</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5 text-[#F5F5F7]">
            {returnsList.map((ret) => (
              <tr key={ret.id} className="hover:bg-white/[0.02] transition">
                <td className="p-4">
                  <span className="block font-bold text-[#F5F5F7]">
                    {ret.rental_item?.vehicle?.name || 'Unit'}
                  </span>
                  <span className="text-[10px] text-[#D90429]">
                    {ret.rental_item?.vehicle?.license_plate}
                  </span>
                </td>
                <td className="p-4">
                  <span className="block text-[#F5F5F7]">
                    {ret.rental_item?.rental?.user?.name || '-'}
                  </span>
                  <span className="text-[10px] text-[#9DA1AD]">
                    #{ret.rental_item?.rental?.booking_code}
                  </span>
                </td>
                <td className="p-4 text-[#F5F5F7]">{ret.return_date}</td>
                <td className="p-4">
                  {ret.late_days > 0 ? (
                    <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold text-amber-400">
                      Telat {ret.late_days} Hari
                    </span>
                  ) : (
                    <span className="text-[11px] text-emerald-400">Tepat Waktu</span>
                  )}
                </td>
                <td className="p-4 text-[#9DA1AD] max-w-xs truncate">
                  {ret.damage_notes || 'Kondisi baik.'}
                </td>
                <td className="p-4 text-right font-bold text-amber-400">
                  {parseFloat(ret.fine_amount) > 0 ? (
                    formatIDR(ret.fine_amount)
                  ) : (
                    <span className="text-[#636773]">Rp 0</span>
                  )}
                </td>
              </tr>
            ))}
            {returnsList.length === 0 && (
              <tr>
                <td colSpan="6" className="p-8 text-center text-xs text-[#9DA1AD]">
                  Belum ada unit yang dicatat dalam log pengembalian fisik.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
