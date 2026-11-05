<?php

namespace App\Http\Controllers;

use App\Models\Rental;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

/*
 * RentalController
 * Menangani query dan manajemen transaksi sewa armada:
 * - GET /api/rentals : Riwayat dan status seluruh reservasi milik pelanggan login
 * - GET /api/rentals/{id} : Detail satu invoice sewa beserta log pembayaran & status unit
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
}

