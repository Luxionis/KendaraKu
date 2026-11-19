<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

/*
 * Test Suite: CustomerProfileTest
 * Menguji fungsionalitas modul profil pelanggan, kepatuhan UU PDP, dan lisensi driver:
 * 1. Role Guard: Hanya role customer yang diizinkan (non-customer ditolak 403)
 * 2. Mengambil profil lengkap beserta computed clearance flags (matriks izin sewa)
 * 3. Memperbarui informasi kontak (nama, telepon/WhatsApp)
 * 4. Pergantian kata sandi dengan validasi verifikasi current_password
 * 5. UU PDP Immutability: Akun dengan kyc_status='verified' DITOLAK saat mengunggah ulang KTP (403)
 * 6. Akun pending/rejected dapat mengunggah ulang berkas e-KTP valid (.jpg/.jpeg)
 * 7. Validasi format file e-KTP menolak ekstensi non-jpg (.png, .pdf)
 * 8. Mengunggah lisensi pengemudi SIM A (Mobil) dan SIM C (Motor)
 */
class CustomerProfileTest extends TestCase
{
    use RefreshDatabase;

    private User $customer;
    private User $admin;

    protected function setUp(): void
    {
        parent::setUp();

        $this->customer = User::factory()->create([
            'name'           => 'I Putu Dalem Parta',
            'email'          => 'parta@kendaraku.id',
            'phone'          => '081234567890',
            'role'           => 'customer',
            'id_card_number' => '5171012345670002',
            'kyc_status'     => 'pending',
            'password'       => Hash::make('Secret123!'),
        ]);

        $this->admin = User::factory()->create([
            'role'     => 'admin',
            'email'    => 'admin@kendaraku.id',
            'password' => Hash::make('AdminSecret123!'),
        ]);
    }

    public function test_non_customer_role_is_forbidden_from_profile_module(): void
    {
        $response = $this->actingAs($this->admin)
            ->getJson('/api/profile');

        $response->assertStatus(403)
            ->assertJsonPath('message', 'Akses ditolak. Modul profil dan lisensi driver khusus diperuntukkan bagi akun pelanggan.');
    }

    public function test_guest_cannot_access_profile_endpoints(): void
    {
        $response = $this->getJson('/api/profile');
        $response->assertStatus(401);
    }

    public function test_customer_can_fetch_profile_with_clearance_matrix(): void
    {
        $verifiedCustomer = User::factory()->create([
            'role'               => 'customer',
            'kyc_status'         => 'verified',
            'ktp_photo_path'     => 'kyc/ktp/sample_ktp.jpg',
            'sim_a_number'       => 'SIMA-5171-9999',
            'sim_a_photo_path'   => 'kyc/sim/sample_sima.jpg',
            'sim_c_number'       => null,
            'sim_c_photo_path'   => null,
        ]);

        $response = $this->actingAs($verifiedCustomer)
            ->getJson('/api/profile');

        $response->assertStatus(200)
            ->assertJsonStructure([
                'user' => [
                    'id',
                    'name',
                    'email',
                    'phone',
                    'id_card_number',
                    'role',
                    'kyc_status',
                    'ktp_photo_url',
                    'sim_a_number',
                    'sim_a_photo_url',
                    'sim_c_number',
                    'sim_c_photo_url',
                    'clearance' => [
                        'has_ktp',
                        'has_sim_a',
                        'has_sim_c',
                        'can_rent_car',
                        'can_rent_motorcycle',
                        'can_rent_with_chauffeur',
                        'is_profile_complete',
                    ],
                ],
            ]);

        // Verifikasi clearance logic: Verified + SIM A => Can rent car = true, Can rent motorcycle = false
        $this->assertTrue($response->json('user.clearance.has_ktp'));
        $this->assertTrue($response->json('user.clearance.has_sim_a'));
        $this->assertFalse($response->json('user.clearance.has_sim_c'));
        $this->assertTrue($response->json('user.clearance.can_rent_car'));
        $this->assertFalse($response->json('user.clearance.can_rent_motorcycle'));
        $this->assertTrue($response->json('user.clearance.can_rent_with_chauffeur'));
    }

    public function test_customer_can_update_contact_information(): void
    {
        $response = $this->actingAs($this->customer)
            ->putJson('/api/profile', [
                'name'  => 'I Putu Dalem Parta Updated',
                'phone' => '087799887766',
            ]);

        $response->assertStatus(200)
            ->assertJsonPath('message', 'Profil akun berhasil diperbarui.')
            ->assertJsonPath('user.name', 'I Putu Dalem Parta Updated')
            ->assertJsonPath('user.phone', '087799887766');

        $this->customer->refresh();
        $this->assertEquals('I Putu Dalem Parta Updated', $this->customer->name);
        $this->assertEquals('087799887766', $this->customer->phone);
    }

