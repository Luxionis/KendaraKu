import React, { useState, useMemo } from 'react'
import {
  CreditCard,
  TrendingUp,
  PieChart,
  Activity,
} from 'lucide-react'
import {
  formatIDR,
  formatCompactIDR,
  generateSmoothPath,
} from '../adminUtils'

export default function AdminOverviewView({
  stats,
  analytics,
  payments,
  rentals,
  onNavigateTab,
}) {
  const [hoveredRevenueIndex, setHoveredRevenueIndex] = useState(null)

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

  return (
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
            onClick={() => onNavigateTab('payments')}
            className="rounded-xl bg-[#D90429] px-4 py-2 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#b00320] transition"
          >
            Periksa Sekarang →
          </button>
        </div>
      )}

      {/* Row 1: Dual Visual Console (Revenue Area Chart + Utilization Donut) */}
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* CHART 1: Tren Omset 7 Hari Terakhir */}
          <div className="lg:col-span-8 rounded-3xl border border-white/10 bg-[#141416] p-6 backdrop-blur-xl flex flex-col justify-between h-full">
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

            <div className="relative mt-4 flex-1 flex flex-col justify-end w-full min-h-[300px]">
              <div className="w-full h-full flex items-end overflow-hidden">
                <svg
                  viewBox="0 0 700 300"
                  className="w-full h-full min-h-[280px] max-h-[380px] overflow-visible select-none"
                  onMouseLeave={() => setHoveredRevenueIndex(null)}
                >
                  <defs>
                    <linearGradient id="revenueAreaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#D90429" stopOpacity="0.32" />
                      <stop offset="60%" stopColor="#D90429" stopOpacity="0.08" />
                      <stop offset="100%" stopColor="#D90429" stopOpacity="0.0" />
                    </linearGradient>
                    <linearGradient id="revenueLineGrad" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#EF233C" />
                      <stop offset="100%" stopColor="#D90429" />
                    </linearGradient>
                  </defs>

                  {/* Horizontal Grid Rules */}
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
                          strokeDasharray={ratio === 0 ? 'none' : '3 3'}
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
                    <path d={chartMetrics.areaPath} fill="url(#revenueAreaGrad)" />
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

                  {/* Data Points */}
                  {chartMetrics.points.map((pt, idx) => {
                    const isHovered = hoveredRevenueIndex === idx
                    return (
                      <g
                        key={idx}
                        className="cursor-pointer"
                        onMouseEnter={() => setHoveredRevenueIndex(idx)}
                      >
                        <rect
                          x={pt.x - 40}
                          y={chartMetrics.top}
                          width={80}
                          height={chartMetrics.plotHeight + 35}
                          fill="transparent"
                        />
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
                        <circle
                          cx={pt.x}
                          cy={pt.y}
                          r={isHovered ? '5' : '3.5'}
                          fill={isHovered ? '#FFFFFF' : '#D90429'}
                          stroke="#141416"
                          strokeWidth="2"
                          className="transition-all duration-200"
                        />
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

              {hoveredRevenueIndex !== null && chartMetrics.points[hoveredRevenueIndex] && (
                <div
                  className="pointer-events-none absolute -top-12 z-20 -translate-x-1/2 rounded-xl border border-white/15 bg-[#0B0C0E]/95 px-3 py-2 shadow-2xl backdrop-blur-md transition-all duration-150 animate-fade-in"
                  style={{
                    left: `${Math.min(Math.max((chartMetrics.points[hoveredRevenueIndex].x / 700) * 100, 10), 90)}%`,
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

          {/* CHART 2: Rasio Utilisasi & Distribusi Armada */}
          <div className="lg:col-span-4 rounded-3xl border border-white/10 bg-[#141416] p-6 backdrop-blur-xl flex flex-col justify-between">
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

            <div className="my-4 flex flex-col items-center justify-center">
              <div className="relative w-44 h-44">
                <svg viewBox="0 0 200 200" className="w-full h-full -rotate-90">
                  <circle
                    cx="100"
                    cy="100"
                    r="70"
                    fill="transparent"
                    stroke="rgba(255,255,255,0.06)"
                    strokeWidth="16"
                  />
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

                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="text-3xl font-black font-mono tracking-tight text-[#F5F5F7]">
                    {analytics.fleet_health?.utilization_rate || 0}%
                  </span>
                  <span className="text-[9px] font-mono tracking-widest uppercase text-[#9DA1AD]">
                    Tersewa Aktif
                  </span>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-center gap-4 text-xs font-mono">
                <div className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#34D399]" />
                  <span className="text-[#9DA1AD]">
                    Siap: <strong className="text-white">{analytics.fleet_health?.available || 0}</strong>
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#F59E0B]" />
                  <span className="text-[#9DA1AD]">
                    Jalan: <strong className="text-white">{analytics.fleet_health?.rented || 0}</strong>
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#D90429]" />
                  <span className="text-[#9DA1AD]">
                    Servis: <strong className="text-white">{analytics.fleet_health?.maintenance || 0}</strong>
                  </span>
                </div>
              </div>
            </div>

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
                        <span className="text-[#9DA1AD]">
                          {cat.rented}/{cat.total} Unit ({pct}%)
                        </span>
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

        {/* Row 2: CHART 3: Siklus Persewaan & Booking Funnel */}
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
                    {seg.count}{' '}
                    <span className="text-[10px] font-normal text-[#636773]">({seg.percent}%)</span>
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
            <button
              onClick={() => onNavigateTab('payments')}
              className="text-xs font-mono text-[#D90429] hover:underline"
            >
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
            <button
              onClick={() => onNavigateTab('rentals')}
              className="text-xs font-mono text-[#D90429] hover:underline"
            >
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
  )
}
