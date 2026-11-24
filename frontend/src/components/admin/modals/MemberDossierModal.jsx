import React, { useState, useEffect, useMemo, useRef } from 'react'
import {
  X,
  FileText,
  CarFront,
  Bike,
  ExternalLink,
  Loader2,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ShieldAlert,
  ShieldCheck,
  Phone,
  Check,
} from 'lucide-react'
import { resolveStorageUrl, formatWaUrl } from '../adminUtils'

export default function MemberDossierModal({
  member,
  onClose,
  onVerify,
  onReject,
  isVerifying,
  isRejecting,
}) {
  const [activeDocTab, setActiveDocTab] = useState('ktp')
  const [isZoomed, setIsZoomed] = useState(false)
  const [isImageLoading, setIsImageLoading] = useState(false)
  const [isImageError, setIsImageError] = useState(false)
  const [showRejectForm, setShowRejectForm] = useState(false)
  const [rejectReason, setRejectReason] = useState('')

  const dialogRef = useRef(null)
  const closeButtonRef = useRef(null)

  // Reset tab dan image state saat member berubah
  useEffect(() => {
    if (member) {
      setActiveDocTab('ktp')
      setIsZoomed(false)
      setIsImageError(false)
      setShowRejectForm(false)
      setRejectReason('')
      setIsImageLoading(Boolean(member.ktp_photo_url || member.ktp_photo_path))

      const frameId = window.requestAnimationFrame(() => {
        closeButtonRef.current?.focus()
      })
      return () => window.cancelAnimationFrame(frameId)
    }
  }, [member])

  // Keyboard accessibility: ESC to close & Tab focus trap
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose()
        return
      }
      if (e.key === 'Tab') {
        const dialog = dialogRef.current
        if (!dialog) return
        const focusableElements = dialog.querySelectorAll(
          'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
        )
        const first = focusableElements[0]
        const last = focusableElements[focusableElements.length - 1]
        if (!first) {
          e.preventDefault()
          dialog.focus()
        } else if (e.shiftKey && (document.activeElement === first || document.activeElement === dialog)) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && (document.activeElement === last || document.activeElement === dialog)) {
          e.preventDefault()
          first.focus()
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  /* Computed Document Info dinamis sesuai tab aktif */
  const currentDoc = useMemo(() => {
    if (!member) return null
    if (activeDocTab === 'sim_a') {
      const photo = member.sim_a_photo_url || member.sim_a_photo_path
      return {
        id: 'sim_a',
        label: 'SIM A (Mobil)',
        category: 'Armada Roda 4',
        number: member.sim_a_number,
        photo,
        hasDoc: Boolean(photo || member.sim_a_number),
        emptyTitle: 'Berkas SIM A Belum Diunggah',
        emptyDesc: 'Pelanggan belum melampirkan berkas fisik SIM A untuk otorisasi sewa armada roda 4.',
        tagColor: 'text-sky-400 border-sky-500/30 bg-sky-500/10',
      }
    }
    if (activeDocTab === 'sim_c') {
      const photo = member.sim_c_photo_url || member.sim_c_photo_path
      return {
        id: 'sim_c',
        label: 'SIM C (Motor)',
        category: 'Armada Roda 2',
        number: member.sim_c_number,
        photo,
        hasDoc: Boolean(photo || member.sim_c_number),
        emptyTitle: 'Berkas SIM C Belum Diunggah',
        emptyDesc: 'Pelanggan belum melampirkan berkas fisik SIM C untuk otorisasi sewa armada motor roda 2.',
        tagColor: 'text-amber-400 border-amber-500/30 bg-amber-500/10',
      }
    }
    const photo = member.ktp_photo_url || member.ktp_photo_path
    return {
      id: 'ktp',
      label: 'e-KTP (Wajib)',
      category: 'Kependudukan',
      number: member.id_card_number,
      photo,
      hasDoc: Boolean(photo || member.id_card_number),
      emptyTitle: 'Berkas e-KTP Belum Diunggah',
      emptyDesc: 'Anggota belum mengunggah foto fisik e-KTP resmi ke profil akun.',
      tagColor: 'text-[#D90429] border-[#D90429]/30 bg-[#D90429]/10',
    }
  }, [activeDocTab, member])

  const handleSwitchTab = (tabId) => {
    setActiveDocTab(tabId)
    setIsZoomed(false)
    setIsImageError(false)
    let photo = null
    if (tabId === 'sim_a') photo = member?.sim_a_photo_url || member?.sim_a_photo_path
    else if (tabId === 'sim_c') photo = member?.sim_c_photo_url || member?.sim_c_photo_path
    else photo = member?.ktp_photo_url || member?.ktp_photo_path
    setIsImageLoading(Boolean(photo))
  }

  const handleRejectSubmit = (e) => {
    e.preventDefault()
    if (!rejectReason.trim()) return
    onReject(member.id, rejectReason)
  }

  if (!member) return null

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="dossier-modal-title"
      tabIndex={-1}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md overflow-y-auto"
    >
      <div className="relative w-full max-w-4xl max-h-[92vh] flex flex-col rounded-3xl border border-white/10 bg-[#141416] shadow-2xl overflow-hidden my-auto animate-fade-in">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-4 bg-[#0B0C0E]/70 shrink-0">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-[#D90429]/10 border border-[#D90429]/30 flex items-center justify-center text-[#D90429]">
              <ShieldCheck size={18} />
            </div>
            <div>
              <h3 id="dossier-modal-title" className="text-base font-bold text-[#F5F5F7] font-display">
                {member.name} (ID #{member.id})
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              ref={closeButtonRef}
              type="button"
              onClick={onClose}
              aria-label="Tutup Dossier"
              className="rounded-xl p-2 text-[#9DA1AD] hover:bg-white/10 hover:text-white transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D90429] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B0C0E]"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Modal Body: Two-Panel Grid */}
        <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* Panel Kiri: Dokumen Identitas & Lisensi Driver (md:col-span-7) */}
          <div className="md:col-span-7 space-y-3">
            {/* Segmented Document Switcher Tabs */}
            <div
              role="tablist"
              aria-label="Pilih dokumen legalitas untuk diinspeksi"
              className="flex items-center gap-1.5 p-1 rounded-2xl bg-[#0B0C0E] border border-white/10"
            >
              <button
                type="button"
                role="tab"
                id="doc-tab-ktp"
                aria-selected={activeDocTab === 'ktp'}
                aria-controls="doc-tabpanel"
                onClick={() => handleSwitchTab('ktp')}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-mono font-bold transition ${
                  activeDocTab === 'ktp'
                    ? 'bg-white/10 text-white shadow-sm border border-white/10'
                    : 'text-[#9DA1AD] hover:text-white hover:bg-white/5 border border-transparent'
                }`}
              >
                <FileText size={13} className={activeDocTab === 'ktp' ? 'text-[#D90429]' : 'text-[#636773]'} />
                <span>e-KTP</span>
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    member.ktp_photo_url || member.ktp_photo_path ? 'bg-emerald-400' : 'bg-rose-500'
                  }`}
                  title={member.ktp_photo_url || member.ktp_photo_path ? 'Berkas e-KTP Ada' : 'Berkas e-KTP Belum Ada'}
                />
              </button>

              <button
                type="button"
                role="tab"
                id="doc-tab-sim-a"
                aria-selected={activeDocTab === 'sim_a'}
                aria-controls="doc-tabpanel"
                onClick={() => handleSwitchTab('sim_a')}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-mono font-bold transition ${
                  activeDocTab === 'sim_a'
                    ? 'bg-white/10 text-white shadow-sm border border-white/10'
                    : 'text-[#9DA1AD] hover:text-white hover:bg-white/5 border border-transparent'
                }`}
              >
                <CarFront size={13} className={activeDocTab === 'sim_a' ? 'text-sky-400' : 'text-[#636773]'} />
                <span>SIM A (Mobil)</span>
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    member.sim_a_photo_url || member.sim_a_photo_path ? 'bg-sky-400' : 'bg-[#636773]'
                  }`}
                  title={member.sim_a_photo_url || member.sim_a_photo_path ? 'Berkas SIM A Ada' : 'Berkas SIM A Belum Ada'}
                />
              </button>

              <button
                type="button"
                role="tab"
                id="doc-tab-sim-c"
                aria-selected={activeDocTab === 'sim_c'}
                aria-controls="doc-tabpanel"
                onClick={() => handleSwitchTab('sim_c')}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-mono font-bold transition ${
                  activeDocTab === 'sim_c'
                    ? 'bg-white/10 text-white shadow-sm border border-white/10'
                    : 'text-[#9DA1AD] hover:text-white hover:bg-white/5 border border-transparent'
                }`}
              >
                <Bike size={13} className={activeDocTab === 'sim_c' ? 'text-amber-400' : 'text-[#636773]'} />
                <span>SIM C (Motor)</span>
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    member.sim_c_photo_url || member.sim_c_photo_path ? 'bg-amber-400' : 'bg-[#636773]'
                  }`}
                  title={member.sim_c_photo_url || member.sim_c_photo_path ? 'Berkas SIM C Ada' : 'Berkas SIM C Belum Ada'}
                />
              </button>
            </div>

            {/* Sub-header Foto */}
            <div className="flex items-center justify-between pt-1">
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-mono text-[#9DA1AD] uppercase tracking-wider block">
                  {currentDoc?.label || 'Berkas Dokumen'}
                </span>
                <span className={`px-2 py-0.5 rounded-full text-[9.5px] font-mono font-bold uppercase border ${currentDoc?.tagColor}`}>
                  {currentDoc?.category}
                </span>
              </div>
              {currentDoc?.photo && (
                <a
                  href={resolveStorageUrl(currentDoc.photo)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[10.5px] font-mono text-[#CBD0DC] hover:text-white transition"
                >
                  <ExternalLink size={11} /> Buka Tab Baru
                </a>
              )}
            </div>

            {/* Container Gambar Dokumen */}
            <div
              id="doc-tabpanel"
              role="tabpanel"
              aria-labelledby={`doc-tab-${activeDocTab}`}
              className={`aspect-[16/10] w-full rounded-2xl overflow-hidden border border-white/10 bg-[#0B0C0E] flex items-center justify-center relative transition group ${
                isZoomed ? 'ring-2 ring-[#D90429]' : ''
              }`}
            >
              {currentDoc?.photo ? (
                <>
                  <img
                    src={resolveStorageUrl(currentDoc.photo)}
                    alt={`Berkas ${currentDoc.label} - ${member.name}`}
                    className={`w-full h-full object-contain transition duration-200 ${
                      isImageError ? 'hidden' : isImageLoading ? 'opacity-0' : 'opacity-100'
                    } ${isZoomed ? 'scale-125' : 'group-hover:scale-105'}`}
                    onLoad={() => setIsImageLoading(false)}
                    onError={(e) => {
                      const currentSrc = e.currentTarget.src
                      if (currentSrc.includes('://') && !e.currentTarget.dataset.retried) {
                        e.currentTarget.dataset.retried = 'true'
                        try {
                          e.currentTarget.src = new URL(currentSrc).pathname
                          return
                        } catch {
                          // ignore
                        }
                      }
                      setIsImageLoading(false)
                      setIsImageError(true)
                    }}
                  />
                  {!isImageError && (
                    <button
                      type="button"
                      disabled={isImageLoading}
                      onClick={() => setIsZoomed((z) => !z)}
                      aria-label={isZoomed ? `Perkecil berkas ${currentDoc.label}` : `Perbesar berkas ${currentDoc.label}`}
                      aria-pressed={isZoomed}
                      className="absolute inset-0 z-10 cursor-zoom-in rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#D90429] disabled:cursor-wait"
                    />
                  )}
                  {isImageLoading && (
                    <div
                      role="status"
                      aria-live="polite"
                      className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-2 bg-[#0B0C0E]/90 text-xs text-[#CBD0DC]"
                    >
                      <Loader2 size={22} className="animate-spin text-[#D90429]" aria-hidden="true" />
                      <span>Memuat berkas {currentDoc.label}...</span>
                    </div>
                  )}
                  {isImageError && (
                    <div
                      role="alert"
                      aria-live="assertive"
                      className="absolute inset-0 z-20 flex flex-col items-center justify-center p-6 text-center bg-[#0B0C0E] space-y-2"
                    >
                      <AlertTriangle size={24} className="text-amber-400" aria-hidden="true" />
                      <span className="font-mono text-xs text-amber-300 font-bold">
                        Gagal Memuat Berkas {currentDoc.label}
                      </span>
                      <p className="text-[11px] text-[#9DA1AD] max-w-xs">
                        Berkas foto tidak dapat ditampilkan langsung. Anda dapat mencoba memuat ulang atau membuka berkas di tab baru.
                      </p>
                      <div className="flex items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => {
                            setIsImageError(false)
                            setIsImageLoading(true)
                          }}
                          className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[10.5px] font-mono text-white transition cursor-pointer"
                        >
                          Muat Ulang
                        </button>
                        <a
                          href={resolveStorageUrl(currentDoc.photo)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2.5 py-1 rounded-lg border border-white/20 text-[10.5px] font-mono text-[#CBD0DC] hover:text-white transition inline-flex items-center gap-1"
                        >
                          <ExternalLink size={11} /> Buka Tab Baru
                        </a>
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <div className="flex flex-col items-center justify-center p-8 text-center space-y-2">
                  {activeDocTab === 'sim_a' ? (
                    <CarFront size={36} className="text-[#636773] opacity-40" />
                  ) : activeDocTab === 'sim_c' ? (
                    <Bike size={36} className="text-[#636773] opacity-40" />
                  ) : (
                    <FileText size={36} className="text-[#636773] opacity-40" />
                  )}
                  <span className="font-mono text-xs text-[#9DA1AD] font-semibold block">
                    {currentDoc?.emptyTitle}
                  </span>
                  <p className="text-[10.5px] text-[#636773] max-w-xs leading-relaxed">
                    {currentDoc?.emptyDesc}
                  </p>
                  {activeDocTab !== 'ktp' && (
                    <span className="inline-block px-2.5 py-1 rounded-full text-[9.5px] font-mono text-[#9DA1AD] bg-white/[0.03] border border-white/5 mt-2">
                      *Pelanggan tetap dapat menyewa unit kategori lain sesuai SIM yang valid.
                    </span>
                  )}
                </div>
              )}
            </div>
            <span className="text-[10px] font-mono text-[#636773] block text-center">
              *Klik gambar untuk memperbesar resolusi inspeksi fisik.
            </span>
          </div>

          {/* Panel Kanan: Rincian Teks Identitas & Aksi (md:col-span-5) */}
          <div className="md:col-span-5 space-y-4 flex flex-col justify-between">
            <div className="space-y-3">
              <span className="text-[11px] font-mono text-[#9DA1AD] uppercase tracking-wider block">
                Rincian Verifikasi Legalitas
              </span>

              <div className="rounded-2xl border border-white/10 bg-[#0B0C0E] p-4 space-y-3 text-xs font-mono">
                {/* Nama */}
                <div>
                  <span className="text-[10px] text-[#9DA1AD] block">Nama Lengkap Sesuai Akun</span>
                  <strong className="text-[#F5F5F7] text-sm block mt-0.5">{member.name}</strong>
                </div>

                {/* NIK */}
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-[#9DA1AD] block">Nomor Induk Kependudukan (NIK)</span>
                    <span
                      className={`text-[9.5px] font-mono px-2 py-0.5 rounded-full ${
                        member.ktp_photo_url || member.ktp_photo_path
                          ? 'text-emerald-400 bg-emerald-500/10 border border-emerald-500/20'
                          : 'text-[#9DA1AD] bg-white/5 border border-white/5'
                      }`}
                    >
                      {member.ktp_photo_url || member.ktp_photo_path ? 'Berkas Ada' : 'Belum Ada'}
                    </span>
                  </div>
                  <span className="text-emerald-400 font-bold text-sm tracking-widest block mt-0.5">
                    {member.id_card_number || 'Belum diisi'}
                  </span>
                </div>

                {/* Nomor SIM A & SIM C */}
                <div className="grid grid-cols-2 gap-2 pt-1 border-t border-white/5">
                  <div className="p-2.5 rounded-xl bg-white/[0.02] border border-white/5">
                    <div className="flex items-center justify-between">
                      <span className="text-[9.5px] text-[#9DA1AD] flex items-center gap-1">
                        <CarFront size={11} className="text-sky-400" /> No. SIM A
                      </span>
                      <span
                        className={`text-[8.5px] px-1.5 py-0.5 rounded font-mono font-bold ${
                          member.sim_a_photo_url || member.sim_a_photo_path
                            ? 'text-sky-400 bg-sky-500/10'
                            : 'text-[#636773] bg-white/5'
                        }`}
                      >
                        {member.sim_a_photo_url || member.sim_a_photo_path ? 'Ada' : 'Kosong'}
                      </span>
                    </div>
                    <span className="text-[#F5F5F7] font-bold text-xs tracking-wider block mt-1 truncate">
                      {member.sim_a_number || 'Belum diisi'}
                    </span>
                  </div>

                  <div className="p-2.5 rounded-xl bg-white/[0.02] border border-white/5">
                    <div className="flex items-center justify-between">
                      <span className="text-[9.5px] text-[#9DA1AD] flex items-center gap-1">
                        <Bike size={11} className="text-amber-400" /> No. SIM C
                      </span>
                      <span
                        className={`text-[8.5px] px-1.5 py-0.5 rounded font-mono font-bold ${
                          member.sim_c_photo_url || member.sim_c_photo_path
                            ? 'text-amber-400 bg-amber-500/10'
                            : 'text-[#636773] bg-white/5'
                        }`}
                      >
                        {member.sim_c_photo_url || member.sim_c_photo_path ? 'Ada' : 'Kosong'}
                      </span>
                    </div>
                    <span className="text-[#F5F5F7] font-bold text-xs tracking-wider block mt-1 truncate">
                      {member.sim_c_number || 'Belum diisi'}
                    </span>
                  </div>
                </div>

                {/* Matriks Otorisasi Pengemudian */}
                <div className="p-3 rounded-xl bg-[#141416] border border-white/10 space-y-2">
                  <span className="text-[9.5px] font-mono text-[#9DA1AD] uppercase tracking-wider block font-bold">
                    Matriks Otorisasi Pengemudian
                  </span>
                  <div className="grid grid-cols-2 gap-2 text-[10.5px]">
                    <div className="flex items-center justify-between p-2 rounded-lg bg-black/40 border border-white/5">
                      <span className="text-[#9DA1AD] flex items-center gap-1.5">
                        <CarFront size={12} className="text-sky-400" /> Sewa Mobil
                      </span>
                      <span
                        className={`font-bold ${
                          member.sim_a_photo_url || member.sim_a_number ? 'text-emerald-400' : 'text-[#636773]'
                        }`}
                      >
                        {member.sim_a_photo_url || member.sim_a_number ? 'READY' : 'BUTUH SIM A'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between p-2 rounded-lg bg-black/40 border border-white/5">
                      <span className="text-[#9DA1AD] flex items-center gap-1.5">
                        <Bike size={12} className="text-amber-400" /> Sewa Motor
                      </span>
                      <span
                        className={`font-bold ${
                          member.sim_c_photo_url || member.sim_c_number ? 'text-emerald-400' : 'text-[#636773]'
                        }`}
                      >
                        {member.sim_c_photo_url || member.sim_c_number ? 'READY' : 'BUTUH SIM C'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Kontak WhatsApp & Link */}
                <div>
                  <span className="text-[10px] text-[#9DA1AD] block">Kontak WhatsApp Pelanggan</span>
                  <div className="flex items-center justify-between gap-2 mt-0.5">
                    <span className="text-[#F5F5F7] font-semibold">{member.phone || '-'}</span>
                    {formatWaUrl(member.phone) && (
                      <a
                        href={formatWaUrl(member.phone)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-600/20 border border-emerald-500/30 px-2 py-1 text-[10.5px] text-emerald-300 hover:bg-emerald-600/30 transition"
                      >
                        <Phone size={10} /> WhatsApp
                      </a>
                    )}
                  </div>
                </div>

                {/* Email */}
                <div>
                  <span className="text-[10px] text-[#9DA1AD] block">Alamat Email</span>
                  <span className="text-[#CBD0DC] truncate block mt-0.5">{member.email}</span>
                </div>

                {/* Status KYC */}
                <div>
                  <span className="text-[10px] text-[#9DA1AD] block">Status Verifikasi Saat Ini</span>
                  <div className="mt-1">
                    {member.kyc_status === 'verified' ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-mono font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 uppercase">
                        <CheckCircle2 size={11} /> TERVERIFIKASI
                      </span>
                    ) : member.kyc_status === 'pending' ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-mono font-bold bg-amber-500/10 text-amber-400 border border-amber-500/30 uppercase animate-pulse">
                        <Clock size={11} /> MENUNGGU KURASI
                      </span>
                    ) : member.kyc_status === 'rejected' ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-mono font-bold bg-rose-500/10 text-rose-400 border border-rose-500/30 uppercase">
                        <AlertTriangle size={11} /> DITOLAK
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-mono font-bold bg-white/[0.04] text-[#9DA1AD] border border-white/10 uppercase">
                        <ShieldAlert size={11} /> BELUM UNGGAH
                      </span>
                    )}
                  </div>
                </div>

                {/* Catatan Penolakan jika ada */}
                {member.kyc_rejected_reason && (
                  <div className="p-3 rounded-xl bg-rose-500/[0.08] border border-rose-500/25 space-y-1">
                    <span className="text-[10px] font-bold uppercase text-rose-400 block">
                      Catatan Evaluasi Kurator:
                    </span>
                    <p className="text-[11px] text-rose-200/90 leading-relaxed">
                      {member.kyc_rejected_reason}
                    </p>
                  </div>
                )}
              </div>

              {/* Form Penolakan (Toggle) */}
              {showRejectForm && (
                <form
                  onSubmit={handleRejectSubmit}
                  className="space-y-3 p-4 rounded-2xl border border-rose-500/30 bg-rose-500/[0.05] animate-fade-in"
                >
                  <label
                    htmlFor="member-reject-reason-input"
                    className="block text-[11px] font-mono uppercase text-rose-300 font-bold"
                  >
                    Catatan Evaluasi / Alasan Penolakan Dokumen <span className="text-[#D90429]">*</span>
                  </label>
                  <textarea
                    id="member-reject-reason-input"
                    rows="3"
                    maxLength={500}
                    required
                    value={rejectReason}
                    onChange={(e) => setRejectReason(e.target.value)}
                    aria-describedby="member-reject-reason-count"
                    placeholder="Contoh: Foto fisik e-KTP/SIM buram, data identitas tidak terbaca jelas, atau masa berlaku berkas tidak valid..."
                    className="w-full rounded-xl border border-rose-500/30 bg-[#0B0C0E] p-3 text-xs text-[#F5F5F7] placeholder:text-[#636773] focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-500"
                  />
                  <p
                    id="member-reject-reason-count"
                    aria-live="polite"
                    aria-atomic="true"
                    className="text-right text-[10px] font-mono text-[#9DA1AD]"
                  >
                    {rejectReason.length}/500 karakter
                  </p>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setShowRejectForm(false)
                        setRejectReason('')
                      }}
                      className="rounded-xl border border-white/10 px-3 py-1.5 text-xs font-mono text-[#9DA1AD] hover:bg-white/5 transition"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      disabled={isRejecting}
                      className="rounded-xl bg-rose-600 px-4 py-1.5 text-xs font-bold uppercase text-white hover:bg-rose-500 flex items-center gap-1.5 disabled:opacity-50 transition"
                    >
                      {isRejecting ? (
                        <>
                          <Loader2 size={12} className="animate-spin" />
                          <span>Memproses...</span>
                        </>
                      ) : (
                        <>
                          <X size={12} />
                          <span>Kirim Penolakan</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>

            {/* Action Buttons Bar */}
            {!showRejectForm && (
              <div className="pt-2 border-t border-white/10 flex flex-wrap items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl border border-white/10 px-4 py-2.5 text-xs font-mono text-[#9DA1AD] hover:bg-white/5 transition"
                >
                  Tutup
                </button>

                {member.kyc_status !== 'verified' && (
                  <button
                    type="button"
                    onClick={() => setShowRejectForm(true)}
                    disabled={isRejecting || isVerifying}
                    className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs font-bold uppercase text-rose-400 hover:bg-rose-500 hover:text-white transition flex items-center gap-1.5"
                  >
                    <X size={14} /> Tolak Verifikasi
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => onVerify(member.id)}
                  disabled={isVerifying || isRejecting || member.kyc_status === 'verified'}
                  className="rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold uppercase text-white hover:bg-emerald-500 transition shadow-md shadow-emerald-950 flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isVerifying ? (
                    <>
                      <Loader2 size={14} className="animate-spin" />
                      <span>Menyetujui...</span>
                    </>
                  ) : (
                    <>
                      <Check size={14} />
                      <span>{member.kyc_status === 'verified' ? 'Telah Disetujui' : 'Setujui Keanggotaan'}</span>
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
