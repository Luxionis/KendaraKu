<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/*
 * Test Suite: AdminMemberKycTest
 * Menguji kepatuhan fungsional dan keamanan otorisasi endpoint kurasi KYC anggota admin (TASK-A03):
 * 1. Proteksi akses: Non-admin ditolak (403 Forbidden)
 * 2. Mengambil daftar anggota customer beserta counter status KYC
 * 3. Eksekusi persetujuan identitas (verify)
 * 4. Eksekusi penolakan identitas (reject) dengan validasi alasan
 */
class AdminMemberKycTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;
    private User $customer;

    protected function setUp(): void
    {
        parent::setUp();

        $this->admin = User::factory()->create([
            'role' => 'admin',
        ]);

        $this->customer = User::factory()->create([
            'role'           => 'customer',
            'id_card_number' => '5171012345670001',
            'ktp_photo_path' => 'kyc/ktp/sample_ktp.jpg',
            'kyc_status'     => 'pending',
        ]);
    }

    public function test_non_admin_cannot_access_members_curation(): void
    {
        $response = $this->actingAs($this->customer)
            ->getJson('/api/admin/members');

        $response->assertStatus(403);
    }

    public function test_admin_can_get_members_list_with_summary_counts(): void
    {
        $response = $this->actingAs($this->admin)
            ->getJson('/api/admin/members');

        $response->assertStatus(200)
            ->assertJsonStructure([
                'counts' => ['all', 'pending', 'verified', 'rejected'],
                'members' => [
                    '*' => [
                        'id',
                        'name',
                        'email',
                        'phone',
                        'id_card_number',
                        'kyc_status',
                        'ktp_photo_url',
                    ],
                ],
            ]);

        $this->assertEquals(1, $response->json('counts.pending'));
    }

    public function test_admin_can_verify_member_kyc(): void
    {
        $response = $this->actingAs($this->admin)
            ->putJson("/api/admin/members/{$this->customer->id}/verify");

        $response->assertStatus(200)
            ->assertJsonPath('member.kyc_status', 'verified');

        $this->customer->refresh();
        $this->assertEquals('verified', $this->customer->kyc_status);
        $this->assertEquals($this->admin->id, $this->customer->kyc_verified_by);
        $this->assertNotNull($this->customer->kyc_verified_at);
        $this->assertNull($this->customer->kyc_rejected_reason);
    }

    public function test_admin_can_reject_member_kyc_with_reason(): void
    {
        $reason = 'Foto e-KTP buram dan NIK tidak terbaca dengan jelas.';

        $response = $this->actingAs($this->admin)
            ->putJson("/api/admin/members/{$this->customer->id}/reject", [
                'reason' => $reason,
            ]);

        $response->assertStatus(200)
            ->assertJsonPath('member.kyc_status', 'rejected');

        $this->customer->refresh();
        $this->assertEquals('rejected', $this->customer->kyc_status);
        $this->assertEquals($reason, $this->customer->kyc_rejected_reason);
        $this->assertEquals($this->admin->id, $this->customer->kyc_verified_by);
    }

    public function test_admin_reject_member_fails_when_reason_is_empty(): void
    {
        $response = $this->actingAs($this->admin)
            ->putJson("/api/admin/members/{$this->customer->id}/reject", [
                'reason' => '',
            ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['reason']);
    }
}
