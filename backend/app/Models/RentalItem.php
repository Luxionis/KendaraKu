<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class RentalItem extends Model
{
    use HasFactory;
    protected $fillable = ['rental_id', 'vehicle_id', 'start_date', 'end_date', 'total_days', 'subtotal', 'status'];
    protected $casts = ['start_date' => 'date', 'end_date' => 'date', 'subtotal' => 'decimal:2'];

    public function rental() {return $this -> belongsTo(Rental::class);}
    public function vehicle() {return $this -> belongsTo(Vehicle::class);}
    public function addons() {return $this -> hasMany(RentalAddon::class);}
    public function returnRecord() {return $this -> hasOne(ReturnModel::class, 'rental_item_id');}
    public function handover() {return $this -> hasOne(Handover::class, 'rental_item_id');}
    public function review() {return $this -> hasOne(Review::class, 'rental_item_id');}
}
