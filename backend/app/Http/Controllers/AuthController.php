<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules\Password;

/*
 * AuthController
 * Menangani alur autentikasi stateless menggunakan Laravel Sanctum:
 * - Registrasi pelanggan baru (POST /api/register)
 * - Login & penerbitan Bearer Token (POST /api/login)
 * - Profil pengguna aktif (GET /api/me)
 * - Logout / pencabutan token (POST /api/logout)
 */
class AuthController extends Controller
{
    /**
     * Registrasi pelanggan baru (role: customer).
     * Endpoint: POST /api/register
     * Akses: Publik
     */
    public function register(Request $request): JsonResponse // Fungsi untuk mendaftarkan pengguna baru dan menerbitkan token akses
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255', 'unique:users,email'],
            'phone' => ['required', 'string', 'max:20'],
            'id_card_number' => ['required', 'string', 'max:30'],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
        ], [
            'name.required' => 'Nama lengkap wajib diisi.',
            'email.required' => 'Alamat email resmi wajib diisi.',
            'email.email' => 'Format alamat email tidak valid.',
            'email.unique' => 'Alamat email sudah terdaftar dalam sistem.',
            'phone.required' => 'Nomor telepon/WhatsApp wajib diisi.',
            'id_card_number.required' => 'Nomor identitas (NIK / No. KTP) wajib diisi.',
            'password.required' => 'Kata sandi wajib diisi.',
            'password.min' => 'Kata sandi minimal 8 karakter.',
            'password.confirmed' => 'Konfirmasi kata sandi tidak cocok.',
        ]);

        $user = User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'phone' => $validated['phone'],
            'id_card_number' => $validated['id_card_number'],
            'password' => Hash::make($validated['password']),
            'role' => 'customer',
        ]);

        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'message' => 'Pendaftaran akun anggota berhasil.',
            'token' => $token,
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'phone' => $user->phone,
                'id_card_number' => $user->id_card_number,
                'role' => $user->role,
                'isLoggedIn' => true,
            ],
        ], 201);
    }

    /**
     * Autentikasi email dan password, menerbitkan Personal Access Token Sanctum.
     * Endpoint: POST /api/login
     * Akses: Publik
     */
    public function login(Request $request): JsonResponse
    {
        $credentials = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ], [
            'email.required' => 'Alamat email resmi wajib diisi.',
            'email.email' => 'Format alamat email tidak valid.',
            'password.required' => 'Kata sandi wajib diisi.',
        ]);

        if (!Auth::attempt($credentials)) {
            return response()->json([
                'message' => 'Kredensial email atau kata sandi tidak cocok.',
            ], 401);
        }

        /** @var User $user */
        $user = Auth::user();

        // Terbitkan token baru untuk sesi login ini
        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'message' => 'Autentikasi berhasil. Selamat datang kembali di KendaraKu Bali Atelier.',
            'token' => $token,
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'phone' => $user->phone,
                'id_card_number' => $user->id_card_number,
                'role' => $user->role,
                'isLoggedIn' => true,
            ],
        ]);
    }

    /**
     * Mengambil profil pengguna yang sedang login berdasarkan token Sanctum.
     * Endpoint: GET /api/me
     * Akses: Auth (Sanctum)
     */
    public function me(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        return response()->json([
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'phone' => $user->phone,
                'id_card_number' => $user->id_card_number,
                'role' => $user->role,
                'isLoggedIn' => true,
            ],
        ]);
    }

    /**
     * Mencabut token akses yang sedang digunakan (Logout).
     * Endpoint: POST /api/logout
     * Akses: Auth (Sanctum)
     */
    public function logout(Request $request): JsonResponse
    {
        // Hapus token yang sedang aktif digunakan untuk request ini
        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'message' => 'Sesi akun berhasil diakhiri.',
        ]);
    }
}

