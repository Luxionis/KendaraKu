import React, { useState, useMemo, useEffect } from 'react'
import {
  Users,
  AlertCircle,
  RefreshCw,
  Search,
  X,
  Phone,
  Mail,
  Calendar,
  CheckCircle2,
  Clock,
  AlertTriangle,
  ShieldAlert,
  Loader2,
  Eye,
  ChevronDown,
} from 'lucide-react'
import { maskNik, formatWaUrl, formatDateID } from '../adminUtils'

export default function AdminMembersView({
  members = [],
  filteredMembers = [],
  memberCounts,
  isLoadingMembers,
  membersError,
  fetchMembers,
  memberSearchQuery,
  setMemberSearchQuery,
  memberKycFilter,
  setMemberKycFilter,
  onOpenDossier,
}) {
  const [visibleCount, setVisibleCount] = useState(10)

  // Reset kuota tampil ke 10 setiap kali filter atau pencarian berubah
  useEffect(() => {
    setVisibleCount(10)
  }, [memberKycFilter, memberSearchQuery])

  // Pengurutan data anggota: Prioritas 'pending' teratas, lalu timestamp descending (terbaru ke terlama)
  const sortedMembers = useMemo(() => {
    return [...(filteredMembers || [])].sort((a, b) => {
      const statusA = (a.kyc_status || 'unverified').toLowerCase()
      const statusB = (b.kyc_status || 'unverified').toLowerCase()
      if (statusA === 'pending' && statusB !== 'pending') return -1
      if (statusB === 'pending' && statusA !== 'pending') return 1

      const timeA = a.created_at ? new Date(a.created_at).getTime() : a.id || 0
      const timeB = b.created_at ? new Date(b.created_at).getTime() : b.id || 0
      return timeB - timeA
    })
  }, [filteredMembers])

  const visibleMembers = useMemo(() => {
    return sortedMembers.slice(0, visibleCount)
  }, [sortedMembers, visibleCount])
  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header & Metric Strip */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold font-display text-[#F5F5F7] flex items-center gap-2">
            <Users size={20} className="text-[#D90429]" />
            Daftar Anggota &amp; Verifikasi Dokumen
          </h2>
          <p className="text-xs text-[#9DA1AD] mt-1 font-sans">
            Verifikasi berkas e-KTP dan identitas pelanggan untuk otoritas hak sewa armada KendaraKu.
          </p>
        </div>

        {/* Status Counters Pill Strip */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-xl border border-white/10 bg-[#141416] px-3 py-1.5 text-xs font-mono text-[#CBD0DC]">
            Total: <strong className="text-[#F5F5F7]">{memberCounts.total}</strong>
          </span>
          <span className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-xs font-mono text-amber-400">
            Menunggu: <strong>{memberCounts.pending}</strong>
          </span>
          <span className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-mono text-emerald-400">
            Terverifikasi: <strong>{memberCounts.verified}</strong>
          </span>
          <span className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-mono text-rose-400">
            Ditolak: <strong>{memberCounts.rejected}</strong>
          </span>
        </div>
      </div>

      {/* Error Notification if Backend 404 or connection failure */}
      {membersError && (
        <div
          role="alert"
          className="flex items-start justify-between gap-3 p-4 rounded-2xl bg-amber-500/[0.08] border border-amber-500/25 text-xs font-mono text-amber-300"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle size={16} className="text-amber-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-amber-200 block mb-0.5">Status Integrasi Backend</span>
              <p className="text-[11.5px] text-amber-300/90 leading-relaxed">{membersError}</p>
            </div>
          </div>
          <button
            onClick={fetchMembers}
            disabled={isLoadingMembers}
            aria-busy={isLoadingMembers}
            className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-[11px] font-bold uppercase text-amber-300 hover:bg-amber-500/20 transition shrink-0"
          >
            <RefreshCw size={11} className={isLoadingMembers ? 'animate-spin' : ''} /> Coba Lagi
          </button>
        </div>
      )}

      {/* Filter & Search Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        {/* Search Box */}
        <div className="relative w-full max-w-md">
          <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9DA1AD]" />
          <input
            type="text"
            value={memberSearchQuery}
            onChange={(e) => setMemberSearchQuery(e.target.value)}
            placeholder="Cari nama, email, nomor WA, atau NIK..."
            aria-label="Pencarian daftar anggota"
            className="w-full bg-[#141416] border border-white/10 rounded-xl pl-9 pr-3.5 py-2.5 text-xs font-mono text-[#F5F5F7] placeholder:text-[#636773] focus:outline-none focus:ring-1 focus:ring-[#D90429] focus:border-[#D90429]/60 transition"
          />
          {memberSearchQuery && (
            <button
              onClick={() => setMemberSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9DA1AD] hover:text-white"
              aria-label="Hapus kata kunci pencarian"
            >
              <X size={13} />
            </button>
          )}
        </div>

        {/* Status Filter Buttons & Refresh */}
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: 'all', label: 'Semua', count: memberCounts.total },
            { id: 'pending', label: 'Menunggu', count: memberCounts.pending },
            { id: 'verified', label: 'Terverifikasi', count: memberCounts.verified },
            { id: 'rejected', label: 'Ditolak', count: memberCounts.rejected },
            { id: 'unverified', label: 'Belum Unggah', count: memberCounts.unverified },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setMemberKycFilter(tab.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-mono transition flex items-center gap-1.5 ${
                memberKycFilter === tab.id
                  ? 'bg-[#D90429] text-white font-bold shadow-md shadow-[#D90429]/20'
                  : 'border border-white/10 bg-[#141416] text-[#9DA1AD] hover:border-white/20 hover:text-white'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                  memberKycFilter === tab.id ? 'bg-black/30 text-white' : 'bg-white/5 text-[#9DA1AD]'
                }`}
              >
                {tab.count}
              </span>
            </button>
          ))}

          <button
            onClick={fetchMembers}
            disabled={isLoadingMembers}
            title="Segarkan daftar anggota"
            aria-label="Segarkan daftar anggota"
            className="p-2 rounded-xl border border-white/10 bg-[#141416] text-[#9DA1AD] hover:border-white/20 hover:text-white transition disabled:opacity-50"
          >
            <RefreshCw size={14} className={isLoadingMembers ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {/* High-Density Ledger Table */}
      <div className="overflow-x-auto rounded-3xl border border-white/10 bg-[#141416]">
        <table className="w-full text-left text-xs font-mono">
          <thead className="border-b border-white/10 bg-[#0B0C0E]/60 text-[#9DA1AD] uppercase text-[10px] tracking-wider">
            <tr>
              <th className="p-4">Anggota / Profil</th>
              <th className="p-4">Kontak (WhatsApp &amp; Email)</th>
              <th className="p-4">Nomor NIK &amp; Dokumen SIM</th>
              <th className="p-4">Status Verifikasi</th>
              <th className="p-4">Tanggal Bergabung</th>
              <th className="p-4 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5 text-[#F5F5F7]">
            {isLoadingMembers && members.length === 0 ? (
              <tr>
                <td colSpan="6" className="p-12 text-center text-xs text-[#9DA1AD]">
                  <Loader2 size={24} className="animate-spin text-[#D90429] mx-auto mb-2" />
                  <span>Memuat data keanggotaan dari backend...</span>
                </td>
              </tr>
            ) : membersError && members.length === 0 ? (
              <tr>
                <td colSpan="6" className="p-12 text-center text-xs text-[#9DA1AD]">
                  <AlertCircle size={24} className="text-amber-400 mx-auto mb-2" />
                  <span>Daftar anggota tidak dapat dimuat. Periksa pesan error dan coba lagi.</span>
                </td>
              </tr>
            ) : visibleMembers.length > 0 ? (
              visibleMembers.map((member) => {
                const status = (member.kyc_status || 'unverified').toLowerCase()
                const waUrl = formatWaUrl(member.phone)

                return (
                  <tr key={member.id} className="hover:bg-white/[0.02] transition">
                    {/* Col 1: Avatar & Nama */}
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-white/10 to-white/5 border border-white/10 flex items-center justify-center font-display font-bold text-sm text-[#F5F5F7] shrink-0">
                          {(member.name || 'U').charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <span className="block font-bold text-[#F5F5F7] truncate max-w-[180px]">
                            {member.name || 'Tanpa Nama'}
                          </span>
                          <span className="text-[10px] font-mono text-[#9DA1AD]">
                            ID #{member.id}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Col 2: Kontak WA & Email */}
                    <td className="p-4">
                      <div className="space-y-1">
                        {waUrl ? (
                          <a
                            href={waUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-[11px] text-[#CBD0DC] hover:text-emerald-400 transition"
                            title="Chat via WhatsApp"
                          >
                            <Phone size={11} className="text-emerald-400 shrink-0" />
                            <span>{member.phone || '-'}</span>
                          </a>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 text-[11px] text-[#636773]">
                            <Phone size={11} className="shrink-0" />
                            <span>{member.phone || '-'}</span>
                          </span>
                        )}
                        <a
                          href={`mailto:${member.email}`}
                          className="inline-flex items-center gap-1.5 text-[10.5px] text-[#9DA1AD] hover:text-white truncate max-w-[200px] transition"
                          title={member.email}
                        >
                          <Mail size={11} className="shrink-0 text-[#636773]" />
                          <span className="truncate">{member.email}</span>
                        </a>
                      </div>
                    </td>

                    {/* Col 3: NIK (Masked) & Dokumen Lisensi Driver */}
                    <td className="p-4">
                      <div className="font-mono text-[11px] tracking-wider text-[#CBD0DC]">
                        {maskNik(member.id_card_number)}
                      </div>
                      <div className="flex items-center gap-1.5 mt-1.5">
                        <span
                          className={`inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-mono font-bold ${
                            member.ktp_photo_url || member.ktp_photo_path
                              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/25'
                              : 'bg-white/[0.04] text-[#636773] border border-white/5'
                          }`}
                          title={member.ktp_photo_url || member.ktp_photo_path ? 'Berkas e-KTP terunggah' : 'Berkas e-KTP belum diunggah'}
                        >
                          KTP
                        </span>
                        <span
                          className={`inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-mono font-bold ${
                            member.sim_a_photo_url || member.sim_a_photo_path || member.sim_a_number
                              ? 'bg-sky-500/10 text-sky-400 border border-sky-500/25'
                              : 'bg-white/[0.04] text-[#636773] border border-white/5'
                          }`}
                          title={member.sim_a_photo_url || member.sim_a_photo_path ? 'SIM A (Mobil) terunggah' : 'SIM A belum diunggah'}
                        >
                          SIM A
                        </span>
                        <span
                          className={`inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-mono font-bold ${
                            member.sim_c_photo_url || member.sim_c_photo_path || member.sim_c_number
                              ? 'bg-amber-500/10 text-amber-400 border border-amber-500/25'
                              : 'bg-white/[0.04] text-[#636773] border border-white/5'
                          }`}
                          title={member.sim_c_photo_url || member.sim_c_photo_path ? 'SIM C (Motor) terunggah' : 'SIM C belum diunggah'}
                        >
                          SIM C
                        </span>
                      </div>
                    </td>

                    {/* Col 4: Status KYC (Multi-sensory Badge) */}
                    <td className="p-4">
                      {status === 'verified' ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-mono font-bold tracking-wider bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 uppercase">
                          <CheckCircle2 size={11} aria-hidden="true" /> VERIFIED
                        </span>
                      ) : status === 'pending' ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-mono font-bold tracking-wider bg-amber-500/10 text-amber-400 border border-amber-500/30 uppercase animate-pulse">
                          <Clock size={11} aria-hidden="true" /> PENDING
                        </span>
                      ) : status === 'rejected' ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-mono font-bold tracking-wider bg-rose-500/10 text-rose-400 border border-rose-500/30 uppercase">
                          <AlertTriangle size={11} aria-hidden="true" /> REJECTED
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-mono font-bold tracking-wider bg-white/[0.04] text-[#9DA1AD] border border-white/10 uppercase">
                          <ShieldAlert size={11} aria-hidden="true" /> UNVERIFIED
                        </span>
                      )}
                    </td>

                    {/* Col 5: Tanggal Bergabung */}
                    <td className="p-4 text-[11px] text-[#9DA1AD]">
                      <div className="flex items-center gap-1.5">
                        <Calendar size={11} className="shrink-0 text-[#636773]" />
                        <span>{formatDateID(member.created_at)}</span>
                      </div>
                    </td>

                    {/* Col 6: Aksi */}
                    <td className="p-4 text-right">
                      <button
                        onClick={(e) => onOpenDossier(member, e.currentTarget)}
                        className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition shadow-sm ${
                          status === 'pending'
                            ? 'bg-[#D90429] hover:bg-[#b00320] text-white shadow-[#D90429]/30'
                            : 'border border-white/10 bg-white/5 text-[#F5F5F7] hover:bg-white/10 hover:border-white/20'
                        }`}
                      >
                        <Eye size={13} />
                        <span>Lihat Bukti</span>
                      </button>
                    </td>
                  </tr>
                )
              })
            ) : (
              <tr>
                <td colSpan="6" className="p-12 text-center text-xs text-[#9DA1AD]">
                  <Users size={32} className="text-[#636773] mx-auto mb-2 opacity-40" />
                  <span className="block font-semibold text-[#F5F5F7]">Tidak Ada Anggota yang Sesuai</span>
                  <p className="text-[11px] text-[#9DA1AD] mt-1 max-w-sm mx-auto">
                    {members.length === 0
                      ? 'Belum ada data anggota yang tersinkronisasi dari server.'
                      : 'Tidak ditemukan anggota yang sesuai dengan kata kunci atau filter status yang dipilih.'}
                  </p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Strip Kontrol Paginasi 10-Item Progressive Load More */}
      {!isLoadingMembers && sortedMembers.length > 0 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-1 text-xs font-mono text-[#9DA1AD]">
          <span>
            Menampilkan <strong className="text-[#F5F5F7]">{Math.min(visibleCount, sortedMembers.length)}</strong> dari <strong className="text-[#F5F5F7]">{sortedMembers.length}</strong> anggota terdaftar
          </span>

          {visibleCount < sortedMembers.length && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + 10)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white font-bold transition shadow-sm hover:border-[#D90429]/40 cursor-pointer"
              >
                <ChevronDown size={14} className="text-[#D90429]" />
                <span>Muat 10 Anggota Selanjutnya</span>
              </button>
              <button
                type="button"
                onClick={() => setVisibleCount(sortedMembers.length)}
                className="px-3 py-2 rounded-xl bg-white/[0.02] hover:bg-white/5 border border-white/5 text-[#9DA1AD] hover:text-white transition cursor-pointer"
              >
                Tampilkan Semua ({sortedMembers.length})
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
