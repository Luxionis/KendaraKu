import { useEffect, useMemo, useState } from 'react'
import {
  ArrowDownWideNarrow,
  ArrowRight,
  CalendarDays,
  CarFront,
  Check,
  ChevronDown,
  CircleHelp,
  Clock3,
  Fuel,
  MapPin,
  Menu,
  MessageCircle,
  Minus,
  Plus,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Star,
  Users,
  X,
} from 'lucide-react'
import PaymentModal from './PaymentModal'
import { api, apiErrorMessage, mapVehicle, responseRows } from './api'

const TRIP_PLANS = [
  { name: 'Jalan Bareng Keluarga', category: 'MPV', summary: 'Ruang lega untuk momen bersama.', features: ['Pilihan MPV 7 penumpang', 'Termasuk perlindungan dasar', 'Bantuan perjalanan 24 jam'], rate: 'Mulai Rp 550.000 / hari' },
  { name: 'Jelajah Akhir Pekan', category: 'SUV', summary: 'Lebih leluasa menikmati perjalanan.', features: ['Pilihan SUV keluarga', 'Kapasitas hingga 7 penumpang', 'Perawatan armada berkala'], rate: 'Mulai Rp 650.000 / hari' },
  { name: 'Rombongan Tanpa Repot', category: 'Minibus', summary: 'Berangkat bersama, tiba bersama.', features: ['Pilihan minibus hingga 12 orang', 'Bagasi untuk kebutuhan perjalanan', 'Opsi pengemudi profesional'], rate: 'Mulai Rp 1.800.000 / hari' },
]

const FAQS = [
  ['Apa saja syarat untuk menyewa kendaraan?', 'Penyewa perlu memiliki SIM A aktif, identitas yang masih berlaku, dan nomor kontak aktif. Persyaratan lengkap akan dikonfirmasi oleh tim kami sebelum serah terima kendaraan.'],
  ['Apakah harga sudah termasuk pengemudi?', 'Harga yang tertera adalah untuk sewa lepas kunci. Kamu bisa memilih opsi dengan pengemudi saat konfirmasi booking; biaya tambahan akan diinformasikan sebelum pembayaran.'],
  ['Bagaimana ketentuan bahan bakar dan pengembalian?', 'Kendaraan diserahkan dengan kondisi bahan bakar yang tercatat bersama. Mohon kembalikan kendaraan sesuai kondisi bahan bakar awal dan waktu yang disepakati.'],
  ['Apakah kendaraan dilindungi asuransi?', 'Armada kami memiliki perlindungan dasar. Rincian cakupan dan tanggung jawab penyewa dijelaskan secara transparan sebelum kamu menyelesaikan booking.'],
  ['Bagaimana jika ingin membatalkan booking?', 'Hubungi tim kami sesegera mungkin. Kebijakan pembatalan dan pengembalian pembayaran mengikuti waktu pembatalan dan ketentuan yang tercantum saat konfirmasi.'],
]

const TESTIMONIALS = [
  { name: 'Nadia Putri', role: 'Perjalanan keluarga', vehicle: 'Toyota Avanza Veloz', quote: 'Mobilnya bersih, nyaman, dan siap tepat waktu. Booking sampai pengembalian juga gampang banget.' },
  { name: 'Rizky Mahendra', role: 'Perjalanan bisnis', vehicle: 'Honda HR-V SE', quote: 'Pilihan mobilnya jelas, harganya transparan. Timnya responsif bantu atur jadwal antar.' },
  { name: 'Dina Larasati', role: 'Liburan akhir pekan', vehicle: 'Mitsubishi Xpander', quote: 'Kondisi mobil prima dan kabinnya bersih. Liburan bareng keluarga jadi makin nyaman.' },
]

const formatRupiah = (amount) => `Rp ${new Intl.NumberFormat('id-ID').format(amount)}`
const dateString = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
const today = () => dateString(new Date())
const futureDate = (days) => {
  const date = new Date()
  date.setDate(date.getDate() + days)
  return dateString(date)
}
const durationInDays = (start, end) => Math.max(1, Math.ceil((new Date(`${end}T00:00:00`) - new Date(`${start}T00:00:00`)) / 86400000))
const chargeableDays = (days) => days >= 7 ? 5 : days >= 3 ? days - 0.5 : days
const rentalCost = (dailyRate, days) => Math.round(dailyRate * chargeableDays(days))

function Heading({ eyebrow, title, description, centered = false }) {
  return <div className={`mb-9 ${centered ? 'text-center' : ''}`}><p className="mb-3 text-xs font-bold uppercase tracking-[0.22em] text-amber-400">{eyebrow}</p><h2 className="text-3xl font-bold tracking-tight text-zinc-100 sm:text-4xl">{title}</h2>{description && <p className={`mt-3 max-w-2xl text-sm leading-6 text-zinc-400 ${centered ? 'mx-auto' : ''}`}>{description}</p>}</div>
}

function Navbar({ cartCount, onCart }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const links = [['Beranda', 'beranda'], ['Armada', 'armada'], ['Pilihan perjalanan', 'pilihan'], ['Cara sewa', 'cara-sewa'], ['FAQ', 'faq']]
  const goTo = (id) => { document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }); setMenuOpen(false) }
  return <header className="sticky top-0 z-40 border-b border-zinc-800/80 bg-zinc-950/85 backdrop-blur-xl"><nav aria-label="Navigasi utama" className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
    <button onClick={() => goTo('beranda')} className="flex items-center gap-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"><span className="grid h-9 w-9 place-items-center rounded-xl bg-amber-400 text-zinc-950"><CarFront size={21} /></span><span><span className="block text-lg font-extrabold leading-5 tracking-tight text-zinc-100">Kendara<span className="text-amber-400">Ku</span></span><span className="text-[10px] text-zinc-500">Jalan nyaman, bebas tujuan.</span></span></button>
    <div className="hidden items-center gap-7 md:flex">{links.map(([label, id]) => <button key={id} onClick={() => goTo(id)} className="text-sm text-zinc-400 transition hover:text-amber-400">{label}</button>)}</div>
    <div className="flex items-center gap-2.5"><button aria-label={`Keranjang, ${cartCount} kendaraan`} onClick={onCart} className="relative rounded-xl border border-zinc-800 p-2.5 text-zinc-300 transition hover:border-zinc-700 hover:text-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"><CarFront size={18} />{cartCount > 0 && <span className="absolute -right-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-amber-400 px-1 text-[10px] font-bold text-zinc-950">{cartCount}</span>}</button><a href="https://wa.me/6281234567890" target="_blank" rel="noreferrer" className="hidden items-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 text-xs font-bold text-zinc-950 transition hover:bg-amber-300 sm:flex"><MessageCircle size={15} /> WhatsApp</a><button aria-label={menuOpen ? 'Tutup menu' : 'Buka menu'} onClick={() => setMenuOpen(!menuOpen)} className="rounded-xl border border-zinc-800 p-2.5 text-zinc-300 md:hidden"><Menu size={18} /></button></div>
  </nav>{menuOpen && <div className="border-t border-zinc-800 px-5 py-3 md:hidden">{links.map(([label, id]) => <button key={id} onClick={() => goTo(id)} className="block w-full rounded-lg px-3 py-2.5 text-left text-sm text-zinc-300 hover:bg-zinc-900 hover:text-amber-400">{label}</button>)}<a href="https://wa.me/6281234567890" className="mt-2 flex items-center gap-2 px-3 py-2.5 text-sm text-amber-400"><MessageCircle size={16} /> Hubungi via WhatsApp</a></div>}</header>
}

