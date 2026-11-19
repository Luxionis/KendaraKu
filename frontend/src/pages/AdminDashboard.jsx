/**
 * =============================================================================
 * KENDARAKU BALI ATELIER — BESPOKE ADMIN OPERATIONAL CONSOLE
 * =============================================================================
 * Konsol operasional terpadu tingkat enterprise untuk Administrator KendaraKu.
 * Memenuhi 100% spesifikasi kontrak REST API di README.md (Section 8) & Lifecycle 7A.
 * Dirancang dengan mode OPERATE (Impeccable):
 * - Informasi berkepadatan tinggi (High Information Density), tata letak efisien, zero visual noise.
 * - Palet Deep Obsidian Luxury (#0B0C0E, #141416), hairline border, aksen Crimson #D90429.
 * - Kontras teks tajam (WCAG AA) dan umpan balik interaktif instan.
 * - Arsitektur Modular terisolasi (components/admin/views/ & modals/).
 * =============================================================================
 */

import React, { useState, useEffect, useMemo, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  CreditCard,
  KeyRound,
  RotateCcw,
  CarFront,
  Plus,
  LogOut,
  RefreshCw,
  Info,
  UserCheck,
  Users,
  ShieldCheck,
  AlertTriangle,
} from 'lucide-react'
import api from '../api/axios'
import { formatIDR } from '../components/admin/adminUtils'

// Admin Views
import AdminOverviewView from '../components/admin/views/AdminOverviewView'
import AdminPaymentsView from '../components/admin/views/AdminPaymentsView'
import AdminRentalsView from '../components/admin/views/AdminRentalsView'
import AdminReturnsView from '../components/admin/views/AdminReturnsView'
import AdminFleetView from '../components/admin/views/AdminFleetView'
import AdminMembersView from '../components/admin/views/AdminMembersView'

// Admin Modals
import PaymentProofModal from '../components/admin/modals/PaymentProofModal'
import ReturnInspectionModal from '../components/admin/modals/ReturnInspectionModal'
import VehicleCrudModal from '../components/admin/modals/VehicleCrudModal'
import RejectPaymentModal from '../components/admin/modals/RejectPaymentModal'
import MemberDossierModal from '../components/admin/modals/MemberDossierModal'
import HandoverInspectionModal from '../components/admin/modals/HandoverInspectionModal'

