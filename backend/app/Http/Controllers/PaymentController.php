<?php

namespace App\Http\Controllers;

use App\Models\Payment;
use App\Models\Rental;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use RuntimeException;
use Symfony\Component\HttpFoundation\StreamedResponse;
use Throwable;

class PaymentController extends Controller
{
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'rental_id' => ['required', 'integer', 'exists:rentals,id'],
            'payment_type' => ['required', 'in:dp,settlement'],
            'payment_method' => ['required', 'in:transfer,qris'],
            'payment_proof' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
        ]);

        $proofPath = null;

        try {
            $payment = DB::transaction(function () use ($request, $validated, &$proofPath): Payment {
                $rental = Rental::query()
                    ->whereKey($validated['rental_id'])
                    ->lockForUpdate()
                    ->firstOrFail();

                abort_unless($rental->user_id === $request->user()->id, 404);

                $payments = Payment::query()->where('rental_id', $rental->id);
                $hasPendingPayment = (clone $payments)
                    ->where('payment_type', $validated['payment_type'])
                    ->where('status', 'pending')
                    ->exists();

                abort_if($hasPendingPayment, 409, 'Pembayaran dengan jenis ini masih menunggu verifikasi.');

                if ($validated['payment_type'] === 'dp') {
                    abort_unless($rental->status === 'pending', 409, 'DP hanya dapat diajukan untuk invoice yang masih pending.');
                    abort_if(
                        (clone $payments)->where('payment_type', 'dp')->where('status', 'verified')->exists(),
                        409,
                        'DP untuk invoice ini sudah diverifikasi.',
                    );

                    $amount = round((float) $rental->grand_total * 0.3, 2);
                } else {
                    abort_unless(
                        in_array($rental->status, ['approved', 'active'], true),
                        409,
                        'Pelunasan dapat diajukan setelah DP diverifikasi.',
                    );
                    abort_unless(
                        (clone $payments)->where('payment_type', 'dp')->where('status', 'verified')->exists(),
                        409,
                        'DP harus diverifikasi sebelum pelunasan.',
                    );

                    $paidSettlement = (clone $payments)
                        ->where('payment_type', 'settlement')
                        ->where('status', 'verified')
                        ->sum('amount');
                    $paidDp = (clone $payments)
                        ->where('payment_type', 'dp')
                        ->where('status', 'verified')
                        ->sum('amount');
                    $amount = round((float) $rental->grand_total - (float) $paidSettlement - (float) $paidDp, 2);
                }

                abort_if($amount <= 0, 409, 'Tidak ada tagihan yang tersisa untuk jenis pembayaran ini.');

                $proofPath = $request->file('payment_proof')->store('payment-proofs');

                if ($proofPath === false) {
                    throw new RuntimeException('Bukti pembayaran gagal disimpan.');
                }

                return Payment::query()->create([
                    'rental_id' => $rental->id,
                    'payment_type' => $validated['payment_type'],
                    'payment_method' => $validated['payment_method'],
                    'amount' => $amount,
                    'payment_proof' => $proofPath,
                    'status' => 'pending',
                ]);
            });
        } catch (Throwable $exception) {
            if ($proofPath !== null) {
                Storage::disk('local')->delete($proofPath);
            }

            throw $exception;
        }

        return response()->json([
            'message' => 'Bukti pembayaran berhasil dikirim dan menunggu verifikasi.',
            'data' => $this->paymentData($payment),
        ], 201);
    }

    public function index(Request $request): JsonResponse
    {
        $this->ensureAdmin($request);

        $payments = Payment::query()
            ->with('rental')
            ->where('status', 'pending')
            ->latest()
            ->get();
        $users = User::query()
            ->whereKey($payments->pluck('rental.user_id')->unique())
            ->get()
            ->keyBy('id');

        $payments = $payments->map(function (Payment $payment) use ($users): array {
            $data = $this->paymentData($payment);
            $rental = $payment->rental;
            $user = $users->get($rental->user_id);
            abort_if($user === null, 404, 'Penyewa invoice tidak ditemukan.');

            $data['rental'] = [
                'id' => $rental->id,
                'booking_code' => $rental->booking_code,
                'grand_total' => $rental->grand_total,
                'user' => [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                ],
            ];

            return $data;
        });

        return response()->json(['data' => $payments]);
    }

    public function proof(Request $request, Payment $payment): StreamedResponse
    {
        $this->ensurePaymentAccess($request, $payment);
        abort_if(
            $payment->payment_proof === null || ! Storage::disk('local')->exists($payment->payment_proof),
            404,
        );

        return Storage::disk('local')->response(
            $payment->payment_proof,
            basename($payment->payment_proof),
            [],
            'inline',
        );
    }

    public function verify(Request $request, Payment $payment): JsonResponse
    {
        $this->ensureAdmin($request);

        $payment = DB::transaction(function () use ($request, $payment): Payment {
            $payment = Payment::query()->whereKey($payment->id)->lockForUpdate()->firstOrFail();
            abort_unless($payment->status === 'pending', 409, 'Pembayaran ini sudah diproses.');

            $payment->update([
                'status' => 'verified',
                'verified_by' => $request->user()->id,
                'rejection_reason' => null,
            ]);

            if ($payment->payment_type === 'dp') {
                $payment->rental()->update(['status' => 'approved']);
            }

            return $payment->refresh();
        });

        return response()->json([
            'message' => 'Pembayaran berhasil diverifikasi.',
            'data' => $this->paymentData($payment),
        ]);
    }

    public function reject(Request $request, Payment $payment): JsonResponse
    {
        $this->ensureAdmin($request);
        $validated = $request->validate([
            'reason' => ['required', 'string', 'max:1000'],
        ]);

        $payment = DB::transaction(function () use ($request, $payment, $validated): Payment {
            $payment = Payment::query()->whereKey($payment->id)->lockForUpdate()->firstOrFail();
            abort_unless($payment->status === 'pending', 409, 'Pembayaran ini sudah diproses.');

            $payment->update([
                'status' => 'rejected',
                'verified_by' => $request->user()->id,
                'rejection_reason' => $validated['reason'],
            ]);

            return $payment->refresh();
        });

        return response()->json([
            'message' => 'Bukti pembayaran ditolak.',
            'data' => $this->paymentData($payment),
        ]);
    }

    private function ensureAdmin(Request $request): void
    {
        abort_unless($request->user()->role === 'admin', 403, 'Aksi ini hanya dapat dilakukan oleh admin.');
    }

    private function ensurePaymentAccess(Request $request, Payment $payment): void
    {
        abort_unless(
            $request->user()->role === 'admin' || $payment->rental()->where('user_id', $request->user()->id)->exists(),
            404,
        );
    }

    private function paymentData(Payment $payment): array
    {
        return [
            'id' => $payment->id,
            'rental_id' => $payment->rental_id,
            'payment_type' => $payment->payment_type,
            'payment_method' => $payment->payment_method,
            'amount' => $payment->amount,
            'status' => $payment->status,
            'rejection_reason' => $payment->rejection_reason,
            'verified_by' => $payment->verified_by,
            'created_at' => $payment->created_at,
            'proof_url' => route('payments.proof', $payment),
        ];
    }
}