function Hero({ dates, setDates, onSearch, categories }) {
  const updateStart = (start) => setDates({ start, end: start >= dates.end ? futureDate(durationInDays(today(), start) + 1) : dates.end })
  return <section id="beranda" className="relative overflow-hidden"><div className="absolute inset-0 bg-[radial-gradient(ellipse_at_80%_8%,rgba(245,158,11,0.12),transparent_40%),radial-gradient(ellipse_at_5%_60%,rgba(63,63,70,0.2),transparent_40%)]" /><div className="relative mx-auto grid max-w-7xl items-center gap-10 px-5 pb-16 pt-14 sm:pt-20 lg:grid-cols-[1.1fr_0.9fr] lg:px-8 lg:pb-24 lg:pt-24">
    <div><div className="mb-6 inline-flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900/80 px-3 py-1.5 text-xs text-zinc-300"><span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> Armada terawat, selalu siap jalan</div><h1 className="max-w-2xl text-5xl font-extrabold leading-[1.04] tracking-tight text-zinc-100 sm:text-6xl lg:text-7xl">Jalan Nyaman,<br /><span className="text-amber-400">Bebas Tujuan.</span></h1><p className="mt-6 max-w-lg text-base leading-7 text-zinc-400 sm:text-lg">Temukan kendaraan yang pas untuk setiap perjalanan. Pilihan lengkap, harga transparan, dan layanan yang bikin perjalanan lebih tenang.</p><div className="mt-8 flex flex-wrap gap-x-5 gap-y-3">{[['Kendaraan terawat', ShieldCheck], ['Harga transparan', Check], ['Antar ke lokasi', MapPin]].map(([label, Icon]) => <span key={label} className="flex items-center gap-2 text-xs font-medium text-zinc-300"><Icon size={15} className="text-amber-400" />{label}</span>)}</div></div>
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900/85 p-5 shadow-2xl shadow-black/20 sm:p-7"><div className="mb-5 flex items-start justify-between gap-3"><div><p className="text-lg font-bold text-zinc-100">Rencanakan perjalananmu</p><p className="mt-1 text-sm text-zinc-500">Pilih jadwal dan kendaraan yang kamu butuhkan.</p></div><span className="rounded-xl bg-amber-400/10 p-2.5 text-amber-400"><CalendarDays size={19} /></span></div>
      <div className="grid gap-4 sm:grid-cols-2"><label className="text-xs font-medium text-zinc-400">Tanggal ambil<input type="date" value={dates.start} min={today()} onChange={(e) => updateStart(e.target.value)} className="mt-2 w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-3 text-sm text-zinc-100 [color-scheme:dark] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400" /></label><label className="text-xs font-medium text-zinc-400">Tanggal kembali<input type="date" value={dates.end} min={dates.start} onChange={(e) => setDates({ ...dates, end: e.target.value })} className="mt-2 w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-3 text-sm text-zinc-100 [color-scheme:dark] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400" /></label><label className="text-xs font-medium text-zinc-400 sm:col-span-2">Jenis kendaraan<select id="hero-category" className="mt-2 w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-3 text-sm text-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400">{categories.map(({ name }) => <option key={name}>{name}</option>)}</select></label></div>
      <button onClick={() => onSearch(document.getElementById('hero-category')?.value || 'Semua')} className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-amber-400 px-4 py-3.5 text-sm font-bold text-zinc-950 transition hover:bg-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-900">Cari Kendaraan <ArrowRight size={17} /></button><p className="mt-3 text-center text-[11px] text-zinc-600">Pilih kendaraan sekarang, konfirmasi nanti.</p>
    </div>
  </div></section>
}

function CategorySection({ selected, onSelect, categories }) {
  return <section className="border-y border-zinc-900 bg-zinc-900/30 py-12"><div className="mx-auto max-w-7xl px-5 lg:px-8"><div className="mb-6 flex items-end justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[0.2em] text-amber-400">Pilih sesuai perjalanan</p><h2 className="mt-2 text-2xl font-bold tracking-tight text-zinc-100">Jelajahi kategori</h2></div><button onClick={() => onSelect('Semua')} className="text-xs font-semibold text-zinc-400 transition hover:text-amber-400">Lihat semua <ArrowRight size={13} className="ml-1 inline" /></button></div><div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">{categories.map(({ name, note }) => <button key={name} onClick={() => onSelect(name)} className={`group rounded-2xl border p-4 text-left transition hover:-translate-y-1 hover:border-amber-400/50 ${selected === name ? 'border-amber-400 bg-amber-400/10' : 'border-zinc-800 bg-zinc-950'}`}><CarFront size={21} className={`mb-5 ${selected === name ? 'text-amber-400' : 'text-zinc-400 group-hover:text-amber-400'}`} /><span className="block text-sm font-bold text-zinc-100">{name}</span><span className="mt-1 block text-[10px] text-zinc-500">{note}</span></button>)}</div></div></section>
}

