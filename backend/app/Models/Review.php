<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Review extends Model
{
    use HasFactory;

    protected $fillable = ['rental_item_id', 'user_id', 'vehicle_id', 'rating', 'comment'];
    protected $casts = [];

    public function rentalItem() {return $this -> belongsTo(RentalItem::class);}
    public function user() {return $this -> belongsTo(User::class);}
    public function vehicle() {return $this -> belongsTo(Vehicle::class);}
}
