<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Payment;
use App\Models\Rental;
use App\Models\RentalItem;
use App\Models\ReturnModel;
use App\Models\User;
use App\Models\Vehicle;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

/*
 * =============================================================================
 * ADMIN CONTROLLER — KENDARAKU BALI ATELIER
 * =============================================================================
 * Mengelola seluruh operasi administratif, keuangan, armada, dan siklus transaksi:
 * 1. KPI Metrik & Statistik Operasional
 * 2. Antrean & Verifikasi Pembayaran (DP / Pelunasan)
 * 3. Serah Terima Armada (Handover Dispatch)
 * 4. Pengembalian Parsial & Denda Fisik (Partial Return)
 * 5. CRUD Master Data Armada Kendaraan
 * Akses: Khusus role 'admin' terotentikasi Laravel Sanctum.
 * =============================================================================
 */
class AdminController extends Controller
{
    /* Helper checkAdmin:
     * Memverifikasi apakah pengguna yang melakukan request memiliki otoritas role 'admin'.
     * Mengembalikan response 403 jika pengguna bukan admin.
     */
    private function checkAdmin(Request $request): ?JsonResponse
    {
        $user = $request->user();
        if (!$user || $user->role !== 'admin') {
            return response()->json([
                'message' => 'Akses ditolak. Modul ini hanya dapat diakses oleh Administrator resmi KendaraKu.',
            ], 403);
        }
        return null;
    }

    /* Function getStats:
     * Mengambil ringkasan metrik operasional harian (Executive KPI Strip) untuk dashboard admin:
     * - Antrean verifikasi pembayaran pending
     * - Unit yang sedang aktif di tangan penyewa
     * - Unit yang terancam jatuh tempo / telat
     * - Jumlah armada yang tersedia di garasi
     * - Akumulasi omset pendapatan yang telah terverifikasi
     */
    public function getStats(Request $request): JsonResponse
    {
        if ($deny = $this->checkAdmin($request)) return $deny;

        $pendingPayments = Payment::where('status', 'pending')->count();
        $pendingMembers = User::where('role', 'customer')->where('kyc_status', 'pending')->count();
        $activeRentals = Rental::where('status', 'active')->count();
        $activeUnits = RentalItem::where('status', 'active')->count();
        $availableVehicles = Vehicle::where('status', 'available')->count();
        $totalRevenue = Payment::where('status', 'verified')->sum('amount');

        $overdueItems = RentalItem::where('status', 'active')
            ->whereDate('end_date', '<', Carbon::today())
            ->count();

        return response()->json([
            'pending_payments'   => $pendingPayments,
            'pending_members'    => $pendingMembers,
            'active_rentals'     => $activeRentals,
            'active_units'       => $activeUnits,
            'overdue_units'      => $overdueItems,
            'available_vehicles' => $availableVehicles,
            'total_revenue'      => (float) $totalRevenue,
        ]);
    }

