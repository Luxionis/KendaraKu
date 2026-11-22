<?php

namespace App\Http\Controllers;

use App\Models\Payment;
use App\Models\Rental;
use App\Models\RentalAddon;
use App\Models\RentalItem;
use App\Models\Vehicle;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

/*
 * RentalController
 * Menangani query dan manajemen transaksi sewa armada:
 * - GET /api/rentals : Riwayat dan status seluruh reservasi milik pelanggan login
 * - GET /api/rentals/{id} : Detail satu invoice sewa beserta log pembayaran & status unit
 * - POST /api/rentals : Checkout transaksi reservasi multi-armada baru beserta bukti transfer DP 30%
 * - POST /api/rentals/{id}/reupload-payment : Unggah ulang berkas bukti transfer DP jika ditolak admin
 * - PUT /api/rentals/{id}/cancel : Batalkan sewa jika status masih pending
 */
class RentalController extends Controller
{
    /**
     * Mengambil daftar riwayat reservasi rental milik pelanggan yang sedang login.
     * Endpoint: GET /api/rentals
     * Akses: Auth (Sanctum)
     */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();

        $rentals = Rental::where('user_id', $user->id)
            ->with([
                'items.vehicle.category',
                'items.addons',
                'items.review',
                'items.returnRecord',
                'payments',
            ])
            ->latest()
            ->get();

