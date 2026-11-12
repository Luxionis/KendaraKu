<?php 

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Vehicle extends Model // Model Pengakses Eloquent untuk entitas kendaraan (armada) yang disewakan. Mewakili tabel "vehicles" di database.
{
    use HasFactory;
    protected $fillable = ['category_id', 'name', 'license_plate', 'daily_rate', 'status', 'image_url'];
    protected $casts = ['daily_rate' => 'decimal:2'];

    public function category() {return $this -> belongsTo(Category::class);}
    public function rentalItems() {return $this -> hasMany(RentalItem::class);}
    public function reviews() {return $this -> hasMany(Review::class);}
}
