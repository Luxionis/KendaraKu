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
 * - 4 Modul Operasi Utama:
 *     1. Verifikasi Keuangan & Bukti Transfer (DP 30% / Pelunasan)
 *     2. Serah Terima Kunci Armada (Handover Dispatch)
 *     3. Pengembalian Parsial per Unit & Denda Keterlambatan/Fisik (Partial Return)
 *     4. Inventaris CRUD Master Data Armada Kendaraan
 * =============================================================================
 */

import { useState, useEffect, useMemo, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  CreditCard,
  KeyRound,
  Lock,
  RotateCcw,
  CarFront,
  Plus,
  Search,
  Check,
  X,
  AlertTriangle,
  ShieldCheck,
  Trash2,
  Edit3,
  ExternalLink,
  LogOut,
  RefreshCw,
  Info,
  UserCheck,
  TrendingUp,
  PieChart,
  Activity,
  Users,
  CheckCircle2,
  Clock,
  ShieldAlert,
  Phone,
  Mail,
  Calendar,
  AlertCircle,
  Eye,
  Loader2,
  FileText,
  Bike,
} from 'lucide-react'
import api from '../api/axios'

/* Helper formatRupiah:
 * Mengonversi nominal angka menjadi format mata uang Rupiah Indonesia (IDR).
 */
const formatIDR = (val) => `Rp ${new Intl.NumberFormat('id-ID').format(val || 0)}`

/* Helper formatCompactIDR:
 * Mengonversi nominal Rupiah ke format ringkas (misal: Rp 15jt, Rp 500rb) untuk label sumbu chart.
 */
const formatCompactIDR = (val) => {
  if (val >= 1000000000) return `Rp ${(val / 1000000000).toFixed(1)}M`
  if (val >= 1000000) return `Rp ${(val / 1000000).toFixed(1).replace('.0', '')}jt`
  if (val >= 1000) return `Rp ${(val / 1000).toFixed(0)}rb`
  return `Rp ${val}`
}

/* Helper generateSmoothPath:
 * Menghitung kurva Bézier halus (smooth cubic spline) dari rangkaian titik koordinat (x, y).
 * Menghasilkan string perintah SVG 'd' untuk rendering area & garis grafik yang luwes tanpa gerigi tajam.
 */
function generateSmoothPath(points) {
  if (!points || points.length === 0) return ''
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`

  let path = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i === 0 ? 0 : i - 1]
    const p1 = points[i]
    const p2 = points[i + 1]
    const p3 = points[i + 2 < points.length ? i + 2 : i + 1]

    const cp1x = p1.x + (p2.x - p0.x) / 6
    const cp1y = p1.y + (p2.y - p0.y) / 6
    const cp2x = p2.x - (p3.x - p1.x) / 6
    const cp2y = p2.y - (p3.y - p1.y) / 6

    path += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`
  }
  return path
}

/* Helper resolveStorageUrl:
 * Menyelesaikan path berkas bukti transfer lokal/relatif (/storage/payments/xxx)
 * ke URL backend Laravel yang valid (misal: http://localhost:8000/storage/payments/xxx).
 */
const resolveStorageUrl = (path) => {
  if (!path) return ''
  if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('data:')) {
    return path
  }
  const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:8000/api'
  const backendBase = apiBase.replace(/\/api\/?$/, '')
  let normalizedPath = path.startsWith('/') ? path : `/${path}`
  if (!normalizedPath.startsWith('/storage/')) {
    normalizedPath = `/storage${normalizedPath}`
  }
  return `${backendBase}${normalizedPath}`
}

/* Helper maskNik:
 * Masking 8 digit tengah NIK (contoh: 5103********0001) untuk kepatuhan UU PDP dan privasi identitas.
 */
const maskNik = (nik) => {
  if (!nik || typeof nik !== 'string') return 'Belum terdaftar'
  const clean = nik.trim()
  if (clean.length < 8) return clean
  return `${clean.slice(0, 4)}********${clean.slice(-4)}`
}

/* Helper formatWaUrl:
 * Menghasilkan tautan chat langsung ke WhatsApp dengan sanitasi nomor telepon Indonesia (+62).
 */
const formatWaUrl = (phone) => {
  if (!phone) return null
  let clean = String(phone).replace(/\D/g, '')
  if (clean.startsWith('0')) {
    clean = '62' + clean.slice(1)
  }
  return `https://wa.me/${clean}`
}

/* Helper formatDateID:
 * Memformat tanggal ISO string ke bahasa Indonesia yang ramah pembaca (contoh: 18 Nov 2026).
 */
