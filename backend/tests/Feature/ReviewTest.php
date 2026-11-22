<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Rental;
use App\Models\RentalItem;
use App\Models\Review;
use App\Models\User;
use App\Models\Vehicle;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ReviewTest extends TestCase
{
    use RefreshDatabase;

    private User $customer;
    private User $otherCustomer;
    private Vehicle $vehicle;
    private Rental $rental;
    private RentalItem $rentalItem;

    protected function setUp(): void
    {
        parent::setUp();

        $this->customer = User::create([
            'name'           => 'Penyewa VIP',
            'email'          => 'vip@kendaraku.com',
            'password'       => bcrypt('password123'),
            'role'           => 'customer',
            'phone'          => '081234567890',
            'id_card_number' => '5171012345670001',
            'kyc_status'     => 'verified',
        ]);

        $this->otherCustomer = User::create([
            'name'           => 'Penyewa Lain',
            'email'          => 'other@kendaraku.com',
            'password'       => bcrypt('password123'),
            'role'           => 'customer',
            'phone'          => '081234567899',
            'id_card_number' => '5171012345670009',
            'kyc_status'     => 'verified',
        ]);

        $category = Category::create([
            'name' => 'Sedan',
            'slug' => 'sedan',
        ]);

        $this->vehicle = Vehicle::create([
            'category_id'   => $category->id,
            'name'          => 'Mercedes-Benz S450',
            'license_plate' => 'DK 1111 SB',
            'daily_rate'    => 4000000,
            'status'        => 'available',
        ]);

        $this->rental = Rental::create([
            'booking_code' => 'KK-TEST-REV-001',
            'user_id'      => $this->customer->id,
            'grand_total'  => 8000000,
            'status'       => 'completed',
            'notes'        => 'Test rental completed',
        ]);

        $this->rentalItem = RentalItem::create([
            'rental_id'  => $this->rental->id,
            'vehicle_id' => $this->vehicle->id,
            'start_date' => now()->subDays(5)->toDateString(),
            'end_date'   => now()->subDays(3)->toDateString(),
            'total_days' => 2,
            'subtotal'   => 8000000,
            'status'     => 'returned',
        ]);
    }

    public function test_guest_cannot_submit_review(): void
    {
        $response = $this->postJson('/api/reviews', [
            'rental_item_id' => $this->rentalItem->id,
            'rating'         => 5,
            'comment'        => 'Mantap!',
        ]);

        $response->assertStatus(401);
    }

    public function test_validation_fails_for_invalid_rating(): void
    {
        Sanctum::actingAs($this->customer);

        $response = $this->postJson('/api/reviews', [
            'rental_item_id' => $this->rentalItem->id,
            'rating'         => 6, // Melebihi 5 bintang
        ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['rating']);
    }

    public function test_user_cannot_review_other_users_rental_item(): void
    {
        Sanctum::actingAs($this->otherCustomer);

        $response = $this->postJson('/api/reviews', [
            'rental_item_id' => $this->rentalItem->id,
            'rating'         => 5,
            'comment'        => 'Mencoba review rental orang lain',
        ]);

        $response->assertStatus(403);
    }

    public function test_user_cannot_review_unreturned_item(): void
    {
        Sanctum::actingAs($this->customer);

        $activeItem = RentalItem::create([
            'rental_id'  => $this->rental->id,
            'vehicle_id' => $this->vehicle->id,
            'start_date' => now()->toDateString(),
            'end_date'   => now()->addDays(2)->toDateString(),
            'total_days' => 2,
            'subtotal'   => 8000000,
            'status'     => 'active',
        ]);

        $activeRental = Rental::create([
            'booking_code' => 'KK-TEST-ACT-002',
            'user_id'      => $this->customer->id,
            'grand_total'  => 8000000,
            'status'       => 'active',
        ]);
        $activeItem->update(['rental_id' => $activeRental->id]);

        $response = $this->postJson('/api/reviews', [
            'rental_item_id' => $activeItem->id,
            'rating'         => 5,
        ]);

        $response->assertStatus(422)
            ->assertJsonPath('message', 'Ulasan hanya dapat diberikan setelah unit kendaraan selesai digunakan dan diserahterimakan kembali.');
    }

    public function test_customer_can_successfully_submit_review(): void
    {
        Sanctum::actingAs($this->customer);

        $response = $this->postJson('/api/reviews', [
            'rental_item_id' => $this->rentalItem->id,
            'rating'         => 5,
            'comment'        => 'Pelayanan sangat luar biasa, mobil bersih dan wangi.',
        ]);

        $response->assertStatus(201)
            ->assertJsonPath('review.rating', 5)
            ->assertJsonPath('review.comment', 'Pelayanan sangat luar biasa, mobil bersih dan wangi.');

        $this->assertDatabaseHas('reviews', [
            'rental_item_id' => $this->rentalItem->id,
            'user_id'        => $this->customer->id,
            'rating'         => 5,
        ]);
    }

    public function test_customer_cannot_review_same_rental_item_twice(): void
    {
        Sanctum::actingAs($this->customer);

        Review::create([
            'rental_item_id' => $this->rentalItem->id,
            'user_id'        => $this->customer->id,
            'vehicle_id'     => $this->vehicle->id,
            'rating'         => 5,
            'comment'        => 'Review pertama',
        ]);

        $response = $this->postJson('/api/reviews', [
            'rental_item_id' => $this->rentalItem->id,
            'rating'         => 4,
            'comment'        => 'Review kedua (harus ditolak)',
        ]);

        $response->assertStatus(422)
            ->assertJsonPath('message', 'Anda telah memberikan ulasan untuk unit armada ini sebelumnya.');
    }
}
