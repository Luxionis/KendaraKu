<?php

use App\Http\Controllers\PaymentController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

Route::middleware('auth:sanctum')->group(function (): void {
    Route::post('/payments', [PaymentController::class, 'store']);
    Route::get('/payments/{payment}/proof', [PaymentController::class, 'proof'])->name('payments.proof');

    Route::prefix('admin')->group(function (): void {
        Route::get('/payments', [PaymentController::class, 'index']);
        Route::put('/payments/{payment}/verify', [PaymentController::class, 'verify']);
        Route::put('/payments/{payment}/reject', [PaymentController::class, 'reject']);
    });
});