function VehicleCard({ vehicle, onDetail, onAdd }) {
  return <article className="group overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900 transition duration-300 hover:-translate-y-1 hover:border-zinc-700 hover:shadow-xl hover:shadow-black/20"><button onClick={() => onDetail(vehicle)} className="relative block aspect-4/3 w-full overflow-hidden bg-zinc-800 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-amber-400"><img src={vehicle.image} alt={vehicle.name} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" /><span className={`absolute left-3 top-3 flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold ${vehicle.available ? 'bg-emerald-950/90 text-emerald-300' : 'bg-zinc-950/90 text-zinc-400'}`}><span className={`h-1.5 w-1.5 rounded-full ${vehicle.available ? 'bg-emerald-400' : 'bg-zinc-500'}`} />{vehicle.available ? 'Tersedia' : 'Tidak tersedia'}</span><span className="absolute bottom-3 right-3 rounded-lg bg-zinc-950/80 px-2 py-1 text-[10px] font-medium text-zinc-200 backdrop-blur">{vehicle.category}</span></button>
    <div className="p-4"><div className="mb-2 flex items-center justify-between"><span className="text-[10px] font-semibold uppercase tracking-wider text-amber-400">{vehicle.brand}</span><span className="flex items-center gap-1 text-[10px] text-zinc-500"><Star size={11} className="fill-amber-400 text-amber-400" /> 4.9</span></div><h3 className="min-h-10 text-sm font-bold leading-5 text-zinc-100">{vehicle.name}</h3><div className="mt-2 flex items-center gap-3 text-[10px] text-zinc-500"><span className="flex items-center gap-1"><Users size={12} />{vehicle.seats} kursi</span><span>{vehicle.transmission}</span><span>{vehicle.fuel}</span></div><p className="mt-3 text-sm font-bold text-zinc-100">{formatRupiah(vehicle.price)}<span className="text-[10px] font-normal text-zinc-500"> / hari</span></p><div className="mt-4 grid grid-cols-[0.8fr_1.2fr] gap-2"><button onClick={() => onDetail(vehicle)} className="rounded-lg border border-zinc-700 px-3 py-2 text-xs font-semibold text-zinc-300 transition hover:border-zinc-500 hover:text-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400">Detail</button><button onClick={() => onAdd(vehicle)} disabled={!vehicle.available} className="flex items-center justify-center gap-1.5 rounded-lg bg-amber-400 px-3 py-2 text-xs font-bold text-zinc-950 transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:bg-zinc-700 disabled:text-zinc-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"><Plus size={14} /> Sewa</button></div></div>
  </article>
}

