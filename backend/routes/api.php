<?php

use App\Http\Controllers\AdminController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\CategoryController;
use App\Http\Controllers\CustomerProfileController;
use App\Http\Controllers\RentalController;
use App\Http\Controllers\ReviewController;
use App\Http\Controllers\VehicleController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

/*
 * =========================================================================
 * KENDARAKU API ROUTES
 * =========================================================================
 * REST API untuk platform penyewaan kendaraan mewah KendaraKu Bali Atelier.
 * Sesuai matriks kontrak REST API di README.md (Section 8).
 * =========================================================================
 */

/* 1. Endpoint Publik Autentikasi */
Route::post('/register', [AuthController::class, 'register']); // Mendaftarkan pengguna baru dan mendapatkan token autentikasi
Route::post('/login', [AuthController::class, 'login']); // Mendapatkan token autentikasi untuk pengguna yang sudah terdaftar

/* 2. Endpoint Publik Kategori & Armada Kendaraan */
Route::get('/categories', [CategoryController::class, 'index']); // Mendapatkan daftar kategori kendaraan
Route::get('/vehicles', [VehicleController::class, 'index']); // Mendapatkan daftar kendaraan
Route::get('/vehicles/{id}', [VehicleController::class, 'show']); // Mendapatkan detail kendaraan tertentu
Route::get('/vehicles/{id}/booked-dates', [VehicleController::class, 'bookedDates']); // Rentang tanggal unit terbooking untuk kalender/datepicker

/* 2.1 Endpoint Publik Penyajian Berkas Storage via Prefix /api/storage/ */
Route::get('/storage/{path}', function (string $path) {
    $filePath = storage_path('app/public/' . ltrim($path, '/'));
    if (!file_exists($filePath)) {
        abort(404, 'Berkas penyimpanan tidak ditemukan di server.');
    }

    return response()->file($filePath, [
        'Access-Control-Allow-Origin' => '*',
        'Access-Control-Allow-Methods' => 'GET, HEAD, OPTIONS',
        'Cache-Control' => 'public, max-age=86400',
    ]);
})->where('path', '.*');

/* 3. Endpoint Terproteksi (Laravel Sanctum) */
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/me', [AuthController::class, 'me']); // Mendapatkan informasi pengguna yang sedang login
    Route::post('/logout', [AuthController::class, 'logout']); // Logout pengguna yang sedang login
    Route::get('/user', fn (Request $request) => $request->user()); // Mendapatkan informasi pengguna yang sedang login

    /* Transaksi & Riwayat Reservasi Rental Milik Pengguna */
    Route::get('/rentals', [RentalController::class, 'index']); // Mendapatkan daftar reservasi rental milik pengguna
    Route::post('/rentals', [RentalController::class, 'store']); // Membuat reservasi rental baru
    Route::get('/rentals/{id}', [RentalController::class, 'show']); // Mendapatkan detail reservasi rental tertentu milik pengguna
    Route::post('/rentals/{id}/reupload-payment', [RentalController::class, 'reuploadPayment']); // Mengunggah ulang bukti pembayaran untuk reservasi rental tertentu milik pengguna
    Route::put('/rentals/{id}/cancel', [RentalController::class, 'cancel']); // Membatalkan reservasi rental tertentu milik pengguna
    Route::post('/payments', [RentalController::class, 'storePayment']); // Submit bukti transfer pelunasan 70% atau denda sewa
    Route::post('/reviews', [ReviewController::class, 'store']); // Kirim rating 1–5 & testimoni per rental_item_id yang selesai sewa

    /* 4. Modul Profil Pelanggan & Lisensi Driver (Zero-Trust KYC & One-Time Setup) */
    Route::prefix('profile')->group(function () {
        Route::get('/', [CustomerProfileController::class, 'show']); // Mengambil dossier profil pelanggan & status kelengkapan sewa
        Route::put('/', [CustomerProfileController::class, 'update']); // Memperbarui nama, telepon, email, & password aman
        Route::post('/upload-ktp', [CustomerProfileController::class, 'uploadKtp']); // Mengajukan ulang e-KTP (terkunci jika verified)
        Route::post('/upload-license', [CustomerProfileController::class, 'uploadLicense']); // Perekaman one-time SIM A atau SIM C
    });

    /* 5. Modul Operasional Pengelola (Administrator) */
    Route::prefix('admin')->group(function () {
        Route::get('/stats', [AdminController::class, 'getStats']);
        Route::get('/analytics', [AdminController::class, 'getAnalytics']);
        /* Kurasi Anggota & Verifikasi Dokumen KYC Pelanggan (TASK-A03) */
        Route::get('/members', [AdminController::class, 'getMembers']);
        Route::put('/members/{id}/verify', [AdminController::class, 'verifyMember']);
        Route::put('/members/{id}/reject', [AdminController::class, 'rejectMember']);

        Route::get('/payments', [AdminController::class, 'getPayments']);
        Route::put('/payments/{id}/verify', [AdminController::class, 'verifyPayment']);
        Route::put('/payments/{id}/reject', [AdminController::class, 'rejectPayment']);
        Route::get('/rentals', [AdminController::class, 'getRentals']);
        Route::match(['put', 'post'], '/rentals/{id}/handover', [AdminController::class, 'handoverRental']);
        Route::get('/rentals/{id}/bast', [AdminController::class, 'getBast']);
        Route::post('/returns', [AdminController::class, 'processReturn']);
        Route::get('/returns', [AdminController::class, 'getReturns']);
        Route::post('/vehicles', [AdminController::class, 'storeVehicle']);
        Route::put('/vehicles/{id}', [AdminController::class, 'updateVehicle']);
        Route::delete('/vehicles/{id}', [AdminController::class, 'deleteVehicle']);
    });
});
