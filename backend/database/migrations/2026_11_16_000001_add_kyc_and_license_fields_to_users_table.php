<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/*
 * Migrasi: add_kyc_and_license_fields_to_users_table
 * Menambahkan kolom KYC (Zero-Trust Identity) dan Lisensi Driver (SIM A & C):
 * - ktp_photo_path       : Lokasi file fisik foto e-KTP di storage publik (storage/app/public/kyc/ktp/)
 * - kyc_status           : Status kurasi identitas ['unverified', 'pending', 'verified', 'rejected']
 * - kyc_rejected_reason  : Catatan kurator admin jika foto e-KTP buram / NIK fiktif
 * - kyc_verified_at      : Waktu persetujuan akun oleh administrator
 * - kyc_verified_by      : Relasi ke users.id administrator yang melakukan verifikasi
 * - sim_a_number & path  : Nomor dan berkas foto SIM A (Mobil)
 * - sim_c_number & path  : Nomor dan berkas foto SIM C (Sepeda Motor)
 */
return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            // KYC Dokumen Fisik e-KTP & Kurasi Kurator Admin
            $table->string('ktp_photo_path')->nullable()->after('id_card_number');
            $table->enum('kyc_status', ['unverified', 'pending', 'verified', 'rejected'])
                ->default('pending')
                ->after('ktp_photo_path');
            $table->text('kyc_rejected_reason')->nullable()->after('kyc_status');
            $table->timestamp('kyc_verified_at')->nullable()->after('kyc_rejected_reason');
            $table->foreignId('kyc_verified_by')->nullable()->constrained('users')->nullOnDelete()->after('kyc_verified_at');

            // Lisensi Driver Pelanggan (SIM A - Mobil & SIM C - Motor)
            $table->string('sim_a_number', 50)->nullable()->after('kyc_verified_by');
            $table->string('sim_a_photo_path')->nullable()->after('sim_a_number');
            $table->string('sim_c_number', 50)->nullable()->after('sim_a_photo_path');
            $table->string('sim_c_photo_path')->nullable()->after('sim_c_number');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropForeign(['kyc_verified_by']);
            $table->dropColumn([
                'ktp_photo_path',
                'kyc_status',
                'kyc_rejected_reason',
                'kyc_verified_at',
                'kyc_verified_by',
                'sim_a_number',
                'sim_a_photo_path',
                'sim_c_number',
                'sim_c_photo_path',
            ]);
        });
    }
};