function Catalog({ category, setCategory, onDetail, onAdd, vehicles, categories, isLoading, error }) {
  const CATEGORIES = categories
  const [filter, setFilter] = useState({ brand: 'Semua', maxPrice: 2000000, availableOnly: false, seats: 'Semua' })
  const [sort, setSort] = useState('popular')
  const [filterOpen, setFilterOpen] = useState(false)
  const shownVehicles = useMemo(() => vehicles.filter((vehicle) =>
    (category === 'Semua' || vehicle.category === category) &&
    (filter.brand === 'Semua' || vehicle.brand === filter.brand) &&
    vehicle.price <= filter.maxPrice &&
    (filter.seats === 'Semua' || vehicle.seats >= Number(filter.seats)) &&
    (!filter.availableOnly || vehicle.available),
  ).sort((a, b) => sort === 'low' ? a.price - b.price : sort === 'high' ? b.price - a.price : b.popularity - a.popularity), [category, filter, sort, vehicles])
  const reset = () => { setFilter({ brand: 'Semua', maxPrice: 2000000, availableOnly: false, seats: 'Semua' }); setCategory('Semua') }
  const panel = <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5"><div className="mb-6 flex items-center justify-between"><h3 className="font-bold text-zinc-100">Filter kendaraan</h3><button onClick={reset} className="text-[11px] text-amber-400">Atur ulang</button></div><label className="mb-5 block text-xs font-medium text-zinc-400">Merek<select value={filter.brand} onChange={(e) => setFilter({ ...filter, brand: e.target.value })} className="mt-2 w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2.5 text-sm text-zinc-200"><option>Semua</option>{[...new Set(vehicles.map((car) => car.brand))].map((brand) => <option key={brand}>{brand}</option>)}</select></label><label className="mb-5 block text-xs font-medium text-zinc-400">Kapasitas penumpang<select value={filter.seats} onChange={(e) => setFilter({ ...filter, seats: e.target.value })} className="mt-2 w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2.5 text-sm text-zinc-200"><option>Semua</option><option value="5">Minimal 5 orang</option><option value="7">Minimal 7 orang</option><option value="12">Minimal 12 orang</option></select></label><div className="mb-5"><div className="mb-2 flex justify-between text-xs"><span className="font-medium text-zinc-400">Harga maksimal / hari</span><span className="text-zinc-200">{formatRupiah(filter.maxPrice)}</span></div><input type="range" min="400000" max="2000000" step="50000" value={filter.maxPrice} onChange={(e) => setFilter({ ...filter, maxPrice: Number(e.target.value) })} aria-label="Harga maksimal per hari" className="w-full accent-amber-400" /></div><label className="flex cursor-pointer items-center justify-between rounded-xl border border-zinc-800 p-3"><span className="text-xs text-zinc-300">Hanya yang tersedia</span><input type="checkbox" checked={filter.availableOnly} onChange={(e) => setFilter({ ...filter, availableOnly: e.target.checked })} className="h-4 w-4 accent-amber-400" /></label></div>
  if (isLoading) return <section id="armada" className="scroll-mt-24 py-16 text-center text-sm text-zinc-400">Memuat armada dari server...</section>
  if (error) return <section id="armada" className="scroll-mt-24 py-16 text-center"><p role="alert" className="text-sm text-red-300">{error}</p></section>
  return <section id="armada" className="scroll-mt-24 py-16 sm:py-20"><div className="mx-auto max-w-7xl px-5 lg:px-8"><Heading eyebrow="Armada terpilih" title="Temukan kendaraan yang pas" description="Pilihan kendaraan terawat untuk perjalanan harian, liburan keluarga, dan kebutuhan rombongan." /><div className="mb-5 flex items-center justify-between gap-3"><div className="flex items-center gap-2 overflow-x-auto pb-1">{CATEGORIES.map(({ name }) => <button key={name} onClick={() => setCategory(name)} className={`whitespace-nowrap rounded-full px-3.5 py-2 text-xs font-semibold transition ${category === name ? 'bg-amber-400 text-zinc-950' : 'border border-zinc-800 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'}`}>{name}</button>)}</div><div className="flex shrink-0 items-center gap-2"><button onClick={() => setFilterOpen(true)} className="flex items-center gap-1.5 rounded-lg border border-zinc-800 px-3 py-2 text-xs text-zinc-300 lg:hidden"><SlidersHorizontal size={14} /> Filter</button><label className="flex items-center gap-2 rounded-lg border border-zinc-800 px-2.5 py-2 text-xs text-zinc-500"><ArrowDownWideNarrow size={14} /><span className="sr-only">Urutkan armada</span><select value={sort} onChange={(e) => setSort(e.target.value)} className="max-w-28 bg-transparent text-xs text-zinc-300 focus:outline-none"><option value="popular">Terpopuler</option><option value="low">Harga terendah</option><option value="high">Harga tertinggi</option></select></label></div></div><div className="grid items-start gap-5 lg:grid-cols-[220px_1fr]"><aside className="hidden lg:block">{panel}</aside><div>{shownVehicles.length ? <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">{shownVehicles.map((car) => <VehicleCard key={car.id} vehicle={car} onDetail={onDetail} onAdd={onAdd} />)}</div> : <div className="rounded-2xl border border-dashed border-zinc-800 py-16 text-center"><Search size={26} className="mx-auto text-zinc-600" /><p className="mt-3 font-semibold text-zinc-300">Kendaraan tidak ditemukan</p><p className="mt-1 text-sm text-zinc-500">Coba ubah filter atau pilih kategori lain.</p><button onClick={reset} className="mt-4 text-sm font-semibold text-amber-400">Atur ulang filter</button></div>}<p className="mt-4 text-xs text-zinc-600">{shownVehicles.length} kendaraan ditemukan</p></div></div></div>{filterOpen && <div className="fixed inset-0 z-50 lg:hidden"><button aria-label="Tutup filter" onClick={() => setFilterOpen(false)} className="absolute inset-0 bg-black/70" /><div className="absolute bottom-0 left-0 right-0 max-h-[85vh] overflow-y-auto rounded-t-2xl border-t border-zinc-800 bg-zinc-950 p-5">{panel}<button onClick={() => setFilterOpen(false)} className="mt-4 w-full rounded-xl bg-amber-400 py-3 text-sm font-bold text-zinc-950">Tampilkan kendaraan</button></div></div>}</section>
}

function VehicleDetail({ vehicle, onClose, onAdd }) {
  if (!vehicle) return null
  return <div className="fixed inset-0 z-60 overflow-y-auto bg-black/75 p-3 backdrop-blur-sm sm:p-6" role="dialog" aria-modal="true" aria-label={`Detail ${vehicle.name}`} onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}><div className="mx-auto my-4 max-w-4xl overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950 shadow-2xl"><div className="flex items-center justify-between border-b border-zinc-800 px-5 py-4"><p className="text-sm font-semibold text-zinc-300">Detail kendaraan</p><button aria-label="Tutup detail" onClick={onClose} className="rounded-lg p-2 text-zinc-400 hover:bg-zinc-900 hover:text-white"><X size={18} /></button></div><div className="grid gap-6 p-5 md:grid-cols-2 md:p-7"><div><img src={vehicle.image} alt={vehicle.name} className="aspect-4/3 w-full rounded-2xl object-cover" /><div className="mt-3 flex flex-wrap gap-2"><span className="rounded-full bg-zinc-900 px-3 py-1.5 text-xs text-zinc-300"><Users size={13} className="mr-1 inline text-amber-400" />{vehicle.seats} penumpang</span><span className="rounded-full bg-zinc-900 px-3 py-1.5 text-xs text-zinc-300">{vehicle.transmission}</span><span className="rounded-full bg-zinc-900 px-3 py-1.5 text-xs text-zinc-300"><Fuel size={13} className="mr-1 inline text-amber-400" />{vehicle.fuel}</span></div></div><div><span className="text-xs font-bold uppercase tracking-widest text-amber-400">{vehicle.brand} · {vehicle.category}</span><h2 className="mt-2 text-2xl font-bold tracking-tight text-zinc-100">{vehicle.name}</h2><p className="mt-3 text-sm leading-6 text-zinc-400">{vehicle.description}</p><h3 className="mt-6 text-sm font-bold text-zinc-100">Spesifikasi kendaraan</h3><div className="mt-3 grid grid-cols-2 gap-2">{vehicle.specs.map(([label, value]) => <div key={label} className="rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2"><p className="text-[10px] text-zinc-500">{label}</p><p className="mt-1 text-xs font-semibold text-zinc-200">{value}</p></div>)}</div><div className="mt-5 rounded-xl border border-zinc-800 bg-zinc-900 p-3"><div className="flex items-center gap-2"><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-400/10 text-emerald-400"><ShieldCheck size={16} /></span><div><p className="text-xs font-semibold text-zinc-200">Diperiksa sebelum perjalanan</p><p className="text-[10px] text-zinc-500">Kebersihan dan kondisi kendaraan terjaga</p></div></div></div></div><div className="md:col-span-2"><h3 className="text-sm font-bold text-zinc-100">Harga sewa per durasi</h3><div className="mt-3 grid gap-2 sm:grid-cols-3">{[[1, '1 hari', 'Harga normal'], [3, '3 hari', 'Hemat 17%'], [7, '7 hari', 'Hemat 29%']].map(([days, label, discount]) => <div key={label} className="flex items-center justify-between rounded-xl border border-zinc-800 px-3 py-3 text-xs"><span className="text-zinc-300">{label}<span className="mt-1 block text-[10px] text-zinc-600">{discount}</span></span><b className="text-zinc-100">{formatRupiah(rentalCost(vehicle.price, days))}</b></div>)}</div></div><div className="sticky bottom-0 -mx-5 -mb-5 flex items-center justify-between gap-4 border-t border-zinc-800 bg-zinc-950/95 px-5 py-4 backdrop-blur md:static md:col-span-2 md:mx-0 md:mb-0 md:rounded-xl md:border md:bg-zinc-900 md:px-4"><div><p className="text-[10px] text-zinc-500">Mulai dari</p><p className="font-bold text-zinc-100">{formatRupiah(vehicle.price)}<span className="text-[10px] font-normal text-zinc-500"> / hari</span></p></div><button disabled={!vehicle.available} onClick={() => onAdd(vehicle)} className="flex items-center gap-2 rounded-xl bg-amber-400 px-5 py-3 text-xs font-bold text-zinc-950 transition hover:bg-amber-300 disabled:bg-zinc-700 disabled:text-zinc-500"><CarFront size={15} /> Sewa Kendaraan</button></div></div></div></div>
}

