<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ReturnModel extends Model
{
    protected $table = 'returns';
    protected $fillable = ['rental_item_id', 'return_date', 'late_days', 'fine_amount', 'damage_notes'];
    protected $casts = ['return_date' => 'date', 'fine_amount' => 'decimal:2'];

    public function rentalItem() {return $this -> belongsTo(RentalItem::class);}
}

