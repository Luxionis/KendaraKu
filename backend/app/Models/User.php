<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

/*
 * Model User
 * Merepresentasikan akun pengguna sistem KendaraKu Atelier:
 * - Autentikasi stateless dengan Laravel Sanctum
 * - Peran otorisasi: 'admin' (pengelola) dan 'customer' (penyewa)
 * - Identitas hukum & Zero-Trust KYC: NIK, berkas e-KTP, dan status kurasi
 * - Lisensi driver: SIM A (Mobil) dan SIM C (Motor)
 */
class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasApiTokens, HasFactory, Notifiable;

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'email',
        'password',
        'role',
        'phone',
        'id_card_number',
        'ktp_photo_path',
        'kyc_status',
        'kyc_rejected_reason',
        'kyc_verified_at',
        'kyc_verified_by',
        'sim_a_number',
        'sim_a_photo_path',
        'sim_c_number',
        'sim_c_photo_path',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * Atribut dinamis yang otomatis disertakan saat model dikonversi ke JSON/Array.
     *
     * @var list<string>
     */
    protected $appends = [
        'ktp_photo_url',
        'sim_a_photo_url',
        'sim_c_photo_url',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'kyc_verified_at' => 'datetime',
        ];
    }

    /**
     * Accessor: Menghasilkan URL publik untuk foto fisik e-KTP.
     */
    public function getKtpPhotoUrlAttribute(): ?string
    {
        return $this->ktp_photo_path ? '/storage/' . ltrim($this->ktp_photo_path, '/') : null;
    }

    /**
     * Accessor: Menghasilkan URL publik untuk foto fisik SIM A (Mobil).
     */
    public function getSimAPhotoUrlAttribute(): ?string
    {
        return $this->sim_a_photo_path ? '/storage/' . ltrim($this->sim_a_photo_path, '/') : null;
    }

    /**
     * Accessor: Menghasilkan URL publik untuk foto fisik SIM C (Sepeda Motor).
     */
    public function getSimCPhotoUrlAttribute(): ?string
    {
        return $this->sim_c_photo_path ? '/storage/' . ltrim($this->sim_c_photo_path, '/') : null;
    }

    // Relasi: Administrator kurator yang memverifikasi KYC user ini
    public function kycVerifier()
    {
        return $this->belongsTo(User::class, 'kyc_verified_by');
    }

    // Relasi: User punya banyak transaksi rental
    public function rentals()
    {
        return $this->hasMany(Rental::class);
    }

    // Relasi: User punya banyak review
    public function reviews()
    {
        return $this->hasMany(Review::class);
    }
}
