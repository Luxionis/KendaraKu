<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;

/*
 * CustomerProfileController
 * Menangani manajemen profil mandiri dan lisensi driver bagi akun pelanggan (role: customer):
 * - GET  /api/profile               : Mengambil dossier profil, URL KTP/SIM, dan computed clearance flags
 * - PUT  /api/profile               : Memperbarui nama, telepon, email, dan pergantian password aman
 * - POST /api/profile/upload-ktp    : Pengajuan ulang e-KTP (dengan guard 403 immutability saat verified)
 * - POST /api/profile/upload-license: Perekaman one-time SIM A / SIM C permanen (bebas bentrok dengan checkout)
 */
class CustomerProfileController extends Controller
{
    /**
     * Role Guard Helper: Memastikan pengguna yang mengakses adalah customer terdaftar.
     */
    protected function ensureCustomerRole(User $user): void
    {
        if ($user->role !== 'customer') {
            abort(response()->json([
                'message' => 'Akses ditolak. Modul profil dan lisensi driver khusus diperuntukkan bagi akun pelanggan.',
            ], 403));
        }
    }

    /**
     * Mengambil dossier data profil lengkap pelanggan login beserta computed clearance status.
     * Endpoint: GET /api/profile
     * Akses: Auth (Sanctum) - Customer Only
     */
    public function show(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();
        $this->ensureCustomerRole($user);

        $hasKtp = !empty($user->ktp_photo_path);
        $hasSimA = !empty($user->sim_a_photo_path);
        $hasSimC = !empty($user->sim_c_photo_path);
        $isKycVerified = ($user->kyc_status === 'verified');

        $clearance = [
            'has_ktp' => $hasKtp,
            'has_sim_a' => $hasSimA,
            'has_sim_c' => $hasSimC,
            'can_rent_car' => $isKycVerified && $hasSimA,
            'can_rent_motorcycle' => $isKycVerified && $hasSimC,
            'can_rent_with_chauffeur' => $isKycVerified,
            'is_profile_complete' => $isKycVerified && ($hasSimA || $hasSimC),
        ];

        return response()->json([
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'phone' => $user->phone,
                'id_card_number' => $user->id_card_number,
                'role' => $user->role,
                'kyc_status' => $user->kyc_status ?? 'unverified',
                'kyc_rejected_reason' => $user->kyc_rejected_reason,
                'kyc_verified_at' => $user->kyc_verified_at,
                'ktp_photo_url' => $user->ktp_photo_url,
                'sim_a_number' => $user->sim_a_number,
                'sim_a_photo_url' => $user->sim_a_photo_url,
                'sim_c_number' => $user->sim_c_number,
                'sim_c_photo_url' => $user->sim_c_photo_url,
                'clearance' => $clearance,
            ],
        ]);
    }

    /**
     * Memperbarui informasi kontak profil (nama, telepon, email) dan pergantian kata sandi aman.
     * Endpoint: PUT /api/profile
     * Akses: Auth (Sanctum) - Customer Only
     */
    public function update(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();
        $this->ensureCustomerRole($user);

        $validated = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            'phone' => ['sometimes', 'required', 'string', 'max:20'],
            'email' => [
                'sometimes',
                'required',
                'string',
                'email',
                'max:255',
                Rule::unique('users', 'email')->ignore($user->id),
            ],
            'current_password' => ['required_with:password', 'nullable', 'current_password'],
            'password' => ['nullable', 'string', 'min:8', 'confirmed'],
        ], [
            'name.required' => 'Nama lengkap wajib diisi.',
            'phone.required' => 'Nomor telepon/WhatsApp wajib diisi.',
            'email.required' => 'Alamat email resmi wajib diisi.',
            'email.email' => 'Format alamat email tidak valid.',
            'email.unique' => 'Alamat email sudah digunakan oleh akun lain.',
            'current_password.required_with' => 'Kata sandi saat ini wajib diisi untuk melakukan perubahan kata sandi.',
            'current_password.current_password' => 'Kata sandi saat ini tidak cocok dengan data kami.',
            'password.min' => 'Kata sandi baru minimal 8 karakter.',
            'password.confirmed' => 'Konfirmasi kata sandi baru tidak cocok.',
        ]);

        if (isset($validated['name'])) {
            $user->name = $validated['name'];
        }
        if (isset($validated['phone'])) {
            $user->phone = $validated['phone'];
        }
        if (isset($validated['email'])) {
            $user->email = $validated['email'];
        }
        if (!empty($validated['password'])) {
            $user->password = Hash::make($validated['password']);
        }

        $user->save();

        return response()->json([
            'message' => 'Profil akun berhasil diperbarui.',
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'phone' => $user->phone,
                'id_card_number' => $user->id_card_number,
                'role' => $user->role,
                'kyc_status' => $user->kyc_status ?? 'unverified',
                'ktp_photo_url' => $user->ktp_photo_url,
                'sim_a_number' => $user->sim_a_number,
                'sim_a_photo_url' => $user->sim_a_photo_url,
                'sim_c_number' => $user->sim_c_number,
                'sim_c_photo_url' => $user->sim_c_photo_url,
            ],
        ]);
    }

    /**
     * Pengajuan ulang berkas foto fisik e-KTP.
     * Dilengkapi guard immutability hukum: Menolak dengan 403 Forbidden jika akun telah berstatus verified.
     * Endpoint: POST /api/profile/upload-ktp
     * Akses: Auth (Sanctum) - Customer Only
     */
    public function uploadKtp(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();
        $this->ensureCustomerRole($user);

        // Guard Immutability: Tolak pengubahan dokumen e-KTP yang telah diverifikasi resmi
        if ($user->kyc_status === 'verified') {
            return response()->json([
                'message' => 'Dokumen e-KTP Anda telah terverifikasi resmi oleh kurator dan terkunci secara hukum.',
            ], 403);
        }

        $request->validate([
            'ktp_photo' => ['required', 'file', 'mimes:jpg,jpeg', 'max:5120'],
        ], [
            'ktp_photo.required' => 'Foto fisik e-KTP wajib diunggah.',
            'ktp_photo.file' => 'Berkas e-KTP harus berupa berkas digital yang valid.',
            'ktp_photo.mimes' => 'Format berkas e-KTP harus berupa foto .jpg atau .jpeg.',
            'ktp_photo.max' => 'Ukuran berkas e-KTP tidak boleh melebihi 5 MB.',
        ]);

        // Bersihkan berkas fisik lama dari storage public
        if ($user->ktp_photo_path && Storage::disk('public')->exists($user->ktp_photo_path)) {
            Storage::disk('public')->delete($user->ktp_photo_path);
        }

        // Simpan berkas e-KTP baru ke folder storage/app/public/kyc/ktp/
        $ktpPath = $request->file('ktp_photo')->store('kyc/ktp', 'public');

        // Reset status akun kembali ke 'pending' untuk kurasi ulang admin
        $user->ktp_photo_path = $ktpPath;
        $user->kyc_status = 'pending';
        $user->kyc_rejected_reason = null;
        $user->save();

        return response()->json([
            'message' => 'Dokumen e-KTP berhasil diunggah ulang. Status verifikasi akun beralih ke peninjauan kurator (pending).',
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'phone' => $user->phone,
                'id_card_number' => $user->id_card_number,
                'role' => $user->role,
                'kyc_status' => $user->kyc_status,
                'ktp_photo_url' => $user->ktp_photo_url,
                'sim_a_number' => $user->sim_a_number,
                'sim_a_photo_url' => $user->sim_a_photo_url,
                'sim_c_number' => $user->sim_c_number,
                'sim_c_photo_url' => $user->sim_c_photo_url,
            ],
        ]);
    }

    /**
     * Perekaman one-time nomor dan foto fisik lisensi mengemudi (SIM A atau SIM C).
     * Dokumen melekat permanen di profil pengguna untuk mengotorisasi seluruh reservasi sewa masa depan.
     * Endpoint: POST /api/profile/upload-license
     * Akses: Auth (Sanctum) - Customer Only
     */
    public function uploadLicense(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();
        $this->ensureCustomerRole($user);

        $validated = $request->validate([
            'type' => ['required', 'in:sim_a,sim_c'],
            'license_number' => ['required', 'string', 'max:50'],
            'license_photo' => ['required', 'file', 'mimes:jpg,jpeg,png', 'max:5120'],
        ], [
            'type.required' => 'Jenis lisensi driver wajib ditentukan (sim_a atau sim_c).',
            'type.in' => 'Jenis lisensi driver harus berupa SIM A (Mobil) atau SIM C (Sepeda Motor).',
            'license_number.required' => 'Nomor resmi lisensi driver wajib diisi.',
            'license_photo.required' => 'Foto fisik berkas lisensi driver wajib diunggah.',
            'license_photo.mimes' => 'Format berkas lisensi harus berupa foto .jpg, .jpeg, atau .png.',
            'license_photo.max' => 'Ukuran berkas lisensi tidak boleh melebihi 5 MB.',
        ]);

        $type = $validated['type'];
        $licenseNumber = $validated['license_number'];
        $storedPath = $request->file('license_photo')->store('kyc/sim', 'public');

        if ($type === 'sim_a') {
            // Bersihkan berkas SIM A lama jika ada
            if ($user->sim_a_photo_path && Storage::disk('public')->exists($user->sim_a_photo_path)) {
                Storage::disk('public')->delete($user->sim_a_photo_path);
            }
            $user->sim_a_number = $licenseNumber;
            $user->sim_a_photo_path = $storedPath;
            $label = 'SIM A (Mobil & Supercar)';
        } else {
            // Bersihkan berkas SIM C lama jika ada
            if ($user->sim_c_photo_path && Storage::disk('public')->exists($user->sim_c_photo_path)) {
                Storage::disk('public')->delete($user->sim_c_photo_path);
            }
            $user->sim_c_number = $licenseNumber;
            $user->sim_c_photo_path = $storedPath;
            $label = 'SIM C (Sepeda Motor)';
        }

        $user->save();

        return response()->json([
            'message' => "Lisensi driver {$label} berhasil disimpan permanen ke profil akun Anda.",
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'phone' => $user->phone,
                'id_card_number' => $user->id_card_number,
                'role' => $user->role,
                'kyc_status' => $user->kyc_status ?? 'unverified',
                'ktp_photo_url' => $user->ktp_photo_url,
                'sim_a_number' => $user->sim_a_number,
                'sim_a_photo_url' => $user->sim_a_photo_url,
                'sim_c_number' => $user->sim_c_number,
                'sim_c_photo_url' => $user->sim_c_photo_url,
            ],
        ]);
    }
}
