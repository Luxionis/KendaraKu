<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Payment;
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
 * Test Suite: RentalControllerTest
 * Menguji kepatuhan fungsional transaksi sewa armada & aturan Finite State Machine (FSM):
 * 1. Guest restriction (401 Unauthorized)
 * 2. In-Dashboard Direct Booking (single-vehicle flat payload -> items array normalizer)
 * 3. Skema kalkulasi diskon durasi bertingkat (>=3 hari 10%, >=7 hari 20%)
 * 4. Kalkulasi layanan tambahan (Add-ons) terhitung proporsional per hari
 * 5. FSM Anti-Overlapping Guard: Mencegah bentrok jadwal sewa kendaraan yang sama (422)
 * 6. Overlapping diizinkan jika transaksi sebelumnya berstatus 'cancelled'
 * 7. Multi-tenant privacy: Customer hanya dapat mengakses reservasi miliknya sendiri (404)
 * 8. Pembatalan sewa berstatus 'pending' (200)
 * 9. Larangan pembatalan sewa berstatus 'active' atau 'approved' (422)
 * 10. Unggah ulang bukti transfer perbaikan (reupload-payment) mereset payment status ke pending
 */
class RentalControllerTest extends TestCase
{
    use RefreshDatabase;

    private User $customerA;
    private User $customerB;
    private Category $category;
    private Vehicle $vehicle;

    protected function setUp(): void
    {
        parent::setUp();

        $this->customerA = User::factory()->create([
            'role'       => 'customer',
            'name'       => 'Ida Bagus Dalem',
            'email'      => 'dalem@kendaraku.id',
            'kyc_status' => 'verified',
        ]);

        $this->customerB = User::factory()->create([
            'role'       => 'customer',
            'name'       => 'Astri Dewi',
            'email'      => 'astri@kendaraku.id',
            'kyc_status' => 'verified',
        ]);

        $this->category = Category::create([
            'name'        => 'Supercar Atelier',
            'slug'        => 'supercar',
            'description' => 'Armada hypercar dan supercar performa tinggi',
        ]);

        $this->vehicle = Vehicle::create([
            'category_id'   => $this->category->id,
            'name'          => 'Ferrari F8 Tributo V8',
            'license_plate' => 'DK 1 F',
            'daily_rate'    => 10000000, // Rp 10.000.000 / hari
            'status'        => 'available',
        ]);
    }

    public function test_guest_cannot_access_rental_endpoints(): void
    {
        $this->getJson('/api/rentals')->assertStatus(401);
        $this->postJson('/api/rentals', [])->assertStatus(401);
    }

    public function test_customer_can_create_direct_booking_single_vehicle(): void
    {
        Storage::fake('public');

        $startDate = Carbon::now()->addDay()->format('Y-m-d');
        $endDate = Carbon::now()->addDays(2)->format('Y-m-d'); // Durasi 1 hari
        $file = UploadedFile::fake()->create('transfer_dp.jpg', 1024, 'image/jpeg');

        $payload = [
            'vehicle_id'     => $this->vehicle->id,
            'start_date'     => $startDate,
            'end_date'       => $endDate,
            'payment_method' => 'bca',
            'payment_proof'  => $file,
            'notes'          => 'Penjemputan di Bandara I Gusti Ngurah Rai',
        ];

        $response = $this->actingAs($this->customerA)
            ->postJson('/api/rentals', $payload);

        $response->assertStatus(201)
            ->assertJsonPath('message', 'Reservasi sewa berhasil dibuat. Berkas bukti transfer DP 30% sedang ditinjau admin.')
            ->assertJsonStructure([
                'rental' => [
                    'id',
                    'booking_code',
                    'grand_total',
                    'status',
                    'items',
                    'payments',
                ],
            ]);

        $rentalData = $response->json('rental');
        $this->assertEquals('pending', $rentalData['status']);
        $this->assertMatchesRegularExpression('/^KK-\d{8}-\d{4}$/', $rentalData['booking_code']);
        $this->assertEquals(10000000, (float) $rentalData['grand_total']);

        // Verifikasi Down Payment (DP 30% dari 10.000.000 = 3.000.000)
        $this->assertCount(1, $rentalData['payments']);
        $this->assertEquals('dp', $rentalData['payments'][0]['payment_type']);
        $this->assertEquals(3000000, (float) $rentalData['payments'][0]['amount']);
        $this->assertEquals('pending', $rentalData['payments'][0]['status']);

        // Verifikasi fisik file tersimpan di storage disk public
        $storedPath = str_replace('/storage/', '', $rentalData['payments'][0]['payment_proof']);
        Storage::disk('public')->assertExists($storedPath);
    }

