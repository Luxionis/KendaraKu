<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\User;
use App\Models\Vehicle;
use App\Models\Rental;
use App\Models\RentalItem;
use App\Models\Payment;
use App\Models\Review;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    /* seeding database*/
    public function run(): void {
        /* admin & customer accounts (dengan ragam status KYC untuk kurasi admin) */
        $admin = User::updateOrCreate(
            ['email' => 'admin@kendaraku.com'],
            [
                'name' => 'Administrator Kendaraku',
                'password' => Hash::make('password123'),
                'role' => 'admin',
                'phone' => '08123456789',
                'id_card_number' => '5171012345670001',
                'kyc_status' => 'verified',
                'kyc_verified_at' => now(),
            ]
        );

        // 1. Customer Verified (Penyewa VIP dengan lisensi SIM A & SIM C lengkap)
        $customer = User::updateOrCreate(
            ['email' => 'customer@kendaraku.com'],
            [
                'name' => 'Pelanggan Kendaraku (Verified VIP)',
                'password' => Hash::make('password123'),
                'role' => 'customer',
                'phone' => '08123456788',
                'id_card_number' => '5171012345670002',
                'ktp_photo_path' => 'kyc/ktp/sample_ktp_verified.jpg',
                'kyc_status' => 'verified',
                'kyc_verified_at' => now(),
                'kyc_verified_by' => $admin->id,
                'sim_a_number' => 'SIM-A-928173645012',
                'sim_a_photo_path' => 'kyc/sim/sample_sim_a.jpg',
                'sim_c_number' => 'SIM-C-817263549021',
                'sim_c_photo_path' => 'kyc/sim/sample_sim_c.jpg',
            ]
        );

        // 2. Customer Pending KYC (Menunggu kurasi verifikasi KTP oleh admin di konsol)
        User::updateOrCreate(
            ['email' => 'pending.user@kendaraku.com'],
            [
                'name' => 'I Wayan Raditya (Pending KYC)',
                'password' => Hash::make('password123'),
                'role' => 'customer',
                'phone' => '081987654321',
                'id_card_number' => '5171021508980003',
                'ktp_photo_path' => 'kyc/ktp/sample_ktp_pending.jpg',
                'kyc_status' => 'pending',
                'kyc_rejected_reason' => null,
            ]
        );

        // 3. Customer Rejected KYC (Ditolak kurator admin karena foto KTP tidak jelas)
        User::updateOrCreate(
            ['email' => 'rejected.user@kendaraku.com'],
            [
                'name' => 'Ni Made Saraswati (Rejected KYC)',
                'password' => Hash::make('password123'),
                'role' => 'customer',
                'phone' => '081345678912',
                'id_card_number' => '5171032804970004',
                'ktp_photo_path' => 'kyc/ktp/sample_ktp_rejected.jpg',
                'kyc_status' => 'rejected',
                'kyc_rejected_reason' => 'Foto e-KTP buram dan nomor NIK tidak terbaca jelas dengan pencahayaan rendah.',
                'kyc_verified_by' => $admin->id,
            ]
        );

        /* seeder category vehicle (aligned w/frontend) */
        $categories = [
            /* Kategori standar armada Bali */
            ['name' => 'MPV', 'slug' => 'mpv', 'description' => 'Multi-Purpose Vehicles yang luas dan nyaman untuk keluarga.'],
            ['name' => 'SUV', 'slug' => 'suv', 'description' => 'Sport Utility Vehicles yang tangguh untuk perjalanan bisnis dan liburan.'],
            ['name' => 'City Car', 'slug' => 'city-car', 'description' => 'Lincah, praktis, dan hemat bahan bakar di perkotaan.'],
            ['name' => 'SUV Premium', 'slug' => 'suv-premium', 'description' => 'Sport Utility Vehicle yang tidak hanya tangguh, juga mewah dan berkelas untuk kenyamanan maksimal.'],
            ['name' => 'Minibus', 'slug' => 'minibus', 'description' => 'Kendaraan berkapasitas besar untuk perjalanan skala tinggi kemanapun dan dimanapun.'],
            /* Kategori luxury / high-performance (aligned w/ frontend FE) */
            ['name' => 'Hyper Car', 'slug' => 'hypercar', 'description' => 'Kendaraan hypercar berperforma ekstrem — puncak rekayasa otomotif dunia.'],
            ['name' => 'Sports Car', 'slug' => 'sportscar', 'description' => 'Mobil sport bertenaga tinggi untuk pengalaman berkendara terbaik di Bali.'],
            ['name' => 'Executive Sedan', 'slug' => 'sedan', 'description' => 'Sedan eksekutif kelas chauffeur untuk perjalanan bisnis dan VIP.'],
            ['name' => 'Superbike & Scooter', 'slug' => 'bike', 'description' => 'Motor performa tinggi dan skuter premium untuk eksplorasi Bali.'],
        ];

        /* save category & map id */
        $categoryMap = [];
        foreach ($categories as $cat) {
            $created = Category::firstOrCreate(['slug' => $cat['slug']], $cat);
            $categoryMap[$cat['name']] = $created -> id;
        }

        $vehicles = [
            /* mpv */
            [
                'name'          => 'Toyota Avanza Veloz',
                'category_id'   => $categoryMap['MPV'],
                'license_plate' => 'DK 1420 AB',
                'daily_rate'    => 550000.00,
                'status'        => 'available',
                'image_url'     => 'https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?auto=format&fit=crop&w=1000&q=85',
            ],
            [
                'name'          => 'Mitsubishi Xpander',
                'category_id'   => $categoryMap['MPV'],
                'license_plate' => 'DK 3110 CD',
                'daily_rate'    => 600000.00,
                'status'        => 'available',
                'image_url'     => 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=1000&q=85',
            ],
            [
                'name'          => 'Toyota Kijang Innova Reborn',
                'category_id'   => $categoryMap['MPV'],
                'license_plate' => 'DK 4555 EF',
                'daily_rate'    => 750000.00,
                'status'        => 'available',
                'image_url'     => 'https://images.unsplash.com/photo-1617469767053-d3b523a0b982?auto=format&fit=crop&w=1000&q=85',
            ],
            [
                'name'          => 'Suzuki Ertiga GX',
                'category_id'   => $categoryMap['MPV'],
                'license_plate' => 'DK 6231 JK',
                'daily_rate'    => 500000.00,
                'status'        => 'rented',
                'image_url'     => 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1000&q=85',
            ],
            [
                'name'          => 'Daihatsu All New Xenia',
                'category_id'   => $categoryMap['MPV'],
                'license_plate' => 'DK 8124 LM',
                'daily_rate'    => 480000.00,
                'status'        => 'available',
                'image_url'     => 'https://images.unsplash.com/photo-1583121274602-3e2820c69888?auto=format&fit=crop&w=1000&q=85',
            ],

            /* SUV */
            [
                'name'          => 'Honda HR-V SE',
                'category_id'   => $categoryMap['SUV'],
                'license_plate' => 'DK 2024 XY',
                'daily_rate'    => 750000.00,
                'status'        => 'available',
                'image_url'     => 'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=1000&q=85',
            ],
            [
                'name'          => 'Suzuki XL7 Alpha',
                'category_id'   => $categoryMap['SUV'],
                'license_plate' => 'DK 5882 GH',
                'daily_rate'    => 650000.00,
                'status'        => 'maintenance',
                'image_url'     => 'https://images.unsplash.com/photo-1511919884226-fd3cad34687c?auto=format&fit=crop&w=1000&q=85',
            ],
            [
                'name'          => 'Hyundai Creta Prime',
                'category_id'   => $categoryMap['SUV'],
                'license_plate' => 'DK 3390 OP',
                'daily_rate'    => 700000.00,
                'status'        => 'available',
                'image_url'     => 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1000&q=85',
            ],
            [
                'name'          => 'Mitsubishi Pajero Sport Dakar',
                'category_id'   => $categoryMap['SUV'],
                'license_plate' => 'DK 7788 QR',
                'daily_rate'    => 1200000.00,
                'status'        => 'available',
                'image_url'     => 'https://images.unsplash.com/photo-1533106497176-45ae19e68ba2?auto=format&fit=crop&w=1000&q=85',
            ],
            [
                'name'          => 'Honda CR-V Turbo Prestige',
                'category_id'   => $categoryMap['SUV'],
                'license_plate' => 'DK 9911 ST',
                'daily_rate'    => 1100000.00,
                'status'        => 'rented',
                'image_url'     => 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=1000&q=85',
            ],

            /* city car */
            [
                'name'          => 'Honda Brio RS',
                'category_id'   => $categoryMap['City Car'],
                'license_plate' => 'DK 7712 IJ',
                'daily_rate'    => 400000.00,
                'status'        => 'available',
                'image_url'     => 'https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?auto=format&fit=crop&w=1000&q=85',
            ],
            [
                'name'          => 'Toyota Yaris GR Sport',
                'category_id'   => $categoryMap['City Car'],
                'license_plate' => 'DK 1122 UV',
                'daily_rate'    => 550000.00,
                'status'        => 'available',
                'image_url'     => 'https://images.unsplash.com/photo-1619682817481-e994891cd1f5?auto=format&fit=crop&w=1000&q=85',
            ],
            [
                'name'          => 'Toyota All New Agya GR',
                'category_id'   => $categoryMap['City Car'],
                'license_plate' => 'DK 4455 WX',
                'daily_rate'    => 380000.00,
                'status'        => 'available',
                'image_url'     => 'https://images.unsplash.com/photo-1590362891991-f776e747a588?auto=format&fit=crop&w=1000&q=85',
            ],
            [
                'name'          => 'Daihatsu New Sirion',
                'category_id'   => $categoryMap['City Car'],
                'license_plate' => 'DK 6677 YZ',
                'daily_rate'    => 420000.00,
                'status'        => 'rented',
                'image_url'     => 'https://images.unsplash.com/photo-1550355291-bbee04a92027?auto=format&fit=crop&w=1000&q=85',
            ],
            [
                'name'          => 'Suzuki Ignis Sport',
                'category_id'   => $categoryMap['City Car'],
                'license_plate' => 'DK 8810 AA',
                'daily_rate'    => 430000.00,
                'status'        => 'available',
                'image_url'     => 'https://images.unsplash.com/photo-1563720223185-11003d516935?auto=format&fit=crop&w=1000&q=85',
            ],

            /*SUV PREMIUM (5 Unit) */
            [
                'name'          => 'Toyota Fortuner 2.8 VRZ',
                'category_id'   => $categoryMap['SUV Premium'],
                'license_plate' => 'DK 1001 VIP',
                'daily_rate'    => 1400000.00,
                'status'        => 'available',
                'image_url'     => 'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1000&q=85',
            ],
            [
                'name'          => 'Toyota Innova Zenix Q Hybrid',
                'category_id'   => $categoryMap['SUV Premium'],
                'license_plate' => 'DK 2345 BB',
                'daily_rate'    => 1100000.00,
                'status'        => 'available',
                'image_url'     => 'https://images.unsplash.com/photo-1617469767053-d3b523a0b982?auto=format&fit=crop&w=1000&q=85',
            ],
            [
                'name'          => 'Hyundai Palisade Signature AWD',
                'category_id'   => $categoryMap['SUV Premium'],
                'license_plate' => 'DK 6789 CC',
                'daily_rate'    => 1800000.00,
                'status'        => 'available',
                'image_url'     => 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=1000&q=85',
            ],
            [
                'name'          => 'BMW X5 xDrive40i M Sport',
                'category_id'   => $categoryMap['SUV Premium'],
                'license_plate' => 'DK 1111 DD',
                'daily_rate'    => 2800000.00,
                'status'        => 'available',
                'image_url'     => 'https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=1000&q=85',
            ],
            [
                'name'          => 'Mercedes-Benz GLE 450 4MATIC',
                'category_id'   => $categoryMap['SUV Premium'],
                'license_plate' => 'DK 7777 EE',
                'daily_rate'    => 3200000.00,
                'status'        => 'maintenance',
                'image_url'     => 'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?auto=format&fit=crop&w=1000&q=85',
            ],

            /* minibus */
            [
                'name'          => 'Toyota HiAce Premio Luxury',
                'category_id'   => $categoryMap['Minibus'],
                'license_plate' => 'DK 8899 KL',
                'daily_rate'    => 1800000.00,
                'status'        => 'available',
                'image_url'     => 'https://images.unsplash.com/photo-1570125909232-eb263c188f7e?auto=format&fit=crop&w=1000&q=85',
            ],
            [
                'name'          => 'Toyota HiAce Commuter',
                'category_id'   => $categoryMap['Minibus'],
                'license_plate' => 'DK 9001 FF',
                'daily_rate'    => 1300000.00,
                'status'        => 'available',
                'image_url'     => 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=1000&q=85',
            ],
            [
                'name'          => 'Isuzu Elf Microbus NLR 55',
                'category_id'   => $categoryMap['Minibus'],
                'license_plate' => 'DK 5500 GG',
                'daily_rate'    => 1600000.00,
                'status'        => 'available',
                'image_url'     => 'https://images.unsplash.com/photo-1557223562-6c77ef16210f?auto=format&fit=crop&w=1000&q=85',
            ],
            [
                'name'          => 'Hyundai H-1 Royale CRDi',
                'category_id'   => $categoryMap['Minibus'],
                'license_plate' => 'DK 4433 HH',
                'daily_rate'    => 1500000.00,
                'status'        => 'rented',
                'image_url'     => 'https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?auto=format&fit=crop&w=1000&q=85',
            ],
            [
                'name'          => 'Mercedes-Benz Sprinter 315 CDI',
                'category_id'   => $categoryMap['Minibus'],
                'license_plate' => 'DK 9999 II',
                'daily_rate'    => 3500000.00,
                'status'        => 'available',
                'image_url'     => 'https://images.unsplash.com/photo-1502877338535-766e1452684a?auto=format&fit=crop&w=1000&q=85',
            ],

            /* HYPER CAR (4 Unit) */
            [
                'name'          => 'Bugatti Chiron Sport',
                'category_id'   => $categoryMap['Hyper Car'],
                'license_plate' => 'DK 1 CHR',
                'daily_rate'    => 65000000.00,
                'status'        => 'available',
                'image_url'     => 'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=1200&q=85',
            ],
            [
                'name'          => 'McLaren P1 GTR Track Edition',
                'category_id'   => $categoryMap['Hyper Car'],
                'license_plate' => 'DK 986 P1',
                'daily_rate'    => 55000000.00,
                'status'        => 'available',
                'image_url'     => 'https://images.unsplash.com/photo-1544829099-b9a0c07fad1a?auto=format&fit=crop&w=1200&q=85',
            ],
            [
                'name'          => 'Porsche 918 Spyder Weissach',
                'category_id'   => $categoryMap['Hyper Car'],
                'license_plate' => 'DK 918 PS',
                'daily_rate'    => 48000000.00,
                'status'        => 'available',
                'image_url'     => 'https://images.unsplash.com/photo-1621135802920-133df287f89c?auto=format&fit=crop&w=1200&q=85',
            ],
            [
                'name'          => 'Koenigsegg Regera Carbon Package',
                'category_id'   => $categoryMap['Hyper Car'],
                'license_plate' => 'DK 1 KNG',
                'daily_rate'    => 70000000.00,
                'status'        => 'rented',
                'image_url'     => 'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=1200&q=85',
            ],

            /* SPORTS CAR (4 Unit) */
            [
                'name'          => 'Ferrari 458 Italia GT2',
                'category_id'   => $categoryMap['Sports Car'],
                'license_plate' => 'DK 458 IT',
                'daily_rate'    => 15000000.00,
                'status'        => 'available',
                'image_url'     => 'https://images.unsplash.com/photo-1583121274602-3e2820c69888?auto=format&fit=crop&w=1200&q=85',
            ],
            [
                'name'          => 'Porsche 911 GT3 RS (992)',
                'category_id'   => $categoryMap['Sports Car'],
                'license_plate' => 'DK 992 RS',
                'daily_rate'    => 17500000.00,
                'status'        => 'available',
                'image_url'     => 'https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?auto=format&fit=crop&w=1200&q=85',
            ],
            [
                'name'          => 'Nissan GT-R R35 Nismo Edition',
                'category_id'   => $categoryMap['Sports Car'],
                'license_plate' => 'DK 35 GTR',
                'daily_rate'    => 11000000.00,
                'status'        => 'available',
                'image_url'     => 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=85',
            ],
            [
                'name'          => 'BMW M4 Competition Coupe M-xDrive',
                'category_id'   => $categoryMap['Sports Car'],
                'license_plate' => 'DK 444 BM',
                'daily_rate'    => 8500000.00,
                'status'        => 'available',
                'image_url'     => 'https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=1200&q=85',
            ],

            /* EXECUTIVE SEDAN (4 Unit) */
            [
                'name'          => 'Mercedes-AMG S63 E-Performance Long',
                'category_id'   => $categoryMap['Executive Sedan'],
                'license_plate' => 'DK 63 VIP',
                'daily_rate'    => 14000000.00,
                'status'        => 'available',
                'image_url'     => 'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?auto=format&fit=crop&w=1200&q=85',
            ],
            [
                'name'          => 'Audi RS7 Sportback Carbon Black',
                'category_id'   => $categoryMap['Executive Sedan'],
                'license_plate' => 'DK 777 RS',
                'daily_rate'    => 10500000.00,
                'status'        => 'available',
                'image_url'     => 'https://images.unsplash.com/photo-1603584173870-7f23fdae1b7a?auto=format&fit=crop&w=1200&q=85',
            ],
            [
                'name'          => 'BMW M5 Competition LCI',
                'category_id'   => $categoryMap['Executive Sedan'],
                'license_plate' => 'DK 555 BM',
                'daily_rate'    => 9500000.00,
                'status'        => 'available',
                'image_url'     => 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=1200&q=85',
            ],
            [
                'name'          => 'Lexus LS 500 Executive Takumi',
                'category_id'   => $categoryMap['Executive Sedan'],
                'license_plate' => 'DK 500 LX',
                'daily_rate'    => 7500000.00,
                'status'        => 'available',
                'image_url'     => 'https://images.unsplash.com/photo-1502877338535-766e1452684a?auto=format&fit=crop&w=1200&q=85',
            ],

            /* SUPERBIKE & SCOOTER (4 Unit) */
            [
                'name'          => 'Ducati Panigale V4 S Corse',
                'category_id'   => $categoryMap['Superbike & Scooter'],
                'license_plate' => 'DK 4444 DC',
                'daily_rate'    => 3500000.00,
                'status'        => 'available',
                'image_url'     => 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=1200&q=85',
            ],
            [
                'name'          => 'BMW S1000RR M-Package',
                'category_id'   => $categoryMap['Superbike & Scooter'],
                'license_plate' => 'DK 1000 RR',
                'daily_rate'    => 3200000.00,
                'status'        => 'available',
                'image_url'     => 'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=1200&q=85',
            ],
            [
                'name'          => 'Kawasaki Ninja H2 Supercharged Carbon',
                'category_id'   => $categoryMap['Superbike & Scooter'],
                'license_plate' => 'DK 2222 H2',
                'daily_rate'    => 3800000.00,
                'status'        => 'available',
                'image_url'     => 'https://images.unsplash.com/photo-1571188654249-7a9621147a46?auto=format&fit=crop&w=1200&q=85',
            ],
            [
                'name'          => 'Vespa Sei Giorni 300 HPE Special Edition',
                'category_id'   => $categoryMap['Superbike & Scooter'],
                'license_plate' => 'DK 6666 VS',
                'daily_rate'    => 950000.00,
                'status'        => 'available',
                'image_url'     => 'https://images.unsplash.com/photo-1609630875171-b1321377ee65?auto=format&fit=crop&w=1200&q=85',
            ],
        ];

        /* save master data vehicle */
        foreach ($vehicles as $vehicle) {
            Vehicle::firstOrCreate(['license_plate' => $vehicle['license_plate']], $vehicle);
        }

        /* seed sample rentals for customer (Multi-status demonstration: active, pending, completed) */
        $vehiclesList = Vehicle::where('status', 'available')->get();
        if ($vehiclesList->count() >= 3 && $customer) {
            $v1 = $vehiclesList[0];
            $v2 = $vehiclesList[1];
            $v3 = $vehiclesList[2];

            /* 1. Transaksi AKTIF (Sedang berjalan) */
            $rentalActive = Rental::firstOrCreate(
                ['booking_code' => 'KK-SP-202611-8821'],
                [
                    'user_id' => $customer->id,
                    'grand_total' => $v1->daily_rate * 3,
                    'status' => 'active',
                    'notes' => 'Lobby VVIP The St. Regis Resort Bali, Nusa Dua',
                ]
            );

            RentalItem::firstOrCreate(
                ['rental_id' => $rentalActive->id, 'vehicle_id' => $v1->id],
                [
                    'start_date' => now()->toDateString(),
                    'end_date' => now()->addDays(3)->toDateString(),
                    'total_days' => 3,
                    'subtotal' => $v1->daily_rate * 3,
                    'status' => 'active',
                ]
            );

            Payment::firstOrCreate(
                ['rental_id' => $rentalActive->id, 'payment_type' => 'dp'],
                [
                    'payment_method' => 'transfer',
                    'amount' => ($v1->daily_rate * 3) * 0.3,
                    'status' => 'verified',
                    'verified_by' => $admin->id,
                ]
            );

            /* 2. Transaksi PENDING (Menunggu Pembayaran DP 30%) */
            $rentalPending = Rental::firstOrCreate(
                ['booking_code' => 'KK-SP-202611-9014'],
                [
                    'user_id' => $customer->id,
                    'grand_total' => $v2->daily_rate * 2,
                    'status' => 'pending',
                    'notes' => 'Pengantaran Unit ke Villa Kayu Putih, Canggu Utara',
                ]
            );

            RentalItem::firstOrCreate(
                ['rental_id' => $rentalPending->id, 'vehicle_id' => $v2->id],
                [
                    'start_date' => now()->addDays(5)->toDateString(),
                    'end_date' => now()->addDays(7)->toDateString(),
                    'total_days' => 2,
                    'subtotal' => $v2->daily_rate * 2,
                    'status' => 'pending',
                ]
            );

            /* 3. Transaksi SELESAI (Riwayat masa lalu / completed) */
            $rentalCompleted = Rental::firstOrCreate(
                ['booking_code' => 'KK-SP-202610-4102'],
                [
                    'user_id' => $customer->id,
                    'grand_total' => $v3->daily_rate * 4,
                    'status' => 'completed',
                    'notes' => 'Bandara I Gusti Ngurah Rai (DPS) Terminal Domestik',
                ]
            );

            $completedItem = RentalItem::firstOrCreate(
                ['rental_id' => $rentalCompleted->id, 'vehicle_id' => $v3->id],
                [
                    'start_date' => now()->subDays(12)->toDateString(),
                    'end_date' => now()->subDays(8)->toDateString(),
                    'total_days' => 4,
                    'subtotal' => $v3->daily_rate * 4,
                    'status' => 'returned',
                ]
            );

            Payment::firstOrCreate(
                ['rental_id' => $rentalCompleted->id, 'payment_type' => 'settlement'],
                [
                    'payment_method' => 'qris',
                    'amount' => $v3->daily_rate * 4,
                    'status' => 'verified',
                    'verified_by' => $admin->id,
                ]
            );

            /* Seed Ulasan & Rating Bintang Awal Pelanggan (README.md Deliverables) */
            Review::firstOrCreate(
                ['rental_item_id' => $completedItem->id],
                [
                    'user_id'    => $customer->id,
                    'vehicle_id' => $v3->id,
                    'rating'     => 5,
                    'comment'    => 'Armada luar biasa terawat, kabin sangat wangi dan bersih, AC dingin merata. Pengalaman berkendara keliling Bali sangat menyenangkan. Layanan VVIP dari KendaraKu Atelier bintang lima!',
                ]
            );

            // Tambahkan testimoni ulasan realistis untuk beberapa armada unggulan lainnya
            $seedTestimonials = [
                ['rating' => 5, 'comment' => 'Unit performa tinggi yang sangat responsif! Chauffeur ramah dan tepat waktu saat penjemputan di bandara.'],
                ['rating' => 5, 'comment' => 'Kondisi fisik 100% mulus seperti mobil baru keluar showroom. BAST digital serah terima sangat transparan dan profesional.'],
                ['rating' => 4, 'comment' => 'Sangat nyaman untuk perjalanan keluarga lintas Denpasar - Ubud. Suspensi empuk dan audio jernih.'],
            ];

            $otherVehicles = Vehicle::where('id', '!=', $v3->id)->take(3)->get();
            foreach ($otherVehicles as $idx => $ov) {
                // Buat dummy completed rental item terdahulu agar relasi integritas terpenuhi
                $pastRental = Rental::firstOrCreate(
                    ['booking_code' => 'KK-REV-202609-00' . ($idx + 1)],
                    [
                        'user_id' => $customer->id,
                        'grand_total' => $ov->daily_rate * 3,
                        'status' => 'completed',
                        'notes' => 'Reservasi wisata Uluwatu & Kuta Selatan',
                    ]
                );

                $pastItem = RentalItem::firstOrCreate(
                    ['rental_id' => $pastRental->id, 'vehicle_id' => $ov->id],
                    [
                        'start_date' => now()->subDays(25 + $idx * 3)->toDateString(),
                        'end_date' => now()->subDays(22 + $idx * 3)->toDateString(),
                        'total_days' => 3,
                        'subtotal' => $ov->daily_rate * 3,
                        'status' => 'returned',
                    ]
                );

                Review::firstOrCreate(
                    ['rental_item_id' => $pastItem->id],
                    [
                        'user_id'    => $customer->id,
                        'vehicle_id' => $ov->id,
                        'rating'     => $seedTestimonials[$idx]['rating'],
                        'comment'    => $seedTestimonials[$idx]['comment'],
                    ]
                );
            }
        }

    }

}