    public function test_update_password_requires_valid_current_password(): void
    {
        $response = $this->actingAs($this->customer)
            ->putJson('/api/profile', [
                'current_password'      => 'SalahPassword123!',
                'password'              => 'NewPasswordValid123!',
                'password_confirmation' => 'NewPasswordValid123!',
            ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['current_password']);
    }

    public function test_customer_can_successfully_change_password(): void
    {
        $response = $this->actingAs($this->customer)
            ->putJson('/api/profile', [
                'current_password'      => 'Secret123!',
                'password'              => 'BrandNewPassword999!',
                'password_confirmation' => 'BrandNewPassword999!',
            ]);

        $response->assertStatus(200);

        $this->customer->refresh();
        $this->assertTrue(Hash::check('BrandNewPassword999!', $this->customer->password));
    }

    public function test_verified_ktp_is_strictly_immutable_under_pdp_law(): void
    {
        Storage::fake('public');

        $verifiedCustomer = User::factory()->create([
            'role'           => 'customer',
            'kyc_status'     => 'verified',
            'ktp_photo_path' => 'kyc/ktp/official_ktp.jpg',
        ]);

        $file = UploadedFile::fake()->create('new_attempt.jpg', 1024, 'image/jpeg');

        $response = $this->actingAs($verifiedCustomer)
            ->postJson('/api/profile/upload-ktp', [
                'ktp_photo' => $file,
            ]);

        $response->assertStatus(403)
            ->assertJsonPath('message', 'Dokumen e-KTP Anda telah terverifikasi resmi oleh kurator dan terkunci secara hukum.');
    }

    public function test_unverified_or_rejected_customer_can_upload_ktp(): void
    {
        Storage::fake('public');

        $rejectedCustomer = User::factory()->create([
            'role'                 => 'customer',
            'kyc_status'           => 'rejected',
            'kyc_rejected_reason'  => 'Foto KTP terpotong dan tidak terbaca.',
            'ktp_photo_path'       => 'kyc/ktp/old_broken.jpg',
        ]);

        // Simpan fake file lama untuk verifikasi pembersihan file lama
        Storage::disk('public')->put('kyc/ktp/old_broken.jpg', 'dummy-data');

        $file = UploadedFile::fake()->create('clear_ktp.jpeg', 2048, 'image/jpeg');

        $response = $this->actingAs($rejectedCustomer)
            ->postJson('/api/profile/upload-ktp', [
                'ktp_photo' => $file,
            ]);

        $response->assertStatus(200)
            ->assertJsonPath('user.kyc_status', 'pending');

        $rejectedCustomer->refresh();
        $this->assertEquals('pending', $rejectedCustomer->kyc_status);
        $this->assertNull($rejectedCustomer->kyc_rejected_reason);

        // Verifikasi file baru tersimpan dan file lama terhapus
        Storage::disk('public')->assertExists($rejectedCustomer->ktp_photo_path);
        Storage::disk('public')->assertMissing('kyc/ktp/old_broken.jpg');
    }

    public function test_upload_ktp_rejects_invalid_file_extension(): void
    {
        Storage::fake('public');

        // File format .png dilarang di endpoint KTP (hanya mimes:jpg,jpeg)
        $invalidFile = UploadedFile::fake()->create('ktp.png', 500, 'image/png');

        $response = $this->actingAs($this->customer)
            ->postJson('/api/profile/upload-ktp', [
                'ktp_photo' => $invalidFile,
            ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['ktp_photo']);
    }

    public function test_customer_can_upload_sim_a_and_sim_c_licenses(): void
    {
        Storage::fake('public');

        // 1. Unggah Lisensi SIM A (Mobil)
        $simAFile = UploadedFile::fake()->create('sim_a.jpg', 1500, 'image/jpeg');

        $responseSimA = $this->actingAs($this->customer)
            ->postJson('/api/profile/upload-license', [
                'type'           => 'sim_a',
                'license_number' => 'SIMA-5171-8888',
                'license_photo'  => $simAFile,
            ]);

        $responseSimA->assertStatus(200)
            ->assertJsonPath('user.sim_a_number', 'SIMA-5171-8888');

        $this->customer->refresh();
        $this->assertEquals('SIMA-5171-8888', $this->customer->sim_a_number);
        Storage::disk('public')->assertExists($this->customer->sim_a_photo_path);

        // 2. Unggah Lisensi SIM C (Sepeda Motor)
        $simCFile = UploadedFile::fake()->create('sim_c.png', 1500, 'image/png');

        $responseSimC = $this->actingAs($this->customer)
            ->postJson('/api/profile/upload-license', [
                'type'           => 'sim_c',
                'license_number' => 'SIMC-5171-7777',
                'license_photo'  => $simCFile,
            ]);

        $responseSimC->assertStatus(200)
            ->assertJsonPath('user.sim_c_number', 'SIMC-5171-7777');

        $this->customer->refresh();
        $this->assertEquals('SIMC-5171-7777', $this->customer->sim_c_number);
        Storage::disk('public')->assertExists($this->customer->sim_c_photo_path);
    }
}
