<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Laravel\Sanctum\HasApiTokens;

class RentalAddon extends Model
{
    use HasFactory;
    protected $fillable = ['rental_item_id', 'addon_name', 'price'];
    protected $casts = ['price' => 'decimal:2'];

    public function rentalItem() {return $this -> belongsTo(RentalItem::class);}
}