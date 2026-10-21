<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Rental extends Model
{
    use HasFactory;
    protected $fillable = ['booking_code', 'user_id', 'grand_total', 'status', 'notes'];
    protected $casts = ['grand_total' => 'decimal:2'];

    public function user() {return $this -> belongsTo(User::class);}
    public function items() {return $this -> hasMany(RentalItem::class);}
    public function payments() {return $this -> hasMany(Payment::class);}
}