function TripPlans({ onSelect }) {
  return <section id="pilihan" className="scroll-mt-24 border-y border-zinc-900 bg-zinc-900/30 py-16 sm:py-20"><div className="mx-auto max-w-7xl px-5 lg:px-8"><Heading eyebrow="Dibuat untuk perjalananmu" title="Pilih cara bepergian" description="Dari jalan-jalan keluarga sampai perjalanan rombongan, temukan kendaraan yang cocok untuk setiap rencana." centered /><div className="mx-auto grid max-w-5xl gap-4 md:grid-cols-3">{TRIP_PLANS.map((plan, index) => <article key={plan.name} className={`rounded-2xl border p-5 transition hover:-translate-y-1 ${index === 1 ? 'border-amber-400 bg-zinc-900 shadow-xl shadow-amber-400/5' : 'border-zinc-800 bg-zinc-950'}`}><span className={`grid h-11 w-11 place-items-center rounded-xl ${index === 1 ? 'bg-amber-400/10 text-amber-400' : 'bg-zinc-900 text-zinc-400'}`}><CarFront size={21} /></span><h3 className="mt-5 text-lg font-bold text-zinc-100">{plan.name}</h3><p className="mt-1 text-xs text-zinc-500">{plan.summary}</p><ul className="mt-5 space-y-3 border-t border-zinc-800 pt-4">{plan.features.map((feature) => <li key={feature} className="flex items-center gap-2 text-xs text-zinc-300"><Check size={14} className="text-amber-400" />{feature}</li>)}</ul><div className="mt-6 border-t border-zinc-800 pt-4"><p className="text-xs font-bold text-zinc-100">{plan.rate}</p><button onClick={() => onSelect(plan.category)} className={`mt-4 w-full rounded-xl px-4 py-3 text-xs font-bold transition ${index === 1 ? 'bg-amber-400 text-zinc-950 hover:bg-amber-300' : 'border border-zinc-700 text-zinc-200 hover:border-zinc-500'}`}>Lihat kendaraan <ArrowRight size={14} className="ml-1 inline" /></button></div></article>)}</div></div></section>
}

function HowToRent() {
  const steps = [['01', 'Pilih kendaraan', 'Temukan kendaraan dan tanggal yang pas untuk perjalananmu.'], ['02', 'Lengkapi data', 'Isi informasi penyewa dan detail tujuan perjalanan.'], ['03', 'Konfirmasi booking', 'Tim kami mengonfirmasi jadwal dan rincian pembayaran.'], ['04', 'Ambil / diantar', 'Ambil kendaraan atau pilih layanan antar ke lokasi.']]
  return <section id="cara-sewa" className="scroll-mt-24 py-16 sm:py-20"><div className="mx-auto max-w-7xl px-5 lg:px-8"><Heading eyebrow="Mudah dan transparan" title="Cara sewa di KendaraKu" description="Empat langkah sederhana, lalu perjalananmu siap dimulai." centered /><div className="relative grid gap-7 sm:grid-cols-2 lg:grid-cols-4">{steps.map(([num, title, description], index) => <div key={num} className="relative text-center"><div className="relative z-10 mx-auto grid h-12 w-12 place-items-center rounded-2xl border border-amber-400/40 bg-zinc-900 text-sm font-extrabold text-amber-400">{num}</div>{index < 3 && <div className="absolute left-[calc(50%+30px)] top-6 hidden h-px w-[calc(100%-40px)] bg-zinc-800 lg:block" />}<h3 className="mt-4 font-bold text-zinc-100">{title}</h3><p className="mx-auto mt-2 max-w-56 text-xs leading-5 text-zinc-500">{description}</p></div>)}</div></div></section>
}

function Testimonials() {
  return <section className="border-y border-zinc-900 bg-zinc-900/30 py-16 sm:py-20"><div className="mx-auto max-w-7xl px-5 lg:px-8"><Heading eyebrow="Cerita para pelanggan" title="Perjalanan yang lebih menyenangkan" description="Pengalaman nyaman dari mereka yang sudah bepergian bersama KendaraKu." centered /><div className="grid gap-4 md:grid-cols-3">{TESTIMONIALS.map((review) => <article key={review.name} className="rounded-2xl border border-zinc-800 bg-zinc-950 p-5"><div className="flex gap-1 text-amber-400">{[1, 2, 3, 4, 5].map((star) => <Star key={star} size={13} className="fill-current" />)}</div><p className="mt-4 min-h-20 text-sm leading-6 text-zinc-300">“{review.quote}”</p><div className="mt-5 flex items-center justify-between border-t border-zinc-800 pt-4"><div><span className="block text-xs font-bold text-zinc-200">{review.name}</span><span className="text-[10px] text-zinc-500">{review.role}</span></div><span className="rounded-full bg-zinc-900 px-2.5 py-1 text-[10px] text-zinc-400">{review.vehicle}</span></div></article>)}</div></div></section>
}

function FAQ() {
  const [active, setActive] = useState(0)
  return <section id="faq" className="scroll-mt-24 py-16 sm:py-20"><div className="mx-auto max-w-3xl px-5"><Heading eyebrow="Punya pertanyaan?" title="Pertanyaan yang sering muncul" description="Informasi penting sebelum kamu memulai perjalanan." centered /><div className="space-y-2">{FAQS.map(([question, answer], index) => <div key={question} className="rounded-xl border border-zinc-800 bg-zinc-900/60"><button onClick={() => setActive(active === index ? -1 : index)} aria-expanded={active === index} className="flex w-full items-center justify-between gap-4 p-4 text-left text-sm font-semibold text-zinc-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"><span className="flex items-center gap-3"><CircleHelp size={16} className="shrink-0 text-amber-400" />{question}</span><ChevronDown size={16} className={`shrink-0 text-zinc-500 transition ${active === index ? 'rotate-180' : ''}`} /></button>{active === index && <p className="px-4 pb-4 pl-11 text-xs leading-6 text-zinc-400">{answer}</p>}</div>)}</div></div></section>
}

