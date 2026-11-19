<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Handover extends Model
{
    use HasFactory;

    protected $fillable = [
        'rental_item_id',
        'officer_id',
        'officer_name',
        'handover_date',
        'handover_location',
        'initial_mileage',
        'initial_fuel_level',
        'stnk_verified',
        'spare_key_included',
        'tools_included',
        'condition_notes',
        'handover_photo_path',
        'recipient_name',
        'recipient_phone',
    ];

    protected $casts = [
        'handover_date'      => 'datetime',
        'initial_mileage'    => 'integer',
        'stnk_verified'      => 'boolean',
        'spare_key_included' => 'boolean',
        'tools_included'     => 'boolean',
    ];

    protected $appends = [
        'handover_photo_url',
    ];

    /**
     * Accessor untuk URL foto dokumentasi serah terima
     */
    public function getHandoverPhotoUrlAttribute(): ?string
    {
        if (!$this->handover_photo_path) {
            return null;
        }
        return '/storage/' . ltrim($this->handover_photo_path, '/');
    }

    public function rentalItem()
    {
        return $this->belongsTo(RentalItem::class);
    }

    public function officer()
    {
        return $this->belongsTo(User::class, 'officer_id');
    }
}
