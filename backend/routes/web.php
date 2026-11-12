<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('welcome');
});

/* Route penyajian berkas publik storage (bukti transfer, upload) tanpa ketergantungan symlink Windows dan kompatibel dengan Windows NTFS ACL */
Route::get('/storage/{path}', function ($path) {
    $filePath = storage_path('app/public/' . $path);
    if (!file_exists($filePath)) {
        abort(404, 'Berkas penyimpanan tidak ditemukan di server.');
    }

    $mime = @mime_content_type($filePath) ?: 'application/octet-stream';
    $size = filesize($filePath);

    return response()->stream(function () use ($filePath) {
        $stream = fopen($filePath, 'rb');
        if ($stream) {
            fpassthru($stream);
            fclose($stream);
        }
    }, 200, [
        'Content-Type' => $mime,
        'Content-Length' => $size,
        'Access-Control-Allow-Origin' => '*',
        'Access-Control-Allow-Methods' => 'GET, HEAD, OPTIONS',
        'Cache-Control' => 'public, max-age=86400',
    ]);
})->where('path', '.*')->withoutMiddleware('web');