function Footer() {
  const links = [['Armada', 'armada'], ['Pilihan perjalanan', 'pilihan'], ['Cara sewa', 'cara-sewa'], ['FAQ', 'faq']]
  return <footer className="border-t border-zinc-800 bg-zinc-900/40"><div className="mx-auto grid max-w-7xl gap-9 px-5 py-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_0.8fr_1fr] lg:px-8"><div><a href="#beranda" className="flex items-center gap-2"><span className="grid h-9 w-9 place-items-center rounded-xl bg-amber-400 text-zinc-950"><CarFront size={20} /></span><span className="text-lg font-extrabold text-zinc-100">Kendara<span className="text-amber-400">Ku</span></span></a><p className="mt-4 max-w-xs text-xs leading-6 text-zinc-500">Teman perjalanan untuk ke mana pun tujuanmu. Jalan nyaman, bebas tujuan.</p></div><div><h3 className="text-xs font-bold text-zinc-200">Jelajahi</h3><div className="mt-4 grid gap-3">{links.map(([label, id]) => <a key={id} href={`#${id}`} className="w-fit text-xs text-zinc-500 transition hover:text-amber-400">{label}</a>)}</div></div><div><h3 className="text-xs font-bold text-zinc-200">Hubungi kami</h3><div className="mt-4 space-y-3 text-xs leading-5 text-zinc-500"><p className="flex gap-2"><MapPin size={15} className="mt-0.5 shrink-0 text-amber-400" />Jl. Kemang Raya No. 12, Jakarta Selatan</p><p className="flex gap-2"><Clock3 size={15} className="shrink-0 text-amber-400" />Setiap hari, 07.00–21.00 WIB</p><a href="https://wa.me/6281234567890" className="flex items-center gap-2 hover:text-amber-400"><MessageCircle size={15} className="text-amber-400" />WhatsApp: 0812-3456-7890</a></div></div></div><div className="border-t border-zinc-800 px-5 py-4 text-center text-[10px] text-zinc-600">© 2025 KendaraKu. Teman perjalanan ke mana pun tujuanmu.</div></footer>
}

