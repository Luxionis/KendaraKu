<?php

use App\Http\Controllers\CategoryController;
use App\Http\Controllers\VehicleController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

/*
 * =========================================================================
 * KENDARAKU API ROUTES
 * =========================================================================
 * Endpoint publik (tanpa autentikasi) untuk integrasi frontend-backend.
 * Autentikasi (Sanctum) akan ditambahkan pada fase berikutnya.
 * =========================================================================
 */

/* Endpoint publik: Kategori & Armada Kendaraan */
Route::get('/categories', [CategoryController::class, 'index']);
Route::get('/vehicles', [VehicleController::class, 'index']);
Route::get('/vehicles/{id}', [VehicleController::class, 'show']);

/* Endpoint terproteksi: User session (Sanctum) */
Route::get('/user', fn (Request $request) => $request->user())->middleware('auth:sanctum');
