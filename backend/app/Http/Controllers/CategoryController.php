<?php

namespace App\Http\Controllers;

use App\Models\Category;
use Illuminate\Http\JsonResponse;

/*
 * CategoryController
 * Menangani endpoint publik untuk membaca daftar kategori kendaraan.
 * Digunakan oleh frontend untuk mengisi tab filter di halaman katalog armada.
 */
class CategoryController extends Controller
{
    /*
     * index()
     * Mengambil seluruh daftar kategori kendaraan beserta jumlah unit available-nya.
     * Endpoint: GET /api/categories
     * Akses: Publik (tidak memerlukan autentikasi)
     */
    public function index(): JsonResponse
    {
        $categories = Category::withCount([
            'vehicles as vehicles_count',
            'vehicles as available_count' => fn ($q) => $q->where('status', 'available'),
        ])->orderBy('name')->get();

        return response()->json($categories);
    }
}

