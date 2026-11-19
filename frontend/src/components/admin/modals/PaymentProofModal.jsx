import React from 'react'
import { X, ExternalLink, AlertTriangle, Check } from 'lucide-react'
import { formatIDR, resolveStorageUrl } from '../adminUtils'

export default function PaymentProofModal({
  payment,
  onClose,
  onOpenRejectModal,
  onVerifyPayment,
}) {
  if (!payment) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md">
      <div className="relative w-full max-w-lg rounded-3xl border border-white/10 bg-[#141416] p-6 shadow-2xl animate-fade-in">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div>
            <span className="font-mono text-[10px] uppercase text-[#D90429] font-bold">
              BUKTI TRANSFER PEMBAYARAN
            </span>
            <div className="flex items-center gap-2.5 mt-0.5">
              <h3 className="text-base font-bold text-[#F5F5F7]">
                #{payment.rental?.booking_code}
              </h3>
              <a
                href={resolveStorageUrl(payment.payment_proof)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] font-mono text-[#CBD0DC] hover:text-white hover:bg-white/10 transition"
              >
                <ExternalLink size={10} /> Buka Tab Baru
              </a>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-2 text-[#9DA1AD] hover:bg-white/10 transition"
            aria-label="Tutup Struk Bukti Bayar"
          >
            <X size={18} />
          </button>
        </div>

        <div className="mt-4">
          <div className="aspect-[4/3] w-full overflow-hidden rounded-2xl bg-[#0B0C0E] border border-white/10 flex items-center justify-center relative">
            {payment.payment_proof?.toLowerCase().endsWith('.pdf') ? (
              <div className="flex flex-col items-center justify-center p-6 text-center">
                <span className="font-mono text-xs uppercase tracking-wider text-[#9DA1AD]">
                  Dokumen Berkas PDF
                </span>
                <p className="text-xs text-[#F5F5F7] mt-1.5 max-w-xs">
                  Struk pembayaran dilampirkan dalam format berkas PDF.
                </p>
                <a
                  href={resolveStorageUrl(payment.payment_proof)}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#D90429] px-4 py-2 text-xs font-bold text-white hover:bg-[#b00320] transition shadow-md shadow-[#D90429]/30"
                >
                  <ExternalLink size={13} /> Buka / Unduh Dokumen PDF
                </a>
              </div>
            ) : (
              <>
                <img
                  src={resolveStorageUrl(payment.payment_proof)}
                  alt="Bukti Transfer"
                  className="h-full w-full object-contain"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none'
                    const fallback = e.currentTarget.nextElementSibling
                    if (fallback) fallback.style.display = 'flex'
                  }}
                />
                <div
                  style={{ display: 'none' }}
                  className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-[#0B0C0E]"
                >
                  <AlertTriangle size={24} className="text-amber-400 mb-2" />
                  <span className="font-mono text-xs text-amber-300 font-bold">
                    Gagal Memuat Pratinjau Gambar
                  </span>
                  <p className="text-[11px] text-[#9DA1AD] mt-1 max-w-xs">
                    Berkas struk tidak dapat ditampilkan di pratinjau. Anda dapat membuka atau mengunduh berkas langsung.
                  </p>
                  <a
                    href={resolveStorageUrl(payment.payment_proof)}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-mono text-[#F5F5F7] hover:bg-white/10"
                  >
                    <ExternalLink size={12} /> Buka Tautan Berkas
                  </a>
                </div>
              </>
            )}
          </div>

          <div className="mt-4 rounded-xl border border-white/5 bg-[#0B0C0E] p-3 text-xs font-mono text-[#9DA1AD] space-y-1">
            <div className="flex justify-between">
              <span>Nominal Tertera:</span>
              <strong className="text-emerald-400">{formatIDR(payment.amount)}</strong>
            </div>
            <div className="flex justify-between">
              <span>Penyewa:</span>
              <span className="text-[#F5F5F7]">{payment.rental?.user?.name}</span>
            </div>
            <div className="flex justify-between">
              <span>Metode:</span>
              <span className="text-[#F5F5F7] uppercase">{payment.payment_method}</span>
            </div>
          </div>
        </div>

        <div className="mt-6 flex justify-end gap-2">
          <button
            onClick={onClose}
            className="rounded-xl border border-white/10 px-4 py-2.5 text-xs font-mono text-[#9DA1AD] hover:bg-white/5 transition"
          >
            Tutup
          </button>
          {payment.status === 'pending' && (
            <>
              <button
                onClick={() => onOpenRejectModal(payment)}
                className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs font-bold uppercase text-rose-400 hover:bg-rose-500 hover:text-white transition"
              >
                Tolak Struk
              </button>
              <button
                onClick={() => onVerifyPayment(payment.id)}
                className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold uppercase text-white hover:bg-emerald-500 transition shadow-sm"
              >
                <Check size={14} /> Disetujui
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
