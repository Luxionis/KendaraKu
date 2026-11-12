<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('vehicles', function (Blueprint $table) {
            $table->id();
            $table->foreignId('category_id')->constrained()->cascadeOnDelete();
            $table->string('name');
            $table->string('license_plate')->unique();
            $table->decimal('daily_rate', 12, 2);
            $table->enum('status', ['available', 'rented', 'maintenance'])->default('available');
            $table->string('image_url')->nullable();
            $table->timestamps();
        }); // Membuat tabel "vehicles" dengan kolom-kolom yang diperlukan untuk menyimpan informasi kendaraan
    } 

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('vehicles');
    }
};