export default function AdminDashboard({ user, onLogout }) {
  const navigate = useNavigate()

  /* State Sesi Admin */
  const [adminUser, setAdminUser] = useState(() => {
    if (user && user.isLoggedIn) return user
    try {
      const saved = localStorage.getItem('kendaraku_user')
      return saved ? JSON.parse(saved) : null
    } catch {
      return null
    }
  })

  /* Sinkronisasi Sesi dari Parent Prop */
  useEffect(() => {
    if (user && user.isLoggedIn) {
      setAdminUser(user)
    }
  }, [user])

  /* Tab Navigasi Aktif: 'overview' | 'payments' | 'rentals' | 'returns' | 'fleet' | 'members' */
  const [activeTab, setActiveTab] = useState('overview')

  /* State Data Operasional Inti */
  const [stats, setStats] = useState({
    pending_payments: 0,
    pending_members: 0,
    active_rentals: 0,
    active_units: 0,
    overdue_units: 0,
    available_vehicles: 0,
    total_revenue: 0,
  })
  const [payments, setPayments] = useState([])
  const [rentals, setRentals] = useState([])
  const [returnsList, setReturnsList] = useState([])
  const [vehicles, setVehicles] = useState([])
  const [categories, setCategories] = useState([])

  /* State Modul Anggota & Verifikasi KYC (TASK-A06) */
  const [members, setMembers] = useState([])
  const [isLoadingMembers, setIsLoadingMembers] = useState(true)
  const [membersError, setMembersError] = useState(null)
  const [memberSearchQuery, setMemberSearchQuery] = useState('')
  const [memberKycFilter, setMemberKycFilter] = useState('all') // 'all' | 'pending' | 'verified' | 'rejected' | 'unverified'
  const [activeMemberDossier, setActiveMemberDossier] = useState(null)
  const [isVerifyingMember, setIsVerifyingMember] = useState(false)
  const [isRejectingMember, setIsRejectingMember] = useState(false)
  const memberDossierTriggerRef = useRef(null)

  /* State Data Analitik & Grafik Telemetri (GET /api/admin/analytics) */
  const [analytics, setAnalytics] = useState({
    revenue_trend: [],
    fleet_health: {
      total: 0,
      available: 0,
      rented: 0,
      maintenance: 0,
      utilization_rate: 0,
      categories: [],
    },
    rental_funnel: {
      pending: 0,
      approved: 0,
      active: 0,
      completed: 0,
      cancelled: 0,
    },
  })

  /* State UI & Feedback */
  const [isLoading, setIsLoading] = useState(true)
  const [toast, setToast] = useState('')
  const [searchQuery, setSearchQuery] = useState('')

  /* State Modals */
  const [activePaymentProofModal, setActivePaymentProofModal] = useState(null)
  const [activeReturnModalItem, setActiveReturnModalItem] = useState(null)
  const [activeVehicleModal, setActiveVehicleModal] = useState(null) // null | { mode: 'create'|'edit', data?: vehicle }
  const [activeRejectModalPayment, setActiveRejectModalPayment] = useState(null)
  const [rejectReason, setRejectReason] = useState('')
  const [activeHandoverRental, setActiveHandoverRental] = useState(null)
  const [isSubmittingHandover, setIsSubmittingHandover] = useState(false)

  /* State Form Tambah/Edit Armada */
  const [vehicleForm, setVehicleForm] = useState({
    name: '',
    category_id: '',
    license_plate: '',
    daily_rate: '',
    status: 'available',
    image_url: '',
  })

  /* State Form Pengembalian Parsial */
  const [returnForm, setReturnForm] = useState({
    return_date: new Date().toISOString().split('T')[0],
    damage_notes: '',
    damage_fine: 0,
  })

  /* Helper Toast */
  const showToast = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(''), 3500)
  }

  /* Function fetchAdminData */
  const fetchAdminData = async () => {
    setIsLoading(true)
    setIsLoadingMembers(true)
    setMembersError(null)

    try {
      const [statsRes, analyticsRes, paymentsRes, rentalsRes, returnsRes, vehiclesRes, catRes, membersRes] =
        await Promise.all([
          api.get('/admin/stats').catch(() => ({ data: null })),
          api.get('/admin/analytics').catch(() => ({ data: null })),
          api.get('/admin/payments').catch(() => ({ data: [] })),
          api.get('/admin/rentals').catch(() => ({ data: [] })),
          api.get('/admin/returns').catch(() => ({ data: [] })),
          api.get('/vehicles', { params: { all: 'true' } }).catch(() => ({ data: [] })),
          api.get('/categories').catch(() => ({ data: [] })),
          api.get('/admin/members').catch((err) => ({ data: null, error: err })),
        ])

      if (statsRes.data) setStats((prev) => ({ ...prev, ...statsRes.data }))
      if (analyticsRes.data) setAnalytics(analyticsRes.data)
      if (paymentsRes.data) setPayments(paymentsRes.data)
      if (rentalsRes.data) setRentals(rentalsRes.data)
      if (returnsRes.data) setReturnsList(returnsRes.data)
      if (vehiclesRes.data) setVehicles(vehiclesRes.data)
      if (catRes.data) {
        setCategories(catRes.data)
        if (catRes.data.length > 0 && !vehicleForm.category_id) {
          setVehicleForm((prev) => ({ ...prev, category_id: String(catRes.data[0].id) }))
        }
      }

      if (membersRes.data) {
        const rawMembers = Array.isArray(membersRes.data)
          ? membersRes.data
          : membersRes.data.members || membersRes.data.data || membersRes.data.users || []
        setMembers(rawMembers)
        setMembersError(null)
      } else if (membersRes.error) {
        if (membersRes.error.response?.status === 404) {
          setMembersError(
            'Endpoint daftar anggota tidak tersedia di server. Periksa konfigurasi atau deployment backend.',
          )
        } else {
          setMembersError(
            membersRes.error.response?.data?.message || 'Gagal memuat data anggota dari server backend.',
          )
        }
      }
    } catch {
      showToast('Gagal menyinkronkan data dengan server backend.')
    } finally {
      setIsLoading(false)
      setIsLoadingMembers(false)
    }
  }

  /* Function fetchMembers */
  const fetchMembers = async () => {
    setIsLoadingMembers(true)
    setMembersError(null)
    try {
      const res = await api.get('/admin/members')
      const raw = Array.isArray(res.data)
        ? res.data
        : res.data.members || res.data.data || res.data.users || []
      setMembers(raw)
      setMembersError(null)
    } catch (err) {
      if (err.response?.status === 404) {
        setMembersError(
          'Endpoint daftar anggota tidak tersedia di server. Periksa konfigurasi atau deployment backend.',
        )
      } else {
        setMembersError(err.response?.data?.message || 'Gagal memuat daftar anggota dari server backend.')
      }
    } finally {
      setIsLoadingMembers(false)
    }
  }

  useEffect(() => {
    fetchAdminData()
  }, [])

  /* Function handleQuickDemoAdminLogin */
  const handleQuickDemoAdminLogin = async () => {
    setIsLoading(true)
    try {
      const res = await api.post('/login', {
        email: 'admin@kendaraku.com',
        password: 'password123',
      })

      localStorage.setItem('kendaraku_token', res.data.token)
      localStorage.setItem('kendaraku_user', JSON.stringify(res.data.user))
      setAdminUser(res.data.user)
      showToast('Berhasil masuk sebagai Administrator Resmi!')
      fetchAdminData()
    } catch {
      showToast('Gagal login demo. Pastikan server Laravel aktif dan database telah di-seed.')
    } finally {
      setIsLoading(false)
    }
  }

  /* Function handleVerifyPayment */
  const handleVerifyPayment = async (paymentId) => {
    try {
      const res = await api.put(`/admin/payments/${paymentId}/verify`)
      showToast(res.data.message || 'Pembayaran berhasil diverifikasi!')
      setActivePaymentProofModal(null)
      fetchAdminData()
    } catch (err) {
      showToast(err.response?.data?.message || 'Gagal memverifikasi pembayaran.')
    }
  }

  /* Function handleRejectPaymentSubmit */
  const handleRejectPaymentSubmit = async (e) => {
    e.preventDefault()
    if (!activeRejectModalPayment) return

    try {
      const res = await api.put(`/admin/payments/${activeRejectModalPayment.id}/reject`, {
        reason: rejectReason,
      })
      showToast(res.data.message || 'Bukti pembayaran ditolak.')
      setActiveRejectModalPayment(null)
      setRejectReason('')
      fetchAdminData()
    } catch (err) {
      showToast(err.response?.data?.message || 'Gagal memproses penolakan.')
    }
  }

  /* Function handleHandoverSubmit: Merekam BAST digital dan mengaktifkan sewa armada */
  const handleHandoverSubmit = async (rentalId, formData) => {
    setIsSubmittingHandover(true)
    try {
      const res = await api.post(`/admin/rentals/${rentalId}/handover`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      showToast(res.data.message || 'BAST Serah terima armada sukses! Transaksi berstatus aktif.')
      setActiveHandoverRental(null)
      fetchAdminData()
    } catch (err) {
      showToast(err.response?.data?.message || 'Gagal memproses serah terima armada.')
    } finally {
      setIsSubmittingHandover(false)
    }
  }

  /* Function handlePartialReturnSubmit */
  const handlePartialReturnSubmit = async (e) => {
    e.preventDefault()
    if (!activeReturnModalItem) return

    try {
      const payload = {
        rental_item_id: activeReturnModalItem.id,
        return_date: returnForm.return_date,
        damage_notes: returnForm.damage_notes,
        damage_fine: parseFloat(returnForm.damage_fine) || 0,
      }

      await api.get('/admin/returns') // pre-check
      const submitRes = await api.post('/admin/returns', payload)

      showToast(submitRes.data.message || 'Pengembalian unit berhasil dicatat!')
      setActiveReturnModalItem(null)
      setReturnForm({
        return_date: new Date().toISOString().split('T')[0],
        damage_notes: '',
        damage_fine: 0,
      })
      fetchAdminData()
    } catch (err) {
      showToast(err.response?.data?.message || 'Gagal memproses pengembalian unit.')
    }
  }

  /* Function handleSaveVehicleSubmit */
  const handleSaveVehicleSubmit = async (e) => {
    e.preventDefault()
    if (!activeVehicleModal) return

    try {
      const payload = {
        name: vehicleForm.name,
        category_id: parseInt(vehicleForm.category_id),
        license_plate: vehicleForm.license_plate,
        daily_rate: parseFloat(vehicleForm.daily_rate),
        status: vehicleForm.status,
        image_url: vehicleForm.image_url || undefined,
      }

      if (activeVehicleModal.mode === 'create') {
        const res = await api.post('/admin/vehicles', payload)
        showToast(res.data.message || 'Armada baru berhasil ditambahkan!')
      } else {
        const res = await api.put(`/admin/vehicles/${activeVehicleModal.data.id}`, payload)
        showToast(res.data.message || 'Data armada berhasil diperbarui!')
      }

      setActiveVehicleModal(null)
      fetchAdminData()
    } catch (err) {
      showToast(err.response?.data?.message || 'Gagal menyimpan data armada.')
    }
  }

  /* Function handleDeleteVehicle */
  const handleDeleteVehicle = async (vehicle) => {
    if (!window.confirm(`Yakin ingin menghapus ${vehicle.name} (${vehicle.license_plate}) dari armada?`)) return

    try {
      const res = await api.delete(`/admin/vehicles/${vehicle.id}`)
      showToast(res.data.message || 'Armada berhasil dihapus.')
      fetchAdminData()
    } catch (err) {
      showToast(err.response?.data?.message || 'Gagal menghapus armada.')
    }
  }

  /* Function handleVerifyMember */
  const handleVerifyMember = async (memberId) => {
    setIsVerifyingMember(true)
    try {
      const res = await api.put(`/admin/members/${memberId}/verify`)
      showToast(res.data?.message || 'Keanggotaan & dokumen KYC berhasil diverifikasi!')

      setMembers((prev) =>
        prev.map((m) => (m.id === memberId ? { ...m, kyc_status: 'verified', kyc_rejected_reason: null } : m)),
      )
      setStats((prev) => ({
        ...prev,
        pending_members: Math.max(0, (prev.pending_members || 1) - 1),
      }))

      if (activeMemberDossier?.id === memberId) {
        setActiveMemberDossier((prev) => (prev ? { ...prev, kyc_status: 'verified', kyc_rejected_reason: null } : null))
      }
      fetchAdminData()
    } catch (err) {
      showToast(err.response?.data?.message || 'Gagal memverifikasi anggota. Silakan coba lagi.')
    } finally {
      setIsVerifyingMember(false)
    }
  }

  /* Function handleRejectMember */
  const handleRejectMember = async (memberId, reason) => {
    const targetId = memberId || activeMemberDossier?.id
    if (!targetId) return

    const reasonText = (reason || '').trim()
    if (!reasonText) {
      showToast('Wajib mengisi catatan alasan penolakan dokumen e-KTP/SIM.')
      return
    }

    setIsRejectingMember(true)
    try {
      const res = await api.put(`/admin/members/${targetId}/reject`, {
        reason: reasonText,
      })
      showToast(res.data?.message || 'Verifikasi keanggotaan berhasil ditolak.')

      setMembers((prev) =>
        prev.map((m) =>
          m.id === targetId ? { ...m, kyc_status: 'rejected', kyc_rejected_reason: reasonText } : m,
        ),
      )
      setStats((prev) => ({
        ...prev,
        pending_members: Math.max(0, (prev.pending_members || 1) - 1),
      }))

      setActiveMemberDossier(null)
      fetchAdminData()
    } catch (err) {
      showToast(err.response?.data?.message || 'Gagal menolak verifikasi anggota. Silakan coba lagi.')
    } finally {
      setIsRejectingMember(false)
    }
  }

  /* Memoized Member Counts */
  const memberCounts = useMemo(() => {
    const total = members.length
    let pending = 0
    let verified = 0
    let rejected = 0
    let unverified = 0

    members.forEach((m) => {
      const s = (m.kyc_status || 'unverified').toLowerCase()
      if (s === 'pending') pending++
      else if (s === 'verified') verified++
      else if (s === 'rejected') rejected++
      else unverified++
    })

    return { total, pending, verified, rejected, unverified }
  }, [members])

  const pendingMembersCount = memberCounts.pending

  /* Memoized Filtered Members List */
  const filteredMembers = useMemo(() => {
    return members.filter((member) => {
      const status = (member.kyc_status || 'unverified').toLowerCase()
      if (memberKycFilter !== 'all' && status !== memberKycFilter) {
        return false
      }
      if (memberSearchQuery.trim()) {
        const q = memberSearchQuery.toLowerCase().trim()
        const matchName = (member.name || '').toLowerCase().includes(q)
        const matchEmail = (member.email || '').toLowerCase().includes(q)
        const matchPhone = (member.phone || '').toLowerCase().includes(q)
        const matchNik = (member.id_card_number || '').toLowerCase().includes(q)
        return matchName || matchEmail || matchPhone || matchNik
      }
      return true
    })
  }, [members, memberKycFilter, memberSearchQuery])

  /* Guardrail Role */
  const isAuthorized = adminUser && adminUser.role === 'admin'

  /* View: Gated Customer Role */
  if (adminUser && adminUser.role !== 'admin') {
    return (
      <div className="min-h-screen bg-[#0B0C0E] text-[#F5F5F7] flex flex-col items-center justify-center p-6 font-sans">
        <div className="w-full max-w-md rounded-3xl border border-white/10 bg-[#141416] p-8 shadow-2xl text-center">
          <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-amber-500/10 text-amber-400 border border-amber-500/30">
            <ShieldCheck size={32} />
          </div>
          <span className="mt-6 block font-mono text-xs uppercase tracking-widest text-[#D90429]">
            AKSES ADMIN DIBATASI
          </span>
          <h1 className="mt-2 text-2xl font-bold font-display text-[#F5F5F7]">
            Khusus Akun Administrator
          </h1>
          <p className="mt-3 text-xs leading-relaxed text-[#9DA1AD]">
            Akun Anda terdaftar sebagai Pelanggan (Customer). Konsol ini dikhususkan untuk Administrator pengelola atelier.
          </p>
          <div className="mt-8 space-y-3">
            <Link
              to="/dashboard"
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#D90429] py-3.5 text-xs font-bold uppercase tracking-wider text-white shadow-lg shadow-[#D90429]/30 transition hover:bg-[#b00320]"
            >
              Buka Dashboard Pelanggan &rarr;
            </Link>
            <Link
              to="/"
              className="block text-xs font-mono text-[#9DA1AD] hover:text-[#F5F5F7] hover:underline pt-2"
            >
              &larr; Kembali ke Beranda Publik
            </Link>
          </div>
        </div>
      </div>
    )
  }

  /* View: Access Guard */
  if (!isAuthorized) {
    return (
      <div className="min-h-screen bg-[#0B0C0E] text-[#F5F5F7] flex flex-col items-center justify-center p-6 font-sans">
        <div className="w-full max-w-md rounded-3xl border border-white/10 bg-[#141416] p-8 shadow-2xl text-center">
          <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-[#D90429]/10 text-[#D90429] border border-[#D90429]/30">
            <ShieldCheck size={32} />
          </div>
          <span className="mt-6 block font-mono text-xs uppercase tracking-widest text-[#D90429]">
            ADMIN ATELIER ACCESS RESTRICTED
          </span>
          <h1 className="mt-2 text-2xl font-bold font-display text-[#F5F5F7]">
            Konsol Operasional Administrator
          </h1>
          <p className="mt-3 text-xs leading-relaxed text-[#9DA1AD]">
            Halaman ini dilindungi otentikasi ketat dan hanya dapat diakses oleh akun pengelola berstatus Administrator resmi.
          </p>
          <div className="mt-8 space-y-3">
            <button
              onClick={handleQuickDemoAdminLogin}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#D90429] py-3.5 text-xs font-bold uppercase tracking-wider text-white shadow-lg shadow-[#D90429]/30 transition hover:bg-[#b00320]"
            >
              <UserCheck size={16} /> Masuk Akun Demo Admin (1-Klik)
            </button>
            <Link
              to="/login"
              className="block w-full rounded-xl border border-white/10 bg-white/5 py-3 text-center text-xs font-bold text-[#F5F5F7] hover:bg-white/10"
            >
              Ke Halaman Login Standar
            </Link>
            <Link
              to="/"
              className="block text-xs font-mono text-[#9DA1AD] hover:text-[#F5F5F7] hover:underline pt-2"
            >
              ← Kembali ke Beranda Publik
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#0B0C0E] text-[#F5F5F7] font-sans flex flex-col selection:bg-[#D90429] selection:text-white">
      {/* Toast Feedback */}
      {toast && (
        <div className="fixed top-5 right-5 z-50 flex items-center gap-2.5 rounded-2xl border border-[#D90429]/40 bg-[#141416] px-5 py-3.5 text-xs font-mono text-[#F5F5F7] shadow-2xl backdrop-blur-xl animate-fade-in">
          <Info size={16} className="text-[#D90429]" />
          <span>{toast}</span>
        </div>
      )}

      {/* Header Utama Admin Console */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0B0C0E]/90 backdrop-blur-xl px-6 py-4">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div className="flex items-center gap-4">
            <Link to="/" className="flex items-center gap-2.5 text-sm font-extrabold font-display tracking-tight text-[#F5F5F7]">
              <img
                src="/KendaraKu Logo SVG.svg"
                alt="KendaraKu Logo"
                className="h-8 w-8 object-contain transition-transform duration-300 hover:scale-105"
              />
              <span>KENDARAKU <span className="font-mono text-xs font-semibold text-[#D90429]">ADMIN</span></span>
            </Link>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={fetchAdminData}
              title="Segarkan Data"
              className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#141416] px-3 py-2 text-xs font-mono text-[#9DA1AD] hover:border-white/20 hover:text-white transition"
            >
              <RefreshCw size={13} className={isLoading ? 'animate-spin' : ''} />
              <span className="hidden md:inline">Sync</span>
            </button>

            <div className="h-6 w-px bg-white/10" />

            <div className="flex items-center gap-2">
              <div className="text-right hidden sm:block">
                <span className="block text-xs font-bold text-[#F5F5F7]">{adminUser?.name || 'Administrator'}</span>
                <span className="block text-[10px] font-mono text-[#9DA1AD]">Admin</span>
              </div>
              <button
                onClick={() => {
                  if (onLogout) {
                    onLogout()
                  } else {
                    localStorage.removeItem('kendaraku_token')
                    localStorage.removeItem('kendaraku_user')
                    navigate('/login')
                  }
                }}
                title="Keluar Sesi"
                className="grid h-9 w-9 place-items-center rounded-xl border border-white/10 bg-white/5 text-[#9DA1AD] hover:bg-[#D90429]/20 hover:text-[#D90429] transition"
              >
                <LogOut size={15} />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Body */}
      <div className="mx-auto w-full max-w-7xl flex-1 px-5 py-6 sm:px-6 sm:py-8 lg:px-8">
        {/* Executive KPI Metric Strip */}
        <section className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {/* Card 1: Antrean Verifikasi Pembayaran */}
          <div
            onClick={() => setActiveTab('payments')}
            className={`cursor-pointer rounded-2xl border p-5 transition duration-200 ${
              activeTab === 'payments'
                ? 'border-[#D90429] bg-[#D90429]/10 shadow-lg shadow-[#D90429]/10'
                : 'border-white/10 bg-[#141416] hover:border-white/20'
            }`}
          >
            <div className="flex items-center justify-between text-xs font-mono text-[#9DA1AD]">
              <span>Antrean Bukti Bayar</span>
              <CreditCard size={16} className={stats.pending_payments > 0 ? 'text-[#D90429]' : 'text-[#636773]'} />
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-black font-telemetry text-[#F5F5F7]">{stats.pending_payments}</span>
              <span className="text-[11px] font-mono text-[#9DA1AD]">Menunggu</span>
            </div>
            <span className="mt-1 block text-[10px] font-mono text-[#9DA1AD]">Verifikasi DP 30% / Pelunasan</span>
          </div>

          {/* Card 2: Armada Beroperasi (Active Rentals) */}
          <div
            onClick={() => setActiveTab('rentals')}
            className={`cursor-pointer rounded-2xl border p-5 transition duration-200 ${
              activeTab === 'rentals'
                ? 'border-[#D90429] bg-[#D90429]/10 shadow-lg shadow-[#D90429]/10'
                : 'border-white/10 bg-[#141416] hover:border-white/20'
            }`}
          >
            <div className="flex items-center justify-between text-xs font-mono text-[#9DA1AD]">
              <span>Armada Aktif Sewa</span>
              <KeyRound size={16} className="text-emerald-400" />
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-black font-telemetry text-emerald-400">
                {stats.active_units || stats.active_rentals}
              </span>
              <span className="text-[11px] font-mono text-[#9DA1AD]">Unit Jalan</span>
            </div>
            <span className="mt-1 block text-[10px] font-mono text-[#9DA1AD]">
              {stats.active_rentals} Transaksi Berlangsung
            </span>
          </div>

          {/* Card 3: Unit Jatuh Tempo / Telat */}
          <div
            onClick={() => setActiveTab('returns')}
            className={`cursor-pointer rounded-2xl border p-5 transition duration-200 ${
              activeTab === 'returns'
                ? 'border-[#D90429] bg-[#D90429]/10 shadow-lg shadow-[#D90429]/10'
                : 'border-white/10 bg-[#141416] hover:border-white/20'
            }`}
          >
            <div className="flex items-center justify-between text-xs font-mono text-[#9DA1AD]">
              <span>Potensi Denda Telat</span>
              <AlertTriangle size={16} className={stats.overdue_units > 0 ? 'text-amber-400' : 'text-[#636773]'} />
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className={`text-3xl font-black font-telemetry ${stats.overdue_units > 0 ? 'text-amber-400' : 'text-[#F5F5F7]'}`}>
                {stats.overdue_units}
              </span>
              <span className="text-[11px] font-mono text-[#9DA1AD]">Overdue</span>
            </div>
            <span className="mt-1 block text-[10px] font-mono text-[#9DA1AD]">Partial Return &amp; Audit Denda</span>
          </div>

          {/* Card 4: Kesiapan Garasi / Omset Terverifikasi */}
          <div
            onClick={() => setActiveTab('fleet')}
            className={`cursor-pointer rounded-2xl border p-5 transition duration-200 ${
              activeTab === 'fleet'
                ? 'border-[#D90429] bg-[#D90429]/10 shadow-lg shadow-[#D90429]/10'
                : 'border-white/10 bg-[#141416] hover:border-white/20'
            }`}
          >
            <div className="flex items-center justify-between text-xs font-mono text-[#9DA1AD]">
              <span>Kesiapan Armada</span>
              <CarFront size={16} className="text-[#D90429]" />
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-black font-telemetry text-[#F5F5F7]">{stats.available_vehicles}</span>
              <span className="text-[11px] font-mono text-[#9DA1AD]">/ {vehicles.length} Siap</span>
            </div>
            <span className="mt-1 block text-[10px] font-mono text-emerald-400">
              Total Omset: {formatIDR(stats.total_revenue)}
            </span>
          </div>
        </section>

        {/* Tab Navigation Controller Bar */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div className="flex items-center gap-2 overflow-x-auto">
            <button
              onClick={() => setActiveTab('overview')}
              className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold uppercase transition ${
                activeTab === 'overview'
                  ? 'bg-[#D90429] text-white shadow-md shadow-[#D90429]/30'
                  : 'border border-white/10 bg-[#141416] text-[#9DA1AD] hover:border-white/20 hover:text-white'
              }`}
            >
              <LayoutDashboard size={14} /> Monitoring Cepat
            </button>

            <button
              onClick={() => setActiveTab('payments')}
              className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold uppercase transition ${
                activeTab === 'payments'
                  ? 'bg-[#D90429] text-white shadow-md shadow-[#D90429]/30'
                  : 'border border-white/10 bg-[#141416] text-[#9DA1AD] hover:border-white/20 hover:text-white'
              }`}
            >
              <CreditCard size={14} /> Verifikasi Bukti Bayar
              {stats.pending_payments > 0 && (
                <span className="rounded-full bg-white px-2 py-0.2 text-[10px] font-black text-black">
                  {stats.pending_payments}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab('rentals')}
              className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold uppercase transition ${
                activeTab === 'rentals'
                  ? 'bg-[#D90429] text-white shadow-md shadow-[#D90429]/30'
                  : 'border border-white/10 bg-[#141416] text-[#9DA1AD] hover:border-white/20 hover:text-white'
              }`}
            >
              <KeyRound size={14} /> Serah Terima &amp; Sewa Aktif
            </button>

            <button
              onClick={() => setActiveTab('returns')}
              className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold uppercase transition ${
                activeTab === 'returns'
                  ? 'bg-[#D90429] text-white shadow-md shadow-[#D90429]/30'
                  : 'border border-white/10 bg-[#141416] text-[#9DA1AD] hover:border-white/20 hover:text-white'
              }`}
            >
              <RotateCcw size={14} /> Pengembalian &amp; Denda
            </button>

            <button
              onClick={() => setActiveTab('fleet')}
              className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold uppercase transition ${
                activeTab === 'fleet'
                  ? 'bg-[#D90429] text-white shadow-md shadow-[#D90429]/30'
                  : 'border border-white/10 bg-[#141416] text-[#9DA1AD] hover:border-white/20 hover:text-white'
              }`}
            >
              <CarFront size={14} /> Inventaris Armada ({vehicles.length})
            </button>

            <button
              onClick={() => setActiveTab('members')}
              className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold uppercase transition ${
                activeTab === 'members'
                  ? 'bg-[#D90429] text-white shadow-md shadow-[#D90429]/30'
                  : 'border border-white/10 bg-[#141416] text-[#9DA1AD] hover:border-white/20 hover:text-white'
              }`}
            >
              <Users size={14} /> Daftar Anggota
              {pendingMembersCount > 0 && (
                <span className="rounded-full bg-[#D90429] text-white px-2 py-0.5 text-[10px] font-black animate-pulse shadow-sm">
                  {pendingMembersCount}
                </span>
              )}
            </button>
          </div>

          {/* Quick Action Button */}
          {activeTab === 'fleet' && (
            <button
              onClick={() => {
                setVehicleForm({
                  name: '',
                  category_id: categories.length > 0 ? String(categories[0].id) : '1',
                  license_plate: '',
                  daily_rate: '',
                  status: 'available',
                  image_url: '',
                })
                setActiveVehicleModal({ mode: 'create' })
              }}
              className="flex items-center gap-2 rounded-xl bg-[#D90429] px-4 py-2.5 text-xs font-extrabold uppercase tracking-wider text-white shadow-md shadow-[#D90429]/30 hover:bg-[#b00320] transition"
            >
              <Plus size={15} /> Tambah Armada Baru
            </button>
          )}
        </div>

        {/* Tab Views Render */}
        <div className="space-y-8">
          {activeTab === 'overview' && (
            <AdminOverviewView
              stats={stats}
              analytics={analytics}
              payments={payments}
              rentals={rentals}
              onNavigateTab={(tab) => setActiveTab(tab)}
            />
          )}

          {activeTab === 'payments' && (
            <AdminPaymentsView
              payments={payments}
              onVerifyPayment={handleVerifyPayment}
              onOpenProofModal={(pay) => setActivePaymentProofModal(pay)}
              onOpenRejectModal={(pay) => {
                setActiveRejectModalPayment(pay)
                setRejectReason('')
              }}
            />
          )}

          {activeTab === 'rentals' && (
            <AdminRentalsView
              rentals={rentals}
              onOpenHandoverModal={(rental) => setActiveHandoverRental(rental)}
              onOpenReturnModal={(item) => {
                setActiveReturnModalItem(item)
                setReturnForm({
                  return_date: new Date().toISOString().split('T')[0],
                  damage_notes: '',
                  damage_fine: 0,
                })
              }}
            />
          )}

          {activeTab === 'returns' && (
            <AdminReturnsView returnsList={returnsList} />
          )}

          {activeTab === 'fleet' && (
            <AdminFleetView
              vehicles={vehicles}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              onOpenEditVehicle={(car) => {
                setVehicleForm({
                  name: car.name,
                  category_id: String(car.category_id || car.category?.id || '1'),
                  license_plate: car.license_plate,
                  daily_rate: String(car.daily_rate),
                  status: car.status,
                  image_url: car.image_url || '',
                })
                setActiveVehicleModal({ mode: 'edit', data: car })
              }}
              onDeleteVehicle={handleDeleteVehicle}
            />
          )}

          {activeTab === 'members' && (
            <AdminMembersView
              members={members}
              filteredMembers={filteredMembers}
              memberCounts={memberCounts}
              isLoadingMembers={isLoadingMembers}
              membersError={membersError}
              fetchMembers={fetchMembers}
              memberSearchQuery={memberSearchQuery}
              setMemberSearchQuery={setMemberSearchQuery}
              memberKycFilter={memberKycFilter}
              setMemberKycFilter={setMemberKycFilter}
              onOpenDossier={(member, triggerEl) => {
                memberDossierTriggerRef.current = triggerEl
                setActiveMemberDossier(member)
              }}
            />
          )}
        </div>
      </div>

      {/* Admin Modals */}
      <PaymentProofModal
        payment={activePaymentProofModal}
        onClose={() => setActivePaymentProofModal(null)}
        onOpenRejectModal={(pay) => {
          setActivePaymentProofModal(null)
          setActiveRejectModalPayment(pay)
          setRejectReason('')
        }}
        onVerifyPayment={handleVerifyPayment}
      />

      <ReturnInspectionModal
        item={activeReturnModalItem}
        onClose={() => setActiveReturnModalItem(null)}
        onSubmit={handlePartialReturnSubmit}
        returnForm={returnForm}
        setReturnForm={setReturnForm}
      />

      <VehicleCrudModal
        modalState={activeVehicleModal}
        categories={categories}
        onClose={() => setActiveVehicleModal(null)}
        onSubmit={handleSaveVehicleSubmit}
        vehicleForm={vehicleForm}
        setVehicleForm={setVehicleForm}
      />

      <RejectPaymentModal
        payment={activeRejectModalPayment}
        onClose={() => setActiveRejectModalPayment(null)}
        onSubmit={handleRejectPaymentSubmit}
        reason={rejectReason}
        setReason={setRejectReason}
      />

      <MemberDossierModal
        member={activeMemberDossier}
        onClose={() => {
          setActiveMemberDossier(null)
          const trigger = memberDossierTriggerRef.current
          if (trigger?.isConnected) trigger.focus()
        }}
        onVerify={handleVerifyMember}
        onReject={handleRejectMember}
        isVerifying={isVerifyingMember}
        isRejecting={isRejectingMember}
      />

      <HandoverInspectionModal
        rental={activeHandoverRental}
        adminUser={adminUser}
        onClose={() => setActiveHandoverRental(null)}
        onSubmit={handleHandoverSubmit}
        isSubmitting={isSubmittingHandover}
      />
    </div>
  )
}
