<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Handover;
use App\Models\Rental;
use App\Models\RentalItem;
use App\Models\User;
use App\Models\Vehicle;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

/*
 * Test Suite: AdminHandoverRentalTest
 * Menguji fungsionalitas Serah Terima Kunci (Handover Dispatch) & BAST Digital di Admin Controller:
 * 1. Role Guard: Hanya admin yang diizinkan (Customer ditolak 403 Forbidden)
 * 2. Invariant FSM: Transaksi berstatus selain 'approved' / 'pending' ditolak (422)
 * 3. Eksekusi serah terima dengan BAST digital (KM awal, BBM awal, STNK/Kunci, Foto)
 * 4. Verifikasi mutasi status: rental -> active, rental_item -> active, vehicle -> rented
 * 5. Mengambil data BAST digital melalui GET /api/admin/rentals/{id}/bast
 */
class AdminHandoverRentalTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;
    private User $customer;
    private Vehicle $vehicle;
    private Rental $rental;
    private RentalItem $rentalItem;

    protected function setUp(): void
    {
        parent::setUp();

        $this->admin = User::factory()->create([
            'name' => 'Wayan Arya Dispatcher',
            'role' => 'admin',
        ]);

        $this->customer = User::factory()->create([
            'name'       => 'Dalem Werda',
            'phone'      => '081246424877',
            'role'       => 'customer',
            'kyc_status' => 'verified',
        ]);

        $category = Category::create([
            'name' => 'Supercar Atelier',
            'slug' => 'supercar',
        ]);

        $this->vehicle = Vehicle::create([
            'category_id'   => $category->id,
            'name'          => 'Lamborghini Huracan EVO',
            'license_plate' => 'DK 7 EVO',
            'daily_rate'    => 15000000,
            'status'        => 'available',
        ]);

        $this->rental = Rental::create([
            'booking_code' => 'KK-20261119-7777',
            'user_id'      => $this->customer->id,
            'grand_total'  => 15000000,
            'status'       => 'approved', // Status siap serah terima
        ]);

        $this->rentalItem = RentalItem::create([
            'rental_id'  => $this->rental->id,
            'vehicle_id' => $this->vehicle->id,
            'start_date' => Carbon::today()->format('Y-m-d'),
            'end_date'   => Carbon::tomorrow()->format('Y-m-d'),
            'total_days' => 1,
            'subtotal'   => 15000000,
            'status'     => 'pending',
        ]);
    }

    public function test_non_admin_cannot_execute_handover(): void
    {
        $response = $this->actingAs($this->customer)
            ->postJson("/api/admin/rentals/{$this->rental->id}/handover");

        $response->assertStatus(403);
    }

    public function test_admin_cannot_handover_unapproved_rental(): void
    {
        $completedRental = Rental::create([
            'booking_code' => 'KK-COMPLETED-999',
            'user_id'      => $this->customer->id,
            'grand_total'  => 5000000,
            'status'       => 'completed', // Status terminal
        ]);

        $response = $this->actingAs($this->admin)
            ->postJson("/api/admin/rentals/{$completedRental->id}/handover");

        $response->assertStatus(422)
            ->assertJsonPath('message', "Transaksi #{$completedRental->booking_code} tidak dapat diserahterimakan karena berstatus 'completed'.");
    }

    public function test_admin_can_handover_rental_with_digital_bast(): void
    {
        Storage::fake('public');

        $photo = UploadedFile::fake()->create('bast_odo.jpg', 1024, 'image/jpeg');

        $payload = [
            'handover_location'  => 'Bandara I Gusti Ngurah Rai (VVIP Pick-up)',
            'officer_name'       => 'Wayan Arya Dispatcher',
            'recipient_name'     => 'Dalem Werda',
            'recipient_phone'    => '081246424877',
            'handover_photo'     => $photo,
            'items'              => json_encode([
                [
                    'rental_item_id'     => $this->rentalItem->id,
                    'initial_mileage'    => 14250,
                    'initial_fuel_level' => '100%',
                    'stnk_verified'      => true,
                    'spare_key_included' => true,
                    'tools_included'     => true,
                    'condition_notes'    => 'Kondisi bodi sangat mulus, ban baru, interior steril.',
                ],
            ]),
        ];

        $response = $this->actingAs($this->admin)
            ->postJson("/api/admin/rentals/{$this->rental->id}/handover", $payload);

        $response->assertStatus(200)
            ->assertJsonPath('message', "BAST Serah Terima armada #{$this->rental->booking_code} resmi disahkan. Unit kini beroperasi aktif di lapangan.")
            ->assertJsonPath('rental.status', 'active');

        // Verifikasi mutasi status di database
        $this->assertEquals('active', $this->rental->fresh()->status);
        $this->assertEquals('active', $this->rentalItem->fresh()->status);
        $this->assertEquals('rented', $this->vehicle->fresh()->status);

        // Verifikasi record BAST Handover
        $handover = Handover::where('rental_item_id', $this->rentalItem->id)->first();
        $this->assertNotNull($handover);
        $this->assertEquals(14250, $handover->initial_mileage);
        $this->assertEquals('100%', $handover->initial_fuel_level);
        $this->assertTrue($handover->stnk_verified);
        $this->assertTrue($handover->spare_key_included);
        $this->assertEquals('Bandara I Gusti Ngurah Rai (VVIP Pick-up)', $handover->handover_location);
        $this->assertEquals('Wayan Arya Dispatcher', $handover->officer_name);

        // Verifikasi file foto BAST tersimpan
        Storage::disk('public')->assertExists($handover->handover_photo_path);
    }

    public function test_admin_can_fetch_bast_record(): void
    {
        // Jalankan serah terima terlebih dahulu
        Handover::create([
            'rental_item_id'     => $this->rentalItem->id,
            'officer_id'         => $this->admin->id,
            'officer_name'       => $this->admin->name,
            'handover_date'      => now(),
            'handover_location'  => 'Garasi Atelier Tuban',
            'initial_mileage'    => 8500,
            'initial_fuel_level' => '75%',
            'stnk_verified'      => true,
            'spare_key_included' => false,
            'tools_included'     => true,
            'condition_notes'    => 'Baret halus di velg kiri depan.',
        ]);

        $response = $this->actingAs($this->admin)
            ->getJson("/api/admin/rentals/{$this->rental->id}/bast");

        $response->assertStatus(200)
            ->assertJsonStructure([
                'rental' => [
                    'id',
                    'booking_code',
                    'items' => [
                        '*' => [
                            'id',
                            'handover' => [
                                'id',
                                'initial_mileage',
                                'initial_fuel_level',
                                'handover_location',
                                'officer_name',
                            ],
                        ],
                    ],
                ],
            ]);

        $this->assertEquals(8500, $response->json('rental.items.0.handover.initial_mileage'));
    }
}
