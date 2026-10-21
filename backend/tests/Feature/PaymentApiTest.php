<?php

namespace Tests\Feature;

use App\Models\Payment;
use App\Models\Rental;
use App\Models\User;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Foundation\Testing\WithFaker;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class PaymentApiTest extends TestCase
{
    use WithFaker;

    protected function setUp(): void
    {
        parent::setUp();

        Schema::create('users', function (Blueprint $table): void {
            $table->id();
            $table->string('name');
            $table->string('email');
            $table->string('password');
            $table->string('role')->default('customer');
            $table->timestamps();
        });

        Schema::create('rentals', function (Blueprint $table): void {
            $table->id();
            $table->string('booking_code');
            $table->foreignId('user_id');
            $table->decimal('grand_total', 14, 2);
            $table->string('status')->default('pending');
            $table->text('notes')->nullable();
            $table->timestamps();
        });

        Schema::create('payments', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('rental_id');
            $table->string('payment_type');
            $table->string('payment_method');
            $table->decimal('amount', 12, 2);
            $table->string('payment_proof')->nullable();
            $table->string('status')->default('pending');
            $table->foreignId('verified_by')->nullable();
            $table->text('rejection_reason')->nullable();
            $table->timestamps();
        });

        Storage::fake('local');
    }

    public function test_customer_can_submit_a_proof_for_the_exact_dp_amount(): void
    {
        $customer = $this->makeUser();
        $rental = $this->makeRental($customer);

        $response = $this->actingAs($customer, 'sanctum')->post('/api/payments', [
            'rental_id' => $rental->id,
            'payment_type' => 'dp',
            'payment_method' => 'transfer',
            'payment_proof' => $this->fakeProof(),
        ]);

        $response->assertCreated()
            ->assertJsonPath('data.amount', '300.00')
            ->assertJsonPath('data.status', 'pending');

        $payment = Payment::query()->firstOrFail();
        $this->assertTrue(Storage::disk('local')->exists($payment->payment_proof));
    }

    public function test_api_cors_allows_the_configured_frontend_origin(): void
    {
        $this->withHeaders([
            'Origin' => 'http://localhost:5173',
            'Access-Control-Request-Method' => 'POST',
            'Access-Control-Request-Headers' => 'authorization,content-type',
        ])->options('/api/payments')
            ->assertNoContent()
            ->assertHeader('Access-Control-Allow-Origin', 'http://localhost:5173');
    }

    public function test_customer_cannot_submit_payment_for_another_customers_rental(): void
    {
        $owner = $this->makeUser();
        $otherCustomer = $this->makeUser();
        $rental = $this->makeRental($owner);

        $this->actingAs($otherCustomer, 'sanctum')->post('/api/payments', [
            'rental_id' => $rental->id,
            'payment_type' => 'dp',
            'payment_method' => 'transfer',
            'payment_proof' => $this->fakeProof(),
        ])->assertNotFound();

        $this->assertDatabaseCount('payments', 0);
    }

    public function test_customer_can_submit_settlement_after_dp_is_verified(): void
    {
        $customer = $this->makeUser();
        $rental = $this->makeRental($customer, 'approved');
        $dp = $this->makePayment($rental, 'dp');
        $dp->update(['status' => 'verified']);

        $this->actingAs($customer, 'sanctum')->post('/api/payments', [
            'rental_id' => $rental->id,
            'payment_type' => 'settlement',
            'payment_method' => 'qris',
            'payment_proof' => $this->fakeProof(),
        ])->assertCreated()->assertJsonPath('data.amount', '700.00');
    }

    public function test_payment_proof_can_only_be_viewed_by_the_owner_or_admin(): void
    {
        $owner = $this->makeUser();
        $otherCustomer = $this->makeUser();
        $admin = $this->makeUser('admin');
        $rental = $this->makeRental($owner);
        $proofPath = $this->fakeProof()->store('payment-proofs');
        $payment = Payment::query()->create([
            'rental_id' => $rental->id,
            'payment_type' => 'dp',
            'payment_method' => 'transfer',
            'amount' => 300,
            'payment_proof' => $proofPath,
            'status' => 'pending',
        ]);

        $this->actingAs($otherCustomer, 'sanctum')
            ->get("/api/payments/{$payment->id}/proof")
            ->assertNotFound();

        $this->actingAs($owner, 'sanctum')
            ->get("/api/payments/{$payment->id}/proof")
            ->assertOk();

        $this->actingAs($admin, 'sanctum')
            ->get("/api/payments/{$payment->id}/proof")
            ->assertOk();
    }

    public function test_only_admin_can_verify_and_verifying_dp_approves_invoice(): void
    {
        $customer = $this->makeUser();
        $admin = $this->makeUser('admin');
        $rental = $this->makeRental($customer);
        $payment = $this->makePayment($rental, 'dp');

        $this->actingAs($customer, 'sanctum')
            ->putJson("/api/admin/payments/{$payment->id}/verify")
            ->assertForbidden();

        $this->actingAs($admin, 'sanctum')
            ->putJson("/api/admin/payments/{$payment->id}/verify")
            ->assertOk()
            ->assertJsonPath('data.status', 'verified');

        $this->assertSame('approved', $rental->fresh()->status);
        $this->assertSame($admin->id, $payment->fresh()->verified_by);
    }

    public function test_admin_can_list_pending_payments_with_rental_and_customer_details(): void
    {
        $customer = $this->makeUser();
        $admin = $this->makeUser('admin');
        $rental = $this->makeRental($customer);
        $this->makePayment($rental, 'dp');

        $this->actingAs($admin, 'sanctum')
            ->getJson('/api/admin/payments')
            ->assertOk()
            ->assertJsonPath('data.0.rental.booking_code', $rental->booking_code)
            ->assertJsonPath('data.0.rental.user.id', $customer->id);
    }

    public function test_admin_can_reject_payment_with_a_reason(): void
    {
        $customer = $this->makeUser();
        $admin = $this->makeUser('admin');
        $payment = $this->makePayment($this->makeRental($customer), 'dp');

        $this->actingAs($admin, 'sanctum')
            ->putJson("/api/admin/payments/{$payment->id}/reject", ['reason' => 'Nominal tidak sesuai.'])
            ->assertOk()
            ->assertJsonPath('data.status', 'rejected')
            ->assertJsonPath('data.rejection_reason', 'Nominal tidak sesuai.');
    }

    private function makeUser(string $role = 'customer'): User
    {
        return User::query()->create([
            'name' => $this->faker->name(),
            'email' => $this->faker->unique()->safeEmail(),
            'password' => 'password',
            'role' => $role,
        ]);
    }

    private function makeRental(User $user, string $status = 'pending'): Rental
    {
        $id = DB::table('rentals')->insertGetId([
            'booking_code' => $this->faker->unique()->bothify('BK-#####'),
            'user_id' => $user->id,
            'grand_total' => 1000,
            'status' => $status,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return Rental::query()->findOrFail($id);
    }

    private function makePayment(Rental $rental, string $type): Payment
    {
        return Payment::query()->create([
            'rental_id' => $rental->id,
            'payment_type' => $type,
            'payment_method' => 'transfer',
            'amount' => 300,
            'payment_proof' => null,
            'status' => 'pending',
        ]);
    }

    private function fakeProof(): UploadedFile
    {
        return UploadedFile::fake()->create('receipt.png', 10, 'image/png');
    }
}
