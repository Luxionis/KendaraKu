import { useState } from 'react'
import { Check, Upload, X } from 'lucide-react'
import { api, apiErrorMessage } from './api'

const formatRupiah = (amount) => `Rp ${new Intl.NumberFormat('id-ID').format(amount)}`

export default function PaymentModal({ rental, onClose, onSubmitted }) {
  const payments = rental.payments || []
  const isSettlement = ['approved', 'active'].includes(rental.status)
  const paymentType = isSettlement ? 'settlement' : 'dp'
  const totalPaid = payments
    .filter((payment) => payment.status === 'verified' && ['dp', 'settlement'].includes(payment.payment_type))
    .reduce((total, payment) => total + Number(payment.amount), 0)
  const amount = paymentType === 'dp'
    ? Math.round(Number(rental.grand_total) * 0.3 * 100) / 100
    : Math.max(0, Number(rental.grand_total) - totalPaid)
  const [method, setMethod] = useState('transfer')
  const [proof, setProof] = useState(null)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const submitPayment = async (event) => {
    event.preventDefault()
    setError('')

    if (!proof) {
      setError('Pilih gambar bukti pembayaran terlebih dahulu.')
      return
    }

    if (!proof.type.startsWith('image/')) {
      setError('Bukti pembayaran harus berupa gambar.')
      return
    }

    if (proof.size > 5 * 1024 * 1024) {
      setError('Ukuran gambar maksimal 5 MB.')
      return
    }

    const formData = new FormData()
    formData.append('rental_id', rental.id)
    formData.append('payment_type', paymentType)
    formData.append('payment_method', method)
    formData.append('payment_proof', proof)

    setSubmitting(true)

    try {
      const response = await api.post('/payments', formData)
      onSubmitted(response.data.data)
      onClose()
    } catch (requestError) {
      setError(apiErrorMessage(requestError))
    } finally {
      setSubmitting(false)
    }
  }

  return <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="Kirim bukti pembayaran" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
    <form onSubmit={submitPayment} className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-950 shadow-2xl">
      <div className="flex items-center justify-between border-b border-zinc-800 px-5 py-4">
        <div>
          <p className="font-bold text-zinc-100">Pembayaran invoice</p>
          <p className="mt-1 text-xs text-zinc-500">{rental.booking_code || `Invoice #${rental.id}`}</p>
        </div>
        <button type="button" aria-label="Tutup pembayaran" onClick={onClose} className="rounded-lg p-2 text-zinc-400 hover:bg-zinc-900"><X size={18} /></button>
      </div>

      <div className="space-y-5 p-5">
        <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-4">
          <div className="flex justify-between text-sm text-zinc-400">
            <span>{paymentType === 'dp' ? 'DP (30%)' : 'Pelunasan'}</span>
            <strong className="text-zinc-100">{formatRupiah(amount)}</strong>
          </div>
          <p className="mt-2 text-xs text-zinc-500">Status invoice: <span className="font-semibold text-amber-300">{rental.status}</span></p>
        </div>

        <label className="block text-xs font-medium text-zinc-300">Metode pembayaran
          <select value={method} onChange={(event) => setMethod(event.target.value)} className="mt-2 w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2.5 text-sm text-zinc-100">
            <option value="transfer">Transfer bank</option>
            <option value="qris">QRIS</option>
          </select>
        </label>

        <label className="block cursor-pointer rounded-xl border border-dashed border-zinc-700 bg-zinc-900/60 p-4 text-center transition hover:border-amber-400/60">
          <Upload size={20} className="mx-auto text-amber-400" />
          <span className="mt-2 block text-sm font-semibold text-zinc-200">{proof?.name || 'Pilih gambar bukti pembayaran'}</span>
          <span className="mt-1 block text-xs text-zinc-500">JPG, PNG, atau WebP · Maksimal 5 MB</span>
          <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => setProof(event.target.files?.[0] || null)} className="sr-only" />
        </label>

        {error && <p role="alert" className="rounded-lg border border-red-900 bg-red-950/50 px-3 py-2 text-sm text-red-300">{error}</p>}

        <button type="submit" disabled={submitting || amount <= 0} className="w-full rounded-xl bg-amber-400 py-3 text-sm font-bold text-zinc-950 transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:bg-zinc-700 disabled:text-zinc-400">
          {submitting ? 'Mengirim bukti...' : <><Check size={15} className="mr-1 inline" /> Kirim bukti pembayaran</>}
        </button>
        <p className="text-center text-[11px] leading-5 text-zinc-500">Pembayaran akan berstatus menunggu hingga diverifikasi oleh admin.</p>
      </div>
    </form>
  </div>
}
