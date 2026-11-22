<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Payment;
use App\Models\Rental;
use App\Models\RentalItem;
use App\Models\ReturnModel;
use App\Models\User;
use App\Models\Vehicle;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class SettlementPaymentTest extends TestCase
{
    use RefreshDatabase;

    private User $customer;
    private User $admin;
    private Rental $rental;
    private Vehicle $vehicle;
    private RentalItem $rentalItem;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('public');

        $this->admin = User::create([
            'name'           => 'Admin Kendaraku',
            'email'          => 'admin@kendaraku.com',
            'password'       => bcrypt('password123'),
            'role'           => 'admin',
            'phone'          => '081234567899',
            'id_card_number' => '5171012345670000',
            'kyc_status'     => 'verified',
        ]);

        $this->customer = User::create([
            'name'           => 'Pelanggan Setia',
            'email'          => 'customer@kendaraku.com',
            'password'       => bcrypt('password123'),
            'role'           => 'customer',
            'phone'          => '081234567890',
            'id_card_number' => '5171012345670001',
            'kyc_status'     => 'verified',
        ]);

        $category = Category::create([
            'name' => 'Sedan',
            'slug' => 'sedan',
        ]);

        $this->vehicle = Vehicle::create([
            'category_id'   => $category->id,
            'name'          => 'BMW 740Li M Sport',
            'license_plate' => 'DK 7777 BM',
            'daily_rate'    => 5000000,
            'status'        => 'rented',
        ]);

        $this->rental = Rental::create([
            'booking_code' => 'KK-SETTLE-001',
            'user_id'      => $this->customer->id,
            'grand_total'  => 10000000,
            'status'       => 'approved', // Status approved (DP terverifikasi, menunggu pelunasan saat ambil unit)
            'notes'        => 'Kanal Bayar: BCA',
        ]);

        $this->rentalItem = RentalItem::create([
            'rental_id'  => $this->rental->id,
            'vehicle_id' => $this->vehicle->id,
            'start_date' => now()->toDateString(),
            'end_date'   => now()->addDays(2)->toDateString(),
            'total_days' => 2,
            'subtotal'   => 10000000,
            'status'     => 'pending',
        ]);

        // Catatan DP yang sudah diverifikasi
        Payment::create([
            'rental_id'      => $this->rental->id,
            'payment_type'   => 'dp',
            'payment_method' => 'transfer',
            'amount'         => 3000000,
            'payment_proof'  => '/storage/payments/dp_sample.jpg',
            'status'         => 'verified',
            'verified_by'    => $this->admin->id,
        ]);
    }

    public function test_guest_cannot_submit_payment(): void
    {
        $file = UploadedFile::fake()->image('pelunasan.jpg');

        $response = $this->postJson('/api/payments', [
            'rental_id'      => $this->rental->id,
            'payment_type'   => 'settlement',
            'payment_method' => 'bca',
            'amount'         => 7000000,
            'payment_proof'  => $file,
        ]);

        $response->assertStatus(401);
    }

    public function test_customer_can_submit_settlement_payment(): void
    {
        Sanctum::actingAs($this->customer);
        $file = UploadedFile::fake()->image('pelunasan_struk.jpg');

        $response = $this->postJson('/api/payments', [
            'rental_id'      => $this->rental->id,
            'payment_type'   => 'settlement',
            'payment_method' => 'bca',
            'amount'         => 7000000,
            'payment_proof'  => $file,
        ]);

        $response->assertStatus(201)
            ->assertJsonPath('payment.payment_type', 'settlement')
            ->assertJsonPath('payment.status', 'pending');

        $this->assertDatabaseHas('payments', [
            'rental_id'    => $this->rental->id,
            'payment_type' => 'settlement',
            'amount'       => 7000000,
            'status'       => 'pending',
        ]);
    }

    public function test_cannot_submit_fine_payment_if_no_fine_exists(): void
    {
        Sanctum::actingAs($this->customer);
        $file = UploadedFile::fake()->image('denda_struk.jpg');

        $response = $this->postJson('/api/payments', [
            'rental_id'      => $this->rental->id,
            'payment_type'   => 'fine',
            'payment_method' => 'qris',
            'amount'         => 500000,
            'payment_proof'  => $file,
        ]);

        $response->assertStatus(422)
            ->assertJsonPath('message', 'Transaksi ini tidak memiliki catatan denda keterlambatan atau kerusakan armada.');
    }

    public function test_customer_can_submit_fine_payment_when_fine_recorded(): void
    {
        Sanctum::actingAs($this->customer);

        // Catat pengembalian terlambat 1 hari dengan denda
        $this->rentalItem->update(['status' => 'returned']);
        ReturnModel::create([
            'rental_item_id' => $this->rentalItem->id,
            'return_date'    => now()->addDays(3)->toDateString(),
            'late_days'      => 1,
            'fine_amount'    => 5000000,
            'damage_notes'   => 'Keterlambatan 1 hari.',
        ]);

        $file = UploadedFile::fake()->image('denda_struk.jpg');

        $response = $this->postJson('/api/payments', [
            'rental_id'      => $this->rental->id,
            'payment_type'   => 'fine',
            'payment_method' => 'qris',
            'amount'         => 5000000,
            'payment_proof'  => $file,
        ]);

        $response->assertStatus(201)
            ->assertJsonPath('payment.payment_type', 'fine')
            ->assertJsonPath('payment.status', 'pending');

        $this->assertDatabaseHas('payments', [
            'rental_id'    => $this->rental->id,
            'payment_type' => 'fine',
            'amount'       => 5000000,
            'status'       => 'pending',
        ]);
    }

    public function test_admin_verifies_settlement_and_rental_completes_when_unit_returned(): void
    {
        // 1. Submit settlement 70%
        $settlement = Payment::create([
            'rental_id'      => $this->rental->id,
            'payment_type'   => 'settlement',
            'payment_method' => 'transfer',
            'amount'         => 7000000,
            'payment_proof'  => '/storage/payments/settle.jpg',
            'status'         => 'pending',
        ]);

        // 2. Unit sudah dikembalikan dan tidak ada denda
        $this->rentalItem->update(['status' => 'returned']);
        $this->rental->update(['status' => 'active']);

        // 3. Admin verify settlement
        Sanctum::actingAs($this->admin);
        $response = $this->putJson("/api/admin/payments/{$settlement->id}/verify");

        $response->assertStatus(200);

        // Status rental berubah menjadi completed!
        $this->assertEquals('completed', $this->rental->fresh()->status);
    }
}
