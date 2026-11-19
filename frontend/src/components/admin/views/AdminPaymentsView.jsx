import React from 'react'
import { ExternalLink, Check, X } from 'lucide-react'
import { formatIDR } from '../adminUtils'

export default function AdminPaymentsView({
  payments,
  onVerifyPayment,
  onOpenProofModal,
  onOpenRejectModal,
}) {
  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold font-display text-[#F5F5F7]">
            Antrean Verifikasi Mutasi Pembayaran
          </h2>
          <p className="text-xs text-[#9DA1AD]">
            Konfirmasi transfer dana DP 30% dan pelunasan transaksi sewa.
          </p>
        </div>
        <span className="rounded-xl border border-white/10 bg-[#141416] px-3.5 py-2 text-xs font-mono text-[#9DA1AD]">
          Total Mutasi: {payments.length}
        </span>
      </div>

      <div className="overflow-x-auto rounded-3xl border border-white/10 bg-[#141416]">
        <table className="w-full text-left text-xs font-mono">
          <thead className="border-b border-white/10 bg-[#0B0C0E]/50 text-[#9DA1AD] uppercase text-[10px] tracking-wider">
            <tr>
              <th className="p-4">Invoice / Customer</th>
              <th className="p-4">Tipe &amp; Metode</th>
              <th className="p-4">Nominal</th>
              <th className="p-4">Bukti Transfer</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Aksi Tindakan</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5 text-[#F5F5F7]">
            {payments.map((pay) => (
              <tr key={pay.id} className="hover:bg-white/[0.02] transition">
                <td className="p-4">
                  <span className="block font-bold text-[#F5F5F7]">
                    #{pay.rental?.booking_code || `ID-${pay.rental_id}`}
                  </span>
                  <span className="text-[11px] text-[#9DA1AD]">
                    {pay.rental?.user?.name || '-'} ({pay.rental?.user?.phone || '-'})
                  </span>
                </td>
                <td className="p-4">
                  <span className="block uppercase text-[#F5F5F7] font-semibold">
                    {pay.payment_type}
                  </span>
                  <span className="text-[10px] text-[#9DA1AD] uppercase">
                    {pay.payment_method}
                  </span>
                </td>
                <td className="p-4 font-bold text-emerald-400">
                  {formatIDR(pay.amount)}
                </td>
                <td className="p-4">
                  {pay.payment_proof ? (
                    <button
                      onClick={() => onOpenProofModal(pay)}
                      className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] text-[#F5F5F7] hover:bg-white/10 hover:text-white transition"
                    >
                      <ExternalLink size={12} /> Buka Struk
                    </button>
                  ) : (
                    <span className="text-[10px] text-[#636773]">Tanpa Berkas</span>
                  )}
                </td>
                <td className="p-4">
                  <span
                    className={`rounded-full px-2.5 py-1 text-[10px] font-mono uppercase ${
                      pay.status === 'verified'
                        ? 'bg-emerald-500/20 text-emerald-400'
                        : pay.status === 'pending'
                        ? 'bg-amber-500/20 text-amber-400 font-bold animate-pulse'
                        : 'bg-rose-500/20 text-rose-400'
                    }`}
                  >
                    {pay.status}
                  </span>
                </td>
                <td className="p-4 text-right">
                  {pay.status === 'pending' ? (
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => onVerifyPayment(pay.id)}
                        className="flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-[11px] font-bold uppercase text-white hover:bg-emerald-500 shadow-md shadow-emerald-950 transition"
                      >
                        <Check size={13} /> Disetujui
                      </button>
                      <button
                        onClick={() => onOpenRejectModal(pay)}
                        className="flex items-center gap-1 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-[11px] font-bold uppercase text-rose-400 hover:bg-rose-500 hover:text-white transition"
                      >
                        <X size={13} /> Tolak
                      </button>
                    </div>
                  ) : (
                    <span className="text-[10px] text-[#636773]">
                      Tuntas oleh {pay.verifier?.name || 'Sistem'}
                    </span>
                  )}
                </td>
              </tr>
            ))}
            {payments.length === 0 && (
              <tr>
                <td colSpan="6" className="p-8 text-center text-xs text-[#9DA1AD]">
                  Tidak ada antrean pembayaran yang tercatat.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
