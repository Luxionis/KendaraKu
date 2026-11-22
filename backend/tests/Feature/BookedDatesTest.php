<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Rental;
use App\Models\RentalItem;
use App\Models\User;
use App\Models\Vehicle;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class BookedDatesTest extends TestCase
{
    use RefreshDatabase;

    private Vehicle $vehicle;

    protected function setUp(): void
    {
        parent::setUp();

        $user = User::create([
            'name'           => 'Penyewa Test',
            'email'          => 'penyewa@kendaraku.com',
            'password'       => bcrypt('password123'),
            'role'           => 'customer',
            'phone'          => '081234567890',
            'id_card_number' => '5171012345670001',
            'kyc_status'     => 'verified',
        ]);

        $category = Category::create([
            'name' => 'SUV',
            'slug' => 'suv',
        ]);

        $this->vehicle = Vehicle::create([
            'category_id'   => $category->id,
            'name'          => 'Toyota Fortuner GR Sport',
            'license_plate' => 'DK 9999 GR',
            'daily_rate'    => 1200000,
            'status'        => 'available',
        ]);

        // 1. Rental Aktif (Harus Masuk Booked Dates)
        $rentalActive = Rental::create([
            'booking_code' => 'KK-ACT-001',
            'user_id'      => $user->id,
            'grand_total'  => 3600000,
            'status'       => 'active',
        ]);

        RentalItem::create([
            'rental_id'  => $rentalActive->id,
            'vehicle_id' => $this->vehicle->id,
            'start_date' => now()->addDays(2)->toDateString(),
            'end_date'   => now()->addDays(5)->toDateString(),
            'total_days' => 3,
            'subtotal'   => 3600000,
            'status'     => 'active',
        ]);

        // 2. Rental Cancelled (Harus DIABAIKAN dari Booked Dates)
        $rentalCancelled = Rental::create([
            'booking_code' => 'KK-CAN-002',
            'user_id'      => $user->id,
            'grand_total'  => 2400000,
            'status'       => 'cancelled',
        ]);

        RentalItem::create([
            'rental_id'  => $rentalCancelled->id,
            'vehicle_id' => $this->vehicle->id,
            'start_date' => now()->addDays(10)->toDateString(),
            'end_date'   => now()->addDays(12)->toDateString(),
            'total_days' => 2,
            'subtotal'   => 2400000,
            'status'     => 'cancelled',
        ]);
    }

    public function test_can_fetch_booked_dates_for_vehicle(): void
    {
        $response = $this->getJson("/api/vehicles/{$this->vehicle->id}/booked-dates");

        $response->assertStatus(200)
            ->assertJsonStructure([
                'vehicle_id',
                'vehicle_name',
                'booked_dates' => [
                    '*' => ['start_date', 'end_date'],
                ],
            ])
            ->assertJsonCount(1, 'booked_dates')
            ->assertJsonPath('booked_dates.0.start_date', now()->addDays(2)->toDateString())
            ->assertJsonPath('booked_dates.0.end_date', now()->addDays(5)->toDateString());
    }

    public function test_returns_empty_booked_dates_if_no_active_booking(): void
    {
        $category = Category::first();
        $freshVehicle = Vehicle::create([
            'category_id'   => $category->id,
            'name'          => 'Porsche 911 GT3 RS',
            'license_plate' => 'DK 911 GT',
            'daily_rate'    => 15000000,
            'status'        => 'available',
        ]);

        $response = $this->getJson("/api/vehicles/{$freshVehicle->id}/booked-dates");

        $response->assertStatus(200)
            ->assertJsonPath('booked_dates', []);
    }
}