        return response()->json($rentals);
    }

    /**
     * Mengambil rincian spesifik satu transaksi rental berdasarkan ID.
     * Endpoint: GET /api/rentals/{id}
     * Akses: Auth (Sanctum)
     */
    public function show(Request $request, int $id): JsonResponse
    {
        $user = $request->user();

        $rental = Rental::where('user_id', $user->id)
            ->where('id', $id)
            ->with([
                'items.vehicle.category',
                'items.addons',
                'items.review',
                'items.returnRecord',
                'payments',
            ])
            ->first();

        if (!$rental) {
            return response()->json([
                'message' => 'Transaksi reservasi tidak ditemukan atau Anda tidak memiliki akses.',
            ], 404);
        }

        return response()->json($rental);
    }

    /**
     * Membuat transaksi reservasi sewa multi-armada baru beserta pembayaran DP 30%.
     * Endpoint: POST /api/rentals
     * Akses: Auth (Sanctum)
     */
    public function store(Request $request): JsonResponse // FungsiMembuat reservasi rental baru
    {
        $user = $request->user();

        // Normalisasi Direct Booking Payload (Single-Vehicle In-Dashboard Booking)
        // Jika request dikirim dengan flat fields (vehicle_id, start_date, end_date),
        // otomatis konversi ke struktur seragam array items.
        if ($request->has('vehicle_id') && !$request->has('items')) {
            $itemsData = [[
                'vehicle_id' => $request->input('vehicle_id'),
                'start_date' => $request->input('start_date'),
                'end_date'   => $request->input('end_date'),
                'addons'     => $request->input('addons', []),
            ]];
        } else {
            // Parse items jika dikirim dalam bentuk serialized string JSON via FormData
            $itemsData = $request->input('items');
            if (is_string($itemsData)) {
                $decoded = json_decode($itemsData, true);
                if (is_array($decoded)) {
                    $itemsData = $decoded;
                }
            }
        }

        $request->merge(['items' => $itemsData]);

        $request->validate([
            'items' => 'required|array|min:1',
            'items.*.vehicle_id' => 'required|exists:vehicles,id',
            'items.*.start_date' => 'required|date',
            'items.*.end_date' => 'required|date|after_or_equal:items.*.start_date',
            'items.*.addons' => 'nullable|array',
            'payment_method' => 'required|string',
            'payment_proof' => 'required|file|mimes:jpeg,png,jpg,pdf|max:5120',
            'notes' => 'nullable|string|max:500',
        ], [
            'payment_proof.required' => 'Bukti transfer pembayaran (struk) wajib diunggah.',
            'payment_proof.file' => 'Berkas bukti transfer harus berupa file dokumen atau gambar yang sah.',
            'payment_proof.mimes' => 'Format berkas bukti transfer harus berupa JPG, PNG, atau PDF.',
            'payment_proof.max' => 'Ukuran berkas bukti transfer maksimal 5 MB.',
        ]);

        // Validasi Pencegahan Bentrok Jadwal Sewa (Anti-Overlapping Check)
        // Memastikan tidak ada unit armada yang disewa pada rentang tanggal yang saling bertabrakan
        foreach ($itemsData as $checkItem) {
            $vId = $checkItem['vehicle_id'];
            $sDate = Carbon::parse($checkItem['start_date'])->format('Y-m-d');
            $eDate = Carbon::parse($checkItem['end_date'])->format('Y-m-d');

            $overlap = RentalItem::where('vehicle_id', $vId)
                ->whereHas('rental', function ($q) {
                    $q->whereIn('status', ['pending', 'approved', 'active']);
                })
                ->where(function ($q) use ($sDate, $eDate) {
                    $q->where('start_date', '<=', $eDate)
                      ->where('end_date', '>=', $sDate);
                })
                ->exists();

            if ($overlap) {
                $veh = Vehicle::find($vId);
                $vehName = $veh ? "{$veh->name} ({$veh->license_plate})" : "Unit #{$vId}";
                return response()->json([
                    'message' => "Armada {$vehName} telah dipesan oleh pelanggan lain pada rentang tanggal tersebut. Silakan pilih rentang tanggal lain.",
                ], 422);
            }
        }

        // Simpan berkas bukti transfer ke direktori storage/app/public/payments
        $proofPath = $request->file('payment_proof')->store('payments', 'public');
        $proofUrl = '/storage/' . $proofPath;

        // Pemetaan kanal pembayaran ke enum database ['transfer', 'qris', 'cash']
        $rawMethod = strtolower($request->input('payment_method', 'transfer'));
        $dbMethod = in_array($rawMethod, ['bca', 'bni', 'transfer']) ? 'transfer' : ($rawMethod === 'qris' ? 'qris' : 'transfer');
        $bankChannel = strtoupper($rawMethod);

        $createdRental = DB::transaction(function () use ($user, $request, $itemsData, $proofUrl, $dbMethod, $bankChannel) {
            $grandTotal = 0;
            $processedItems = [];

            foreach ($itemsData as $rawItem) {
                $vehicle = Vehicle::lockForUpdate()->findOrFail($rawItem['vehicle_id']);

                $startDate = Carbon::parse($rawItem['start_date'])->startOfDay();
                $endDate = Carbon::parse($rawItem['end_date'])->startOfDay();
                $days = max(1, $startDate->diffInDays($endDate));

                // Kalkulasi tarif dasar
                $basePrice = (float) $vehicle->daily_rate * $days;

                // Skema Diskon Durasi Bertingkat: >=7 hari (20%), >=3 hari (10%)
                $discount = 0;
                if ($days >= 7) {
                    $discount = $basePrice * 0.20;
                } elseif ($days >= 3) {
                    $discount = $basePrice * 0.10;
                }

                $vehicleSubtotal = max(0, $basePrice - $discount);

                // Kalkulasi Layanan Tambahan (Add-ons)
                $addonsList = [];
                $addonsTotal = 0;
                if (!empty($rawItem['addons']) && is_array($rawItem['addons'])) {
                    foreach ($rawItem['addons'] as $addon) {
                        $addonName = $addon['name'] ?? $addon['title'] ?? 'Layanan Tambahan';
                        $dailyPrice = isset($addon['pricePerDay']) ? (float)$addon['pricePerDay'] : (isset($addon['price']) ? (float)$addon['price'] : 0);
                        $addonCost = $dailyPrice * $days;
                        $addonsTotal += $addonCost;

                        $addonsList[] = [
                            'name' => $addonName,
                            'price' => $addonCost,
                        ];
                    }
                }

                $itemSubtotal = $vehicleSubtotal + $addonsTotal;
                $grandTotal += $itemSubtotal;

                $processedItems[] = [
                    'vehicle_id' => $vehicle->id,
                    'start_date' => $startDate->format('Y-m-d'),
                    'end_date'   => $endDate->format('Y-m-d'),
                    'total_days' => $days,
                    'subtotal'   => $itemSubtotal,
                    'addons'     => $addonsList,
                ];
            }

            // Generate Kode Booking unik: format KK-YYYYMMDD-XXXX
            do {
                $candidateCode = 'KK-' . date('Ymd') . '-' . str_pad((string) mt_rand(1000, 9999), 4, '0', STR_PAD_LEFT);
            } while (Rental::where('booking_code', $candidateCode)->exists());

            $combinedNotes = "Kanal Bayar: {$bankChannel}";
            if ($request->filled('notes')) {
                $combinedNotes .= ' | ' . $request->input('notes');
            }

            // 1. Simpan Header Rental
            $rental = Rental::create([
                'booking_code' => $candidateCode,
                'user_id'      => $user->id,
                'grand_total'  => $grandTotal,
                'status'       => 'pending',
                'notes'        => $combinedNotes,
            ]);

            // 2. Simpan Item Unit Rental dan Add-ons
            foreach ($processedItems as $itemInfo) {
                $rentalItem = RentalItem::create([
                    'rental_id'  => $rental->id,
                    'vehicle_id' => $itemInfo['vehicle_id'],
                    'start_date' => $itemInfo['start_date'],
                    'end_date'   => $itemInfo['end_date'],
                    'total_days' => $itemInfo['total_days'],
                    'subtotal'   => $itemInfo['subtotal'],
                    'status'     => 'pending',
                ]);

                foreach ($itemInfo['addons'] as $addonInfo) {
                    RentalAddon::create([
                        'rental_item_id' => $rentalItem->id,
                        'addon_name'     => $addonInfo['name'],
                        'price'          => $addonInfo['price'],
                    ]);
                }
            }

            // 3. Simpan Pembayaran Down Payment (DP 30% Wajib)
            $dpAmount = round($grandTotal * 0.30);
            Payment::create([
                'rental_id'      => $rental->id,
                'payment_type'   => 'dp',
                'payment_method' => $dbMethod,
                'amount'         => $dpAmount,
                'payment_proof'  => $proofUrl,
                'status'         => 'pending',
                'verified_by'    => null,
            ]);

            return $rental;
        });

        return response()->json([ // Mengembalikan respons JSON dengan status 201 Created
            'message' => 'Reservasi sewa berhasil dibuat. Berkas bukti transfer DP 30% sedang ditinjau admin.',
            'rental' => $createdRental->load(['items.vehicle.category', 'items.addons', 'payments']),
        ], 201); 
    } 

    /**
     * Mengunggah ulang bukti transfer pembayaran DP setelah ditolak oleh admin.
     * Endpoint: POST /api/rentals/{id}/reupload-payment
     * Akses: Auth (Sanctum)
     */
    public function reuploadPayment(Request $request, int $id): JsonResponse
    {
        $user = $request->user();

        $rental = Rental::where('user_id', $user->id)
            ->where('id', $id)
            ->first();

        if (!$rental) {
            return response()->json([
                'message' => 'Transaksi reservasi tidak ditemukan atau Anda tidak memiliki akses.',
            ], 404);
        }

        $request->validate([
            'payment_proof' => 'required|file|mimes:jpeg,png,jpg,pdf|max:5120',
        ], [
            'payment_proof.required' => 'Berkas bukti transfer perbaikan wajib dilampirkan.',
            'payment_proof.file' => 'Berkas bukti transfer harus berupa file dokumen atau gambar yang sah.',
            'payment_proof.mimes' => 'Format berkas bukti transfer harus berupa JPG, PNG, atau PDF.',
            'payment_proof.max' => 'Ukuran berkas bukti transfer maksimal 5 MB.',
        ]);

        $proofPath = $request->file('payment_proof')->store('payments', 'public');
        $proofUrl = '/storage/' . $proofPath;

        DB::transaction(function () use ($rental, $proofUrl) {
            // Temukan transaksi pembayaran DP terkait
            $payment = Payment::where('rental_id', $rental->id)
                ->where('payment_type', 'dp')
                ->latest()
                ->first();

            if ($payment) {
                $payment->update([
                    'payment_proof' => $proofUrl,
                    'status'        => 'pending',
                    'verified_by'   => null,
                ]);
            } else {
                Payment::create([
                    'rental_id'      => $rental->id,
                    'payment_type'   => 'dp',
                    'payment_method' => 'transfer',
                    'amount'         => round($rental->grand_total * 0.30),
                    'payment_proof'  => $proofUrl,
                    'status'         => 'pending',
                ]);
            }

            // Perbarui catatan reservasi dengan stempel waktu pengunggahan ulang
            $timestamp = Carbon::now()->format('d/m/Y H:i');
            $existingNotes = $rental->notes ? $rental->notes . ' | ' : '';
            $rental->update([
                'notes' => $existingNotes . "[Bukti bayar diunggah ulang pada {$timestamp}]",
                'status' => 'pending',
            ]);
        });

        return response()->json([
            'message' => 'Bukti pembayaran berhasil diunggah ulang. Antrean masuk kembali ke verifikasi admin.',
            'rental' => $rental->fresh(['items.vehicle.category', 'items.addons', 'payments']),
        ]);
    }

    /**
     * Membatalkan transaksi reservasi sewa milik pelanggan (hanya jika berstatus 'pending').
     * Endpoint: PUT /api/rentals/{id}/cancel
     * Akses: Auth (Sanctum)
     */
    public function cancel(Request $request, int $id): JsonResponse
    {
        $user = $request->user();

        $rental = Rental::where('user_id', $user->id)
            ->where('id', $id)
            ->first();

        if (!$rental) {
            return response()->json([
                'message' => 'Transaksi reservasi tidak ditemukan atau Anda tidak memiliki akses.',
            ], 404);
        }

        if ($rental->status !== 'pending') {
            return response()->json([
                'message' => 'Hanya reservasi yang berstatus menunggu verifikasi (pending) yang dapat dibatalkan.',
            ], 422);
        }

        DB::transaction(function () use ($rental) {
            $rental->update(['status' => 'cancelled']);
        });

        return response()->json([
            'message' => 'Reservasi #' . $rental->booking_code . ' berhasil dibatalkan.',
            'rental' => $rental,
        ]);
    }

    /**
     * Mengunggah bukti pembayaran pelunasan sisa tagihan (70%) atau pembayaran denda fisik.
     * 
     * Fungsi: Memvalidasi dan menyimpan mutasi pembayaran tipe 'settlement' (pelunasan) atau 'fine' (denda).
     * Tujuan: Memenuhi kontrak API Section 8 README.md: POST /api/payments.
     * Logika:
     *   1. Validasi input: rental_id, payment_type ('settlement' atau 'fine'), payment_method, amount, dan berkas payment_proof.
     *   2. Memastikan reservasi rental milik customer yang sedang login.
     *   3. Aturan Pelunasan (settlement): WAJIB diunggah saat atau sebelum armada diserahterimakan (status 'approved' atau 'active').
     *   4. Aturan Denda (fine): Memverifikasi bahwa transaksi memiliki catatan denda keterlambatan/kerusakan di tabel returns.
     *   5. Simpan file bukti transfer ke storage/app/public/payments.
     *   6. Buat record di tabel payments dengan status 'pending' untuk diverifikasi administrator.
     * 
     * Endpoint : POST /api/payments
     * Akses    : Auth (Sanctum) - Customer
     */
    public function storePayment(Request $request): JsonResponse
    {
        $user = $request->user();

        $request->validate([
            'rental_id'      => 'required|exists:rentals,id',
            'payment_type'   => 'required|in:settlement,fine',
            'payment_method' => 'required|string',
            'amount'         => 'required|numeric|min:1000',
            'payment_proof'  => 'required|file|mimes:jpeg,png,jpg,pdf|max:5120',
        ], [
            'rental_id.required'      => 'Nomor transaksi rental wajib ditentukan.',
            'payment_type.required'   => 'Tipe mutasi pembayaran (pelunasan atau denda) wajib dipilih.',
            'payment_type.in'         => 'Tipe pembayaran harus bernilai settlement atau fine.',
            'payment_method.required' => 'Metode transfer perbankan/QRIS wajib dipilih.',
            'amount.required'         => 'Nominal pembayaran wajib disertakan.',
            'amount.min'              => 'Nominal pembayaran minimal Rp 1.000.',
            'payment_proof.required'  => 'Berkas fisik bukti struk transfer wajib diunggah.',
            'payment_proof.file'      => 'Berkas bukti bayar harus berupa dokumen atau gambar yang sah.',
            'payment_proof.mimes'     => 'Format bukti bayar harus berupa JPG, PNG, atau PDF.',
            'payment_proof.max'       => 'Ukuran bukti transfer maksimal 5 MB.',
        ]);

        $rental = Rental::where('user_id', $user->id)
            ->with(['payments', 'items.returnRecord'])
            ->findOrFail($request->rental_id);

        // Guard Status Transaksi untuk Pelunasan (Settlement)
        if ($request->payment_type === 'settlement') {
            if ($rental->status === 'pending') {
                return response()->json([
                    'message' => 'Pelunasan sisa sewa hanya dapat dilakukan setelah bukti DP 30% diverifikasi resmi oleh admin (Status Approved).',
                ], 422);
            }
            if ($rental->status === 'cancelled') {
                return response()->json([
                    'message' => 'Transaksi telah dibatalkan, pembayaran pelunasan tidak dapat diproses.',
                ], 422);
            }
        }

        // Guard Status Transaksi untuk Denda (Fine)
        if ($request->payment_type === 'fine') {
            $hasFine = $rental->items->contains(function ($item) {
                return $item->returnRecord && (float) $item->returnRecord->fine_amount > 0;
            });

            if (!$hasFine) {
                return response()->json([
                    'message' => 'Transaksi ini tidak memiliki catatan denda keterlambatan atau kerusakan armada.',
                ], 422);
            }
        }

        $proofPath = $request->file('payment_proof')->store('payments', 'public');
        $proofUrl = '/storage/' . $proofPath;

        $rawMethod = strtolower($request->payment_method);
        $dbMethod = in_array($rawMethod, ['bca', 'bni', 'mandiri', 'transfer']) ? 'transfer' : ($rawMethod === 'qris' ? 'qris' : 'transfer');
        $typeLabel = $request->payment_type === 'settlement' ? 'Pelunasan 70%' : 'Denda Pengembalian';

        $payment = DB::transaction(function () use ($rental, $request, $proofUrl, $dbMethod, $typeLabel) {
            $createdPayment = Payment::create([
                'rental_id'      => $rental->id,
                'payment_type'   => $request->payment_type,
                'payment_method' => $dbMethod,
                'amount'         => (float) $request->amount,
                'payment_proof'  => $proofUrl,
                'status'         => 'pending',
                'verified_by'    => null,
            ]);

            $timestamp = Carbon::now()->format('d/m/Y H:i');
            $existingNotes = $rental->notes ? $rental->notes . ' | ' : '';
            $rental->update([
                'notes' => $existingNotes . "[Bukti {$typeLabel} disubmit pada {$timestamp}]",
            ]);

            return $createdPayment;
        });

        return response()->json([
            'message' => "Bukti transfer {$typeLabel} berhasil diunggah. Menunggu verifikasi admin.",
            'payment' => $payment,
            'rental'  => $rental->fresh(['items.vehicle.category', 'items.addons', 'items.review', 'items.returnRecord', 'payments']),
        ], 201);
    }
}
