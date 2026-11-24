<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Handover;
use App\Models\Payment;
use App\Models\Rental;
use App\Models\RentalItem;
use App\Models\ReturnModel;
use App\Models\User;
use App\Models\Vehicle;
use App\Mail\RentalApprovedMail;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;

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

            if ($payment->rental) {
                $rental = $payment->rental;

                // 1. Jika pembayaran DP diverifikasi saat rental masih pending, naikkan status ke approved
                if ($payment->payment_type === 'dp' && $rental->status === 'pending') {
                    $rental->update(['status' => 'approved']);

                    // Dispatch notifikasi email persetujuan sewa via Laravel Queue (README Bonus)
                    $rental->loadMissing(['user', 'items.vehicle', 'items.addons', 'payments']);
                    if ($rental->user && !empty($rental->user->email)) {
                        Mail::to($rental->user->email)->queue(new RentalApprovedMail($rental));
                    }
                }

                // 2. Jika pembayaran settlement atau fine diverifikasi, periksa apakah seluruh unit sudah returned dan denda lunas
                if (in_array($payment->payment_type, ['settlement', 'fine'])) {
                    $unreturnedCount = RentalItem::where('rental_id', $rental->id)
                        ->where('status', '!=', 'returned')
                        ->count();

                    // Cek total denda dari tabel returns
                    $totalFineAmount = ReturnModel::whereHas('rentalItem', fn ($q) => $q->where('rental_id', $rental->id))
                        ->sum('fine_amount');

                    // Cek pembayaran denda yang sudah diverifikasi
                    $verifiedFinePaid = Payment::where('rental_id', $rental->id)
                        ->where('payment_type', 'fine')
                        ->where('status', 'verified')
                        ->sum('amount');

                    $isFineSettled = ($totalFineAmount <= 0) || ($verifiedFinePaid >= $totalFineAmount);

                    if ($unreturnedCount === 0 && $isFineSettled && in_array($rental->status, ['active', 'approved'])) {
                        $rental->update(['status' => 'completed']);
                    }
                }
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
     * Dilengkapi filter status, quick search (booking code, user, plat), filter jatuh tempo, dan relasi BAST handovers.
     * Endpoint : GET /api/admin/rentals
     */
    public function getRentals(Request $request): JsonResponse
    {
        if ($deny = $this->checkAdmin($request)) return $deny;

        $query = Rental::with([
            'user:id,name,email,phone,id_card_number,kyc_status,sim_a_number,sim_c_number',
            'items.vehicle.category:id,name,slug',
            'items.addons',
            'items.handover',
            'items.returnRecord',
            'payments',
        ])->latest();

        if ($request->filled('status') && $request->status !== 'all') {
            $query->where('status', $request->status);
        }

        if ($request->filled('search')) {
            $term = trim($request->input('search'));
            $query->where(function ($q) use ($term) {
                $q->where('booking_code', 'like', "%{$term}%")
                  ->orWhereHas('user', function ($uq) use ($term) {
                      $uq->where('name', 'like', "%{$term}%")
                         ->orWhere('phone', 'like', "%{$term}%")
                         ->orWhere('id_card_number', 'like', "%{$term}%");
                  })
                  ->orWhereHas('items.vehicle', function ($vq) use ($term) {
                      $vq->where('name', 'like', "%{$term}%")
                         ->orWhere('license_plate', 'like', "%{$term}%");
                  });
            });
        }

        if ($request->filled('due_filter')) {
            $today = Carbon::today()->format('Y-m-d');
            if ($request->input('due_filter') === 'due_today') {
                $query->where('status', 'active')
                      ->whereHas('items', function ($iq) use ($today) {
                          $iq->where('end_date', $today);
                      });
            } elseif ($request->input('due_filter') === 'overdue') {
                $query->where('status', 'active')
                      ->whereHas('items', function ($iq) use ($today) {
                          $iq->where('end_date', '<', $today);
                      });
            }
        }

        return response()->json($query->get());
    }

    /* Function handoverRental:
     * Melakukan serah terima unit kendaraan kepada penyewa (Handover Dispatch) & BAST Digital.
     * Merekam Odometer KM awal, Level BBM, Checklist STNK/Kunci/Tools, lokasi, dan foto inspeksi.
     * Mengubah status transaksi rental menjadi 'active', mengaktifkan rental_items,
     * dan mengunci status kendaraan di database menjadi 'rented'.
     * Endpoint : POST|PUT /api/admin/rentals/{id}/handover
     */
    public function handoverRental(Request $request, int $id): JsonResponse
    {
        if ($deny = $this->checkAdmin($request)) return $deny;

        $admin = $request->user();
        $rental = Rental::with(['items.vehicle', 'user', 'payments'])->findOrFail($id);

        if (!in_array($rental->status, ['approved', 'pending'])) {
            return response()->json([
                'message' => "Transaksi #{$rental->booking_code} tidak dapat diserahterimakan karena berstatus '{$rental->status}'.",
            ], 422);
        }

        // Strict Settlement Invariant Guard (fsm-rental):
        // Serah terima armada hanya boleh disahkan jika transaksi telah LUNAS 100% (Settlement terverifikasi)
        $verifiedPaid = (float) $rental->payments
            ->where('status', 'verified')
            ->whereIn('payment_type', ['dp', 'settlement'])
            ->sum('amount');

        $grandTotal = (float) $rental->grand_total;
        $hasPendingSettlement = $rental->payments
            ->where('payment_type', 'settlement')
            ->where('status', 'pending')
            ->isNotEmpty();

        if ($verifiedPaid < $grandTotal) {
            $balanceDue = $grandTotal - $verifiedPaid;
            $formattedBalance = number_format($balanceDue, 0, ',', '.');

            if ($hasPendingSettlement) {
                return response()->json([
                    'message' => "Armada #{$rental->booking_code} belum dapat diserahterimakan karena bukti pelunasan masih berstatus 'PENDING'. Harap verifikasi bukti pelunasan di menu Pembayaran terlebih dahulu.",
                ], 422);
            }

            return response()->json([
                'message' => "Armada #{$rental->booking_code} belum dapat diserahterimakan karena transaksi belum lunas (sisa tagihan Rp {$formattedBalance}). Serah terima kunci (BAST) hanya dapat dilakukan setelah pelunasan 100% terverifikasi.",
            ], 422);
        }

        $request->validate([
            'handover_location'  => 'nullable|string|max:255',
            'officer_name'       => 'nullable|string|max:255',
            'recipient_name'     => 'nullable|string|max:255',
            'recipient_phone'    => 'nullable|string|max:30',
            'handover_photo'     => 'nullable|file|mimes:jpg,jpeg,png|max:5120',
        ], [
            'handover_photo.file'  => 'Berkas foto BAST harus berupa dokumen digital yang sah.',
            'handover_photo.mimes' => 'Format foto BAST harus berupa foto .jpg, .jpeg, atau .png.',
            'handover_photo.max'   => 'Ukuran foto BAST maksimal 5 MB.',
        ]);

        // Parsing data item inspeksi jika dikirim sebagai JSON string (FormData)
        $itemsInspection = $request->input('items', []);
        if (is_string($itemsInspection)) {
            $decoded = json_decode($itemsInspection, true);
            if (is_array($decoded)) {
                $itemsInspection = $decoded;
            }
        }

        $inspectionMap = [];
        if (is_array($itemsInspection)) {
            foreach ($itemsInspection as $insp) {
                if (isset($insp['rental_item_id'])) {
                    $inspectionMap[$insp['rental_item_id']] = $insp;
                }
            }
        }

        $officerName = $request->input('officer_name') ?: ($admin ? $admin->name : 'Staff Dispatch Atelier');
        $location = $request->input('handover_location') ?: 'Garasi Utama KendaraKu Bali Atelier';
        $recipientName = $request->input('recipient_name') ?: ($rental->user ? $rental->user->name : 'Penyewa');
        $recipientPhone = $request->input('recipient_phone') ?: ($rental->user ? $rental->user->phone : '-');

        return DB::transaction(function () use ($request, $rental, $admin, $inspectionMap, $officerName, $location, $recipientName, $recipientPhone) {
            $photoPath = null;
            if ($request->hasFile('handover_photo')) {
                $photoPath = $request->file('handover_photo')->store('handovers', 'public');
            }

            foreach ($rental->items as $item) {
                $itemInsp = $inspectionMap[$item->id] ?? [];

                $initialMileage = isset($itemInsp['initial_mileage']) ? (int) $itemInsp['initial_mileage'] : 0;
                $fuelLevel = in_array($itemInsp['initial_fuel_level'] ?? '', ['25%', '50%', '75%', '100%'])
                    ? $itemInsp['initial_fuel_level']
                    : '100%';
                $stnkVerified = isset($itemInsp['stnk_verified']) ? (bool) $itemInsp['stnk_verified'] : true;
                $spareKey = isset($itemInsp['spare_key_included']) ? (bool) $itemInsp['spare_key_included'] : false;
                $toolsIncluded = isset($itemInsp['tools_included']) ? (bool) $itemInsp['tools_included'] : true;
                $conditionNotes = $itemInsp['condition_notes'] ?? ($request->input('condition_notes') ?: null);

                Handover::updateOrCreate(
                    ['rental_item_id' => $item->id],
                    [
                        'officer_id'         => $admin ? $admin->id : null,
                        'officer_name'       => $officerName,
                        'handover_date'      => now(),
                        'handover_location'  => $location,
                        'initial_mileage'    => $initialMileage,
                        'initial_fuel_level' => $fuelLevel,
                        'stnk_verified'      => $stnkVerified,
                        'spare_key_included' => $spareKey,
                        'tools_included'     => $toolsIncluded,
                        'condition_notes'    => $conditionNotes,
                        'handover_photo_path'=> $photoPath,
                        'recipient_name'     => $recipientName,
                        'recipient_phone'    => $recipientPhone,
                    ]
                );

                $item->update(['status' => 'active']);
                if ($item->vehicle) {
                    $item->vehicle->update(['status' => 'rented']);
                }
            }

            $rental->update(['status' => 'active']);

            return response()->json([
                'message' => "BAST Serah Terima armada #{$rental->booking_code} resmi disahkan. Unit kini beroperasi aktif di lapangan.",
                'rental'  => $rental->fresh(['items.vehicle.category', 'items.handover', 'items.returnRecord', 'user', 'payments']),
            ]);
        });
    }

    /* Function getBast:
     * Mengambil Berita Acara Serah Terima (BAST) digital lengkap dari suatu reservasi.
     * Endpoint : GET /api/admin/rentals/{id}/bast
     */
    public function getBast(Request $request, int $id): JsonResponse
    {
        if ($deny = $this->checkAdmin($request)) return $deny;

        $rental = Rental::with([
            'user',
            'items.vehicle.category',
            'items.handover.officer',
            'items.returnRecord',
            'payments',
        ])->findOrFail($id);

        return response()->json([
            'rental' => $rental,
        ]);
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

            // Hitung akumulasi denda seluruh unit di transaksi ini
            $totalRentalFines = ReturnModel::whereHas('rentalItem', fn ($q) => $q->where('rental_id', $item->rental_id))
                ->sum('fine_amount');

            // Cek apakah ada pembayaran denda yang sudah terverifikasi
            $verifiedFinePaid = Payment::where('rental_id', $item->rental_id)
                ->where('payment_type', 'fine')
                ->where('status', 'verified')
                ->sum('amount');

            $isFineSettled = ($totalRentalFines <= 0) || ($verifiedFinePaid >= $totalRentalFines);

            $isCompleted = false;
            // Transaksi hanya diselesaikan jika seluruh unit kembali DAN tidak ada tunggakan denda
            if ($remainingActiveItems === 0 && $isFineSettled && $item->rental) {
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