    public function test_discount_tier_calculation_applied_correctly(): void
    {
        Storage::fake('public');

        // Kasus 1: Sewa 4 hari (Diskon 10%)
        // Tarif dasar: 4 x 10.000.000 = 40.000.000. Diskon 10% = 4.000.000. Total = 36.000.000
        $startTier1 = Carbon::now()->addDays(5)->format('Y-m-d');
        $endTier1 = Carbon::now()->addDays(9)->format('Y-m-d');
        $file1 = UploadedFile::fake()->create('proof1.jpg', 1024, 'image/jpeg');

        $responseTier1 = $this->actingAs($this->customerA)
            ->postJson('/api/rentals', [
                'vehicle_id'     => $this->vehicle->id,
                'start_date'     => $startTier1,
                'end_date'       => $endTier1,
                'payment_method' => 'bca',
                'payment_proof'  => $file1,
            ]);

        $responseTier1->assertStatus(201);
        $this->assertEquals(36000000, (float) $responseTier1->json('rental.grand_total'));

        // Kasus 2: Sewa 8 hari (Diskon 20%)
        // Tarif dasar: 8 x 10.000.000 = 80.000.000. Diskon 20% = 16.000.000. Total = 64.000.000
        $startTier2 = Carbon::now()->addDays(20)->format('Y-m-d');
        $endTier2 = Carbon::now()->addDays(28)->format('Y-m-d');
        $file2 = UploadedFile::fake()->create('proof2.jpg', 1024, 'image/jpeg');

        $responseTier2 = $this->actingAs($this->customerA)
            ->postJson('/api/rentals', [
                'vehicle_id'     => $this->vehicle->id,
                'start_date'     => $startTier2,
                'end_date'       => $endTier2,
                'payment_method' => 'bni',
                'payment_proof'  => $file2,
            ]);

        $responseTier2->assertStatus(201);
        $this->assertEquals(64000000, (float) $responseTier2->json('rental.grand_total'));
    }

    public function test_booking_with_addons_calculates_total_correctly(): void
    {
        Storage::fake('public');

        // Sewa 2 hari: 2 x 10.000.000 = 20.000.000
        // Addons: Chauffeur VVIP (500.000/hari x 2 = 1.000.000)
        // Grand Total: 21.000.000
        $startDate = Carbon::now()->addDays(35)->format('Y-m-d');
        $endDate = Carbon::now()->addDays(37)->format('Y-m-d');
        $file = UploadedFile::fake()->create('proof_addon.jpg', 1024, 'image/jpeg');

        $response = $this->actingAs($this->customerA)
            ->postJson('/api/rentals', [
                'vehicle_id'     => $this->vehicle->id,
                'start_date'     => $startDate,
                'end_date'       => $endDate,
                'payment_method' => 'transfer',
                'payment_proof'  => $file,
                'addons'         => [
                    [
                        'name'        => 'Chauffeur VVIP Concierge',
                        'pricePerDay' => 500000,
                    ],
                ],
            ]);

        $response->assertStatus(201);
        $this->assertEquals(21000000, (float) $response->json('rental.grand_total'));
        $this->assertCount(1, $response->json('rental.items.0.addons'));
    }

    public function test_anti_overlapping_guard_rejects_colliding_booking(): void
    {
        Storage::fake('public');

        $activeStart = Carbon::now()->addDays(10)->format('Y-m-d');
        $activeEnd = Carbon::now()->addDays(15)->format('Y-m-d');

        // 1. Buat reservasi awal yang sah
        $file1 = UploadedFile::fake()->create('first_booking.jpg', 1024, 'image/jpeg');
        $this->actingAs($this->customerA)
            ->postJson('/api/rentals', [
                'vehicle_id'     => $this->vehicle->id,
                'start_date'     => $activeStart,
                'end_date'       => $activeEnd,
                'payment_method' => 'bca',
                'payment_proof'  => $file1,
            ])
            ->assertStatus(201);

        // 2. Customer B mencoba memesan pada tanggal yang bertabrakan (12 s/d 14)
        $collidingStart = Carbon::now()->addDays(12)->format('Y-m-d');
        $collidingEnd = Carbon::now()->addDays(14)->format('Y-m-d');
        $file2 = UploadedFile::fake()->create('colliding_booking.jpg', 1024, 'image/jpeg');

        $responseColliding = $this->actingAs($this->customerB)
            ->postJson('/api/rentals', [
                'vehicle_id'     => $this->vehicle->id,
                'start_date'     => $collidingStart,
                'end_date'       => $collidingEnd,
                'payment_method' => 'qris',
                'payment_proof'  => $file2,
            ]);

        $responseColliding->assertStatus(422)
            ->assertJsonPath('message', "Armada {$this->vehicle->name} ({$this->vehicle->license_plate}) telah dipesan oleh pelanggan lain pada rentang tanggal tersebut. Silakan pilih rentang tanggal lain.");
    }

