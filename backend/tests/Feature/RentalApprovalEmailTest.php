<?php

namespace Tests\Feature;

use App\Mail\RentalApprovedMail;
use App\Models\Category;
use App\Models\Payment;
use App\Models\Rental;
use App\Models\RentalItem;
use App\Models\User;
use App\Models\Vehicle;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class RentalApprovalEmailTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;
    private User $customer;
    private Vehicle $vehicle;
    private Rental $rental;
    private RentalItem $rentalItem;
    private Payment $dpPayment;

    protected function setUp(): void
    {
        parent::setUp();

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
            'name'           => 'I Made Wijaya',
            'email'          => 'wijaya@kendaraku.com',
            'password'       => bcrypt('password123'),
            'role'           => 'customer',
            'phone'          => '081234567890',
            'id_card_number' => '5171012345670001',
            'kyc_status'     => 'verified',
        ]);

        $category = Category::create([
            'name'        => 'Supercar',
            'slug'        => 'supercar',
            'description' => 'Koleksi mobil berperforma tinggi',
        ]);

        $this->vehicle = Vehicle::create([
            'category_id'   => $category->id,
            'name'          => 'Ferrari SF90 Stradale',
            'license_plate' => 'DK 90 SF',
            'daily_rate'    => 25000000,
            'status'        => 'available',
        ]);

        $this->rental = Rental::create([
            'booking_code' => 'KK-SF90-001',
            'user_id'      => $this->customer->id,
            'grand_total'  => 50000000,
            'status'       => 'pending',
            'notes'        => 'Antar ke Villa di Seminyak.',
        ]);

        $this->rentalItem = RentalItem::create([
            'rental_id'  => $this->rental->id,
            'vehicle_id' => $this->vehicle->id,
            'start_date' => now()->addDays(2)->toDateString(),
            'end_date'   => now()->addDays(4)->toDateString(),
            'total_days' => 2,
            'subtotal'   => 50000000,
            'status'     => 'pending',
        ]);

        $this->dpPayment = Payment::create([
            'rental_id'      => $this->rental->id,
            'payment_type'   => 'dp',
            'payment_method' => 'transfer',
            'amount'         => 15000000,
            'payment_proof'  => '/storage/payments/dp_sf90.jpg',
            'status'         => 'pending',
        ]);
    }

    public function test_verifying_dp_payment_queues_rental_approved_email(): void
    {
        Mail::fake();

        Sanctum::actingAs($this->admin);

        $response = $this->putJson("/api/admin/payments/{$this->dpPayment->id}/verify");

        $response->assertStatus(200);

        // Verifikasi status invoice naik menjadi approved
        $this->assertDatabaseHas('rentals', [
            'id'     => $this->rental->id,
            'status' => 'approved',
        ]);

        // Verifikasi bahwa Mailable RentalApprovedMail masuk antrean Laravel Queue
        Mail::assertQueued(RentalApprovedMail::class, function ($mail) {
            return $mail->hasTo($this->customer->email)
                && $mail->rental->id === $this->rental->id
                && $mail->rental->booking_code === 'KK-SF90-001';
        });
    }

    public function test_verifying_settlement_payment_does_not_queue_approval_email(): void
    {
        Mail::fake();

        // Siapkan rental yang sudah approved
        $this->rental->update(['status' => 'approved']);
        $settlement = Payment::create([
            'rental_id'      => $this->rental->id,
            'payment_type'   => 'settlement',
            'payment_method' => 'transfer',
            'amount'         => 35000000,
            'payment_proof'  => '/storage/payments/settle.jpg',
            'status'         => 'pending',
        ]);

        Sanctum::actingAs($this->admin);

        $response = $this->putJson("/api/admin/payments/{$settlement->id}/verify");

        $response->assertStatus(200);

        // Verifikasi bahwa approval email TIDAK dikirim ulang untuk pembayaran pelunasan
        Mail::assertNotQueued(RentalApprovedMail::class);
    }

    public function test_rental_approved_email_renders_correctly(): void
    {
        $this->rental->load(['user', 'items.vehicle', 'items.addons', 'payments']);

        $mailable = new RentalApprovedMail($this->rental);
        $rendered = $mailable->render();

        $this->assertStringContainsString('KK-SF90-001', $rendered);
        $this->assertStringContainsString('I Made Wijaya', $rendered);
        $this->assertStringContainsString('Ferrari SF90 Stradale', $rendered);
        $this->assertStringContainsString('DK 90 SF', $rendered);
        $this->assertStringContainsString('Persetujuan Reservasi Armada', $rendered);
    }
}