    /* Function getAnalytics:
     * Mengompilasi data analitik dinamis dari database untuk visualisasi chart di konsol admin:
     * 1. Tren omset 7 hari terakhir dari tabel payments berstatus 'verified'.
     * 2. Rasio utilisasi armada dan distribusi status unit (available, rented, maintenance) per kategori.
     * 3. Funnel siklus persewaan dari tabel rentals (pending, approved, active, completed, cancelled).
     * Endpoint : GET /api/admin/analytics
     */
    public function getAnalytics(Request $request): JsonResponse
    {
        if ($deny = $this->checkAdmin($request)) return $deny;

        // 1. Revenue 7 Days Trend (Windowing 7 hari terakhir sampai hari ini)
        $sevenDays = [];
        $dayNames = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
        $monthNames = ['', 'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

        for ($i = 6; $i >= 0; $i--) {
            $date = Carbon::today()->subDays($i);
            $dateStr = $date->format('Y-m-d');
            $label = $dayNames[$date->dayOfWeek] . ', ' . $date->format('d') . ' ' . $monthNames[(int)$date->format('m')];

            $daySum = Payment::where('status', 'verified')
                ->whereDate('created_at', $dateStr)
                ->sum('amount');
            $dayCount = Payment::where('status', 'verified')
                ->whereDate('created_at', $dateStr)
                ->count();

            $sevenDays[] = [
                'date' => $dateStr,
                'label' => $label,
                'amount' => (float) $daySum,
                'transactions' => (int) $dayCount,
            ];
        }

        // 2. Fleet Health & Status Distribution
        $totalVehicles = Vehicle::count();
        $availableCount = Vehicle::where('status', 'available')->count();
        $rentedCount = Vehicle::where('status', 'rented')->count();
        $maintenanceCount = Vehicle::where('status', 'maintenance')->count();
        $utilizationRate = $totalVehicles > 0 ? round(($rentedCount / $totalVehicles) * 100, 1) : 0;

        // Breakdown per kategori armada
        $categories = Category::withCount('vehicles')->get()->map(function ($cat) {
            $total = $cat->vehicles_count;
            $rented = Vehicle::where('category_id', $cat->id)->where('status', 'rented')->count();
            $available = Vehicle::where('category_id', $cat->id)->where('status', 'available')->count();
            return [
                'name' => $cat->name,
                'slug' => $cat->slug,
                'total' => $total,
                'rented' => $rented,
                'available' => $available,
            ];
        });

        // 3. Rental Lifecycle Funnel
        $funnel = [
            'pending'   => Rental::where('status', 'pending')->count(),
            'approved'  => Rental::where('status', 'approved')->count(),
            'active'    => Rental::where('status', 'active')->count(),
            'completed' => Rental::where('status', 'completed')->count(),
            'cancelled' => Rental::where('status', 'cancelled')->count(),
        ];

        return response()->json([
            'revenue_trend' => $sevenDays,
            'fleet_health' => [
                'total'            => $totalVehicles,
                'available'        => $availableCount,
                'rented'           => $rentedCount,
                'maintenance'      => $maintenanceCount,
                'utilization_rate' => $utilizationRate,
                'categories'       => $categories,
            ],
            'rental_funnel' => $funnel,
        ]);
    }

    /* Function getPayments:
     * Mengambil daftar seluruh riwayat & antrean pembayaran dengan filter status opsional.
     * Endpoint : GET /api/admin/payments
     */
    public function getPayments(Request $request): JsonResponse
    {
        if ($deny = $this->checkAdmin($request)) return $deny;

        $query = Payment::with([
            'rental.user:id,name,email,phone',
            'rental.items.vehicle:id,name,license_plate,image_url',
            'verifier:id,name',
        ])->latest();

        if ($request->filled('status') && $request->status !== 'all') {
            $query->where('status', $request->status);
        }

        return response()->json($query->get());
    }

    /* Function verifyPayment:
     * Memverifikasi bukti pembayaran DP atau pelunasan dari penyewa.
     * Mengubah status payment menjadi 'verified', mencatat admin pemverifikasi,
     * dan jika pembayaran adalah DP, otomatis menaikkan status rental dari 'pending' ke 'approved'.
     * Endpoint : PUT /api/admin/payments/{id}/verify
     */
    public function verifyPayment(Request $request, int $id): JsonResponse
    {
        if ($deny = $this->checkAdmin($request)) return $deny;

        $payment = Payment::with('rental')->findOrFail($id);

        return DB::transaction(function () use ($payment, $request) {
            $payment->update([
                'status'      => 'verified',
                'verified_by' => $request->user()->id,
            ]);

            // Jika status rental masih pending dan pembayaran DP diverifikasi, naikkan ke approved
            if ($payment->rental && $payment->rental->status === 'pending') {
                $payment->rental->update(['status' => 'approved']);
            }

            return response()->json([
                'message' => "Pembayaran #{$payment->id} berhasil diverifikasi. Status invoice diperbarui.",
                'payment' => $payment->fresh(['rental.user', 'verifier']),
            ]);
        });
    }

    /* Function rejectPayment:
     * Menolak bukti pembayaran yang tidak sesuai disertai alasan penolakan.
     * Endpoint : PUT /api/admin/payments/{id}/reject
     */
    public function rejectPayment(Request $request, int $id): JsonResponse
    {
        if ($deny = $this->checkAdmin($request)) return $deny;

        $request->validate([
            'reason' => 'nullable|string|max:255',
        ]);

        $payment = Payment::with('rental')->findOrFail($id);

        return DB::transaction(function () use ($payment, $request) {
            $payment->update([
                'status'      => 'rejected',
                'verified_by' => $request->user()->id,
            ]);

            if ($request->filled('reason') && $payment->rental) {
                $currentNotes = $payment->rental->notes ? $payment->rental->notes . ' | ' : '';
                $payment->rental->update([
                    'notes' => $currentNotes . 'Bukti bayar ditolak: ' . $request->reason,
                ]);
            }

            return response()->json([
                'message' => "Bukti pembayaran #{$payment->id} telah ditolak.",
                'payment' => $payment->fresh(['rental.user', 'verifier']),
            ]);
        });
    }

    /* Function getRentals:
     * Mengambil seluruh data reservasi transaksi penyewaan (master-detail) untuk konsol admin.
     * Endpoint : GET /api/admin/rentals
     */
    public function getRentals(Request $request): JsonResponse
    {
        if ($deny = $this->checkAdmin($request)) return $deny;

        $query = Rental::with([
            'user:id,name,email,phone,id_card_number',
            'items.vehicle.category:id,name,slug',
            'items.addons',
            'items.returnRecord',
            'payments',
        ])->latest();

        if ($request->filled('status') && $request->status !== 'all') {
            $query->where('status', $request->status);
        }

        return response()->json($query->get());
    }

    /* Function handoverRental:
     * Melakukan serah terima unit kendaraan kepada penyewa (Handover Dispatch).
     * Mengubah status transaksi rental menjadi 'active', mengaktifkan rental_items,
     * dan mengunci status kendaraan di database menjadi 'rented'.
     * Endpoint : PUT /api/admin/rentals/{id}/handover
     */
    public function handoverRental(Request $request, int $id): JsonResponse
    {
        if ($deny = $this->checkAdmin($request)) return $deny;

        $rental = Rental::with('items.vehicle')->findOrFail($id);

        if (!in_array($rental->status, ['approved', 'pending'])) {
            return response()->json([
                'message' => "Transaksi #{$rental->booking_code} tidak dapat diserahterimakan (Status saat ini: {$rental->status}).",
            ], 422);
        }

        return DB::transaction(function () use ($rental) {
            // Update transaksi induk menjadi active
            $rental->update(['status' => 'active']);

            // Update setiap item armada menjadi active & status mobil menjadi rented
            foreach ($rental->items as $item) {
                $item->update(['status' => 'active']);
                if ($item->vehicle) {
                    $item->vehicle->update(['status' => 'rented']);
                }
            }

            return response()->json([
                'message' => "Serah terima kunci untuk reservasi #{$rental->booking_code} sukses. Armada resmi aktif beroperasi.",
                'rental'  => $rental->fresh(['items.vehicle', 'user']),
            ]);
        });
    }

    /* Function processReturn:
     * Memproses pengembalian parsial (Partial Return) per unit kendaraan dari transaksi sewa.
     * Menghitung denda keterlambatan secara otomatis, mencatat denda kerusakan fisik,
     * mengembalikan status armada menjadi 'available', dan memperbarui status invoice menjadi 'completed'
     * jika seluruh unit dalam transaksi telah berhasil dikembalikan.
     * Endpoint : POST /api/admin/returns
     */
    public function processReturn(Request $request): JsonResponse
    {
        if ($deny = $this->checkAdmin($request)) return $deny;

        $request->validate([
            'rental_item_id' => 'required|exists:rental_items,id',
            'return_date'    => 'required|date',
            'damage_notes'   => 'nullable|string',
            'damage_fine'    => 'nullable|numeric|min:0',
        ]);

        $item = RentalItem::with(['rental', 'vehicle'])->findOrFail($request->rental_item_id);

        if ($item->status === 'returned') {
            return response()->json([
                'message' => 'Unit armada ini sudah pernah dikembalikan sebelumnya.',
            ], 422);
        }

        return DB::transaction(function () use ($item, $request) {
            $returnDate = Carbon::parse($request->return_date)->startOfDay();
            $endDate = Carbon::parse($item->end_date)->startOfDay();

            // Hitung hari keterlambatan jika tanggal pengembalian melebihi jadwal end_date
            $lateDays = 0;
            if ($returnDate->gt($endDate)) {
                $lateDays = $endDate->diffInDays($returnDate);
            }

            // Denda keterlambatan dihitung dari: late_days * tarif harian
            $dailyRate = (float) ($item->vehicle ? $item->vehicle->daily_rate : 0);
            $lateFine = $lateDays * $dailyRate;
            $damageFine = (float) ($request->damage_fine ?? 0);
            $totalFine = $lateFine + $damageFine;

            // Buat record riwayat pengembalian di tabel returns
            $returnRecord = ReturnModel::create([
                'rental_item_id' => $item->id,
                'return_date'    => $returnDate->toDateString(),
                'late_days'      => $lateDays,
                'fine_amount'    => $totalFine,
                'damage_notes'   => $request->damage_notes ?? ($lateDays > 0 ? "Keterlambatan {$lateDays} hari." : 'Kondisi prima tanpa kendala.'),
            ]);

            // Update status rental_item menjadi returned
            $item->update(['status' => 'returned']);

            // Kembalikan status mobil di tabel vehicles menjadi available
            if ($item->vehicle) {
                $item->vehicle->update(['status' => 'available']);
            }

            // Periksa apakah seluruh unit di transaksi sewa induk sudah dikembalikan
            $remainingActiveItems = RentalItem::where('rental_id', $item->rental_id)
                ->where('status', '!=', 'returned')
                ->count();

            $isCompleted = false;
            if ($remainingActiveItems === 0 && $item->rental) {
                $item->rental->update(['status' => 'completed']);
                $isCompleted = true;
            }

            return response()->json([
                'message'        => "Unit {$item->vehicle->name} ({$item->vehicle->license_plate}) berhasil dikembalikan. Status armada kembali TERSEDIA.",
                'return_record'  => $returnRecord,
                'late_days'      => $lateDays,
                'late_fine'      => $lateFine,
                'damage_fine'    => $damageFine,
                'total_fine'     => $totalFine,
                'is_completed'   => $isCompleted,
            ]);
        });
    }

    /* Function getReturns:
     * Mengambil laporan riwayat pengembalian unit armada dan denda keterlambatan/kerusakan.
     * Endpoint : GET /api/admin/returns
     */
    public function getReturns(Request $request): JsonResponse
    {
        if ($deny = $this->checkAdmin($request)) return $deny;

        $returns = ReturnModel::with([
            'rentalItem.vehicle.category:id,name,slug',
            'rentalItem.rental.user:id,name,email,phone',
        ])->latest()->get();

        return response()->json($returns);
    }

    /* Function storeVehicle:
     * Menambahkan unit armada baru ke database katalog.
     * Endpoint : POST /api/admin/vehicles
     */
    public function storeVehicle(Request $request): JsonResponse
    {
        if ($deny = $this->checkAdmin($request)) return $deny;

        $validated = $request->validate([
            'name'          => 'required|string|max:100',
            'category_id'   => 'required|exists:categories,id',
            'license_plate' => 'required|string|max:20|unique:vehicles,license_plate',
            'daily_rate'    => 'required|numeric|min:50000',
            'status'        => 'nullable|in:available,rented,maintenance',
            'image_url'     => 'nullable|url',
        ]);

        $vehicle = Vehicle::create([
            'name'          => $validated['name'],
            'category_id'   => $validated['category_id'],
            'license_plate' => strtoupper($validated['license_plate']),
            'daily_rate'    => $validated['daily_rate'],
            'status'        => $validated['status'] ?? 'available',
            'image_url'     => $validated['image_url'] ?? 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=1200&q=85',
        ]);

        return response()->json([
            'message' => "Armada baru {$vehicle->name} ({$vehicle->license_plate}) berhasil didaftarkan.",
            'vehicle' => $vehicle->load('category:id,name,slug,description'),
        ], 201);
    }

    /* Function updateVehicle:
     * Memperbarui informasi tarif harian, kategori, nama, atau status armada (misal: maintenance).
     * Endpoint : PUT /api/admin/vehicles/{id}
     */
    public function updateVehicle(Request $request, int $id): JsonResponse
    {
        if ($deny = $this->checkAdmin($request)) return $deny;

        $vehicle = Vehicle::findOrFail($id);

        $validated = $request->validate([
            'name'          => 'sometimes|required|string|max:100',
            'category_id'   => 'sometimes|required|exists:categories,id',
            'license_plate' => "sometimes|required|string|max:20|unique:vehicles,license_plate,{$id}",
            'daily_rate'    => 'sometimes|required|numeric|min:50000',
            'status'        => 'sometimes|required|in:available,rented,maintenance',
            'image_url'     => 'nullable|url',
        ]);

        $vehicle->update($validated);

        return response()->json([
            'message' => "Data armada {$vehicle->name} berhasil diperbarui.",
            'vehicle' => $vehicle->fresh('category:id,name,slug,description'),
        ]);
    }

    /* Function deleteVehicle:
     * Menghapus unit armada dari database jika tidak sedang terikat pada transaksi sewa aktif.
     * Endpoint : DELETE /api/admin/vehicles/{id}
     */
    public function deleteVehicle(Request $request, int $id): JsonResponse
    {
        if ($deny = $this->checkAdmin($request)) return $deny;

        $vehicle = Vehicle::findOrFail($id);

        // Validasi: Jangan hapus kendaraan jika memiliki transaksi rental aktif
        $hasActiveRentals = RentalItem::where('vehicle_id', $id)
            ->whereIn('status', ['pending', 'active'])
            ->exists();

        if ($hasActiveRentals) {
            return response()->json([
                'message' => "Armada {$vehicle->name} tidak dapat dihapus karena masih terikat pada reservasi sewa aktif.",
            ], 422);
        }

        $vehicle->delete();

        return response()->json([
            'message' => "Armada {$vehicle->name} ({$vehicle->license_plate}) berhasil dihapus.",
        ]);
    }

    /*
     * =========================================================================
     * MODUL KURASI KEANGGOTAAN & VERIFIKASI IDENTITAS KYC (TASK-A03)
     * =========================================================================
     */

    /*
     * Fungsi : getMembers
     * Tujuan : Mengambil daftar seluruh anggota customer dengan filter status KYC dan pencarian.
     * Logika : Mengambil user role 'customer', menerapkan filter status kyc (pending/verified/rejected)
     *          dan pencarian multi-kolom (nama, email, phone, NIK). Mengembalikan data anggota beserta
     *          ringkasan counter status KYC untuk indikator badge konsol admin.
     * Endpoint : GET /api/admin/members
     */
    public function getMembers(Request $request): JsonResponse
    {
        if ($deny = $this->checkAdmin($request)) return $deny;

        $baseQuery = User::where('role', 'customer');

        // Ringkasan counter untuk tab navigasi dan badge notifikasi admin
        $counts = [
            'all'      => (clone $baseQuery)->count(),
            'pending'  => (clone $baseQuery)->where('kyc_status', 'pending')->count(),
            'verified' => (clone $baseQuery)->where('kyc_status', 'verified')->count(),
            'rejected' => (clone $baseQuery)->where('kyc_status', 'rejected')->count(),
        ];

        $query = User::where('role', 'customer')
            ->with(['kycVerifier:id,name,email'])
            ->withCount('rentals');

        // Filter berdasarkan status KYC jika ditentukan
        if ($request->filled('status') && in_array($request->status, ['pending', 'verified', 'rejected'])) {
            $query->where('kyc_status', $request->status);
        }

        // Pencarian teks: nama lengkap, email, nomor HP/WhatsApp, atau nomor NIK
        if ($request->filled('search')) {
            $search = trim($request->search);
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%")
                  ->orWhere('phone', 'like', "%{$search}%")
                  ->orWhere('id_card_number', 'like', "%{$search}%");
            });
        }

