import React, { useState, useMemo } from 'react'
import { ExternalLink, Check, X, ChevronDown } from 'lucide-react'
import { formatIDR } from '../adminUtils'

export default function AdminPaymentsView({
  payments = [],
  onVerifyPayment,
  onOpenProofModal,
  onOpenRejectModal,
}) {
  const [visibleCount, setVisibleCount] = useState(10)

  // Pengurutan data: Prioritas 'pending' teratas, lalu timestamp descending (terbaru ke terlama)
  const sortedPayments = useMemo(() => {
    return [...(payments || [])].sort((a, b) => {
      if (a.status === 'pending' && b.status !== 'pending') return -1
      if (b.status === 'pending' && a.status !== 'pending') return 1

      const timeA = a.created_at ? new Date(a.created_at).getTime() : a.id || 0
      const timeB = b.created_at ? new Date(b.created_at).getTime() : b.id || 0
      return timeB - timeA
    })
  }, [payments])

  const visiblePayments = useMemo(() => {
    return sortedPayments.slice(0, visibleCount)
  }, [sortedPayments, visibleCount])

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
            {visiblePayments.map((pay) => (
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
            {sortedPayments.length === 0 && (
              <tr>
                <td colSpan="6" className="p-8 text-center text-xs text-[#9DA1AD]">
                  Tidak ada antrean pembayaran yang tercatat.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Strip Kontrol Paginasi 10-Item Progressive Load More */}
      {sortedPayments.length > 0 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-1 text-xs font-mono text-[#9DA1AD]">
          <span>
            Menampilkan <strong className="text-[#F5F5F7]">{Math.min(visibleCount, sortedPayments.length)}</strong> dari <strong className="text-[#F5F5F7]">{sortedPayments.length}</strong> mutasi pembayaran
          </span>

          {visibleCount < sortedPayments.length && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + 10)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white font-bold transition shadow-sm hover:border-[#D90429]/40 cursor-pointer"
              >
                <ChevronDown size={14} className="text-[#D90429]" />
                <span>Muat 10 Data Selanjutnya</span>
              </button>
              <button
                type="button"
                onClick={() => setVisibleCount(sortedPayments.length)}
                className="px-3 py-2 rounded-xl bg-white/[0.02] hover:bg-white/5 border border-white/5 text-[#9DA1AD] hover:text-white transition cursor-pointer"
              >
                Tampilkan Semua ({sortedPayments.length})
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
