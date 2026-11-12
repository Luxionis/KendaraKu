<?php

use App\Http\Controllers\AdminController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\CategoryController;
use App\Http\Controllers\RentalController;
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
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

/* 2. Endpoint Publik Kategori & Armada Kendaraan */
Route::get('/categories', [CategoryController::class, 'index']);
Route::get('/vehicles', [VehicleController::class, 'index']);
Route::get('/vehicles/{id}', [VehicleController::class, 'show']);

/* 3. Endpoint Terproteksi (Laravel Sanctum) */
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/user', fn (Request $request) => $request->user());

    /* Transaksi & Riwayat Reservasi Rental Milik Pengguna */
    Route::get('/rentals', [RentalController::class, 'index']);
    Route::post('/rentals', [RentalController::class, 'store']);
    Route::get('/rentals/{id}', [RentalController::class, 'show']);
    Route::post('/rentals/{id}/reupload-payment', [RentalController::class, 'reuploadPayment']);
    Route::put('/rentals/{id}/cancel', [RentalController::class, 'cancel']);

    /* 4. Modul Operasional Pengelola (Administrator) */
    Route::prefix('admin')->group(function () {
        Route::get('/stats', [AdminController::class, 'getStats']);
        Route::get('/analytics', [AdminController::class, 'getAnalytics']);
        Route::get('/payments', [AdminController::class, 'getPayments']);
        Route::put('/payments/{id}/verify', [AdminController::class, 'verifyPayment']);
        Route::put('/payments/{id}/reject', [AdminController::class, 'rejectPayment']);
        Route::get('/rentals', [AdminController::class, 'getRentals']);
        Route::put('/rentals/{id}/handover', [AdminController::class, 'handoverRental']);
        Route::post('/returns', [AdminController::class, 'processReturn']);
        Route::get('/returns', [AdminController::class, 'getReturns']);
        Route::post('/vehicles', [AdminController::class, 'storeVehicle']);
        Route::put('/vehicles/{id}', [AdminController::class, 'updateVehicle']);
        Route::delete('/vehicles/{id}', [AdminController::class, 'deleteVehicle']);
    });
});