const formatDateID = (dateStr) => {
  if (!dateStr) return '-'
  try {
    const d = new Date(dateStr)
    if (isNaN(d.getTime())) return dateStr
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(d)
  } catch {
    return dateStr
  }
}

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

  /* Strict Role Guard: Pengguna dengan role customer otomatis dialihkan ke /dashboard */
  useEffect(() => {
    if (adminUser && adminUser.role === 'customer') {
      navigate('/dashboard', { replace: true })
    }
  }, [adminUser, navigate])

  /* State Navigasi Tab Konsol */
  const [activeTab, setActiveTab] = useState('overview') // 'overview' | 'payments' | 'rentals' | 'returns' | 'fleet' | 'members'

  /* State Data Operasional dari Backend */
  const [stats, setStats] = useState({
    pending_payments: 0,
    active_rentals: 0,
    active_units: 0,
    overdue_units: 0,
    available_vehicles: 0,
    total_revenue: 0,
    pending_members: 0,
  })
  const [payments, setPayments] = useState([])
  const [rentals, setRentals] = useState([])
  const [returnsList, setReturnsList] = useState([])
  const [vehicles, setVehicles] = useState([])
  const [categories, setCategories] = useState([])

  /* State Data Anggota & Kurasi KYC (TASK-A06) */
  const [members, setMembers] = useState([])
  const [isLoadingMembers, setIsLoadingMembers] = useState(true)
  const [membersError, setMembersError] = useState(null)
  const [memberSearchQuery, setMemberSearchQuery] = useState('')
  const [memberKycFilter, setMemberKycFilter] = useState('all') // 'all' | 'pending' | 'verified' | 'rejected' | 'unverified'
  const [activeMemberDossier, setActiveMemberDossier] = useState(null) // null | Member object
  const [isKtpImageLoading, setIsKtpImageLoading] = useState(false)
  const [isKtpImageError, setIsKtpImageError] = useState(false)
  const [isVerifyingMember, setIsVerifyingMember] = useState(false)
  const [isRejectingMember, setIsRejectingMember] = useState(false)
  const [memberRejectReason, setMemberRejectReason] = useState('')
  const [showRejectForm, setShowRejectForm] = useState(false)
  const [isKtpZoomed, setIsKtpZoomed] = useState(false)
  const [activeDocTab, setActiveDocTab] = useState('ktp') // 'ktp' | 'sim_a' | 'sim_c'
  const memberDossierDialogRef = useRef(null)
  const memberDossierCloseButtonRef = useRef(null)
  const memberDossierTriggerRef = useRef(null)
  const memberSearchInputRef = useRef(null)

  /* Computed Document Info dinamis sesuai tab aktif pada dossier */
  const currentMemberDoc = useMemo(() => {
    if (!activeMemberDossier) return null
    if (activeDocTab === 'sim_a') {
      const photo = activeMemberDossier.sim_a_photo_url || activeMemberDossier.sim_a_photo_path
      return {
        id: 'sim_a',
        label: 'SIM A (Mobil)',
        category: 'Armada Roda 4',
        number: activeMemberDossier.sim_a_number,
        photo,
        hasDoc: Boolean(photo || activeMemberDossier.sim_a_number),
        emptyTitle: 'Berkas SIM A Belum Diunggah',
        emptyDesc: 'Pelanggan belum melampirkan berkas fisik SIM A untuk otorisasi sewa armada roda 4.',
        tagColor: 'text-sky-400 border-sky-500/30 bg-sky-500/10',
      }
    }
    if (activeDocTab === 'sim_c') {
      const photo = activeMemberDossier.sim_c_photo_url || activeMemberDossier.sim_c_photo_path
      return {
        id: 'sim_c',
        label: 'SIM C (Motor)',
        category: 'Armada Roda 2',
        number: activeMemberDossier.sim_c_number,
        photo,
        hasDoc: Boolean(photo || activeMemberDossier.sim_c_number),
        emptyTitle: 'Berkas SIM C Belum Diunggah',
        emptyDesc: 'Pelanggan belum melampirkan berkas fisik SIM C untuk otorisasi sewa armada motor roda 2.',
        tagColor: 'text-amber-400 border-amber-500/30 bg-amber-500/10',
      }
    }
    const photo = activeMemberDossier.ktp_photo_url || activeMemberDossier.ktp_photo_path
    return {
      id: 'ktp',
      label: 'e-KTP (Wajib)',
      category: 'Kependudukan',
      number: activeMemberDossier.id_card_number,
      photo,
      hasDoc: Boolean(photo || activeMemberDossier.id_card_number),
      emptyTitle: 'Berkas e-KTP Belum Diunggah',
      emptyDesc: 'Anggota belum mengunggah foto fisik e-KTP resmi ke profil akun.',
      tagColor: 'text-[#D90429] border-[#D90429]/30 bg-[#D90429]/10',
    }
  }, [activeDocTab, activeMemberDossier])

  /* Switcher Tab Dokumen pada Dossier */
  const handleSwitchDocTab = (tabId) => {
    setActiveDocTab(tabId)
    setIsKtpZoomed(false)
    setIsKtpImageError(false)
    let photo = null
    if (tabId === 'sim_a') photo = activeMemberDossier?.sim_a_photo_url || activeMemberDossier?.sim_a_photo_path
    else if (tabId === 'sim_c') photo = activeMemberDossier?.sim_c_photo_url || activeMemberDossier?.sim_c_photo_path
    else photo = activeMemberDossier?.ktp_photo_url || activeMemberDossier?.ktp_photo_path
    setIsKtpImageLoading(Boolean(photo))
  }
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
  const [hoveredRevenueIndex, setHoveredRevenueIndex] = useState(null)


  /* State Kontrol Loading, Error, & Toast */
  const [isLoading, setIsLoading] = useState(true)
  const [apiError, setApiError] = useState(null)
  const [toast, setToast] = useState('')

  /* State Filter & Pencarian Internal */
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  /* State Modal Interaktif */
  const [activePaymentProofModal, setActivePaymentProofModal] = useState(null)
  const [activeReturnModalItem, setActiveReturnModalItem] = useState(null)
  const [activeVehicleModal, setActiveVehicleModal] = useState(null) // null | { mode: 'create'|'edit', data: ... }
  const [activeRejectModalPayment, setActiveRejectModalPayment] = useState(null)
  const [rejectReason, setRejectReason] = useState('')

  /* State Form Partial Return */
  const [returnForm, setReturnForm] = useState({
    return_date: new Date().toISOString().split('T')[0],
    damage_notes: '',
    damage_fine: 0,
  })

  /* State Form Kendaraan (Tambah/Ubah) */
  const [vehicleForm, setVehicleForm] = useState({
    name: '',
    category_id: '',
    license_plate: '',
    daily_rate: '',
    status: 'available',
    image_url: '',
  })

  /* Function showToast:
   * Menampilkan notifikasi banner melayang selama 3.5 detik.
   */
  const showToast = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(''), 3500)
  }

  /* Function fetchAdminData:
   * Mengambil seluruh data administratif secara paralel dari REST API backend Laravel:
   * 1. KPI Metrik Statistik (/admin/stats)
   * 2. Antrean Mutasi Pembayaran (/admin/payments)
   * 3. Seluruh Reservasi Sewa (/admin/rentals)
   * 4. Log Rekapan Pengembalian (/admin/returns)
   * 5. Inventaris Master Armada (/vehicles?all=true)
   * 6. Registri Kategori (/categories)
   * 7. Daftar Anggota & Dokumen KYC (/admin/members) — TASK-A06
   */
  const fetchAdminData = async () => {
    setIsLoading(true)
    setIsLoadingMembers(true)
    setApiError(null)
    setMembersError(null)

    try {
      const [statsRes, analyticsRes, paymentsRes, rentalsRes, returnsRes, vehiclesRes, catRes, membersRes] = await Promise.all([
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
          : (membersRes.data.members || membersRes.data.data || membersRes.data.users || [])
        setMembers(rawMembers)
        setMembersError(null)
      } else if (membersRes.error) {
        if (membersRes.error.response?.status === 404) {
          setMembersError('Endpoint daftar anggota tidak tersedia di server. Periksa konfigurasi atau deployment backend.')
        } else {
          setMembersError(membersRes.error.response?.data?.message || 'Gagal memuat data anggota dari server backend.')
        }
      }
    } catch {
      setApiError('Gagal menyinkronkan data dengan server backend.')
    } finally {
      setIsLoading(false)
      setIsLoadingMembers(false)
    }
  }

  /* Function fetchMembers:
   * Mengambil daftar anggota dari GET /api/admin/members secara mandiri tanpa re-fetch seluruh dashboard.
   */
  const fetchMembers = async () => {
    setIsLoadingMembers(true)
    setMembersError(null)
    try {
      const res = await api.get('/admin/members')
      const raw = Array.isArray(res.data) ? res.data : (res.data.members || res.data.data || res.data.users || [])
      setMembers(raw)
      setMembersError(null)
    } catch (err) {
      if (err.response?.status === 404) {
        setMembersError('Endpoint daftar anggota tidak tersedia di server. Periksa konfigurasi atau deployment backend.')
      } else {
        setMembersError(err.response?.data?.message || 'Gagal memuat daftar anggota dari server backend.')
      }
    } finally {
      setIsLoadingMembers(false)
    }
  }

  /* useEffect Initial Fetch */
  useEffect(() => {
    fetchAdminData()
  }, [])

  /* Function handleQuickDemoAdminLogin:
   * Membantu penguji/dosen untuk login instan sebagai Administrator menggunakan akun demo seeder resmi
   * (email: admin@kendaraku.com / password: password123).
   */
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

  /* Function handleVerifyPayment:
   * Menyetujui bukti transfer pembayaran DP atau pelunasan.
   * Memicu endpoint PUT /api/admin/payments/{id}/verify.
   */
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

  /* Function handleRejectPaymentSubmit:
   * Menolak bukti transfer yang tidak valid disertai alasan catatan.
   * Memicu endpoint PUT /api/admin/payments/{id}/reject.
   */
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

  /* Function handleHandover:
   * Melakukan serah terima armada ke penyewa, mengubah status sewa menjadi 'active'.
   * Memicu endpoint PUT /api/admin/rentals/{id}/handover.
   */
  const handleHandover = async (rentalId, bookingCode) => {
    if (!window.confirm(`Konfirmasi serah terima kunci armada untuk invoice #${bookingCode}? Transaksi akan resmi aktif.`)) return

    try {
      const res = await api.put(`/admin/rentals/${rentalId}/handover`)
      showToast(res.data.message || 'Serah terima armada sukses! Transaksi berstatus aktif.')
      fetchAdminData()
    } catch (err) {
      showToast(err.response?.data?.message || 'Gagal memproses serah terima armada.')
    }
  }

  /* Function handlePartialReturnSubmit:
   * Memproses pencatatan pengembalian parsial per unit armada dan kalkulasi denda.
   * Memicu endpoint POST /api/admin/returns.
   */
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

      const res = await api.get('/admin/returns') // pre-check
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

  /* Function handleSaveVehicleSubmit:
   * Menyimpan unit armada baru atau memperbarui data armada yang sudah ada.
   * Memicu endpoint POST /api/admin/vehicles atau PUT /api/admin/vehicles/{id}.
   */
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

  /* Function handleDeleteVehicle:
   * Menghapus unit armada dari database jika tidak sedang disewa aktif.
   * Memicu endpoint DELETE /api/admin/vehicles/{id}.
   */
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

  /* Function handleVerifyMember:
   * Menyetujui keanggotaan dan dokumen KYC pelanggan secara resmi.
   * Memicu endpoint PUT /api/admin/members/{id}/verify (TASK-A06 / TASK-A03).
   * Logika:
   *   1. Panggil PUT /api/admin/members/{id}/verify.
   *   2. Update status member secara optimis di state lokal menjadi 'verified'.
   *   3. Turunkan badge antrean pending_members jika lebih besar dari 0.
   *   4. Tampilkan notifikasi toast sukses dan sinkronkan data profil modal dossier.
   */
  const handleVerifyMember = async (memberId) => {
    setIsVerifyingMember(true)
    try {
      const res = await api.put(`/admin/members/${memberId}/verify`)
      showToast(res.data?.message || 'Keanggotaan & dokumen KYC berhasil diverifikasi!')

      setMembers((prev) =>
        prev.map((m) => (m.id === memberId ? { ...m, kyc_status: 'verified', kyc_rejected_reason: null } : m))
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

  /* Function handleRejectMember:
   * Menolak keanggotaan atau berkas e-KTP pelanggan disertai catatan evaluasi kurasi.
   * Memicu endpoint PUT /api/admin/members/{id}/reject (TASK-A06 / TASK-A03).
   * Logika:
   *   1. Validasi teks alasan penolakan (wajib diisi).
   *   2. Kirim payload reason sesuai kontrak backend.
   *   3. Update status member lokal menjadi 'rejected' dengan catatan alasan.
   *   4. Turunkan badge antrean pending_members jika lebih besar dari 0.
   *   5. Tampilkan notifikasi toast sukses, reset form penolakan, dan perbarui modal dossier.
   */
  const handleRejectMember = async (e) => {
    e?.preventDefault()
    if (!activeMemberDossier) return

    if (!memberRejectReason.trim()) {
      showToast('Wajib mengisi catatan alasan penolakan dokumen e-KTP.')
      return
    }

    setIsRejectingMember(true)
    try {
      const reasonText = memberRejectReason.trim()
      const res = await api.put(`/admin/members/${activeMemberDossier.id}/reject`, {
        reason: reasonText,
      })
      showToast(res.data?.message || 'Verifikasi keanggotaan berhasil ditolak.')

      setMembers((prev) =>
        prev.map((m) =>
          m.id === activeMemberDossier.id
            ? { ...m, kyc_status: 'rejected', kyc_rejected_reason: reasonText }
            : m
        )
      )
      setStats((prev) => ({
        ...prev,
        pending_members: Math.max(0, (prev.pending_members || 1) - 1),
      }))

      setActiveMemberDossier((prev) =>
        prev ? { ...prev, kyc_status: 'rejected', kyc_rejected_reason: reasonText } : null
      )
      setShowRejectForm(false)
      setMemberRejectReason('')
      fetchAdminData()
    } catch (err) {
      showToast(err.response?.data?.message || 'Gagal menolak verifikasi. Silakan coba lagi.')
    } finally {
      setIsRejectingMember(false)
    }
  }

  /* Keyboard listener untuk menutup modal dossier dengan tombol Escape */
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && activeMemberDossier) {
        setActiveMemberDossier(null)
        setShowRejectForm(false)
        setMemberRejectReason('')
        setIsKtpZoomed(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [activeMemberDossier])

  const memberDossierIsOpen = Boolean(activeMemberDossier)

  useEffect(() => {
    let frameId
    if (memberDossierIsOpen) {
      frameId = window.requestAnimationFrame(() => memberDossierCloseButtonRef.current?.focus())
    } else {
      const trigger = memberDossierTriggerRef.current
      if (trigger?.isConnected) {
        trigger.focus()
      } else {
        memberSearchInputRef.current?.focus()
      }
    }

    return () => {
      if (frameId !== undefined) window.cancelAnimationFrame(frameId)
    }
  }, [memberDossierIsOpen])

  const handleMemberDossierKeyDown = (e) => {
    if (e.key !== 'Tab') return

    const dialog = memberDossierDialogRef.current
    if (!dialog) return

    const focusableElements = dialog.querySelectorAll(
      'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
    )
    const firstElement = focusableElements[0]
    const lastElement = focusableElements[focusableElements.length - 1]

    if (!firstElement) {
      e.preventDefault()
      dialog.focus()
    } else if (e.shiftKey && (document.activeElement === firstElement || document.activeElement === dialog)) {
      e.preventDefault()
      lastElement.focus()
    } else if (!e.shiftKey && (document.activeElement === lastElement || document.activeElement === dialog)) {
      e.preventDefault()
      firstElement.focus()
    }
  }

  /* Memoized Member Counts by KYC Status */
  const memberCounts = useMemo(() => {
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

    return { total: members.length, pending, verified, rejected, unverified }
  }, [members])

  const pendingMembersCount = typeof stats?.pending_members === 'number' && stats.pending_members > 0
    ? stats.pending_members
    : memberCounts.pending

  /* Memoized Filtered Members List */
  const filteredMembers = useMemo(() => {
    return members.filter((member) => {
      const status = (member.kyc_status || 'unverified').toLowerCase()
      if (memberKycFilter !== 'all' && status !== memberKycFilter) {
        return false
      }
      if (memberSearchQuery.trim()) {
        const query = memberSearchQuery.toLowerCase()
        const nameMatch = (member.name || '').toLowerCase().includes(query)
        const emailMatch = (member.email || '').toLowerCase().includes(query)
        const phoneMatch = (member.phone || '').toLowerCase().includes(query)
        const nikMatch = (member.id_card_number || '').toLowerCase().includes(query)
        return nameMatch || emailMatch || phoneMatch || nikMatch
      }
      return true
    })
  }, [members, memberKycFilter, memberSearchQuery])

  /* Memoized Chart Metrics: Area Chart Tren Omset 7 Hari */
  const chartMetrics = useMemo(() => {
    const rawData = analytics.revenue_trend || []
    const data = rawData.length === 7 ? rawData : Array.from({ length: 7 }).map((_, i) => ({
      date: `day-${i}`,
      label: `H-${6 - i}`,
      amount: 0,
      transactions: 0,
    }))

    const maxAmount = Math.max(...data.map((d) => d.amount), 5000000)
    // Kalibrasi viewBox 700 x 300 agar grafik proporsional dan memenuhi penuh card pembungkus
    const left = 60
    const right = 20
    const top = 20
    const bottom = 35
    const plotWidth = 700 - left - right
    const plotHeight = 300 - top - bottom
    const baselineY = top + plotHeight

    const points = data.map((d, i) => {
      const x = left + (i / (data.length - 1)) * plotWidth
      const y = top + plotHeight - (d.amount / maxAmount) * plotHeight
      return { x, y, data: d }
    })

    const linePath = generateSmoothPath(points)
    const firstPt = points[0]
    const lastPt = points[points.length - 1]
    const areaPath = linePath ? `${linePath} L ${lastPt.x.toFixed(1)} ${baselineY.toFixed(1)} L ${firstPt.x.toFixed(1)} ${baselineY.toFixed(1)} Z` : ''

    return {
      data,
      maxAmount,
      left,
      top,
      plotWidth,
      plotHeight,
      baselineY,
      points,
      linePath,
      areaPath,
    }
  }, [analytics.revenue_trend])

  /* Memoized 7-Day Revenue Total */
  const revenue7DaysTotal = useMemo(() => {
    return (analytics.revenue_trend || []).reduce((acc, curr) => acc + (curr.amount || 0), 0)
  }, [analytics.revenue_trend])

  /* Memoized Donut Gauge Metrics */
  const donutMetrics = useMemo(() => {
    const health = analytics.fleet_health || {}
    const avail = health.available || 0
    const rented = health.rented || 0
    const maint = health.maintenance || 0
    const total = Math.max(avail + rented + maint, 1)

    const circumference = 2 * Math.PI * 70 // ~439.82
    const availLength = (avail / total) * circumference
    const rentedLength = (rented / total) * circumference
    const maintLength = (maint / total) * circumference

    return {
      circumference,
      availLength,
      rentedLength,
      maintLength,
    }
  }, [analytics.fleet_health])

  /* Memoized Rental Funnel Segments */
  const { funnelSegments, funnelTotal } = useMemo(() => {
    const f = analytics.rental_funnel || {}
    const p = f.pending || 0
    const ap = f.approved || 0
    const ac = f.active || 0
    const cp = f.completed || 0
    const cn = f.cancelled || 0
    const total = p + ap + ac + cp + cn

    const calcPercent = (count) => (total > 0 ? Math.round((count / total) * 100) : 0)

    const segments = [
      { key: 'pending', label: 'Menunggu DP', count: p, percent: calcPercent(p), bg: 'bg-amber-500' },
      { key: 'approved', label: 'Siap Handover', count: ap, percent: calcPercent(ap), bg: 'bg-cyan-500' },
      { key: 'active', label: 'Aktif di Jalan', count: ac, percent: calcPercent(ac), bg: 'bg-emerald-500' },
      { key: 'completed', label: 'Pengembalian Beres', count: cp, percent: calcPercent(cp), bg: 'bg-violet-500' },
      { key: 'cancelled', label: 'Dibatalkan', count: cn, percent: calcPercent(cn), bg: 'bg-zinc-500' },
    ]

    return { funnelSegments: segments, funnelTotal: total }
  }, [analytics.rental_funnel])

  /* Guardrail Role: Periksa apakah pengguna memiliki hak akses Admin */
  const isAuthorized = adminUser && adminUser.role === 'admin'

  /* Strict Role Guard: Jika user login sebagai customer, sajikan tampilan instruksi pengalihan ke /dashboard */
  if (adminUser && adminUser.role === 'customer') {
    return (
      <div className="min-h-screen bg-[#0B0C0E] text-[#F5F5F7] flex flex-col items-center justify-center p-6 font-sans selection:bg-[#D90429] selection:text-white">
        <div className="w-full max-w-md rounded-3xl border border-white/10 bg-[#141416] p-8 shadow-2xl text-center">
          <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-[#D90429]/10 text-[#D90429] border border-[#D90429]/30">
            <Lock size={32} />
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

  /* =========================================================================
   * VIEW: ACCESS GUARD (JIKA BELUM LOGIN SEBAGAI ADMIN)
   * ========================================================================= */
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
      {/* Toast Feedback Melayang */}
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
              className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#141416] px-3 py-2 text-xs font-mono text-[#9DA1AD] hover:border-white/20 hover:text-white"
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
                className="grid h-9 w-9 place-items-center rounded-xl border border-white/10 bg-white/5 text-[#9DA1AD] hover:bg-[#D90429]/20 hover:text-[#D90429]"
              >
                <LogOut size={15} />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Body Grid */}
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
              <span className="text-3xl font-black font-telemetry text-emerald-400">{stats.active_units || stats.active_rentals}</span>
              <span className="text-[11px] font-mono text-[#9DA1AD]">Unit Jalan</span>
            </div>
            <span className="mt-1 block text-[10px] font-mono text-[#9DA1AD]">{stats.active_rentals} Transaksi Berlangsung</span>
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
            <span className="mt-1 block text-[10px] font-mono text-[#9DA1AD]">Partial Return & Audit Denda</span>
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
              <KeyRound size={14} /> Serah Terima & Sewa Aktif
            </button>

            <button
              onClick={() => setActiveTab('returns')}
              className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold uppercase transition ${
                activeTab === 'returns'
                  ? 'bg-[#D90429] text-white shadow-md shadow-[#D90429]/30'
                  : 'border border-white/10 bg-[#141416] text-[#9DA1AD] hover:border-white/20 hover:text-white'
              }`}
            >
              <RotateCcw size={14} /> Pengembalian & Denda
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
              className="flex items-center gap-2 rounded-xl bg-[#D90429] px-4 py-2.5 text-xs font-extrabold uppercase tracking-wider text-white shadow-md shadow-[#D90429]/30 hover:bg-[#b00320]"
            >
              <Plus size={15} /> Tambah Armada Baru
            </button>
          )}
        </div>

        {/* =====================================================================
         * TAB 1: OVERVIEW KONSOL (RINGKASAN CEPAT SEMUA MODUL)
         * ===================================================================== */}
        {activeTab === 'overview' && (
          <div className="space-y-8 animate-fade-in">
            {/* Action Required Callout Banner */}
            {stats.pending_payments > 0 && (
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded-2xl border border-[#D90429]/40 bg-[#D90429]/10 p-5">
                <div className="flex items-center gap-3">
                  <div className="grid h-10 w-10 place-items-center rounded-xl bg-[#D90429] text-white">
                    <CreditCard size={18} />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-[#F5F5F7]">
                      Ada {stats.pending_payments} Bukti Pembayaran Menunggu Konfirmasi
                    </h4>
                    <p className="text-xs text-[#9DA1AD]">
                      Pelanggan telah mengunggah bukti transfer DP 30% dan membutuhkan verifikasi Anda.
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setActiveTab('payments')}
                  className="rounded-xl bg-[#D90429] px-4 py-2 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#b00320]"
                >
                  Periksa Sekarang →
                </button>
              </div>
            )}

            {/* =====================================================================
             * SEKSI ANALITIK EKSEKUTIF (GRAPHIC & CHART TELEMETRY)
             * Native React 19 + SVG Vector Charts (Tanpa external library bloat)
             * ===================================================================== */}
            <div className="space-y-6">
              {/* Row 1: Dual Visual Console (Revenue Area Chart 65% + Utilization Donut 35%) */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                {/* CHART 1: Tren Omset 7 Hari Terakhir (SVG Interactive Area Chart) */}
                <div className="lg:col-span-8 rounded-3xl border border-white/10 bg-[#141416] p-6 backdrop-blur-xl flex flex-col justify-between h-full">
                  {/* Header Chart */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                    <div className="flex items-center gap-3">
                      <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#D90429]/15 text-[#D90429] border border-[#D90429]/30">
                        <TrendingUp size={16} />
                      </span>
                      <div>
                        <h3 className="text-sm font-bold font-display uppercase tracking-wider text-[#F5F5F7]">
                          Omset 7 Hari Terakhir
                        </h3>
                        <p className="text-[11px] font-mono text-[#9DA1AD]">
                          Arus kas masuk terverifikasi real-time dari database
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* SVG Area Chart Container */}
                  <div className="relative mt-4 flex-1 flex flex-col justify-end w-full min-h-[300px]">
                    {/* SVG Graphic Canvas */}
                    <div className="w-full h-full flex items-end overflow-hidden">
                      <svg
                        viewBox="0 0 700 300"
                        className="w-full h-full min-h-[280px] max-h-[380px] overflow-visible select-none"
                        onMouseLeave={() => setHoveredRevenueIndex(null)}
                      >
                        <defs>
                          {/* Crimson Gradient Fill */}
                          <linearGradient id="revenueAreaGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#D90429" stopOpacity="0.32" />
                            <stop offset="60%" stopColor="#D90429" stopOpacity="0.08" />
                            <stop offset="100%" stopColor="#D90429" stopOpacity="0.0" />
                          </linearGradient>
                          {/* Line Stroke Glow */}
                          <linearGradient id="revenueLineGrad" x1="0" y1="0" x2="1" y2="0">
                            <stop offset="0%" stopColor="#EF233C" />
                            <stop offset="100%" stopColor="#D90429" />
                          </linearGradient>
                        </defs>

                        {/* Horizontal Grid Rules (4 Level) */}
                        {[0, 0.33, 0.66, 1].map((ratio) => {
                          const y = chartMetrics.top + chartMetrics.plotHeight * (1 - ratio)
                          const labelVal = chartMetrics.maxAmount * ratio
                          return (
                            <g key={ratio}>
                              <line
                                x1={chartMetrics.left}
                                y1={y}
                                x2={chartMetrics.left + chartMetrics.plotWidth}
                                y2={y}
                                stroke="rgba(255,255,255,0.06)"
                                strokeDasharray={ratio === 0 ? "none" : "3 3"}
                              />
                              <text
                                x={chartMetrics.left - 10}
                                y={y + 4}
                                textAnchor="end"
                                className="fill-[#636773] text-[9.5px] font-mono"
                              >
                                {formatCompactIDR(labelVal)}
                              </text>
                            </g>
                          )
                        })}

                        {/* Filled Area Gradient */}
                        {chartMetrics.areaPath && (
                          <path
                            d={chartMetrics.areaPath}
                            fill="url(#revenueAreaGrad)"
                          />
                        )}

                        {/* Smooth Line Stroke */}
                        {chartMetrics.linePath && (
                          <path
                            d={chartMetrics.linePath}
                            fill="none"
                            stroke="url(#revenueLineGrad)"
                            strokeWidth="2.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        )}

                        {/* Data Points & Interactive Touch Zones */}
                        {chartMetrics.points.map((pt, idx) => {
                          const isHovered = hoveredRevenueIndex === idx
                          return (
                            <g
                              key={idx}
                              className="cursor-pointer"
                              onMouseEnter={() => setHoveredRevenueIndex(idx)}
                            >
                              {/* Hit area for easy hover covering full column width */}
                              <rect
                                x={pt.x - 40}
                                y={chartMetrics.top}
                                width={80}
                                height={chartMetrics.plotHeight + 35}
                                fill="transparent"
                              />

                              {/* Hover Guideline Scrubber */}
                              {isHovered && (
                                <line
                                  x1={pt.x}
                                  y1={chartMetrics.top}
                                  x2={pt.x}
                                  y2={chartMetrics.baselineY}
                                  stroke="rgba(217,4,41,0.5)"
                                  strokeWidth="1.5"
                                  strokeDasharray="3 3"
                                />
                              )}

                              {/* Point Outer Ring Glow */}
                              {isHovered && (
                                <circle
                                  cx={pt.x}
                                  cy={pt.y}
                                  r="9"
                                  fill="#D90429"
                                  fillOpacity="0.25"
                                  className="animate-pulse"
                                />
                              )}

                              {/* Point Core Node */}
                              <circle
                                cx={pt.x}
                                cy={pt.y}
                                r={isHovered ? "5" : "3.5"}
                                fill={isHovered ? "#FFFFFF" : "#D90429"}
                                stroke="#141416"
                                strokeWidth="2"
                                className="transition-all duration-200"
                              />

                              {/* X-Axis Date Labels */}
                              <text
                                x={pt.x}
                                y={chartMetrics.baselineY + 20}
                                textAnchor="middle"
                                className={`text-[10px] font-mono transition-colors ${
                                  isHovered ? 'fill-white font-bold' : 'fill-[#9DA1AD]'
                                }`}
                              >
                                {pt.data.label.split(',')[0]}
                              </text>
                            </g>
                          )
                        })}
                      </svg>
                    </div>

                    {/* Interactive Tooltip Card Floating Above Scrubber */}
                    {hoveredRevenueIndex !== null && chartMetrics.points[hoveredRevenueIndex] && (
                      <div
                        className="pointer-events-none absolute -top-12 z-20 -translate-x-1/2 rounded-xl border border-white/15 bg-[#0B0C0E]/95 px-3 py-2 shadow-2xl backdrop-blur-md transition-all duration-150 animate-fade-in"
                        style={{
                          left: `${Math.min(Math.max(((chartMetrics.points[hoveredRevenueIndex].x) / 700) * 100, 10), 90)}%`,
                        }}
                      >
                        <p className="text-[10px] font-mono text-[#9DA1AD]">
                          {chartMetrics.points[hoveredRevenueIndex].data.label}
                        </p>
                        <p className="text-xs font-black font-mono text-white">
                          {formatIDR(chartMetrics.points[hoveredRevenueIndex].data.amount)}
                        </p>
                        <p className="text-[9.5px] font-mono text-emerald-400">
                          {chartMetrics.points[hoveredRevenueIndex].data.transactions} Transaksi Selesai
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* CHART 2: Rasio Utilisasi & Distribusi Armada (Radial Donut Meter) */}
                <div className="lg:col-span-4 rounded-3xl border border-white/10 bg-[#141416] p-6 backdrop-blur-xl flex flex-col justify-between">
                  {/* Header Donut */}
                  <div className="flex items-center justify-between border-b border-white/10 pb-4">
                    <div className="flex items-center gap-3">
                      <span className="grid h-9 w-9 place-items-center rounded-xl bg-amber-500/15 text-amber-400 border border-amber-500/30">
                        <PieChart size={16} />
                      </span>
                      <div>
                        <h3 className="text-sm font-bold font-display uppercase tracking-wider text-[#F5F5F7]">
                          Ketersediaan Armada
                        </h3>
                      </div>
                    </div>
                  </div>

                  {/* Radial SVG Donut Gauge */}
                  <div className="my-4 flex flex-col items-center justify-center">
                    <div className="relative w-44 h-44">
                      <svg viewBox="0 0 200 200" className="w-full h-full -rotate-90">
                        {/* Background Base Track */}
                        <circle
                          cx="100"
                          cy="100"
                          r="70"
                          fill="transparent"
                          stroke="rgba(255,255,255,0.06)"
                          strokeWidth="16"
                        />
                        {/* Available Arc (Emerald) */}
                        {donutMetrics.availLength > 0 && (
                          <circle
                            cx="100"
                            cy="100"
                            r="70"
                            fill="transparent"
                            stroke="#34D399"
                            strokeWidth="16"
                            strokeDasharray={`${donutMetrics.availLength} ${donutMetrics.circumference}`}
                            strokeDashoffset="0"
                            strokeLinecap="round"
                            className="transition-all duration-500"
                          />
                        )}
                        {/* Rented Arc (Amber) */}
                        {donutMetrics.rentedLength > 0 && (
                          <circle
                            cx="100"
                            cy="100"
                            r="70"
                            fill="transparent"
                            stroke="#F59E0B"
                            strokeWidth="16"
                            strokeDasharray={`${donutMetrics.rentedLength} ${donutMetrics.circumference}`}
                            strokeDashoffset={-donutMetrics.availLength}
                            strokeLinecap="round"
                            className="transition-all duration-500"
                          />
                        )}
                        {/* Maintenance Arc (Crimson) */}
                        {donutMetrics.maintLength > 0 && (
                          <circle
                            cx="100"
                            cy="100"
                            r="70"
                            fill="transparent"
                            stroke="#D90429"
                            strokeWidth="16"
                            strokeDasharray={`${donutMetrics.maintLength} ${donutMetrics.circumference}`}
                            strokeDashoffset={-(donutMetrics.availLength + donutMetrics.rentedLength)}
                            strokeLinecap="round"
                            className="transition-all duration-500"
                          />
                        )}
                      </svg>

                      {/* Donut Center Label */}
                      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                        <span className="text-3xl font-black font-mono tracking-tight text-[#F5F5F7]">
                          {analytics.fleet_health?.utilization_rate || 0}%
                        </span>
                        <span className="text-[9px] font-mono tracking-widest uppercase text-[#9DA1AD]">
                          Tersewa Aktif
                        </span>
                      </div>
                    </div>

                    {/* Donut Legend Micro-badges */}
                    <div className="mt-3 flex items-center justify-center gap-4 text-xs font-mono">
                      <div className="flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-[#34D399]" />
                        <span className="text-[#9DA1AD]">Siap: <strong className="text-white">{analytics.fleet_health?.available || 0}</strong></span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-[#F59E0B]" />
                        <span className="text-[#9DA1AD]">Jalan: <strong className="text-white">{analytics.fleet_health?.rented || 0}</strong></span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-[#D90429]" />
                        <span className="text-[#9DA1AD]">Servis: <strong className="text-white">{analytics.fleet_health?.maintenance || 0}</strong></span>
                      </div>
                    </div>
                  </div>

                  {/* Category Utilization Mini Bars */}
                  <div className="border-t border-white/10 pt-3 space-y-2">
                    <p className="text-[10px] font-mono uppercase tracking-wider text-[#636773]">
                      Penyebaran Berdasarkan Kategori
                    </p>
                    <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
                      {analytics.fleet_health?.categories?.map((cat) => {
                        const pct = cat.total > 0 ? Math.round((cat.rented / cat.total) * 100) : 0
                        return (
                          <div key={cat.slug} className="space-y-1">
                            <div className="flex justify-between text-[10px] font-mono">
                              <span className="text-[#CBD0DC] truncate max-w-[150px]">{cat.name}</span>
                              <span className="text-[#9DA1AD]">{cat.rented}/{cat.total} Unit ({pct}%)</span>
                            </div>
                            <div className="h-1.5 w-full rounded-full bg-white/5 overflow-hidden">
                              <div
                                className="h-full rounded-full bg-[#D90429] transition-all duration-500"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                </div>
              </div>

              {/* Row 2: CHART 3: Siklus Persewaan & Booking Funnel (Segmented Multi-Stage Bar) */}
              <div className="rounded-3xl border border-white/10 bg-[#141416] p-6 backdrop-blur-xl">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                  <div className="flex items-center gap-3">
                    <span className="grid h-9 w-9 place-items-center rounded-xl bg-cyan-500/15 text-cyan-400 border border-cyan-500/30">
                      <Activity size={16} />
                    </span>
                    <div>
                      <h3 className="text-sm font-bold font-display uppercase tracking-wider text-[#F5F5F7]">
                        Reservasi (Booking Funnel)
                      </h3>
                      <p className="text-[11px] font-mono text-[#9DA1AD]">
                        Distribusi status transaksi dari awal pemesanan hingga selesai
                      </p>
                    </div>
                  </div>

                  <span className="text-xs font-mono text-[#9DA1AD]">
                    Total Tercatat: <strong className="text-white">{funnelTotal} Reservasi</strong>
                  </span>
                </div>

                {/* Segmented Proportional Progress Bar */}
                <div className="mt-5 space-y-4">
                  <div className="flex h-3 w-full overflow-hidden rounded-full bg-white/5 p-0.5 gap-1">
                    {funnelTotal > 0 ? (
                      <>
                        {funnelSegments.map((seg) => (
                          <div
                            key={seg.key}
                            className={`h-full rounded-full transition-all duration-500 ${seg.bg}`}
                            style={{ width: `${seg.percent}%` }}
                            title={`${seg.label}: ${seg.count} (${seg.percent}%)`}
                          />
                        ))}
                      </>
                    ) : (
                      <div className="h-full w-full rounded-full bg-white/10" />
                    )}
                  </div>

                  {/* Funnel Status Legend Badges */}
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                    {funnelSegments.map((seg) => (
                      <div
                        key={seg.key}
                        className="flex flex-col rounded-xl border border-white/5 bg-white/[0.02] p-3 text-xs font-mono"
                      >
                        <div className="flex items-center gap-2 text-[#9DA1AD]">
                          <span className={`h-2 w-2 rounded-full ${seg.bg}`} />
                          <span className="text-[11px] truncate">{seg.label}</span>
                        </div>
                        <span className="mt-1 text-base font-bold text-white">
                          {seg.count} <span className="text-[10px] font-normal text-[#636773]">({seg.percent}%)</span>
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Split Operations: 5 Pembayaran Terbaru & 5 Reservasi Aktif */}
            <div className="grid gap-6 lg:grid-cols-2">
              {/* Box 1: Pembayaran Terkini */}
              <div className="rounded-3xl border border-white/10 bg-[#141416] p-6">
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <h3 className="text-sm font-bold font-display uppercase tracking-wider text-[#F5F5F7]">
                    Antrean Mutasi Pembayaran
                  </h3>
                  <button onClick={() => setActiveTab('payments')} className="text-xs font-mono text-[#D90429] hover:underline">
                    Lihat Semua ({payments.length})
                  </button>
                </div>
                <div className="mt-4 divide-y divide-white/5">
                  {payments.slice(0, 5).map((pay) => (
                    <div key={pay.id} className="flex items-center justify-between py-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-[#F5F5F7]">{formatIDR(pay.amount)}</span>
                          <span className="rounded bg-white/5 px-2 py-0.5 text-[10px] font-mono uppercase text-[#9DA1AD]">
                            {pay.payment_type}
                          </span>
                        </div>
                        <span className="text-[11px] text-[#9DA1AD]">
                          {pay.rental?.user?.name || 'Customer'} • #{pay.rental?.booking_code || `ID-${pay.rental_id}`}
                        </span>
                      </div>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-mono uppercase ${
                          pay.status === 'verified'
                            ? 'bg-emerald-500/20 text-emerald-400'
                            : pay.status === 'pending'
                            ? 'bg-amber-500/20 text-amber-400 font-bold animate-pulse'
                            : 'bg-rose-500/20 text-rose-400'
                        }`}
                      >
                        {pay.status}
                      </span>
                    </div>
                  ))}
                  {payments.length === 0 && (
                    <p className="py-6 text-center text-xs text-[#9DA1AD]">Belum ada data transaksi pembayaran.</p>
                  )}
                </div>
              </div>

              {/* Box 2: Reservasi Terkini */}
              <div className="rounded-3xl border border-white/10 bg-[#141416] p-6">
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <h3 className="text-sm font-bold font-display uppercase tracking-wider text-[#F5F5F7]">
                    Status Reservasi Terakhir
                  </h3>
                  <button onClick={() => setActiveTab('rentals')} className="text-xs font-mono text-[#D90429] hover:underline">
                    Lihat Semua ({rentals.length})
                  </button>
                </div>
                <div className="mt-4 divide-y divide-white/5">
                  {rentals.slice(0, 5).map((rent) => (
                    <div key={rent.id} className="flex items-center justify-between py-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-[#F5F5F7]">#{rent.booking_code}</span>
                          <span className="text-[11px] text-[#9DA1AD]">{rent.user?.name}</span>
                        </div>
                        <span className="text-[10px] font-mono text-[#9DA1AD]">
                          {rent.items?.length || 0} Unit Armada • Total {formatIDR(rent.grand_total)}
                        </span>
                      </div>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-mono uppercase ${
                          rent.status === 'active'
                            ? 'bg-emerald-500/20 text-emerald-400 font-bold'
                            : rent.status === 'approved'
                            ? 'bg-cyan-500/20 text-cyan-400'
                            : rent.status === 'completed'
                            ? 'bg-purple-500/20 text-purple-400'
                            : rent.status === 'pending'
                            ? 'bg-amber-500/20 text-amber-400'
                            : 'bg-neutral-800 text-neutral-400'
                        }`}
                      >
                        {rent.status}
                      </span>
                    </div>
                  ))}
                  {rentals.length === 0 && (
                    <p className="py-6 text-center text-xs text-[#9DA1AD]">Belum ada reservasi tercatat.</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* =====================================================================
         * TAB 2: VERIFIKASI PEMBAYARAN (FINANCIAL HUB)
         * ===================================================================== */}
        {activeTab === 'payments' && (
          <div className="space-y-6 animate-fade-in">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold font-display text-[#F5F5F7]">Antrean Verifikasi Mutasi Pembayaran</h2>
                <p className="text-xs text-[#9DA1AD]">Konfirmasi transfer dana DP 30% dan pelunasan transaksi sewa.</p>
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
                    <th className="p-4">Tipe & Metode</th>
                    <th className="p-4">Nominal</th>
                    <th className="p-4">Bukti Transfer</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-right">Aksi Tindakan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-[#F5F5F7]">
                  {payments.map((pay) => (
                    <tr key={pay.id} className="hover:bg-white/[0.02]">
                      <td className="p-4">
                        <span className="block font-bold text-[#F5F5F7]">#{pay.rental?.booking_code || `ID-${pay.rental_id}`}</span>
                        <span className="text-[11px] text-[#9DA1AD]">{pay.rental?.user?.name || '-'} ({pay.rental?.user?.phone || '-'})</span>
                      </td>
                      <td className="p-4">
                        <span className="block uppercase text-[#F5F5F7] font-semibold">{pay.payment_type}</span>
                        <span className="text-[10px] text-[#9DA1AD] uppercase">{pay.payment_method}</span>
                      </td>
                      <td className="p-4 font-bold text-emerald-400">
                        {formatIDR(pay.amount)}
                      </td>
                      <td className="p-4">
                        {pay.payment_proof ? (
                          <button
                            onClick={() => setActivePaymentProofModal(pay)}
                            className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] text-[#F5F5F7] hover:bg-white/10 hover:text-white"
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
                              ? 'bg-amber-500/20 text-amber-400 font-bold'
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
                              onClick={() => handleVerifyPayment(pay.id)}
                              className="flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-[11px] font-bold uppercase text-white hover:bg-emerald-500 shadow-md shadow-emerald-950"
                            >
                              <Check size={13} /> Disetujui
                            </button>
                            <button
                              onClick={() => {
                                setActiveRejectModalPayment(pay)
                                setRejectReason('')
                              }}
                              className="flex items-center gap-1 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-[11px] font-bold uppercase text-rose-400 hover:bg-rose-500 hover:text-white"
                            >
                              <X size={13} /> Tolak
                            </button>
                          </div>
                        ) : (
                          <span className="text-[10px] text-[#636773]">Tuntas oleh {pay.verifier?.name || 'Sistem'}</span>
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
        )}

        {/* =====================================================================
         * TAB 3: SERAH TERIMA & SEWA AKTIF (HANDOVER DISPATCH)
         * ===================================================================== */}
        {activeTab === 'rentals' && (
          <div className="space-y-6 animate-fade-in">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold font-display text-[#F5F5F7]">Serah Terima & Monitoring Sewa Aktif</h2>
                <p className="text-xs text-[#9DA1AD]">Kelola serah terima kunci (Handover) dan pantau unit armada di lapangan.</p>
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
                        <span className="text-base font-black font-display text-[#F5F5F7]">#{rental.booking_code}</span>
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
                        <span className="font-telemetry text-base font-black text-[#F5F5F7]">{formatIDR(rental.grand_total)}</span>
                      </div>

                      {/* Tombol Handover Serah Terima Kunci */}
                      {rental.status === 'approved' && (
                        <button
                          onClick={() => handleHandover(rental.id, rental.booking_code)}
                          className="flex items-center gap-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-lg shadow-cyan-950"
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
                              <span>Durasi & Subtotal:</span>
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
                              onClick={() => {
                                setActiveReturnModalItem(item)
                                setReturnForm({
                                  return_date: new Date().toISOString().split('T')[0],
                                  damage_notes: '',
                                  damage_fine: 0,
                                Stag: true,
                                })
                              }}
                              className="mt-3 w-full flex items-center justify-center gap-1 rounded-xl border border-white/10 bg-white/5 py-1.5 text-[11px] font-bold text-[#F5F5F7] hover:bg-white/10 hover:border-[#D90429]"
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
        )}

        {/* =====================================================================
         * TAB 4: PENGEMBALIAN & AUDIT DENDA (PARTIAL RETURN CONSOLE)
         * ===================================================================== */}
        {activeTab === 'returns' && (
          <div className="space-y-6 animate-fade-in">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold font-display text-[#F5F5F7]">Audit Pengembalian & Rekapan Denda</h2>
                <p className="text-xs text-[#9DA1AD]">Laporan histori pengembalian unit armada, audit keterlambatan, dan denda fisik.</p>
              </div>
              <span className="rounded-xl border border-white/10 bg-[#141416] px-3.5 py-2 text-xs font-mono text-[#9DA1AD]">
                Total Pengembalian: {returnsList.length}
              </span>
            </div>

            <div className="overflow-x-auto rounded-3xl border border-white/10 bg-[#141416]">
              <table className="w-full text-left text-xs font-mono">
                <thead className="border-b border-white/10 bg-[#0B0C0E]/50 text-[#9DA1AD] uppercase text-[10px] tracking-wider">
                  <tr>
                    <th className="p-4">Unit Armada & Plat</th>
                    <th className="p-4">Customer & Invoice</th>
                    <th className="p-4">Tanggal Kembali</th>
                    <th className="p-4">Keterlambatan</th>
                    <th className="p-4">Kondisi & Catatan Fisik</th>
                    <th className="p-4 text-right">Total Denda</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-[#F5F5F7]">
                  {returnsList.map((ret) => (
                    <tr key={ret.id} className="hover:bg-white/[0.02]">
                      <td className="p-4">
                        <span className="block font-bold text-[#F5F5F7]">{ret.rental_item?.vehicle?.name || 'Unit'}</span>
                        <span className="text-[10px] text-[#D90429]">{ret.rental_item?.vehicle?.license_plate}</span>
                      </td>
                      <td className="p-4">
                        <span className="block text-[#F5F5F7]">{ret.rental_item?.rental?.user?.name || '-'}</span>
                        <span className="text-[10px] text-[#9DA1AD]">#{ret.rental_item?.rental?.booking_code}</span>
                      </td>
                      <td className="p-4 text-[#F5F5F7]">
                        {ret.return_date}
                      </td>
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
                        {parseFloat(ret.fine_amount) > 0 ? formatIDR(ret.fine_amount) : <span className="text-[#636773]">Rp 0</span>}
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
        )}

        {/* =====================================================================
         * TAB 5: INVENTARIS MASTER ARMADA (FLEET CRUD)
         * ===================================================================== */}
        {activeTab === 'fleet' && (
          <div className="space-y-6 animate-fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold font-display text-[#F5F5F7]">Inventaris Master Data Armada</h2>
                <p className="text-xs text-[#9DA1AD]">Kelola katalog kendaraan, plat nomor, tarif sewa harian, dan status servis.</p>
              </div>

              {/* Search & Counter */}
              <div className="flex items-center gap-3">
                <div className="relative min-w-[240px]">
                  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9DA1AD]" />
                  <input
                    ref={memberSearchInputRef}
                    type="text"
                    placeholder="Cari armada atau plat DK..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-[#141416] pl-9 pr-4 py-2 text-xs text-[#F5F5F7] placeholder-[#636773] focus:border-[#D90429] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {vehicles
                .filter((v) => {
                  if (!searchQuery) return true
                  return (
                    v.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    v.license_plate.toLowerCase().includes(searchQuery.toLowerCase())
                  )
                })
                .map((car) => (
                  <div key={car.id} className="group overflow-hidden rounded-2xl border border-white/10 bg-[#141416] p-4 transition hover:border-[#D90429]/40">
                    <div className="relative aspect-[16/10] overflow-hidden rounded-xl bg-[#0B0C0E]">
                      <img src={car.image_url} alt={car.name} className="h-full w-full object-cover transition duration-300 group-hover:scale-105" />
                      <span className="absolute top-2 left-2 rounded-full bg-black/80 px-2 py-0.5 text-[10px] font-mono uppercase text-white backdrop-blur">
                        {car.category?.name || 'Armada'}
                      </span>
                      <span
                        className={`absolute top-2 right-2 rounded-full px-2 py-0.5 text-[10px] font-mono uppercase ${
                          car.status === 'available'
                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                            : car.status === 'rented'
                            ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                            : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                        }`}
                      >
                        {car.status}
                      </span>
                    </div>

                    <div className="mt-3">
                      <div className="flex items-center justify-between text-xs font-mono text-[#9DA1AD]">
                        <span>{car.license_plate}</span>
                        <span className="font-bold text-[#F5F5F7]">{formatIDR(car.daily_rate)}/hari</span>
                      </div>
                      <h4 className="mt-1 text-sm font-bold text-[#F5F5F7] line-clamp-1">{car.name}</h4>
                    </div>

                    {/* Action Bar */}
                    <div className="mt-4 flex items-center justify-between border-t border-white/5 pt-3">
                      <button
                        onClick={() => {
                          setVehicleForm({
                            name: car.name,
                            category_id: String(car.category_id || (car.category?.id ?? '1')),
                            license_plate: car.license_plate,
                            daily_rate: String(car.daily_rate),
                            status: car.status,
                            image_url: car.image_url || '',
                          })
                          setActiveVehicleModal({ mode: 'edit', data: car })
                        }}
                        className="flex items-center gap-1 text-xs font-mono text-[#9DA1AD] hover:text-[#F5F5F7]"
                      >
                        <Edit3 size={13} /> Edit
                      </button>

                      <button
                        onClick={() => handleDeleteVehicle(car)}
                        className="flex items-center gap-1 text-xs font-mono text-rose-400 hover:text-rose-300"
                      >
                        <Trash2 size={13} /> Hapus
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* =====================================================================
         * TAB 6: DAFTAR ANGGOTA & VERIFIKASI KYC (TASK-A06)
         * ===================================================================== */}
        {activeTab === 'members' && (
          <div className="space-y-6 animate-fade-in">
            {/* Header & Metric Strip */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold font-display text-[#F5F5F7] flex items-center gap-2">
                  <Users size={20} className="text-[#D90429]" />
                  Daftar Anggota &amp; Kurasi Dokumen KYC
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
                    <th className="p-4">Bergabung</th>
                    <th className="p-4 text-right">Aksi Dossier</th>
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
                  ) : filteredMembers.length > 0 ? (
                    filteredMembers.map((member) => {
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
                              onClick={(e) => {
                                memberDossierTriggerRef.current = e.currentTarget
                                setActiveDocTab('ktp')
                                setIsKtpImageLoading(
                                  Boolean(member.ktp_photo_url || member.ktp_photo_path),
                                )
                                setIsKtpImageError(false)
                                setActiveMemberDossier(member)
                                setShowRejectForm(false)
                                setMemberRejectReason('')
                                setIsKtpZoomed(false)
                              }}
                              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition shadow-sm ${
                                status === 'pending'
                                  ? 'bg-[#D90429] hover:bg-[#b00320] text-white shadow-[#D90429]/30'
                                  : 'border border-white/10 bg-white/5 text-[#F5F5F7] hover:bg-white/10 hover:border-white/20'
                              }`}
                            >
                              <Eye size={13} />
                              <span>Tinjau Dossier</span>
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
          </div>
        )}
      </div>

      {/* =====================================================================
       * MODAL 1: LIGHTBOX STRUK BUKTI TRANSFER
       * ===================================================================== */}
      {activePaymentProofModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md">
          <div className="relative w-full max-w-lg rounded-3xl border border-white/10 bg-[#141416] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <span className="font-mono text-[10px] uppercase text-[#D90429] font-bold">BUKTI TRANSFER PEMBAYARAN</span>
                <div className="flex items-center gap-2.5 mt-0.5">
                  <h3 className="text-base font-bold text-[#F5F5F7]">#{activePaymentProofModal.rental?.booking_code}</h3>
                  <a
                    href={resolveStorageUrl(activePaymentProofModal.payment_proof)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] font-mono text-[#CBD0DC] hover:text-white hover:bg-white/10 transition"
                  >
                    <ExternalLink size={10} /> Buka Tab Baru
                  </a>
                </div>
              </div>
              <button onClick={() => setActivePaymentProofModal(null)} className="rounded-full p-2 text-[#9DA1AD] hover:bg-white/10">
                <X size={18} />
              </button>
            </div>

            <div className="mt-4">
              <div className="aspect-[4/3] w-full overflow-hidden rounded-2xl bg-[#0B0C0E] border border-white/10 flex items-center justify-center relative">
                {activePaymentProofModal.payment_proof?.toLowerCase().endsWith('.pdf') ? (
                  <div className="flex flex-col items-center justify-center p-6 text-center">
                    <span className="font-mono text-xs uppercase tracking-wider text-[#9DA1AD]">Dokumen Berkas PDF</span>
                    <p className="text-xs text-[#F5F5F7] mt-1.5 max-w-xs">
                      Struk pembayaran dilampirkan dalam format berkas PDF.
                    </p>
                    <a
                      href={resolveStorageUrl(activePaymentProofModal.payment_proof)}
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
                      src={resolveStorageUrl(activePaymentProofModal.payment_proof)}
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
                      <span className="font-mono text-xs text-amber-300 font-bold">Gagal Memuat Pratinjau Gambar</span>
                      <p className="text-[11px] text-[#9DA1AD] mt-1 max-w-xs">
                        Berkas struk tidak dapat ditampilkan di pratinjau. Anda dapat membuka atau mengunduh berkas langsung.
                      </p>
                      <a
                        href={resolveStorageUrl(activePaymentProofModal.payment_proof)}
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
                  <strong className="text-emerald-400">{formatIDR(activePaymentProofModal.amount)}</strong>
                </div>
                <div className="flex justify-between">
                  <span>Penyewa:</span>
                  <span className="text-[#F5F5F7]">{activePaymentProofModal.rental?.user?.name}</span>
                </div>
                <div className="flex justify-between">
                  <span>Metode:</span>
                  <span className="text-[#F5F5F7] uppercase">{activePaymentProofModal.payment_method}</span>
                </div>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                onClick={() => setActivePaymentProofModal(null)}
                className="rounded-xl border border-white/10 px-4 py-2.5 text-xs font-mono text-[#9DA1AD] hover:bg-white/5"
              >
                Tutup
              </button>
              {activePaymentProofModal.status === 'pending' && (
                <>
                  <button
                    onClick={() => {
                      const pay = activePaymentProofModal
                      setActivePaymentProofModal(null)
                      setActiveRejectModalPayment(pay)
                      setRejectReason('')
                    }}
                    className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs font-bold uppercase text-rose-400 hover:bg-rose-500 hover:text-white"
                  >
                    Tolak Struk
                  </button>
                  <button
                    onClick={() => handleVerifyPayment(activePaymentProofModal.id)}
                    className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold uppercase text-white hover:bg-emerald-500"
                  >
                    <Check size={14} /> Disetujui
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
       * MODAL 2: FORM PENGEMBALIAN PARSIAL (PARTIAL RETURN & DENDA)
       * ===================================================================== */}
      {activeReturnModalItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md">
          <div className="relative w-full max-w-md rounded-3xl border border-white/10 bg-[#141416] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <span className="font-mono text-[10px] uppercase text-[#D90429] font-bold">AUDIT PENGEMBALIAN UNIT</span>
                <h3 className="text-base font-bold text-[#F5F5F7]">{activeReturnModalItem.vehicle?.name}</h3>
              </div>
              <button onClick={() => setActiveReturnModalItem(null)} className="rounded-full p-2 text-[#9DA1AD] hover:bg-white/10">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handlePartialReturnSubmit} className="mt-4 space-y-4">
              <div className="rounded-xl border border-white/5 bg-[#0B0C0E] p-3 text-xs font-mono text-[#9DA1AD] space-y-1">
                <div className="flex justify-between">
                  <span>Plat Nomor:</span>
                  <strong className="text-[#D90429]">{activeReturnModalItem.vehicle?.license_plate}</strong>
                </div>
                <div className="flex justify-between">
                  <span>Jadwal Seharusnya:</span>
                  <span className="text-[#F5F5F7]">{activeReturnModalItem.end_date}</span>
                </div>
                <div className="flex justify-between">
                  <span>Tarif Harian:</span>
                  <span className="text-[#F5F5F7]">{formatIDR(activeReturnModalItem.vehicle?.daily_rate)}/hari</span>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase text-[#9DA1AD] mb-1">
                  Tanggal Pengembalian Fisik
                </label>
                <input
                  type="date"
                  value={returnForm.return_date}
                  onChange={(e) => setReturnForm({ ...returnForm, return_date: e.target.value })}
                  className="w-full rounded-xl border border-white/10 bg-[#0B0C0E] px-3.5 py-2.5 text-xs font-mono text-[#F5F5F7] [color-scheme:dark] focus:border-[#D90429] focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase text-[#9DA1AD] mb-1">
                  Denda Kerusakan Fisik (Opsional)
                </label>
                <input
                  type="number"
                  min="0"
                  placeholder="Rp 0 jika kondisi mulus"
                  value={returnForm.damage_fine}
                  onChange={(e) => setReturnForm({ ...returnForm, damage_fine: e.target.value })}
                  className="w-full rounded-xl border border-white/10 bg-[#0B0C0E] px-3.5 py-2.5 text-xs font-mono text-[#F5F5F7] focus:border-[#D90429] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase text-[#9DA1AD] mb-1">
                  Catatan Kondisi Armada
                </label>
                <textarea
                  rows="3"
                  placeholder="Contoh: BBM penuh, lecet minor bumper kiri, interior bersih..."
                  value={returnForm.damage_notes}
                  onChange={(e) => setReturnForm({ ...returnForm, damage_notes: e.target.value })}
                  className="w-full rounded-xl border border-white/10 bg-[#0B0C0E] px-3.5 py-2.5 text-xs text-[#F5F5F7] placeholder-[#636773] focus:border-[#D90429] focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveReturnModalItem(null)}
                  className="rounded-xl border border-white/10 px-4 py-2.5 text-xs font-mono text-[#9DA1AD] hover:bg-white/5"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#D90429] px-5 py-2.5 text-xs font-bold uppercase text-white hover:bg-[#b00320] shadow-md shadow-[#D90429]/30"
                >
                  Simpan & Ubah Unit Available
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =====================================================================
       * MODAL 3: TAMBAH / UBAH MASTER ARMADA (FLEET CRUD)
       * ===================================================================== */}
      {activeVehicleModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md">
          <div className="relative w-full max-w-lg rounded-3xl border border-white/10 bg-[#141416] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <span className="font-mono text-[10px] uppercase text-[#D90429] font-bold">MANAJEMEN MASTER ARMADA</span>
                <h3 className="text-base font-bold text-[#F5F5F7]">
                  {activeVehicleModal.mode === 'create' ? 'Tambah Unit Armada Baru' : 'Perbarui Data Armada'}
                </h3>
              </div>
              <button onClick={() => setActiveVehicleModal(null)} className="rounded-full p-2 text-[#9DA1AD] hover:bg-white/10">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveVehicleSubmit} className="mt-4 space-y-3">
              <div>
                <label className="block text-[11px] font-mono uppercase text-[#9DA1AD] mb-1">Nama Model Kendaraan</label>
                <input
                  type="text"
                  placeholder="Contoh: Toyota All New Avanza"
                  value={vehicleForm.name}
                  onChange={(e) => setVehicleForm({ ...vehicleForm, name: e.target.value })}
                  className="w-full rounded-xl border border-white/10 bg-[#0B0C0E] px-3.5 py-2.5 text-xs text-[#F5F5F7] focus:border-[#D90429] focus:outline-none"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-mono uppercase text-[#9DA1AD] mb-1">Kategori</label>
                  <select
                    value={vehicleForm.category_id}
                    onChange={(e) => setVehicleForm({ ...vehicleForm, category_id: e.target.value })}
                    className="w-full rounded-xl border border-white/10 bg-[#0B0C0E] px-3.5 py-2.5 text-xs text-[#F5F5F7] focus:border-[#D90429] focus:outline-none"
                    required
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id} className="bg-[#141416] text-[#F5F5F7]">
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-mono uppercase text-[#9DA1AD] mb-1">Plat Nomor Polisi</label>
                  <input
                    type="text"
                    placeholder="Contoh: DK 1420 AB"
                    value={vehicleForm.license_plate}
                    onChange={(e) => setVehicleForm({ ...vehicleForm, license_plate: e.target.value })}
                    className="w-full rounded-xl border border-white/10 bg-[#0B0C0E] px-3.5 py-2.5 text-xs uppercase font-mono text-[#F5F5F7] focus:border-[#D90429] focus:outline-none"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-mono uppercase text-[#9DA1AD] mb-1">Tarif Sewa Harian (IDR)</label>
                  <input
                    type="number"
                    min="50000"
                    placeholder="Contoh: 350000"
                    value={vehicleForm.daily_rate}
                    onChange={(e) => setVehicleForm({ ...vehicleForm, daily_rate: e.target.value })}
                    className="w-full rounded-xl border border-white/10 bg-[#0B0C0E] px-3.5 py-2.5 text-xs font-mono text-[#F5F5F7] focus:border-[#D90429] focus:outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono uppercase text-[#9DA1AD] mb-1">Status Kesiapan</label>
                  <select
                    value={vehicleForm.status}
                    onChange={(e) => setVehicleForm({ ...vehicleForm, status: e.target.value })}
                    className="w-full rounded-xl border border-white/10 bg-[#0B0C0E] px-3.5 py-2.5 text-xs font-mono text-[#F5F5F7] focus:border-[#D90429] focus:outline-none"
                  >
                    <option value="available" className="bg-[#141416] text-emerald-400">Available (Tersedia)</option>
                    <option value="rented" className="bg-[#141416] text-cyan-400">Rented (Sedang Disewa)</option>
                    <option value="maintenance" className="bg-[#141416] text-amber-400">Maintenance (Servis)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase text-[#9DA1AD] mb-1">URL Foto Armada</label>
                <input
                  type="url"
                  placeholder="https://images.unsplash.com/..."
                  value={vehicleForm.image_url}
                  onChange={(e) => setVehicleForm({ ...vehicleForm, image_url: e.target.value })}
                  className="w-full rounded-xl border border-white/10 bg-[#0B0C0E] px-3.5 py-2.5 text-xs text-[#F5F5F7] focus:border-[#D90429] focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setActiveVehicleModal(null)}
                  className="rounded-xl border border-white/10 px-4 py-2.5 text-xs font-mono text-[#9DA1AD] hover:bg-white/5"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#D90429] px-5 py-2.5 text-xs font-bold uppercase text-white hover:bg-[#b00320] shadow-md shadow-[#D90429]/30"
                >
                  {activeVehicleModal.mode === 'create' ? 'Daftarkan Armada' : 'Perbarui Unit'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =====================================================================
       * MODAL 4: PENOLAKAN BUKTI TRANSFER PEMBAYARAN
       * ===================================================================== */}
      {activeRejectModalPayment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md">
          <div className="relative w-full max-w-md rounded-3xl border border-white/10 bg-[#141416] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <span className="font-mono text-[10px] uppercase text-rose-500 font-bold">PENOLAKAN BUKTI BAYAR</span>
                <h3 className="text-base font-bold text-[#F5F5F7]">Mutasi #{activeRejectModalPayment.id}</h3>
              </div>
              <button onClick={() => setActiveRejectModalPayment(null)} className="rounded-full p-2 text-[#9DA1AD] hover:bg-white/10">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleRejectPaymentSubmit} className="mt-4 space-y-4">
              <p className="text-xs text-[#9DA1AD]">
                Masukkan alasan penolakan agar penyewa dapat mengunggah ulang bukti pembayaran yang benar:
              </p>
              <textarea
                rows="3"
                placeholder="Contoh: Nominal transfer kurang, bukti terpotong, atau rekening penerima tidak sesuai..."
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-[#0B0C0E] px-3.5 py-2.5 text-xs text-[#F5F5F7] focus:border-rose-500 focus:outline-none"
                required
              />

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setActiveRejectModalPayment(null)}
                  className="rounded-xl border border-white/10 px-4 py-2.5 text-xs font-mono text-[#9DA1AD] hover:bg-white/5"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-rose-600 px-5 py-2.5 text-xs font-bold uppercase text-white hover:bg-rose-500"
                >
                  Konfirmasi Tolak
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =====================================================================
       * MODAL 5: DOSSIER KYC LIGHTBOX & KURASI IDENTITAS (TASK-A06)
       * ===================================================================== */}
      {activeMemberDossier && (
        <div
          ref={memberDossierDialogRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="dossier-modal-title"
          tabIndex={-1}
          onKeyDown={handleMemberDossierKeyDown}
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
                  <span className="font-mono text-[10px] uppercase text-[#D90429] font-bold tracking-wider block">
                    DOSSIER IDENTITAS LEGALITAS
                  </span>
                  <h3 id="dossier-modal-title" className="text-base font-bold text-[#F5F5F7] font-display">
                    {activeMemberDossier.name} (ID #{activeMemberDossier.id})
                  </h3>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  ref={memberDossierCloseButtonRef}
                  type="button"
                  onClick={() => {
                    setActiveMemberDossier(null)
                    setShowRejectForm(false)
                    setMemberRejectReason('')
                    setIsKtpZoomed(false)
                  }}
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
                    onClick={() => handleSwitchDocTab('ktp')}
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
                        activeMemberDossier.ktp_photo_url || activeMemberDossier.ktp_photo_path
                          ? 'bg-emerald-400'
                          : 'bg-rose-500'
                      }`}
                      title={activeMemberDossier.ktp_photo_url || activeMemberDossier.ktp_photo_path ? 'Berkas e-KTP Ada' : 'Berkas e-KTP Belum Ada'}
                    />
                  </button>

                  <button
                    type="button"
                    role="tab"
                    id="doc-tab-sim-a"
                    aria-selected={activeDocTab === 'sim_a'}
                    aria-controls="doc-tabpanel"
                    onClick={() => handleSwitchDocTab('sim_a')}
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
                        activeMemberDossier.sim_a_photo_url || activeMemberDossier.sim_a_photo_path
                          ? 'bg-sky-400'
                          : 'bg-[#636773]'
                      }`}
                      title={activeMemberDossier.sim_a_photo_url || activeMemberDossier.sim_a_photo_path ? 'Berkas SIM A Ada' : 'Berkas SIM A Belum Ada'}
                    />
                  </button>

                  <button
                    type="button"
                    role="tab"
                    id="doc-tab-sim-c"
                    aria-selected={activeDocTab === 'sim_c'}
                    aria-controls="doc-tabpanel"
                    onClick={() => handleSwitchDocTab('sim_c')}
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
                        activeMemberDossier.sim_c_photo_url || activeMemberDossier.sim_c_photo_path
                          ? 'bg-amber-400'
                          : 'bg-[#636773]'
                      }`}
                      title={activeMemberDossier.sim_c_photo_url || activeMemberDossier.sim_c_photo_path ? 'Berkas SIM C Ada' : 'Berkas SIM C Belum Ada'}
                    />
                  </button>
                </div>

                {/* Sub-header Foto: Label & External Link */}
                <div className="flex items-center justify-between pt-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-mono text-[#9DA1AD] uppercase tracking-wider block">
                      {currentMemberDoc?.label || 'Berkas Dokumen'}
                    </span>
                    <span className={`px-2 py-0.5 rounded-full text-[9.5px] font-mono font-bold uppercase border ${currentMemberDoc?.tagColor}`}>
                      {currentMemberDoc?.category}
                    </span>
                  </div>
                  {currentMemberDoc?.photo && (
                    <a
                      href={resolveStorageUrl(currentMemberDoc.photo)}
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
                    isKtpZoomed ? 'ring-2 ring-[#D90429]' : ''
                  }`}
                >
                  {currentMemberDoc?.photo ? (
                    <>
                      <img
                        src={resolveStorageUrl(currentMemberDoc.photo)}
                        alt={`Berkas ${currentMemberDoc.label} - ${activeMemberDossier.name}`}
                        className={`w-full h-full object-contain transition duration-200 ${
                          isKtpImageError ? 'hidden' : isKtpImageLoading ? 'opacity-0' : 'opacity-100'
                        } ${isKtpZoomed ? 'scale-125' : 'group-hover:scale-105'}`}
                        onLoad={() => setIsKtpImageLoading(false)}
                        onError={() => {
                          setIsKtpImageLoading(false)
                          setIsKtpImageError(true)
                        }}
                      />
                      {!isKtpImageError && (
                        <button
                          type="button"
                          disabled={isKtpImageLoading}
                          onClick={() => setIsKtpZoomed((zoomed) => !zoomed)}
                          aria-label={isKtpZoomed ? `Perkecil berkas ${currentMemberDoc.label}` : `Perbesar berkas ${currentMemberDoc.label}`}
                          aria-pressed={isKtpZoomed}
                          className="absolute inset-0 z-10 cursor-zoom-in rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#D90429] disabled:cursor-wait"
                        />
                      )}
                      {isKtpImageLoading && (
                        <div
                          role="status"
                          aria-live="polite"
                          className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-2 bg-[#0B0C0E]/90 text-xs text-[#CBD0DC]"
                        >
                          <Loader2 size={22} className="animate-spin text-[#D90429]" aria-hidden="true" />
                          <span>Memuat berkas {currentMemberDoc.label}...</span>
                        </div>
                      )}
                      {isKtpImageError && (
                        <div
                          role="alert"
                          aria-live="assertive"
                          className="absolute inset-0 z-20 flex flex-col items-center justify-center p-6 text-center bg-[#0B0C0E]"
                        >
                          <AlertTriangle size={24} className="text-amber-400 mb-2" aria-hidden="true" />
                          <span className="font-mono text-xs text-amber-300 font-bold">Gagal Memuat Berkas {currentMemberDoc.label}</span>
                          <p className="text-[11px] text-[#9DA1AD] mt-1 max-w-xs">
                            Berkas foto tidak dapat ditampilkan secara langsung. Silakan gunakan tombol buka tab baru.
                          </p>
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
                        {currentMemberDoc?.emptyTitle}
                      </span>
                      <p className="text-[10.5px] text-[#636773] max-w-xs leading-relaxed">
                        {currentMemberDoc?.emptyDesc}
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
                      <strong className="text-[#F5F5F7] text-sm block mt-0.5">{activeMemberDossier.name}</strong>
                    </div>

                    {/* NIK Inputan untuk dicocokkan dengan foto KTP */}
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] text-[#9DA1AD] block">Nomor Induk Kependudukan (NIK)</span>
                        <span className={`text-[9.5px] font-mono px-2 py-0.5 rounded-full ${
                          activeMemberDossier.ktp_photo_url || activeMemberDossier.ktp_photo_path
                            ? 'text-emerald-400 bg-emerald-500/10 border border-emerald-500/20'
                            : 'text-[#9DA1AD] bg-white/5 border border-white/5'
                        }`}>
                          {activeMemberDossier.ktp_photo_url || activeMemberDossier.ktp_photo_path ? 'Berkas Ada' : 'Belum Ada'}
                        </span>
                      </div>
                      <span className="text-emerald-400 font-bold text-sm tracking-widest block mt-0.5">
                        {activeMemberDossier.id_card_number || 'Belum diisi'}
                      </span>
                    </div>

                    {/* Nomor SIM A & SIM C */}
                    <div className="grid grid-cols-2 gap-2 pt-1 border-t border-white/5">
                      {/* SIM A */}
                      <div className="p-2.5 rounded-xl bg-white/[0.02] border border-white/5">
                        <div className="flex items-center justify-between">
                          <span className="text-[9.5px] text-[#9DA1AD] flex items-center gap-1">
                            <CarFront size={11} className="text-sky-400" /> No. SIM A
                          </span>
                          <span className={`text-[8.5px] px-1.5 py-0.5 rounded font-mono font-bold ${
                            activeMemberDossier.sim_a_photo_url || activeMemberDossier.sim_a_photo_path
                              ? 'text-sky-400 bg-sky-500/10'
                              : 'text-[#636773] bg-white/5'
                          }`}>
                            {activeMemberDossier.sim_a_photo_url || activeMemberDossier.sim_a_photo_path ? 'Ada' : 'Kosong'}
                          </span>
                        </div>
                        <span className="text-[#F5F5F7] font-bold text-xs tracking-wider block mt-1 truncate">
                          {activeMemberDossier.sim_a_number || 'Belum diisi'}
                        </span>
                      </div>

                      {/* SIM C */}
                      <div className="p-2.5 rounded-xl bg-white/[0.02] border border-white/5">
                        <div className="flex items-center justify-between">
                          <span className="text-[9.5px] text-[#9DA1AD] flex items-center gap-1">
                            <Bike size={11} className="text-amber-400" /> No. SIM C
                          </span>
                          <span className={`text-[8.5px] px-1.5 py-0.5 rounded font-mono font-bold ${
                            activeMemberDossier.sim_c_photo_url || activeMemberDossier.sim_c_photo_path
                              ? 'text-amber-400 bg-amber-500/10'
                              : 'text-[#636773] bg-white/5'
                          }`}>
                            {activeMemberDossier.sim_c_photo_url || activeMemberDossier.sim_c_photo_path ? 'Ada' : 'Kosong'}
                          </span>
                        </div>
                        <span className="text-[#F5F5F7] font-bold text-xs tracking-wider block mt-1 truncate">
                          {activeMemberDossier.sim_c_number || 'Belum diisi'}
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
                          <span className={`font-bold ${
                            activeMemberDossier.sim_a_photo_url || activeMemberDossier.sim_a_number
                              ? 'text-emerald-400'
                              : 'text-[#636773]'
                          }`}>
                            {activeMemberDossier.sim_a_photo_url || activeMemberDossier.sim_a_number ? 'READY' : 'BUTUH SIM A'}
                          </span>
                        </div>
                        <div className="flex items-center justify-between p-2 rounded-lg bg-black/40 border border-white/5">
                          <span className="text-[#9DA1AD] flex items-center gap-1.5">
                            <Bike size={12} className="text-amber-400" /> Sewa Motor
                          </span>
                          <span className={`font-bold ${
                            activeMemberDossier.sim_c_photo_url || activeMemberDossier.sim_c_number
                              ? 'text-emerald-400'
                              : 'text-[#636773]'
                          }`}>
                            {activeMemberDossier.sim_c_photo_url || activeMemberDossier.sim_c_number ? 'READY' : 'BUTUH SIM C'}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Kontak WhatsApp & Direct Call Link */}
                    <div>
                      <span className="text-[10px] text-[#9DA1AD] block">Kontak WhatsApp Pelanggan</span>
                      <div className="flex items-center justify-between gap-2 mt-0.5">
                        <span className="text-[#F5F5F7] font-semibold">{activeMemberDossier.phone || '-'}</span>
                        {formatWaUrl(activeMemberDossier.phone) && (
                          <a
                            href={formatWaUrl(activeMemberDossier.phone)}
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
                      <span className="text-[#CBD0DC] truncate block mt-0.5">{activeMemberDossier.email}</span>
                    </div>

                    {/* Status KYC */}
                    <div>
                      <span className="text-[10px] text-[#9DA1AD] block">Status Verifikasi Saat Ini</span>
                      <div className="mt-1">
                        {activeMemberDossier.kyc_status === 'verified' ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-mono font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 uppercase">
                            <CheckCircle2 size={11} /> TERVERIFIKASI
                          </span>
                        ) : activeMemberDossier.kyc_status === 'pending' ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-mono font-bold bg-amber-500/10 text-amber-400 border border-amber-500/30 uppercase animate-pulse">
                            <Clock size={11} /> MENUNGGU KURASI
                          </span>
                        ) : activeMemberDossier.kyc_status === 'rejected' ? (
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
                    {activeMemberDossier.kyc_rejected_reason && (
                      <div className="p-3 rounded-xl bg-rose-500/[0.08] border border-rose-500/25 space-y-1">
                        <span className="text-[10px] font-bold uppercase text-rose-400 block">
                          Catatan Evaluasi Kurator:
                        </span>
                        <p className="text-[11px] text-rose-200/90 leading-relaxed">
                          {activeMemberDossier.kyc_rejected_reason}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Form Penolakan (Toggle) */}
                  {showRejectForm && (
                    <form onSubmit={handleRejectMember} className="space-y-3 p-4 rounded-2xl border border-rose-500/30 bg-rose-500/[0.05] animate-fade-in">
                      <label htmlFor="member-reject-reason-input" className="block text-[11px] font-mono uppercase text-rose-300 font-bold">
                        Catatan Evaluasi / Alasan Penolakan Dokumen <span className="text-[#D90429]">*</span>
                      </label>
                      <textarea
                        id="member-reject-reason-input"
                        rows="3"
                        maxLength={500}
                        required
                        value={memberRejectReason}
                        onChange={(e) => setMemberRejectReason(e.target.value)}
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
                        {memberRejectReason.length}/500 karakter
                      </p>
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setShowRejectForm(false)
                            setMemberRejectReason('')
                          }}
                          className="rounded-xl border border-white/10 px-3 py-1.5 text-xs font-mono text-[#9DA1AD] hover:bg-white/5"
                        >
                          Batal
                        </button>
                        <button
                          type="submit"
                          disabled={isRejectingMember}
                          className="rounded-xl bg-rose-600 px-4 py-1.5 text-xs font-bold uppercase text-white hover:bg-rose-500 flex items-center gap-1.5 disabled:opacity-50"
                        >
                          {isRejectingMember ? (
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
                      onClick={() => {
                        setActiveMemberDossier(null)
                        setShowRejectForm(false)
                        setMemberRejectReason('')
                        setIsKtpZoomed(false)
                      }}
                      className="rounded-xl border border-white/10 px-4 py-2.5 text-xs font-mono text-[#9DA1AD] hover:bg-white/5 transition"
                    >
                      Tutup
                    </button>

                    {activeMemberDossier.kyc_status !== 'verified' && (
                      <button
                        type="button"
                        onClick={() => setShowRejectForm(true)}
                        disabled={isRejectingMember || isVerifyingMember}
                        className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs font-bold uppercase text-rose-400 hover:bg-rose-500 hover:text-white transition flex items-center gap-1.5"
                      >
                        <X size={14} /> Tolak Verifikasi
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => handleVerifyMember(activeMemberDossier.id)}
                      disabled={
                        isVerifyingMember ||
                        isRejectingMember ||
                        activeMemberDossier.kyc_status === 'verified'
                      }
                      className="rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold uppercase text-white hover:bg-emerald-500 transition shadow-md shadow-emerald-950 flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isVerifyingMember ? (
                        <>
                          <Loader2 size={14} className="animate-spin" />
                          <span>Menyetujui...</span>
                        </>
                      ) : (
                        <>
                          <Check size={14} />
                          <span>{activeMemberDossier.kyc_status === 'verified' ? 'Telah Disetujui' : 'Setujui Keanggotaan'}</span>
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
