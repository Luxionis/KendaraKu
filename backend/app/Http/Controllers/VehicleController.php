<?php

namespace App\Http\Controllers;

use App\Models\Vehicle;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/*
 * VehicleController
 * Menangani endpoint publik untuk membaca daftar armada kendaraan.
 * Mendukung filter berdasarkan kategori (slug) dan pencarian nama kendaraan.
 * Digunakan oleh frontend untuk katalog armada dan halaman detail unit.
 */
class VehicleController extends Controller
{
    /* Function index:
     * Mengambil daftar kendaraan dengan filter opsional kategori, pencarian nama,
     * serta validasi ketersediaan rentang tanggal (anti-overlapping check).
     * Menerapkan aturan bisnis: durasi sewa > 7 hari mewajibkan autentikasi akun (Sanctum).
     * Endpoint : GET /api/vehicles
     * Query Params:
     *   - category   (string, opsional) : slug kategori, misal "hypercar", "mpv"
     *   - search     (string, opsional) : kata kunci nama kendaraan
     *   - start_date (date, opsional)   : tanggal awal sewa (format: YYYY-MM-DD)
     *   - end_date   (date, opsional)   : tanggal akhir sewa (format: YYYY-MM-DD)
     *   - all        (bool, opsional)   : jika "true", abaikan status available
     * Akses: Publik (dengan pembatasan durasi > 7 hari untuk visitor)
     */
    public function index(Request $request): JsonResponse // Fungsi untuk mengambil daftar kendaraan dengan filter opsional dan validasi ketersediaan
    {
        $query = Vehicle::with('category:id,name,slug,description')
            ->withAvg('reviews', 'rating')
            ->withCount('reviews');

        /* Filter berdasarkan slug kategori */
        if ($request->filled('category') && $request->category !== 'all') {
            $query->whereHas('category', fn ($q) => $q->where('slug', $request->category));
        }

        /* Filter pencarian berdasarkan nama kendaraan (case-insensitive) */
        if ($request->filled('search')) {
            $query->where('name', 'like', '%' . $request->search . '%');
        }

        /* Pengecekan Ketersediaan Tanggal & Batasan Durasi Sewa (> 7 Hari) */
        if ($request->filled('start_date') && $request->filled('end_date')) {
            $startDate = Carbon::parse($request->start_date)->startOfDay();
            $endDate = Carbon::parse($request->end_date)->startOfDay();

            if ($endDate->lt($startDate)) {
                return response()->json([
                    'message' => 'Tanggal pengembalian tidak boleh mendahului tanggal pengambilan unit.'
                ], 422);
            }

            /* Perhitungan durasi sewa (minimal 1 hari sewa) */
            $durationDays = max(1, $startDate->diffInDays($endDate));

            /* Rule Gated Duration: Visitor (belum terotentikasi Sanctum) dibatasi maksimal 7 hari */
            $user = $request->user('sanctum');
            if ($durationDays > 7 && !$user) {
                return response()->json([
                    'message' => 'Pencarian ketersediaan unit untuk durasi lebih dari 7 hari memerlukan akun terdaftar. Silakan masuk atau buat akun KendaraKu.',
                    'require_auth' => true,
                    'duration_days' => $durationDays
                ], 403);
            }

            /* Filter Anti-Overlapping: Kecualikan unit yang bertabrakan jadwal di rental_items
             * Formula interseksi interval matematis: (item.start_date <= request.end_date) AND (item.end_date >= request.start_date)
             */
            $query->whereDoesntHave('rentalItems', function ($q) use ($startDate, $endDate) {
                $q->whereNotIn('status', ['cancelled', 'returned'])
                  ->whereHas('rental', fn ($rq) => $rq->whereNotIn('status', ['cancelled']))
                  ->where('start_date', '<=', $endDate->toDateString())
                  ->where('end_date', '>=', $startDate->toDateString());
            });
        }

        /* Default: hanya tampilkan unit yang tersedia, kecuali parameter ?all=true */
        if ($request->get('all') !== 'true') {
            $query->where('status', 'available');
        }

        /* Dukungan parameter pembatasan jumlah data (limit & offset) */
        if ($request->filled('limit') && is_numeric($request->limit)) {
            $query->limit((int) $request->limit);
            if ($request->filled('offset') && is_numeric($request->offset)) {
                $query->offset((int) $request->offset);
            }
        }

        $vehicles = $query->orderBy('daily_rate')->get();

        return response()->json($vehicles); // Mengembalikan respons JSON berisi daftar kendaraan yang sesuai filter dan ketersediaan
    }

    /*
     * show()
     * Mengambil detail satu unit kendaraan berdasarkan ID beserta ulasan bintang pelanggan.
     * Endpoint : GET /api/vehicles/{id}
     * Akses: Publik (tidak memerlukan autentikasi)
     */
    public function show(int $id): JsonResponse
    {
        $vehicle = Vehicle::with([
            'category:id,name,slug,description',
            'reviews' => fn ($q) => $q->with('user:id,name')->latest()->limit(15),
        ])
        ->withAvg('reviews', 'rating')
        ->withCount('reviews')
        ->findOrFail($id);

        return response()->json($vehicle);
    }

    /*
     * bookedDates()
     * Mengambil daftar rentang tanggal sewa aktif/terjadwal untuk unit kendaraan tertentu.
     * Digunakan oleh antarmuka frontend (kalender/datepicker) untuk memblokir tanggal bentrok.
     * Endpoint : GET /api/vehicles/{id}/booked-dates
     * Akses: Publik (tidak memerlukan autentikasi)
     */
    public function bookedDates(int $id): JsonResponse
    {
        $vehicle = Vehicle::findOrFail($id);

        $bookedRanges = $vehicle->rentalItems()
            ->whereNotIn('status', ['cancelled', 'returned'])
            ->whereHas('rental', fn ($rq) => $rq->whereNotIn('status', ['cancelled']))
            ->select('start_date', 'end_date')
            ->orderBy('start_date')
            ->get()
            ->map(fn ($item) => [
                'start_date' => Carbon::parse($item->start_date)->format('Y-m-d'),
                'end_date'   => Carbon::parse($item->end_date)->format('Y-m-d'),
            ]);

        return response()->json([
            'vehicle_id'   => $vehicle->id,
            'vehicle_name' => $vehicle->name,
            'booked_dates' => $bookedRanges,
        ]);
    }
}

