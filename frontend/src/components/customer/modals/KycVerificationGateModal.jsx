/**
 * =============================================================================
 * BESPOKE KYC VERIFICATION GATE MODAL (TASK-A07 Phase 2)
 * =============================================================================
 * Prevents non-verified customers from browsing fleet or booking directly.
 * Strictly adheres to DESIGN.md and AGENTS.md (Dark Luxury Obsidian).
 * =============================================================================
 */

import {
  X,
  Clock,
  Clock3,
  AlertTriangle,
  ShieldAlert,
  FileText,
  ArrowRight,
} from 'lucide-react'

export default function KycVerificationGateModal({
  isOpen,
  kycStatus,
  kycRejectedReason = '',
  onClose,
  onNavigateToProfile,
}) {
  if (!isOpen) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="kyc-gate-modal-title"
      aria-describedby="kyc-gate-modal-desc"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg rounded-2xl sm:rounded-3xl border border-white/10 bg-[#141416] p-6 sm:p-8 shadow-2xl shadow-black/90 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Ambient Background Aura */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-80 h-32 blur-3xl opacity-30 ${
            kycStatus === 'pending'
              ? 'bg-amber-500'
              : kycStatus === 'rejected'
              ? 'bg-[#D90429]'
              : 'bg-white/20'
          }`}
        />

        {/* Top Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup Dialog Verifikasi"
          className="absolute top-5 right-5 p-2 rounded-xl text-[#9DA1AD] hover:text-[#F5F5F7] hover:bg-white/[0.06] border border-transparent hover:border-white/10 transition cursor-pointer"
        >
          <X size={18} />
        </button>

        {/* Status-specific Content */}
        <div className="flex flex-col items-center text-center">
          {/* Status Icon */}
          <div
            className={`h-16 w-16 rounded-2xl flex items-center justify-center mb-5 border ${
              kycStatus === 'pending'
                ? 'bg-amber-500/10 text-amber-400 border-amber-500/30 shadow-[0_0_24px_rgba(245,158,11,0.2)]'
                : kycStatus === 'rejected'
                ? 'bg-red-500/10 text-[#D90429] border-red-500/30 shadow-[0_0_24px_rgba(217,4,41,0.25)]'
                : 'bg-white/[0.05] text-[#F5F5F7] border-white/15 shadow-[0_0_24px_rgba(255,255,255,0.06)]'
            }`}
          >
            {kycStatus === 'pending' ? (
              <Clock size={30} className="stroke-[2]" />
            ) : kycStatus === 'rejected' ? (
              <AlertTriangle size={30} className="stroke-[2]" />
            ) : (
              <ShieldAlert size={30} className="stroke-[2]" />
            )}
          </div>

          {/* Status Badge */}
          <div className="mb-3">
            {kycStatus === 'pending' ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-mono font-bold tracking-widest bg-amber-500/10 text-amber-400 border border-amber-500/30 uppercase">
                MENUNGGU VERIFIKASI ADMIN
              </span>
            ) : kycStatus === 'rejected' ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-mono font-bold tracking-widest bg-red-500/10 text-[#D90429] border border-red-500/30 uppercase">
                <span className="h-1.5 w-1.5 rounded-full bg-[#D90429]" />
                VERIFIKASI DITOLAK
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-mono font-bold tracking-widest bg-white/[0.06] text-[#9DA1AD] border border-white/10 uppercase">
                <span className="h-1.5 w-1.5 rounded-full bg-[#9DA1AD]" />
                DOKUMEN BELUM LENGKAP
              </span>
            )}
          </div>

          {/* Modal Title */}
          <h3
            id="kyc-gate-modal-title"
            className="text-xl sm:text-2xl font-bold font-display text-[#F5F5F7] tracking-tight mb-2.5"
          >
            {kycStatus === 'pending'
              ? 'Verifikasi Sedang Berlangsung'
              : kycStatus === 'rejected'
              ? 'Verifikasi Belum Disetujui'
              : 'Verifikasi Identitas Diperlukan'}
          </h3>

          {/* Modal Body / Description */}
          <p
            id="kyc-gate-modal-desc"
            className="text-xs sm:text-sm text-[#9DA1AD] leading-relaxed max-w-md mb-5"
          >
            {kycStatus === 'pending'
              ? 'Dokumen identitas resmi (e-KTP) Anda saat ini sedang diperiksa keabsahannya oleh Admin KendaraKu Bali Atelier demi kepatuhan hukum dan proteksi bersama.'
              : kycStatus === 'rejected'
              ? 'Dokumen e-KTP yang Anda unggah belum memenuhi standar kurasi identitas atelier. Silakan periksa catatan kurator dan perbarui foto e-KTP Anda.'
              : 'Sesuai regulasi hukum dan standar operasional KendaraKu Bali Atelier, Anda perlu melengkapi dan memverifikasi dokumen e-KTP resmi sebelum dapat menggunakan layanan penyewaan armada eksklusif.'}
          </p>

          {/* Contextual Information Box */}
          {kycStatus === 'pending' && (
            <div className="w-full rounded-xl bg-[#0B0C0E] border border-white/[0.06] p-4 text-left flex items-start gap-3 mb-6">
              <Clock3 size={18} className="text-amber-400 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="text-[11px] font-sans text-[#9DA1AD] leading-relaxed">
                  Admin kami sedang melakukan verifikasi mendetail setiap berkas demi menjaga integritas armada. Anda dapat menjelajahi riwayat atau kembali ke dashboard sambil menunggu proses selesai.
                </p>
              </div>
            </div>
          )}

          {kycStatus === 'rejected' && (
            <div className="w-full space-y-3 mb-6 text-left">
              <div className="rounded-xl border border-red-500/20 bg-red-500/[0.06] p-4 space-y-1.5">
                <span className="text-[10.5px] font-mono uppercase tracking-wider text-red-400 font-semibold block">
                  Catatan Evaluasi Kurator:
                </span>
                <p className="text-xs font-mono text-red-300 leading-relaxed">
                  {kycRejectedReason && kycRejectedReason.trim()
                    ? kycRejectedReason.trim()
                    : 'Foto e-KTP buram, terpotong, atau informasi identitas tidak terbaca jelas. Harap unggah foto fisik e-KTP asli dengan pencahayaan memadai.'}
                </p>
              </div>
              <p className="text-[11px] font-sans text-[#9DA1AD] leading-relaxed">
                Instruksi: Buka menu profil Anda untuk memperbarui dan mengunggah kembali foto fisik e-KTP yang jelas dan terbaca.
              </p>
            </div>
          )}

          {kycStatus !== 'pending' && kycStatus !== 'rejected' && (
            <div className="w-full rounded-xl bg-[#0B0C0E] border border-white/[0.06] p-4 text-left flex items-start gap-3 mb-6">
              <FileText size={18} className="text-[#9DA1AD] shrink-0 mt-0.5" />
              <div className="space-y-1">
                <span className="text-[11px] font-mono font-bold text-[#F5F5F7] block">
                  Persyaratan Legalitas KendaraKu Atelier
                </span>
                <p className="text-[11px] font-sans text-[#9DA1AD] leading-relaxed">
                  Lengkapi unggahan foto fisik e-KTP Anda melalui profil. Begitu disetujui kurator, seluruh fitur katalog armada dan reservasi instan akan aktif otomatis.
                </p>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="w-full flex flex-col-reverse sm:flex-row items-center justify-end gap-3 pt-4 border-t border-white/[0.08]">
            {kycStatus === 'pending' ? (
              <button
                type="button"
                onClick={onClose}
                className="w-full py-2.5 px-6 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] border border-white/10 text-xs font-mono font-bold text-[#F5F5F7] transition cursor-pointer text-center"
              >
                Kembali
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={onClose}
                  className="w-full sm:w-auto py-2.5 px-5 rounded-xl border border-white/10 hover:border-white/20 text-xs font-mono text-[#9DA1AD] hover:text-[#F5F5F7] transition cursor-pointer text-center"
                >
                  Kembali ke Ikhtisar
                </button>
                <button
                  type="button"
                  onClick={onNavigateToProfile}
                  title="Buka Seksi Profil Saya & Dokumen Legalitas"
                  className="w-full sm:w-auto flex items-center justify-center gap-2 py-2.5 px-6 rounded-xl bg-[#D90429] hover:bg-[#b00320] text-xs font-mono font-bold text-white shadow-[0_0_16px_rgba(217,4,41,0.35)] transition cursor-pointer text-center"
                >
                  <span>Ke Profil</span>
                  <ArrowRight size={14} />
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
