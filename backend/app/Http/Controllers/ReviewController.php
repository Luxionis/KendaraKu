<?php

namespace App\Http\Controllers;

use App\Models\RentalItem;
use App\Models\Review;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/*
 * =============================================================================
 * REVIEW CONTROLLER — KENDARAKU BALI ATELIER
 * =============================================================================
 * Menangani pemberian rating bintang 1–5 dan ulasan testimoni pelanggan
 * per unit armada (rental_item_id) yang telah selesai disewa.
 * Sesuai matriks kontrak REST API di README.md (Section 8: POST /api/reviews).
 * =============================================================================
 */
class ReviewController extends Controller
{
    /**
     * Menyimpan ulasan dan rating bintang pelanggan untuk unit armada yang telah dikembalikan.
     * 
     * Fungsi: Memvalidasi dan mencatat rating bintang (1–5) serta ulasan teks ke tabel reviews.
     * Tujuan: Memfasilitasi evaluasi kualitas armada pasca-sewa sesuai kontrak Section 8 README.md.
     * Logika:
     *   1. Memvalidasi payload: rental_item_id, rating (1-5), dan komentar opsional.
     *   2. Memastikan rental_item ada dan milik customer yang sedang terotentikasi.
     *   3. Memverifikasi bahwa unit telah dikembalikan (status 'returned' atau rental 'completed').
     *   4. Memastikan unit armada pada transaksi tersebut belum pernah diulas (1 ulasan per unit sewa).
     *   5. Menyimpan ulasan ke tabel reviews dan mengembalikan respons 201 Created.
     * 
     * Endpoint : POST /api/reviews
     * Akses    : Auth (Sanctum) - Customer
     */
    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'rental_item_id' => 'required|exists:rental_items,id',
            'rating'         => 'required|integer|min:1|max:5',
            'comment'        => 'nullable|string|max:1000',
        ], [
            'rental_item_id.required' => 'Unit armada sewa wajib ditentukan.',
            'rental_item_id.exists'   => 'Unit armada sewa tidak valid atau tidak ditemukan.',
            'rating.required'         => 'Rating bintang 1–5 wajib dipilih.',
            'rating.integer'          => 'Nilai rating harus berupa angka bulat 1 sampai 5.',
            'rating.min'              => 'Rating minimal adalah 1 bintang.',
            'rating.max'              => 'Rating maksimal adalah 5 bintang.',
            'comment.max'             => 'Komentar ulasan maksimal 1.000 karakter.',
        ]);

        $item = RentalItem::with(['rental', 'vehicle'])->findOrFail($request->rental_item_id);
        $user = $request->user();

        // 1. Guard Kepemilikan: Hanya penyewa yang bersangkutan yang dapat memberi ulasan
        if ($item->rental->user_id !== $user->id) {
            return response()->json([
                'message' => 'Akses ditolak. Anda tidak memiliki otoritas memberikan ulasan untuk transaksi ini.',
            ], 403);
        }

        // 2. Guard Status Pengembalian: Unit wajib telah selesai digunakan (returned / completed)
        if ($item->status !== 'returned' && $item->rental->status !== 'completed') {
            return response()->json([
                'message' => 'Ulasan hanya dapat diberikan setelah unit kendaraan selesai digunakan dan diserahterimakan kembali.',
            ], 422);
        }

        // 3. Guard Ulasan Tunggal: Mencegah ulasan ganda pada rental_item_id yang sama
        if (Review::where('rental_item_id', $item->id)->exists()) {
            return response()->json([
                'message' => 'Anda telah memberikan ulasan untuk unit armada ini sebelumnya.',
            ], 422);
        }

        // 4. Catat ulasan baru ke database
        $review = Review::create([
            'rental_item_id' => $item->id,
            'user_id'        => $user->id,
            'vehicle_id'     => $item->vehicle_id,
            'rating'         => (int) $request->rating,
            'comment'        => $request->comment,
        ]);

        return response()->json([
            'message' => 'Terima kasih! Ulasan bintang dan testimoni pengalaman berkendara Anda berhasil diterbitkan.',
            'review'  => $review->load(['user:id,name', 'vehicle:id,name,license_plate']),
        ], 201);
    }
}
