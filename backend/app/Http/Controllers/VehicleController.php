<?php

namespace App\Http\Controllers;

use App\Models\Vehicle;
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
    /*
     * index()
     * Mengambil daftar kendaraan dengan filter opsional kategori & pencarian nama.
     * Endpoint : GET /api/vehicles
     * Query Params:
     *   - category (string, opsional) : slug kategori, misal "hypercar", "mpv"
     *   - search   (string, opsional) : kata kunci nama kendaraan (LIKE %keyword%)
     *   - all      (bool,   opsional) : jika "true", tampilkan semua status (termasuk rented & maintenance)
     *                                   default hanya menampilkan status "available"
     * Akses: Publik (tidak memerlukan autentikasi)
     */
    public function index(Request $request): JsonResponse
    {
        $query = Vehicle::with('category:id,name,slug');

        /* Filter berdasarkan slug kategori */
        if ($request->filled('category') && $request->category !== 'all') {
            $query->whereHas('category', fn ($q) => $q->where('slug', $request->category));
        }

        /* Filter pencarian berdasarkan nama kendaraan (case-insensitive) */
        if ($request->filled('search')) {
            $query->where('name', 'like', '%' . $request->search . '%');
        }

        /* Default: hanya tampilkan unit yang tersedia, kecuali parameter ?all=true */
        if ($request->get('all') !== 'true') {
            $query->where('status', 'available');
        }

        $vehicles = $query->orderBy('daily_rate')->get();

        return response()->json($vehicles);
    }

    /*
     * show()
     * Mengambil detail satu unit kendaraan berdasarkan ID.
     * Endpoint : GET /api/vehicles/{id}
     * Akses: Publik (tidak memerlukan autentikasi)
     */
    public function show(int $id): JsonResponse
    {
        $vehicle = Vehicle::with('category:id,name,slug')->findOrFail($id);
        return response()->json($vehicle);
    }
}

