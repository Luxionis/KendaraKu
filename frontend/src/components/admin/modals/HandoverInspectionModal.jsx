import React, { useState, useEffect, useRef, useMemo } from 'react'
import {
  X,
  KeyRound,
  Gauge,
  Fuel,
  MapPin,
  UserCheck,
  Camera,
  Loader2,
  ShieldAlert,
  Lock,
  AlertCircle,
} from 'lucide-react'
import { formatIDR } from '../adminUtils'

export default function HandoverInspectionModal({
  rental,
  adminUser,
  onClose,
  onSubmit,
  isSubmitting = false,
}) {
  const modalRef = useRef(null)

  // State Form BAST Serah Terima
  const [handoverLocation, setHandoverLocation] = useState('Garasi Utama KendaraKu Bali Atelier (Tuban)')
  const [officerName, setOfficerName] = useState(adminUser?.name || 'Staff Dispatch Atelier')
  const [recipientName, setRecipientName] = useState(rental?.user?.name || '')
  const [recipientPhone, setRecipientPhone] = useState(rental?.user?.phone || '')
  const [photoFile, setPhotoFile] = useState(null)
  const [photoPreview, setPhotoPreview] = useState(null)

  // State inspeksi per item unit kendaraan
  const [unitInspections, setUnitInspections] = useState({})

  // Inisialisasi data inspeksi saat rental berubah
  useEffect(() => {
    if (rental) {
      setRecipientName(rental.user?.name || '')
      setRecipientPhone(rental.user?.phone || '')
      setOfficerName(adminUser?.name || 'Staff Dispatch Atelier')
      setPhotoFile(null)
      setPhotoPreview(null)

      const initialMap = {}
      if (Array.isArray(rental.items)) {
        rental.items.forEach((item) => {
          initialMap[item.id] = {
            rental_item_id: item.id,
            initial_mileage: '',
            initial_fuel_level: '100%',
            stnk_verified: true,
            spare_key_included: false,
            tools_included: true,
            condition_notes: '',
          }
        })
      }
      setUnitInspections(initialMap)
    }
  }, [rental, adminUser])

  // Accessible keyboard focus trapping & Escape key listener
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !isSubmitting) {
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose, isSubmitting])

  // Evaluasi Status Finansial (Strict Settlement Guard)
  const { verifiedPaid, balanceDue, isFullySettled, hasPendingSettlement } = useMemo(() => {
    const payments = Array.isArray(rental?.payments) ? rental.payments : []
    const verified = payments
      .filter((p) => p?.status === 'verified' && (p?.payment_type === 'dp' || p?.payment_type === 'settlement'))
      .reduce((sum, p) => sum + (Number(p?.amount) || 0), 0)

    const grandTotal = Number(rental?.grand_total) || 0
    const due = Math.max(0, grandTotal - verified)
    const settlement = payments.find((p) => p?.payment_type === 'settlement')
    const pendingSettlement = settlement?.status === 'pending'
    const fullySettled = (due <= 0 && verified > 0) || settlement?.status === 'verified'

    return {
      verifiedPaid: verified,
      balanceDue: due,
      isFullySettled: fullySettled,
      hasPendingSettlement: pendingSettlement,
    }
  }, [rental])

  if (!rental) return null

  // Handler update field per unit
  const updateUnitField = (itemId, field, value) => {
    setUnitInspections((prev) => ({
      ...prev,
      [itemId]: {
        ...prev[itemId],
        [field]: value,
      },
    }))
  }

  // Handler pemilihan foto
  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0]
    if (file) {
      setPhotoFile(file)
      const objectUrl = URL.createObjectURL(file)
      setPhotoPreview(objectUrl)
    }
  }

  const handleRemovePhoto = () => {
    if (photoPreview) URL.revokeObjectURL(photoPreview)
    setPhotoFile(null)
    setPhotoPreview(null)
  }

  // Submit Handler
  const handleSubmitForm = (e) => {
    e.preventDefault()

    if (!isFullySettled) {
      alert(`Serah terima armada tidak dapat diproses. Transaksi belum lunas (Sisa tagihan: ${formatIDR(balanceDue)}).`)
      return
    }

    const formData = new FormData()
    formData.append('handover_location', handoverLocation)
    formData.append('officer_name', officerName)
    formData.append('recipient_name', recipientName)
    formData.append('recipient_phone', recipientPhone)

    if (photoFile) {
      formData.append('handover_photo', photoFile)
    }

    const itemsPayload = Object.values(unitInspections).map((insp) => ({
      rental_item_id: insp.rental_item_id,
      initial_mileage: Number(insp.initial_mileage) || 0,
      initial_fuel_level: insp.initial_fuel_level || '100%',
      stnk_verified: Boolean(insp.stnk_verified),
      spare_key_included: Boolean(insp.spare_key_included),
      tools_included: Boolean(insp.tools_included),
      condition_notes: insp.condition_notes || '',
    }))

    formData.append('items', JSON.stringify(itemsPayload))

    onSubmit(rental.id, formData)
  }

  const quickLocations = [
    'Garasi Utama (Tuban)',
    'Bandara Ngurah Rai',
    'Seminyak',
    'Nusa Dua',
  ]

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 sm:p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="handover-modal-title"
      ref={modalRef}
    >
      <div className="relative w-full max-w-2xl max-h-[88vh] flex flex-col rounded-3xl border border-white/10 bg-[#141416] shadow-2xl animate-fade-in text-[#F5F5F7] overflow-hidden">
        {/* Fixed Header */}
        <div className="shrink-0 flex items-center justify-between border-b border-white/10 px-5 py-3.5 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
              <KeyRound size={17} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[9.5px] uppercase font-bold text-cyan-400 tracking-wider">
                  BAST DIGITAL
                </span>
                <span className="rounded-full bg-white/5 px-2 py-0.2 text-[9.5px] font-mono text-[#9DA1AD]">
                  #{rental.booking_code}
                </span>
              </div>
              <h2 id="handover-modal-title" className="text-base sm:text-lg font-bold font-display text-[#F5F5F7]">
                Serah Terima Kunci &amp; Dispatch Armada
              </h2>
            </div>
          </div>
          <button
            onClick={onClose}
            disabled={isSubmitting}
            className="rounded-full p-1.5 text-[#9DA1AD] hover:bg-white/10 hover:text-white transition disabled:opacity-50"
            aria-label="Tutup Dialog BAST"
          >
            <X size={18} />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmitForm} className="flex flex-col flex-1 min-h-0">
          <div className="flex-1 overflow-y-auto px-5 py-4 sm:px-6 space-y-4">
            {/* Banner Peringatan Strict Settlement Guard */}
            {!isFullySettled && (
              <div className="p-3.5 rounded-2xl border border-amber-500/30 bg-amber-950/20 text-xs font-mono flex items-start gap-3 text-amber-300">
                <ShieldAlert size={18} className="shrink-0 text-amber-400 mt-0.5" />
                <div className="space-y-1">
                  <span className="font-bold text-amber-200 block uppercase tracking-wide">
                    Perhatian: Transaksi Belum Lunas 100%
                  </span>
                  <p className="text-[11px] text-amber-300/80 leading-relaxed font-sans">
                    {hasPendingSettlement
                      ? 'Customer telah mengunggah bukti pelunasan tetapi masih menunggu verifikasi admin di menu Pembayaran. BAST serah terima kunci terkunci hingga pelunasan diverifikasi.'
                      : `Sisa tagihan sewa belum lunas: ${formatIDR(balanceDue)}. Sesuai kebijakan pengamanan armada, serah terima kunci (BAST) hanya dapat disahkan setelah pembayaran lunas 100%.`}
                  </p>
                </div>
              </div>
            )}

            {/* Seksi 1: Ringkasan Penyewa & Legalitas */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 p-3 rounded-xl border border-white/5 bg-[#0B0C0E] text-xs font-mono">
              <div>
                <span className="text-[9.5px] uppercase text-[#9DA1AD] block">Penyewa:</span>
                <strong className="text-[#F5F5F7] block text-xs font-sans mt-0.5 truncate">{rental.user?.name}</strong>
                <span className="text-[10.5px] text-[#9DA1AD]">{rental.user?.phone || '-'}</span>
              </div>
              <div>
                <span className="text-[9.5px] uppercase text-[#9DA1AD] block">e-KTP / NIK:</span>
                <span className="text-[#F5F5F7] block text-[11px] mt-0.5 truncate">{rental.user?.id_card_number || 'Tidak tertera'}</span>
                <span className="inline-block mt-0.5 px-1.5 py-0.2 rounded text-[9px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  KYC: {rental.user?.kyc_status?.toUpperCase() || 'VERIFIED'}
                </span>
              </div>
              <div>
                <span className="text-[9.5px] uppercase text-[#9DA1AD] block">SIM Driver:</span>
                <div className="flex gap-1.5 mt-0.5">
                  <span className={`px-1.5 py-0.2 rounded text-[9px] font-bold ${rental.user?.sim_a_number ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20' : 'bg-white/5 text-zinc-500'}`}>
                    SIM A: {rental.user?.sim_a_number ? 'ADA' : '—'}
                  </span>
                  <span className={`px-1.5 py-0.2 rounded text-[9px] font-bold ${rental.user?.sim_c_number ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' : 'bg-white/5 text-zinc-500'}`}>
                    SIM C: {rental.user?.sim_c_number ? 'ADA' : '—'}
                  </span>
                </div>
              </div>
            </div>

            {/* Seksi 2: Form Inspeksi Per Unit Kendaraan */}
            <div className="space-y-3">
              <h3 className="text-[11px] font-mono uppercase font-bold text-[#9DA1AD] tracking-wider flex items-center gap-1.5">
                <Gauge size={13} className="text-cyan-400" />
                Inspeksi Fisik Armada ({rental.items?.length || 0} Unit)
              </h3>

              {rental.items?.map((item, idx) => {
                const currentInsp = unitInspections[item.id] || {}
                return (
                  <div key={item.id} className="p-3.5 rounded-xl border border-white/10 bg-[#0B0C0E]/70 space-y-3">
                    {/* Item Header */}
                    <div className="flex items-center justify-between pb-2 border-b border-white/5">
                      <div className="flex items-center gap-2">
                        <span className="h-5 w-5 rounded bg-cyan-500/10 text-cyan-400 font-mono text-[10px] font-bold flex items-center justify-center">
                          #{idx + 1}
                        </span>
                        <strong className="text-xs font-bold text-[#F5F5F7]">
                          {item.vehicle?.name}
                        </strong>
                      </div>
                      <span className="font-mono text-[11px] font-bold text-[#D90429] bg-white/5 px-2 py-0.5 rounded border border-white/5">
                        {item.vehicle?.license_plate}
                      </span>
                    </div>

                    {/* Grid Input ODO & Fuel */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {/* Odometer KM Awal */}
                      <div>
                        <label className="block text-[10px] font-mono uppercase text-[#9DA1AD] mb-1">
                          KM Odometer Awal <span className="text-[#D90429]">*</span>
                        </label>
                        <div className="relative">
                          <Gauge size={14} className="absolute left-3 top-2.5 text-[#9DA1AD]" />
                          <input
                            type="number"
                            required
                            min="0"
                            placeholder="cth: 12500"
                            value={currentInsp.initial_mileage || ''}
                            onChange={(e) => updateUnitField(item.id, 'initial_mileage', e.target.value)}
                            className="w-full rounded-lg border border-white/10 bg-[#141416] py-1.5 pl-9 pr-3 text-xs font-mono text-[#F5F5F7] placeholder-zinc-600 focus:border-cyan-500 focus:outline-none"
                          />
                        </div>
                      </div>

                      {/* Fuel Level Selector */}
                      <div>
                        <label className="block text-[10px] font-mono uppercase text-[#9DA1AD] mb-1">
                          Level BBM Awal <span className="text-[#D90429]">*</span>
                        </label>
                        <div className="grid grid-cols-4 gap-1">
                          {['25%', '50%', '75%', '100%'].map((lvl) => (
                            <button
                              key={lvl}
                              type="button"
                              onClick={() => updateUnitField(item.id, 'initial_fuel_level', lvl)}
                              className={`flex items-center justify-center gap-0.5 py-1.5 rounded-lg text-xs font-mono font-bold transition ${
                                currentInsp.initial_fuel_level === lvl
                                  ? 'bg-cyan-500 text-white shadow-sm'
                                  : 'bg-[#141416] border border-white/5 text-[#9DA1AD] hover:border-white/20'
                              }`}
                            >
                              <Fuel size={10} /> {lvl}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Checklist Kelengkapan Dokumen & Tools */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <label className="flex items-center gap-2 p-2 rounded-lg border border-white/5 bg-[#141416] cursor-pointer hover:border-white/15 transition">
                        <input
                          type="checkbox"
                          checked={currentInsp.stnk_verified ?? true}
                          onChange={(e) => updateUnitField(item.id, 'stnk_verified', e.target.checked)}
                          className="h-3.5 w-3.5 rounded accent-cyan-500 bg-black/40 border-white/20"
                        />
                        <span className="text-[10.5px] font-mono text-[#F5F5F7]">STNK Asli Unit</span>
                      </label>

                      <label className="flex items-center gap-2 p-2 rounded-lg border border-white/5 bg-[#141416] cursor-pointer hover:border-white/15 transition">
                        <input
                          type="checkbox"
                          checked={currentInsp.spare_key_included ?? false}
                          onChange={(e) => updateUnitField(item.id, 'spare_key_included', e.target.checked)}
                          className="h-3.5 w-3.5 rounded accent-cyan-500 bg-black/40 border-white/20"
                        />
                        <span className="text-[10.5px] font-mono text-[#F5F5F7]">Kunci Cadangan</span>
                      </label>

                      <label className="flex items-center gap-2 p-2 rounded-lg border border-white/5 bg-[#141416] cursor-pointer hover:border-white/15 transition">
                        <input
                          type="checkbox"
                          checked={currentInsp.tools_included ?? true}
                          onChange={(e) => updateUnitField(item.id, 'tools_included', e.target.checked)}
                          className="h-3.5 w-3.5 rounded accent-cyan-500 bg-black/40 border-white/20"
                        />
                        <span className="text-[10.5px] font-mono text-[#F5F5F7]">Toolkit / Serep</span>
                      </label>
                    </div>

                    {/* Catatan Kondisi Bodi Awal */}
                    <div>
                      <input
                        type="text"
                        placeholder="Catatan fisik bodi / goresan awal (opsional)..."
                        value={currentInsp.condition_notes || ''}
                        onChange={(e) => updateUnitField(item.id, 'condition_notes', e.target.value)}
                        className="w-full rounded-lg border border-white/10 bg-[#141416] px-3 py-1.5 text-xs font-mono text-[#F5F5F7] placeholder-zinc-600 focus:border-cyan-500 focus:outline-none"
                      />
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Seksi 3: Titik Temu, Petugas Dispatch & Foto */}
            <div className="p-3.5 rounded-xl border border-white/10 bg-[#0B0C0E]/70 space-y-3">
              <h3 className="text-[11px] font-mono uppercase font-bold text-[#9DA1AD] tracking-wider flex items-center gap-1.5">
                <MapPin size={13} className="text-cyan-400" />
                Logistik &amp; Berkas Foto Serah Terima
              </h3>

              {/* Lokasi Serah Terima */}
              <div>
                <label className="block text-[10px] font-mono uppercase text-[#9DA1AD] mb-1">
                  Titik Lokasi Serah Terima Kunci <span className="text-[#D90429]">*</span>
                </label>
                <div className="relative mb-1.5">
                  <MapPin size={14} className="absolute left-3 top-2.5 text-[#9DA1AD]" />
                  <input
                    type="text"
                    required
                    value={handoverLocation}
                    onChange={(e) => setHandoverLocation(e.target.value)}
                    placeholder="Lokasi serah terima..."
                    className="w-full rounded-lg border border-white/10 bg-[#141416] py-1.5 pl-9 pr-3 text-xs font-mono text-[#F5F5F7] focus:border-cyan-500 focus:outline-none"
                  />
                </div>
                <div className="flex flex-wrap gap-1">
                  {quickLocations.map((loc) => (
                    <button
                      key={loc}
                      type="button"
                      onClick={() => setHandoverLocation(loc)}
                      className="text-[9.5px] font-mono px-2 py-0.5 rounded bg-[#141416] border border-white/5 text-[#9DA1AD] hover:border-cyan-500/40 hover:text-white transition"
                    >
                      + {loc}
                    </button>
                  ))}
                </div>
              </div>

              {/* Petugas & Penerima */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-mono uppercase text-[#9DA1AD] mb-1">
                    Staf Dispatch Atelier <span className="text-[#D90429]">*</span>
                  </label>
                  <div className="relative">
                    <UserCheck size={14} className="absolute left-3 top-2.5 text-[#9DA1AD]" />
                    <input
                      type="text"
                      required
                      value={officerName}
                      onChange={(e) => setOfficerName(e.target.value)}
                      className="w-full rounded-lg border border-white/10 bg-[#141416] py-1.5 pl-9 pr-3 text-xs font-mono text-[#F5F5F7] focus:border-cyan-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-mono uppercase text-[#9DA1AD] mb-1">
                    Penerima Kunci di Lokasi
                  </label>
                  <input
                    type="text"
                    value={recipientName}
                    onChange={(e) => setRecipientName(e.target.value)}
                    className="w-full rounded-lg border border-white/10 bg-[#141416] px-3 py-1.5 text-xs font-mono text-[#F5F5F7] focus:border-cyan-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Upload Foto BAST / Odometer */}
              <div>
                <label className="block text-[10px] font-mono uppercase text-[#9DA1AD] mb-1">
                  Dokumentasi Foto Odometer / Serah Terima (Opsional):
                </label>

                {photoPreview ? (
                  <div className="relative inline-block border border-white/10 rounded-xl overflow-hidden bg-black/50">
                    <img
                      src={photoPreview}
                      alt="Preview foto serah terima"
                      className="h-24 w-36 object-cover"
                    />
                    <button
                      type="button"
                      onClick={handleRemovePhoto}
                      className="absolute top-1.5 right-1.5 p-1 rounded-full bg-black/70 text-white hover:bg-rose-600 transition"
                      aria-label="Hapus Foto"
                    >
                      <X size={12} />
                    </button>
                  </div>
                ) : (
                  <label className="flex items-center justify-center gap-2 p-3 rounded-xl border border-dashed border-white/15 bg-[#141416] hover:border-cyan-500/40 hover:bg-white/[0.02] cursor-pointer transition">
                    <Camera size={16} className="text-[#9DA1AD]" />
                    <span className="text-xs font-mono text-[#F5F5F7]">Unggah Foto BAST / Odometer</span>
                    <span className="text-[10px] font-mono text-[#9DA1AD]">(.jpg, .png maks 5 MB)</span>
                    <input
                      type="file"
                      accept=".jpg,.jpeg,.png"
                      onChange={handlePhotoChange}
                      className="hidden"
                    />
                  </label>
                )}
              </div>
            </div>
          </div>

          {/* Fixed Footer Actions */}
          <div className="shrink-0 flex items-center justify-end gap-2.5 px-5 py-3 sm:px-6 border-t border-white/10 bg-[#101012]">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 rounded-lg border border-white/10 bg-[#141416] text-xs font-mono font-bold text-[#9DA1AD] hover:text-white transition disabled:opacity-50"
            >
              Batal
            </button>

            <button
              type="submit"
              disabled={isSubmitting || !isFullySettled}
              className={`flex items-center justify-center gap-1.5 px-5 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition ${
                !isFullySettled
                  ? 'bg-neutral-800 border border-white/10 text-neutral-400 cursor-not-allowed select-none opacity-80'
                  : 'bg-cyan-600 hover:bg-cyan-500 text-white shadow-md shadow-cyan-950 cursor-pointer disabled:opacity-50'
              }`}
            >
              {!isFullySettled ? (
                <>
                  <Lock size={13} className="text-amber-400" /> BAST Terkunci (Wajib Lunas)
                </>
              ) : isSubmitting ? (
                <>
                  <Loader2 size={13} className="animate-spin" /> Mengesahkan BAST...
                </>
              ) : (
                <>
                  <KeyRound size={13} /> Sahkan BAST &amp; Aktifkan Armada
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
