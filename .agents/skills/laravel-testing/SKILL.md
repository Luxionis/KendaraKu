---
name: laravel-testing
description: >-
  Author robust, clean Laravel test suites using PHPUnit / Pest: API feature tests,
  Sanctum authentication assertions, JSON schema validation, HTTP status code checks,
  and transaction rollback safety.
---

# 🧪 Laravel Testing: API Feature & Unit Testing
*Core Philosophy: "Untested endpoints are broken endpoints waiting to be discovered by users."*

---

## ⚡ The Testing Rules

1. **Feature Test Structure for Every API Endpoint:**
   Every controller method must have corresponding feature tests covering:
   - Happy Path: Successful response with 200/201 and expected JSON envelope.
   - Validation Failure: Missing or invalid parameters returning 422 with Indonesian error messages.
   - Unauthorized Access: Requesting protected endpoints without Sanctum token returns 401.
   - Forbidden Action: Requesting unauthorized actions (e.g. non-admin verifying KYC) returns 403.

2. **Database Isolation (`RefreshDatabase`):**
   Always use `use RefreshDatabase;` in test classes to ensure test databases are reset after each run without leaking dirty states.

3. **Sanctum Authentication Helper:**
   Authenticate test requests using `Sanctum::actingAs()`:
   ```php
   public function test_customer_can_fetch_their_own_profile(): void
   {
       $user = User::factory()->create(['role' => 'customer']);

       $response = $this->actingAs($user, 'sanctum')
           ->getJson('/api/profile');

       $response->assertStatus(200)
           ->assertJsonPath('success', true)
           ->assertJsonStructure([
               'data' => [
                   'id', 'name', 'email', 'kyc_status',
                   'clearance' => ['can_rent_car', 'can_rent_motorcycle']
               ]
           ]);
   }
   ```

4. **Testing File Uploads (`UploadedFile::fake()`):**
   Test multipart file uploads without touching real storage:
   ```php
   Storage::fake('public');
   $file = UploadedFile::fake()->image('ktp.jpg', 800, 600)->size(2048);

   $response = $this->actingAs($user, 'sanctum')
       ->postJson('/api/profile/ktp', ['ktp_photo' => $file]);

   $response->assertStatus(200);
   Storage::disk('public')->assertExists('kyc/ktp/' . $file->hashName());
   ```
