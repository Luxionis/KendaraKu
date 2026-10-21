<?php

namespace App\Models;

use \Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Payment extends Model
{
    use HasFactory;
    protected $fillable = ['rental_id', 'payment_type', 'payment_method', 'amount', 'payment_proof', 'status', 'verified_by'];
    protected $casts = ['amount' => 'decimal:2'];

    public function rental() {return $this -> belongsTo(Rental::class);}
    public function verifier() {return $this -> belongsTo (User::class, 'verified_by');}
}