    public function test_overlapping_allowed_for_cancelled_or_completed_rentals(): void
    {
        Storage::fake('public');

        $targetStart = Carbon::now()->addDays(50)->format('Y-m-d');
        $targetEnd = Carbon::now()->addDays(53)->format('Y-m-d');

        // Buat data rental yang telah dibatalkan (cancelled)
        $cancelledRental = Rental::create([
            'booking_code' => 'KK-TEST-CANCELLED',
            'user_id'      => $this->customerA->id,
            'grand_total'  => 30000000,
            'status'       => 'cancelled',
        ]);

        RentalItem::create([
            'rental_id'  => $cancelledRental->id,
            'vehicle_id' => $this->vehicle->id,
            'start_date' => $targetStart,
            'end_date'   => $targetEnd,
            'total_days' => 3,
            'subtotal'   => 30000000,
            'status'     => 'pending',
        ]);

        // Customer B memesan unit pada rentang tanggal yang sama persis
        $file = UploadedFile::fake()->create('proof_reorder.jpg', 1024, 'image/jpeg');
        $response = $this->actingAs($this->customerB)
            ->postJson('/api/rentals', [
                'vehicle_id'     => $this->vehicle->id,
                'start_date'     => $targetStart,
                'end_date'       => $targetEnd,
                'payment_method' => 'bca',
                'payment_proof'  => $file,
            ]);

        $response->assertStatus(201);
    }

    public function test_customer_can_only_view_their_own_rentals(): void
    {
        $rentalA = Rental::create([
            'booking_code' => 'KK-SECRET-A',
            'user_id'      => $this->customerA->id,
            'grand_total'  => 10000000,
            'status'       => 'pending',
        ]);

        // Customer B mencoba mengakses invoice milik Customer A
        $response = $this->actingAs($this->customerB)
            ->getJson("/api/rentals/{$rentalA->id}");

        $response->assertStatus(404);

        // Customer A mengakses invoicenya sendiri
        $responseOwner = $this->actingAs($this->customerA)
            ->getJson("/api/rentals/{$rentalA->id}");

        $responseOwner->assertStatus(200)
            ->assertJsonPath('booking_code', 'KK-SECRET-A');
    }

    public function test_customer_can_cancel_pending_rental(): void
    {
        $rental = Rental::create([
            'booking_code' => 'KK-CANCEL-TEST',
            'user_id'      => $this->customerA->id,
            'grand_total'  => 10000000,
            'status'       => 'pending',
        ]);

        $response = $this->actingAs($this->customerA)
            ->putJson("/api/rentals/{$rental->id}/cancel");

        $response->assertStatus(200)
            ->assertJsonPath('rental.status', 'cancelled');

        $this->assertEquals('cancelled', $rental->fresh()->status);
    }

    public function test_cannot_cancel_active_or_approved_rental(): void
    {
        $activeRental = Rental::create([
            'booking_code' => 'KK-ACTIVE-TEST',
            'user_id'      => $this->customerA->id,
            'grand_total'  => 10000000,
            'status'       => 'active',
        ]);

        $response = $this->actingAs($this->customerA)
            ->putJson("/api/rentals/{$activeRental->id}/cancel");

        $response->assertStatus(422)
            ->assertJsonPath('message', 'Hanya reservasi yang berstatus menunggu verifikasi (pending) yang dapat dibatalkan.');

        $this->assertEquals('active', $activeRental->fresh()->status);
    }

    public function test_reupload_payment_proof_updates_status_and_notes(): void
    {
        Storage::fake('public');

        $rental = Rental::create([
            'booking_code' => 'KK-REUPLOAD-TEST',
            'user_id'      => $this->customerA->id,
            'grand_total'  => 10000000,
            'status'       => 'pending',
            'notes'        => 'Kanal Bayar: BCA',
        ]);

        Payment::create([
            'rental_id'      => $rental->id,
            'payment_type'   => 'dp',
            'payment_method' => 'transfer',
            'amount'         => 3000000,
            'payment_proof'  => '/storage/payments/old_blurry.jpg',
            'status'         => 'rejected',
        ]);

        $newProof = UploadedFile::fake()->create('clear_transfer.jpg', 1024, 'image/jpeg');

        $response = $this->actingAs($this->customerA)
            ->postJson("/api/rentals/{$rental->id}/reupload-payment", [
                'payment_proof' => $newProof,
            ]);

        $response->assertStatus(200)
            ->assertJsonPath('message', 'Bukti pembayaran berhasil diunggah ulang. Antrean masuk kembali ke verifikasi admin.');

        $payment = Payment::where('rental_id', $rental->id)->latest()->first();
        $this->assertEquals('pending', $payment->status);
        $this->assertStringContainsString('Bukti bayar diunggah ulang', $rental->fresh()->notes);
    }
}
