<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     * Membuat tabel handovers untuk mencatat Berita Acara Serah Terima (BAST) fisik armada:
     * - Odometer awal (KM Awal)
     * - Level bahan bakar awal (Fuel Level)
     * - Checklist fisik (STNK asli, kunci cadangan, toolkit cadangan)
     * - Lokasi serah terima fisik & petugas dispatch atelier
     * - Catatan kondisi fisik bodi & foto dokumentasi serah terima
     */
    public function up(): void
    {
        Schema::create('handovers', function (Blueprint $table) {
            $table->id();
            $table->foreignId('rental_item_id')->constrained()->cascadeOnDelete();
            $table->foreignId('officer_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('officer_name'); // Nama staf / petugas dispatch atelier
            $table->dateTime('handover_date'); // Tanggal & jam serah terima fisik
            $table->string('handover_location'); // Garasi Atelier Tuban, Bandara Ngurah Rai, Villa/Hotel
            $table->unsignedInteger('initial_mileage'); // Angka odometer saat kunci diserahkan (KM)
            $table->enum('initial_fuel_level', ['25%', '50%', '75%', '100%'])->default('100%'); // Level BBM awal
            $table->boolean('stnk_verified')->default(true); // Bukti fisik STNK diserahkan
            $table->boolean('spare_key_included')->default(false); // Kunci cadangan diserahkan
            $table->boolean('tools_included')->default(true); // Toolkit / dongkrak / ban serep aman
            $table->text('condition_notes')->nullable(); // Catatan kondisi fisik bodi awal / baret
            $table->string('handover_photo_path')->nullable(); // Foto serah terima unit / bukti odometer
            $table->string('recipient_name')->nullable(); // Nama orang yang menerima kunci di lokasi
            $table->string('recipient_phone')->nullable(); // Nomor kontak telepon penerima
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('handovers');
    }
};
