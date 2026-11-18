<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Vehicle;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/*
 * Test Suite: VehicleCatalogApiTest
 * Menguji kepatuhan kontrak REST API katalog armada kendaraan (TASK-02 BE):
 * 1. Mengambil armada dengan relasi category
 * 2. Filter berdasarkan slug kategori
 * 3. Pencarian berdasarkan kata kunci nama
 * 4. Pembatasan durasi sewa > 7 hari bagi visitor tanpa login
 */
class VehicleCatalogApiTest extends TestCase
{
    use RefreshDatabase;

    private Category $categorySedan;
    private Category $categorySuv;

    protected function setUp(): void
    {
        parent::setUp();

        $this->categorySedan = Category::create([
            'name'        => 'Executive Sedan',
            'slug'        => 'sedan',
            'description' => 'Sedan eksekutif kelas chauffeur',
        ]);

        $this->categorySuv = Category::create([
            'name'        => 'SUV Premium',
            'slug'        => 'suv-premium',
            'description' => 'Sport Utility Vehicle mewah',
        ]);

        Vehicle::create([
            'category_id'   => $this->categorySedan->id,
            'name'          => 'Mercedes-Benz S-Class S450',
            'license_plate' => 'DK 7777 SB',
            'daily_rate'    => 4500000,
            'status'        => 'available',
        ]);

        Vehicle::create([
            'category_id'   => $this->categorySuv->id,
            'name'          => 'Range Rover Vogue Autobiography',
            'license_plate' => 'DK 8888 RR',
            'daily_rate'    => 6000000,
            'status'        => 'available',
        ]);
    }

    public function test_can_fetch_vehicles_with_loaded_category(): void
    {
        $response = $this->getJson('/api/vehicles');

        $response->assertStatus(200)
            ->assertJsonStructure([
                '*' => [
                    'id',
                    'category_id',
                    'name',
                    'license_plate',
                    'daily_rate',
                    'status',
                    'category' => [
                        'id',
                        'name',
                        'slug',
                        'description',
                    ],
                ],
            ]);
    }

    public function test_can_filter_vehicles_by_category_slug(): void
    {
        $response = $this->getJson('/api/vehicles?category=sedan');

        $response->assertStatus(200)
            ->assertJsonCount(1)
            ->assertJsonPath('0.name', 'Mercedes-Benz S-Class S450');
    }

    public function test_can_search_vehicles_by_name(): void
    {
        $response = $this->getJson('/api/vehicles?search=Range+Rover');

        $response->assertStatus(200)
            ->assertJsonCount(1)
            ->assertJsonPath('0.license_plate', 'DK 8888 RR');
    }

    public function test_guest_is_forbidden_when_rental_duration_exceeds_seven_days(): void
    {
        $startDate = now()->addDays(1)->format('Y-m-d');
        $endDate = now()->addDays(10)->format('Y-m-d'); // 9 days

        $response = $this->getJson("/api/vehicles?start_date={$startDate}&end_date={$endDate}");

        $response->assertStatus(403)
            ->assertJsonPath('require_auth', true);
    }
}