        // Prioritaskan anggota 'pending' di baris paling atas agar segera ditinjau kurator
        $members = $query->orderByRaw("
            CASE 
                WHEN kyc_status = 'pending' THEN 1 
                WHEN kyc_status = 'rejected' THEN 2 
                ELSE 3 
            END ASC
        ")->latest('id')->get();

        return response()->json([
            'counts'  => $counts,
            'members' => $members,
        ]);
    }

    /*
     * Fungsi : verifyMember
     * Tujuan : Menyetujui verifikasi identitas e-KTP (KYC) pelanggan.
     * Logika : Memvalidasi role pengguna adalah customer, mengupdate status KYC menjadi 'verified',
     *          mencatat timestamp verifikasi dan ID admin verifikator, serta membersihkan rejected reason.
     * Endpoint : PUT /api/admin/members/{id}/verify
     */
    public function verifyMember(Request $request, int $id): JsonResponse
    {
        if ($deny = $this->checkAdmin($request)) return $deny;

        $member = User::where('role', 'customer')->findOrFail($id);

        $member->update([
            'kyc_status'          => 'verified',
            'kyc_verified_at'     => Carbon::now(),
            'kyc_verified_by'     => $request->user()->id,
            'kyc_rejected_reason' => null,
        ]);

        return response()->json([
            'message' => "Identitas e-KTP anggota {$member->name} berhasil diverifikasi secara resmi.",
            'member'  => $member->fresh('kycVerifier'),
        ]);
    }

