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
       Schema::create('returns', function (Blueprint $table) {
    $table->id();
    $table->foreignId('rental_item_id')->constrained()->cascadeOnDelete();
    $table->date('return_date');
    $table->integer('late_days')->default(0); // Keterlambatan hari
    $table->decimal('fine_amount', 12, 2)->default(0.00); // Total denda
    $table->text('damage_notes')->nullable(); // Catatan kondisi fisik/lecet
    $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('returns');
    }
};
