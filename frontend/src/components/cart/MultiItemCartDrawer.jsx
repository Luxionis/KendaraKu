/**
 * =============================================================================
 * MULTI-ITEM CART DRAWER (DRAWER KERANJANG MULTI-ARMADA)
 * =============================================================================
 * Reusable slide-over drawer for multi-vehicle booking.
 * Used across Landing Page (App.jsx) and Customer Dashboard.
 * Adheres strictly to DESIGN.md and AGENTS.md (Dark Luxury Obsidian).
 * =============================================================================
 */

import React, { useState, useEffect, useRef, useMemo } from 'react'
import {
  X,
  Trash2,
  CarFront,
  ArrowRight,
  Minus,
  Plus,
  AlertTriangle,
} from 'lucide-react'
import api from '../../api/axios'
import {
  ADDONS_REGISTRY,
  formatRupiah,
  today,
  futureDate,
  durationInDays,
} from './cartUtils'

export default function MultiItemCartDrawer({
  isOpen = true,
  onClose,
  cart = [],
  onUpdateQuantity,
  onUpdateItemDates,
  onToggleAddon,
  onRemoveItem,
  onCheckout,
  onExploreClick,
}) {
  const drawerRef = useRef(null)
  const [bookedDatesMap, setBookedDatesMap] = useState({})

  // Fetch booked dates for collision avoidance for all vehicles in cart
  useEffect(() => {
    if (!isOpen || cart.length === 0) return

    const vehicleIds = [...new Set(cart.map((item) => item.vehicle?.id).filter(Boolean))]
    const idsToFetch = vehicleIds.filter((id) => !bookedDatesMap[id])

    if (idsToFetch.length === 0) return

    let isMounted = true

    Promise.allSettled(
      idsToFetch.map((id) =>
        api
          .get(`/vehicles/${id}/booked-dates`)
          .then((res) => ({ id, bookedDates: res.data?.booked_dates || [] })),
      ),
    ).then((results) => {
      if (!isMounted) return
      setBookedDatesMap((prev) => {
        const next = { ...prev }
        results.forEach((r) => {
          if (r.status === 'fulfilled' && r.value) {
            next[r.value.id] = r.value.bookedDates
          }
        })
        return next
      })
    })

    return () => {
      isMounted = false
    }
  }, [isOpen, cart, bookedDatesMap])

  // Cek apakah ada unit yang mengalami bentrok jadwal (Collision Guard)
  const hasAnyCollision = useMemo(() => {
    return cart.some((item) => {
      const ranges = bookedDatesMap[item.vehicle.id] || []
      return ranges.some(
        (b) => item.startDate <= b.end_date && item.endDate >= b.start_date,
      )
    })
  }, [cart, bookedDatesMap])

  // Focus and Escape key listener
  useEffect(() => {
    if (!isOpen) return

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  if (!isOpen) return null

  // Total unit fisik armada di keranjang
  const totalCartUnits = cart.reduce((sum, item) => sum + (item.quantity || 1), 0)

  // Kalkulasi Subtotal sewa, total diskon durasi, dan total add-on
  const { subtotal, addonsTotal, discountTotal } = cart.reduce(
    (acc, item) => {
      const days = durationInDays(item.startDate, item.endDate)
      const qty = item.quantity || 1
      const rate = item.vehicle.dailyRate ?? item.vehicle.daily_rate ?? 0
      const basePrice = rate * days * qty

      // Diskon otomatis: 10% untuk sewa >= 3 hari, 20% untuk sewa >= 7 hari
      const discount = days >= 7 ? basePrice * 0.2 : days >= 3 ? basePrice * 0.1 : 0

      // Akumulasi harga layanan tambahan yang dipilih per unit dikalikan kuantitas
      const itemAddons = (item.selectedAddons || []).reduce((sum, addonId) => {
        const addon = ADDONS_REGISTRY.find((a) => a.id === addonId)
        return sum + (addon ? addon.pricePerDay * days * qty : 0)
      }, 0)

      acc.subtotal += basePrice
      acc.discountTotal += discount
      acc.addonsTotal += itemAddons
      return acc
    },
    { subtotal: 0, addonsTotal: 0, discountTotal: 0 },
  )

  // Total akhir yang harus dibayar (tidak boleh negatif)
  const finalGrandTotal = Math.max(0, subtotal - discountTotal + addonsTotal)
  // Uang muka wajib 30% dari grand total transaksi
  const finalDp = Math.round(finalGrandTotal * 0.3)

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Keranjang Sewa Multi-Armada"
      className="fixed inset-0 z-50 overflow-hidden bg-black/75 backdrop-blur-sm animate-fade-in"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div
        ref={drawerRef}
        className="absolute right-0 top-0 flex h-full w-full max-w-lg flex-col border-l border-white/10 bg-[#141416] shadow-2xl animate-in slide-in-from-right duration-300"
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
          <div>
            <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#D90429]">
              TRANSACTION DRAWER
            </span>
            <h3 className="text-lg font-bold text-[#F5F5F7] font-display">
              Keranjang Sewa ({totalCartUnits} Unit)
            </h3>
          </div>
          <button
            onClick={onClose}
            type="button"
            aria-label="Tutup keranjang"
            className="rounded-full p-2 text-[#9DA1AD] hover:bg-white/10 hover:text-white transition cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Drawer Item List */}
        <div className="flex-1 space-y-4 overflow-y-auto p-6">
          {cart.length === 0 ? (
            <div className="flex h-full min-h-[300px] flex-col items-center justify-center text-center">
              <span className="grid h-16 w-16 place-items-center rounded-full bg-[#1C1D21] text-[#636773]">
                <CarFront size={28} />
              </span>
              <p className="mt-4 font-bold text-[#F5F5F7] font-display">Keranjang Masih Kosong</p>
              <p className="mt-1 text-xs text-[#9DA1AD] max-w-xs leading-relaxed">
                Pilih armada dari katalog untuk menyusun perjalanan eksklusif Anda di Bali.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose()
                  if (onExploreClick) {
                    onExploreClick()
                  } else {
                    document.getElementById('katalog')?.scrollIntoView({ behavior: 'smooth' })
                  }
                }}
                className="mt-5 rounded-full bg-[#D90429] px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-md shadow-[#D90429]/30 transition hover:bg-[#b00320] cursor-pointer"
              >
                Eksplorasi Armada
              </button>
            </div>
          ) : (
            cart.map((item) => {
              const days = durationInDays(item.startDate, item.endDate)
              const categorySlug =
                typeof item.vehicle.category === 'object'
                  ? item.vehicle.category?.slug
                  : item.vehicle.category || ''
              const applicableAddons = ADDONS_REGISTRY.filter((a) =>
                a.applicableCategories.includes(categorySlug),
              )
              const rate = item.vehicle.dailyRate ?? item.vehicle.daily_rate ?? 0
              const plate = item.vehicle.plate || item.vehicle.license_plate || 'DK ATELIER'
              const imgUrl =
                item.vehicle.image ||
                item.vehicle.image_url ||
                'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=1200&q=85'

              const vehicleBookedRanges = bookedDatesMap[item.vehicle.id] || []
              const itemCollision = vehicleBookedRanges.find((b) => {
                return item.startDate <= b.end_date && item.endDate >= b.start_date
              })

              return (
                <div
                  key={item.cartItemId}
                  className={`rounded-2xl border p-4 shadow-lg transition-all ${
                    itemCollision
                      ? 'border-rose-500/40 bg-[#160B0E]'
                      : 'border-white/10 bg-[#0B0C0E]'
                  }`}
                >
                  {/* Top Bar: Vehicle Info & Remove Button */}
                  <div className="flex items-start justify-between gap-3 border-b border-white/5 pb-3">
                    <div className="flex gap-3">
                      <img
                        src={imgUrl}
                        alt={item.vehicle.name}
                        className="h-16 w-20 rounded-xl object-cover border border-white/10"
                      />
                      <div>
                        <span className="font-mono text-[9px] uppercase tracking-wider text-[#D90429]">
                          {categorySlug} · {plate}
                        </span>
                        <h4 className="text-sm font-bold text-[#F5F5F7] font-display">
                          {item.vehicle.name}
                        </h4>
                        <p className="mt-0.5 font-mono text-xs font-bold text-[#F5F5F7]">
                          {formatRupiah(rate)}
                          <span className="text-[10px] font-normal text-[#9DA1AD]"> / hari</span>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {/* Stepper Counter Kuantitas Multi-Armada */}
                      <div className="flex items-center rounded-lg border border-white/10 bg-[#141416] p-0.5 shadow-inner">
                        <button
                          type="button"
                          disabled={(item.quantity || 1) <= 1}
                          onClick={() =>
                            onUpdateQuantity &&
                            onUpdateQuantity(item.cartItemId, (item.quantity || 1) - 1)
                          }
                          aria-label={`Kurangi kuantitas ${item.vehicle.name}`}
                          className="flex h-6 w-6 items-center justify-center rounded-md text-[#9DA1AD] transition hover:bg-white/10 hover:text-white disabled:opacity-25 disabled:hover:bg-transparent disabled:cursor-not-allowed cursor-pointer"
                        >
                          <Minus size={12} />
                        </button>

                        <span className="min-w-6 px-1 text-center font-mono text-xs font-bold text-[#F5F5F7]">
                          {item.quantity || 1}
                        </span>

                        <button
                          type="button"
                          onClick={() =>
                            onUpdateQuantity &&
                            onUpdateQuantity(item.cartItemId, (item.quantity || 1) + 1)
                          }
                          aria-label={`Tambah kuantitas ${item.vehicle.name}`}
                          className="flex h-6 w-6 items-center justify-center rounded-md text-[#9DA1AD] transition hover:bg-white/10 hover:text-white cursor-pointer"
                        >
                          <Plus size={12} />
                        </button>
                      </div>

                      {/* Tombol Hapus Item */}
                      <button
                        type="button"
                        onClick={() => onRemoveItem && onRemoveItem(item.cartItemId)}
                        aria-label={`Hapus ${item.vehicle.name}`}
                        className="rounded-lg p-1.5 text-[#636773] transition hover:bg-white/5 hover:text-red-400 cursor-pointer"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>

                  {/* Independent Date Picker per Unit */}
                  <div className="mt-3 grid grid-cols-2 gap-2 text-xs font-mono">
                    <label className="block">
                      <span className="text-[9px] text-[#9DA1AD] uppercase">Ambil</span>
                      <input
                        type="date"
                        min={today()}
                        value={item.startDate}
                        onChange={(e) =>
                          onUpdateItemDates &&
                          onUpdateItemDates(
                            item.cartItemId,
                            e.target.value,
                            e.target.value >= item.endDate
                              ? futureDate(durationInDays(today(), e.target.value) + 1)
                              : item.endDate,
                          )
                        }
                        className={`mt-1 w-full rounded-lg border px-2.5 py-1.5 text-[11px] [color-scheme:dark] focus:outline-none ${
                          itemCollision
                            ? 'border-rose-500/80 bg-rose-500/10 text-rose-200 focus:border-rose-400'
                            : 'border-white/10 bg-[#141416] text-[#F5F5F7] focus:border-[#D90429]'
                        }`}
                      />
                    </label>

                    <label className="block">
                      <span className="text-[9px] text-[#9DA1AD] uppercase">Kembali</span>
                      <input
                        type="date"
                        min={item.startDate}
                        value={item.endDate}
                        onChange={(e) =>
                          onUpdateItemDates &&
                          onUpdateItemDates(item.cartItemId, item.startDate, e.target.value)
                        }
                        className={`mt-1 w-full rounded-lg border px-2.5 py-1.5 text-[11px] [color-scheme:dark] focus:outline-none ${
                          itemCollision
                            ? 'border-rose-500/80 bg-rose-500/10 text-rose-200 focus:border-rose-400'
                            : 'border-white/10 bg-[#141416] text-[#F5F5F7] focus:border-[#D90429]'
                        }`}
                      />
                    </label>
                  </div>

                  {/* Indikator Peringatan Bentrok Jadwal Real-Time */}
                  {itemCollision && (
                    <div
                      role="alert"
                      className="mt-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 p-2.5 text-xs font-mono text-rose-300 flex items-start gap-2 animate-fade-in"
                    >
                      <AlertTriangle size={15} className="text-rose-400 shrink-0 mt-0.5" />
                      <div className="space-y-0.5">
                        <p className="font-bold text-rose-200 text-[11px]">
                          Bentrok: Telah dipesan pada {itemCollision.start_date} s/d {itemCollision.end_date}.
                        </p>
                        <p className="text-[10px] text-rose-300/80">
                          Silakan geser tanggal sewa armada ini agar tidak bertabrakan dengan pelanggan lain.
                        </p>
                      </div>
                    </div>
                  )}

                  {/* List Tag Tanggal Terisi Unit Ini */}
                  {vehicleBookedRanges.length > 0 && (
                    <div className="mt-2.5 pt-2 border-t border-white/5">
                      <span className="text-[9.5px] font-mono uppercase text-[#9DA1AD] block mb-1">
                        Jadwal Sibuk / Terisi Unit Ini:
                      </span>
                      <div className="flex flex-wrap gap-1">
                        {vehicleBookedRanges.map((b, idx) => {
                          const isThisBentrok =
                            item.startDate <= b.end_date && item.endDate >= b.start_date
                          return (
                            <span
                              key={idx}
                              className={`rounded px-1.5 py-0.5 text-[9.5px] font-mono border ${
                                isThisBentrok
                                  ? 'bg-rose-500/20 border-rose-500/40 text-rose-300 font-bold'
                                  : 'bg-white/5 border-white/10 text-[#D0D2D8]'
                              }`}
                            >
                              {b.start_date} – {b.end_date}
                            </span>
                          )
                        })}
                      </div>
                    </div>
                  )}

                  {/* Add-on Toggles for this specific Unit */}
                  {applicableAddons.length > 0 && (
                    <div className="mt-3 border-t border-white/5 pt-3">
                      <span className="block text-[10px] font-mono uppercase tracking-wider text-[#9DA1AD] mb-1.5">
                        Layanan Tambahan (Add-On):
                      </span>
                      <div className="space-y-1.5">
                        {applicableAddons.map((addon) => {
                          const isChecked = (item.selectedAddons || []).includes(addon.id)
                          return (
                            <label
                              key={addon.id}
                              className={`flex cursor-pointer items-center justify-between rounded-lg border p-2 text-[11px] transition ${
                                isChecked
                                  ? 'border-[#D90429]/40 bg-[#D90429]/10 text-white'
                                  : 'border-white/5 bg-[#141416] text-[#9DA1AD] hover:border-white/15'
                              }`}
                            >
                              <div className="flex items-center gap-2">
                                <input
                                  type="checkbox"
                                  checked={isChecked}
                                  onChange={() =>
                                    onToggleAddon && onToggleAddon(item.cartItemId, addon.id)
                                  }
                                  className="accent-[#D90429] rounded"
                                />
                                <span>{addon.name}</span>
                              </div>
                              <span className="font-mono text-[10px] text-[#F5F5F7]">
                                +{formatRupiah(addon.pricePerDay)}/hari
                              </span>
                            </label>
                          )
                        })}
                      </div>
                    </div>
                  )}

                  {/* Unit Line Total */}
                  <div className="mt-3 flex items-center justify-between border-t border-white/5 pt-2 font-mono text-xs">
                    <span className="text-[#9DA1AD]">
                      Total ({days} Hari × {item.quantity || 1} Unit):
                    </span>
                    <span className="font-bold text-[#F5F5F7]">
                      {formatRupiah(
                        (rate * days +
                          (item.selectedAddons || []).reduce((sum, id) => {
                            const a = ADDONS_REGISTRY.find((x) => x.id === id)
                            return sum + (a ? a.pricePerDay * days : 0)
                          }, 0)) *
                          (item.quantity || 1),
                      )}
                    </span>
                  </div>
                </div>
              )
            })
          )}
        </div>

        {/* Drawer Footer: Grand Total & DP 30% Breakdown */}
        {cart.length > 0 && (
          <div className="border-t border-white/10 bg-[#0B0C0E] p-6">
            <div className="space-y-2 font-mono text-xs">
              <div className="flex justify-between text-[#9DA1AD]">
                <span>Total Sewa Armada</span>
                <span>{formatRupiah(subtotal)}</span>
              </div>

              {addonsTotal > 0 && (
                <div className="flex justify-between text-[#9DA1AD]">
                  <span>Total Layanan Tambahan</span>
                  <span>+{formatRupiah(addonsTotal)}</span>
                </div>
              )}

              {discountTotal > 0 && (
                <div className="flex justify-between text-emerald-400">
                  <span>Diskon Durasi Terpasang</span>
                  <span>−{formatRupiah(discountTotal)}</span>
                </div>
              )}

              <div className="flex justify-between border-t border-white/10 pt-2 text-sm font-bold text-[#F5F5F7]">
                <span>Grand Total Transaksi</span>
                <span className="font-telemetry">{formatRupiah(finalGrandTotal)}</span>
              </div>

              {/* DP 30% Mandatory Highlight */}
              <div className="mt-2 flex items-center justify-between rounded-xl border border-[#D90429]/40 bg-[#D90429]/10 p-3 text-sm">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[#D90429] block">
                    Uang Muka Wajib (DP 30%)
                  </span>
                  <span className="text-xs text-[#9DA1AD]">Pelunasan saat serah terima</span>
                </div>
                <span className="font-telemetry font-black text-lg text-white">
                  {formatRupiah(finalDp)}
                </span>
              </div>
            </div>

            {/* Global Collision Alert in Drawer Footer */}
            {hasAnyCollision && (
              <div
                role="alert"
                className="mt-3 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs font-mono text-rose-300 flex items-center gap-2.5 animate-pulse"
              >
                <AlertTriangle size={18} className="text-rose-400 shrink-0" />
                <span className="leading-tight text-[11px]">
                  Terdapat armada dengan jadwal bentrok. Silakan sesuaikan tanggal sewa sebelum melanjutkan.
                </span>
              </div>
            )}

            {/* Checkout Action Button with Circuit Breaker */}
            <button
              type="button"
              disabled={hasAnyCollision}
              onClick={onCheckout}
              className={`mt-4 flex w-full items-center justify-center gap-2 rounded-xl py-3.5 text-xs font-extrabold uppercase tracking-widest transition ${
                hasAnyCollision
                  ? 'bg-rose-950/40 border border-rose-500/30 text-rose-300 cursor-not-allowed opacity-80'
                  : 'bg-[#D90429] text-white shadow-xl shadow-[#D90429]/40 hover:bg-[#b00320] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D90429] cursor-pointer'
              }`}
            >
              {hasAnyCollision ? (
                <>
                  <AlertTriangle size={15} />
                  <span>Selesaikan Bentrok Jadwal</span>
                </>
              ) : (
                <>
                  <span>Konfirmasi Pemesanan</span> <ArrowRight size={15} />
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