    /*
     * Fungsi : rejectMember
     * Tujuan : Menolak verifikasi identitas e-KTP pelanggan dengan menyertakan alasan penolakan.
     * Logika : Memvalidasi alasan penolakan kurator, mengupdate kyc_status menjadi 'rejected',
     *          menyimpan alasan penolakan pada kyc_rejected_reason, dan mencatat admin kurator.
     * Endpoint : PUT /api/admin/members/{id}/reject
     */
    public function rejectMember(Request $request, int $id): JsonResponse
    {
        if ($deny = $this->checkAdmin($request)) return $deny;

        $validated = $request->validate([
            'reason' => ['required', 'string', 'max:500'],
        ], [
            'reason.required' => 'Alasan penolakan berkas KYC wajib diisi oleh kurator admin.',
            'reason.max'      => 'Alasan penolakan maksimal 500 karakter.',
        ]);

        $member = User::where('role', 'customer')->findOrFail($id);

        $member->update([
            'kyc_status'          => 'rejected',
            'kyc_rejected_reason' => $validated['reason'],
            'kyc_verified_at'     => null,
            'kyc_verified_by'     => $request->user()->id,
        ]);

        return response()->json([
            'message' => "Verifikasi identitas anggota {$member->name} telah ditolak dengan catatan kurasi.",
            'member'  => $member->fresh('kycVerifier'),
        ]);
    }
}