function CartDrawer({ cart, setCart, onClose, dates, onError }) {
  const [checkout, setCheckout] = useState(false)
  const [form, setForm] = useState({ name: '', whatsapp: '', email: '', pickup: 'studio', driver: 'self' })
  const [errors, setErrors] = useState({})
  const [bookingCode, setBookingCode] = useState('')
  const [booking, setBooking] = useState(null)
  const [paymentOpen, setPaymentOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [refreshingInvoice, setRefreshingInvoice] = useState(false)
  const days = durationInDays(dates.start, dates.end)
  const subtotal = cart.reduce((sum, item) => sum + rentalCost(item.price, days) * item.quantity, 0)
  const discount = cart.reduce((sum, item) => sum + (item.price * days - rentalCost(item.price, days)) * item.quantity, 0)
  const delivery = form.pickup === 'delivery' ? 100000 : 0
  const driver = form.driver === 'driver' ? 250000 * days : 0
  const total = subtotal + delivery + driver
  const refreshInvoice = async () => {
    if (!booking?.id || refreshingInvoice) return

    setRefreshingInvoice(true)

    try {
      const response = await api.get(`/rentals/${booking.id}`)
      const rental = response.data?.data?.rental ?? response.data?.rental ?? response.data?.data ?? response.data
      setBooking((current) => ({ ...current, ...rental }))
    } catch (requestError) {
      onError(apiErrorMessage(requestError))
    } finally {
      setRefreshingInvoice(false)
    }
  }
  const changeQuantity = (id, amount) => setCart((items) => items.map((item) => item.id === id ? { ...item, quantity: Math.max(1, item.quantity + amount) } : item))
  const submitBooking = async (event) => {
    event.preventDefault()
    if (submitting) return
    if (submitting) return
    const next = {}
    if (!form.name.trim()) next.name = 'Nama lengkap wajib diisi.'
    if (!/^08\d{8,11}$/.test(form.whatsapp.replace(/[\s-]/g, ''))) next.whatsapp = 'Masukkan nomor WhatsApp yang valid.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) next.email = 'Masukkan alamat email yang valid.'
    setErrors(next)
    if (Object.keys(next).length) return

    setSubmitting(true)

    try {
      const response = await api.post('/rentals', {
        items: cart.flatMap((item) => Array.from({ length: item.quantity }, () => ({
          vehicle_id: item.id,
          start_date: dates.start,
          end_date: dates.end,
        }))),
        notes: `Penyewa: ${form.name}; Email: ${form.email}; WhatsApp: ${form.whatsapp}; Pengambilan: ${form.pickup}; Pengemudi: ${form.driver}`,
      })
      const rental = response.data?.data?.rental ?? response.data?.rental ?? response.data?.data ?? response.data

      if (!rental?.id) {
        throw new Error('Server tidak mengembalikan data invoice yang valid.')
      }

      setBooking(rental)
      setBookingCode(rental.booking_code || `#${rental.id}`)
      setCart([])
    } catch (requestError) {
      onError(apiErrorMessage(requestError))
    } finally {
      setSubmitting(false)
    }
  }
  return <div className="fixed inset-0 z-70"><button aria-label="Tutup keranjang" onClick={onClose} className="absolute inset-0 bg-black/70 backdrop-blur-sm" /><aside className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col border-l border-zinc-800 bg-zinc-950 shadow-2xl" role="dialog" aria-modal="true" aria-label={checkout ? 'Konfirmasi pemesanan' : 'Keranjang'}>
    <div className="flex items-center justify-between border-b border-zinc-800 px-5 py-4"><div><p className="font-bold text-zinc-100">{bookingCode ? 'Pemesanan berhasil' : checkout ? 'Konfirmasi perjalanan' : 'Keranjangmu'}</p><p className="mt-0.5 text-[11px] text-zinc-500">{bookingCode ? 'Terima kasih telah memilih KendaraKu.' : `${days} hari sewa · ${cart.reduce((sum, item) => sum + item.quantity, 0)} kendaraan`}</p></div><button aria-label="Tutup keranjang" onClick={onClose} className="rounded-lg p-2 text-zinc-400 hover:bg-zinc-900"><X size={18} /></button></div>
    {bookingCode ? <div className="flex flex-1 flex-col items-center justify-center overflow-y-auto px-7 py-6 text-center"><span className="grid h-16 w-16 place-items-center rounded-full bg-emerald-400/10 text-emerald-400"><Check size={30} /></span><h2 className="mt-5 text-xl font-bold text-zinc-100">Pemesanan tercatat!</h2><p className="mt-2 text-sm leading-6 text-zinc-400">Invoice dibuat oleh server. Status pembayaran diperbarui setelah verifikasi admin.</p><div className="mt-6 w-full rounded-xl border border-zinc-800 bg-zinc-900 p-4"><p className="text-[10px] uppercase tracking-widest text-zinc-500">Kode pemesanan</p><p className="mt-1 text-2xl font-extrabold tracking-widest text-amber-400">{bookingCode}</p><p className="mt-3 text-xs text-zinc-400">Total invoice: <span className="font-semibold text-zinc-100">{formatRupiah(Number(booking?.grand_total ?? total))}</span></p><p className="mt-2 text-xs text-zinc-400">Status invoice: <span className="font-semibold text-amber-300">{booking?.status || 'pending'}</span></p></div>{booking?.payments?.map((payment) => <p key={payment.id} className="mt-3 text-xs text-zinc-400">Pembayaran {payment.payment_type}: <span className="font-semibold text-amber-300">{payment.status}</span>{payment.rejection_reason && <span className="block text-red-300">{payment.rejection_reason}</span>}</p>)}{booking && <button type="button" onClick={refreshInvoice} disabled={refreshingInvoice} className="mt-4 w-full rounded-xl border border-zinc-700 py-2.5 text-xs font-semibold text-zinc-300 hover:border-zinc-500 disabled:opacity-50">{refreshingInvoice ? 'Memuat status invoice...' : 'Perbarui status invoice'}</button>}{booking && !booking.payments?.some((payment) => payment.status === 'pending') && ['pending', 'approved', 'active'].includes(booking.status) && <button type="button" onClick={() => setPaymentOpen(true)} className="mt-3 w-full rounded-xl border border-amber-400/50 bg-amber-400/10 py-3 text-sm font-bold text-amber-300 hover:bg-amber-400/20">{booking.status === 'pending' ? 'Bayar DP (30%)' : 'Bayar Pelunasan'}</button>}<button onClick={onClose} className="mt-6 w-full rounded-xl bg-amber-400 py-3 text-sm font-bold text-zinc-950">Selesai</button></div> : !checkout ? <>
      <div className="flex-1 space-y-3 overflow-y-auto p-5">{cart.length === 0 ? <div className="flex h-full min-h-60 flex-col items-center justify-center text-center"><span className="grid h-14 w-14 place-items-center rounded-2xl bg-zinc-900 text-zinc-600"><CarFront size={24} /></span><p className="mt-4 font-semibold text-zinc-300">Keranjang masih kosong</p><p className="mt-1 text-xs text-zinc-500">Pilih kendaraan untuk perjalananmu.</p><button onClick={onClose} className="mt-4 text-xs font-bold text-amber-400">Jelajahi armada</button></div> : cart.map((item) => <div key={item.id} className="flex gap-3 rounded-xl border border-zinc-800 bg-zinc-900 p-3"><img src={item.image} alt="" className="h-20 w-24 rounded-lg object-cover" /><div className="min-w-0 flex-1"><div className="flex justify-between gap-2"><p className="truncate text-xs font-bold text-zinc-100">{item.name}</p><button aria-label={`Hapus ${item.name}`} onClick={() => setCart((items) => items.filter((car) => car.id !== item.id))} className="h-fit text-zinc-600 hover:text-red-400"><X size={15} /></button></div><p className="mt-1 text-[10px] text-zinc-500">{formatRupiah(item.price)} / hari</p><div className="mt-2 flex items-center justify-between"><div className="flex items-center gap-2 rounded-lg border border-zinc-800 px-1.5 py-1"><button aria-label={`Kurangi ${item.name}`} onClick={() => changeQuantity(item.id, -1)}><Minus size={12} /></button><span className="min-w-4 text-center text-xs">{item.quantity}</span><button aria-label={`Tambah ${item.name}`} onClick={() => changeQuantity(item.id, 1)}><Plus size={12} /></button></div><span className="text-xs font-bold text-zinc-100">{formatRupiah(rentalCost(item.price, days) * item.quantity)}</span></div></div></div>)}</div>
      {cart.length > 0 && <div className="border-t border-zinc-800 p-5"><div className="space-y-2 text-xs"><div className="flex justify-between text-zinc-400"><span>Sewa kendaraan ({days} hari)</span><span>{formatRupiah(subtotal)}</span></div><div className="flex justify-between text-zinc-400"><span>Diskon durasi</span><span className="text-emerald-400">−{formatRupiah(discount)}</span></div><div className="flex justify-between border-t border-zinc-800 pt-3 text-sm font-bold text-zinc-100"><span>Total sementara</span><span>{formatRupiah(total)}</span></div><p className="text-[10px] text-zinc-500">Biaya antar atau pengemudi dapat dipilih saat konfirmasi.</p></div><button onClick={() => setCheckout(true)} className="mt-4 w-full rounded-xl bg-amber-400 py-3.5 text-sm font-bold text-zinc-950 transition hover:bg-amber-300">Lanjutkan Pemesanan <ArrowRight size={15} className="ml-1 inline" /></button></div>}
    </> : <form onSubmit={submitBooking} noValidate className="flex-1 space-y-4 overflow-y-auto p-5"><div className="rounded-xl border border-zinc-800 bg-zinc-900 p-3 text-xs"><div className="flex justify-between text-zinc-400"><span>{cart.length} kendaraan · {days} hari</span><span className="font-bold text-zinc-100">{formatRupiah(total)}</span></div><div className="mt-2 flex items-center gap-2 text-[10px] text-zinc-500"><CalendarDays size={13} />{dates.start} sampai {dates.end}</div></div>
      {[[['name', 'Nama lengkap', 'Nama sesuai identitas'], ['whatsapp', 'Nomor WhatsApp', '081234567890'], ['email', 'Email', 'nama@email.com']]].flat().map(([key, label, placeholder]) => <div key={key}><label className="text-xs font-medium text-zinc-300">{label}<input type={key === 'email' ? 'email' : key === 'whatsapp' ? 'tel' : 'text'} value={form[key]} onChange={(event) => setForm({ ...form, [key]: event.target.value })} className="mt-1.5 w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2.5 text-sm text-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400" placeholder={placeholder} /></label>{errors[key] && <p className="mt-1 text-[10px] text-red-400">{errors[key]}</p>}</div>)}
      <fieldset><legend className="mb-2 text-xs font-medium text-zinc-300">Metode pengambilan</legend><div className="grid grid-cols-2 gap-2">{[['studio', 'Ambil di lokasi'], ['delivery', 'Antar ke lokasi']].map(([value, label]) => <label key={value} className={`cursor-pointer rounded-lg border p-3 text-[11px] ${form.pickup === value ? 'border-amber-400/70 bg-amber-400/5 text-zinc-100' : 'border-zinc-800 text-zinc-400'}`}><input type="radio" name="pickup" value={value} checked={form.pickup === value} onChange={(event) => setForm({ ...form, pickup: event.target.value })} className="mr-2 accent-amber-400" />{label}</label>)}</div></fieldset>
      <fieldset><legend className="mb-2 text-xs font-medium text-zinc-300">Layanan pengemudi</legend><div className="grid grid-cols-2 gap-2">{[['self', 'Lepas kunci'], ['driver', 'Dengan pengemudi']].map(([value, label]) => <label key={value} className={`cursor-pointer rounded-lg border p-3 text-[11px] ${form.driver === value ? 'border-amber-400/70 bg-amber-400/5 text-zinc-100' : 'border-zinc-800 text-zinc-400'}`}><input type="radio" name="driver" value={value} checked={form.driver === value} onChange={(event) => setForm({ ...form, driver: event.target.value })} className="mr-2 accent-amber-400" />{label}</label>)}</div></fieldset>
      <div className="sticky bottom-0 -mx-5 border-t border-zinc-800 bg-zinc-950 p-5"><button type="submit" disabled={!cart.length || submitting} className="w-full rounded-xl bg-amber-400 py-3.5 text-sm font-bold text-zinc-950 transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:bg-zinc-700 disabled:text-zinc-400">{submitting ? 'Membuat invoice...' : 'Konfirmasi Pemesanan'}</button><p className="mt-2 text-center text-[10px] text-zinc-600">Pesanan dan invoice dicatat melalui API.</p><button type="button" onClick={() => setCheckout(false)} className="mt-1 w-full py-2 text-xs text-zinc-500 hover:text-zinc-200">Kembali ke keranjang</button></div>
    </form>}
  </aside>{paymentOpen && booking && <PaymentModal rental={booking} onClose={() => setPaymentOpen(false)} onSubmitted={(payment) => setBooking((current) => ({ ...current, payments: [...(current.payments || []), payment] }))} />}</div>
}

function App() {
  const [cart, setCart] = useState([])
  const [cartOpen, setCartOpen] = useState(false)
  const [selectedVehicle, setSelectedVehicle] = useState(null)
  const [category, setCategory] = useState('Semua')
  const [toast, setToast] = useState('')
  const [dates, setDates] = useState({ start: futureDate(1), end: futureDate(2) })
  const [vehicles, setVehicles] = useState([])
  const [categories, setCategories] = useState([{ name: 'Semua', note: 'Seluruh armada' }])
  const [catalogLoading, setCatalogLoading] = useState(true)
  const [catalogError, setCatalogError] = useState('')

  useEffect(() => {
    let cancelled = false

    const loadCatalog = async () => {
      try {
        const [vehicleResponse, categoryResponse] = await Promise.all([
          api.get('/vehicles'),
          api.get('/categories'),
        ])

        if (cancelled) return

        setVehicles(responseRows(vehicleResponse).map(mapVehicle))
        setCategories([
          { name: 'Semua', note: 'Seluruh armada' },
          ...responseRows(categoryResponse).map((item) => ({
            name: item.name,
            note: item.description || 'Armada pilihan',
          })),
        ])
      } catch (requestError) {
        if (!cancelled) setCatalogError(apiErrorMessage(requestError))
      } finally {
        if (!cancelled) setCatalogLoading(false)
      }
    }

    loadCatalog()

    return () => { cancelled = true }
  }, [])

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0)
  const addVehicle = (vehicle) => {
    if (cart.some((item) => item.id === vehicle.id)) {
      setToast(`${vehicle.name} sudah ada di keranjang`)
      setTimeout(() => setToast(''), 2600)
      setSelectedVehicle(null)
      return
    }

    setCart((items) => [...items, { ...vehicle, quantity: 1 }])
    setSelectedVehicle(null)
    setToast(`${vehicle.name} ditambahkan ke keranjang`)
    setTimeout(() => setToast(''), 2600)
  }
  const scrollCatalog = (nextCategory) => {
    setCategory(nextCategory)
    document.getElementById('armada')?.scrollIntoView({ behavior: 'smooth' })
  }
  return <div className="min-h-screen bg-zinc-950 font-sans text-zinc-100 selection:bg-amber-400 selection:text-zinc-950"><Navbar cartCount={cartCount} onCart={() => setCartOpen(true)} /><main><Hero dates={dates} setDates={setDates} onSearch={scrollCatalog} categories={categories} /><CategorySection selected={category} onSelect={scrollCatalog} categories={categories} /><Catalog category={category} setCategory={setCategory} onDetail={setSelectedVehicle} onAdd={addVehicle} vehicles={vehicles} categories={categories} isLoading={catalogLoading} error={catalogError} /><TripPlans onSelect={scrollCatalog} /><HowToRent /><Testimonials /><FAQ /></main><Footer /><a href="https://wa.me/6281234567890" target="_blank" rel="noreferrer" aria-label="Hubungi KendaraKu melalui WhatsApp" className="fixed bottom-5 right-5 z-30 grid h-12 w-12 place-items-center rounded-full bg-emerald-500 text-white shadow-lg shadow-emerald-950/50 transition hover:scale-105 hover:bg-emerald-400"><MessageCircle size={21} /></a>{selectedVehicle && <VehicleDetail vehicle={selectedVehicle} onClose={() => setSelectedVehicle(null)} onAdd={addVehicle} />}{cartOpen && <CartDrawer cart={cart} setCart={setCart} onClose={() => setCartOpen(false)} dates={dates} onError={(message) => { setToast(message); setTimeout(() => setToast(''), 6000) }} />}{toast && <div role="alert" className="fixed bottom-5 left-1/2 z-[80] flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-3 text-xs font-medium text-zinc-100 shadow-2xl"><span className="grid h-5 w-5 place-items-center rounded-full bg-emerald-400/15 text-emerald-400"><Check size={13} /></span>{toast}</div>}</div>
}

export default App
