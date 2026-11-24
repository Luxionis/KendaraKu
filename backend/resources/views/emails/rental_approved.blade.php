<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Konfirmasi Persetujuan Sewa KendaraKu</title>
    <style>
        body {
            margin: 0;
            padding: 0;
            background-color: #0B0C0E;
            color: #F5F5F7;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
            -webkit-font-smoothing: antialiased;
        }
        .wrapper {
            width: 100%;
            background-color: #0B0C0E;
            padding: 40px 15px;
            box-sizing: border-box;
        }
        .container {
            max-width: 600px;
            margin: 0 auto;
            background-color: #121316;
            border: 1px solid rgba(255, 255, 255, 0.08);
            border-radius: 16px;
            overflow: hidden;
            box-shadow: 0 20px 40px rgba(0, 0, 0, 0.6);
        }
        .header {
            background: linear-gradient(180deg, rgba(217, 4, 41, 0.15) 0%, rgba(18, 19, 22, 0) 100%);
            padding: 32px 30px 24px;
            text-align: center;
            border-bottom: 1px solid rgba(255, 255, 255, 0.06);
        }
        .brand-badge {
            display: inline-block;
            font-family: 'Courier New', Courier, monospace;
            font-size: 11px;
            font-weight: 700;
            letter-spacing: 3px;
            text-transform: uppercase;
            color: #D90429;
            margin-bottom: 8px;
        }
        .brand-title {
            margin: 0;
            font-size: 24px;
            font-weight: 800;
            letter-spacing: -0.5px;
            color: #FFFFFF;
        }
        .content {
            padding: 32px 30px;
        }
        .greeting {
            font-size: 16px;
            line-height: 1.6;
            color: #D1D5DB;
            margin-bottom: 24px;
        }
        .status-pill {
            display: inline-flex;
            align-items: center;
            padding: 6px 14px;
            border-radius: 9999px;
            background-color: rgba(16, 185, 129, 0.15);
            border: 1px solid rgba(16, 185, 129, 0.3);
            color: #34D399;
            font-size: 12px;
            font-weight: 600;
            font-family: 'Courier New', Courier, monospace;
            letter-spacing: 1px;
            margin-bottom: 20px;
        }
        .dossier-card {
            background-color: #17181C;
            border: 1px solid rgba(255, 255, 255, 0.06);
            border-radius: 12px;
            padding: 20px;
            margin-bottom: 24px;
        }
        .dossier-row {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 8px 0;
            border-bottom: 1px solid rgba(255, 255, 255, 0.04);
            font-size: 13px;
        }
        .dossier-row:last-child {
            border-bottom: none;
        }
        .dossier-label {
            color: #9CA3AF;
            font-family: 'Courier New', Courier, monospace;
            text-transform: uppercase;
            font-size: 11px;
            letter-spacing: 1px;
        }
        .dossier-val {
            color: #F3F4F6;
            font-weight: 600;
        }
        .item-card {
            background-color: rgba(255, 255, 255, 0.02);
            border: 1px solid rgba(255, 255, 255, 0.05);
            border-radius: 10px;
            padding: 14px 16px;
            margin-top: 12px;
        }
        .item-name {
            font-size: 14px;
            font-weight: 700;
            color: #FFFFFF;
            margin: 0 0 4px;
        }
        .item-meta {
            font-size: 12px;
            color: #9CA3AF;
            font-family: 'Courier New', Courier, monospace;
        }
        .section-title {
            font-size: 13px;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 1.5px;
            color: #9CA3AF;
            margin: 28px 0 12px;
            font-family: 'Courier New', Courier, monospace;
        }
        .financial-table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 8px;
        }
        .financial-table td {
            padding: 8px 0;
            font-size: 13px;
            border-bottom: 1px solid rgba(255, 255, 255, 0.04);
        }
        .financial-table .total-row td {
            padding-top: 12px;
            font-size: 15px;
            font-weight: 700;
            color: #FFFFFF;
            border-bottom: none;
        }
        .financial-table .dp-row td {
            color: #34D399;
            font-weight: 600;
        }
        .financial-table .balance-row td {
            color: #F87171;
            font-weight: 700;
        }
        .instructions-box {
            background-color: rgba(217, 4, 41, 0.06);
            border: 1px solid rgba(217, 4, 41, 0.2);
            border-radius: 12px;
            padding: 18px 20px;
            margin-top: 24px;
        }
        .instructions-box h4 {
            margin: 0 0 8px;
            font-size: 13px;
            font-weight: 700;
            color: #EF4444;
            letter-spacing: 0.5px;
        }
        .instructions-box ul {
            margin: 0;
            padding-left: 20px;
            font-size: 12px;
            line-height: 1.6;
            color: #D1D5DB;
        }
        .footer {
            background-color: #0E0F12;
            padding: 24px 30px;
            text-align: center;
            border-top: 1px solid rgba(255, 255, 255, 0.06);
            font-size: 11px;
            color: #6B7280;
            line-height: 1.6;
        }
        .footer a {
            color: #9CA3AF;
            text-decoration: underline;
        }
    </style>
</head>
<body>
    <div class="wrapper">
        <div class="container">
            <!-- Header -->
            <div class="header">
                <span class="brand-badge">KendaraKu Bali Atelier</span>
                <h1 class="brand-title">Persetujuan Reservasi Armada</h1>
            </div>

            <!-- Content Body -->
            <div class="content">
                <div class="greeting">
                    Yth. <strong>{{ $rental->user->name ?? 'Pelanggan Terhormat' }}</strong>,
                    <br><br>
                    Kabar baik! Pembayaran uang muka (DP 30%) untuk transaksi reservasi Anda telah berhasil <strong>diverifikasi dan disetujui</strong> oleh Kurator KendaraKu Bali Atelier. Transaksi Anda kini berstatus resmi <strong>APPROVED</strong>.
                </div>

                <div style="text-align: center;">
                    <span class="status-pill">● STATUS: RESERVASI DISETUJUI</span>
                </div>

                <!-- Ringkasan Kontrak -->
                <div class="dossier-card">
                    <div class="dossier-row">
                        <span class="dossier-label">Kode Booking</span>
                        <span class="dossier-val" style="color: #D90429; font-family: monospace;">#{{ $rental->booking_code }}</span>
                    </div>
                    <div class="dossier-row">
                        <span class="dossier-label">Tanggal Pemesanan</span>
                        <span class="dossier-val">{{ $rental->created_at ? $rental->created_at->format('d M Y, H:i') : now()->format('d M Y, H:i') }} WITA</span>
                    </div>
                    <div class="dossier-row">
                        <span class="dossier-label">Status Transaksi</span>
                        <span class="dossier-val" style="color: #34D399;">Disetujui (Approved)</span>
                    </div>
                </div>

                <!-- Rincian Unit Armada Terjadwal -->
                <div class="section-title">Armada Terjadwal ({{ $rental->items ? $rental->items->count() : 1 }} Unit)</div>
                @if($rental->items && $rental->items->count() > 0)
                    @foreach($rental->items as $item)
                        <div class="item-card">
                            <h3 class="item-name">{{ $item->vehicle->name ?? 'Armada KendaraKu' }}</h3>
                            <div class="item-meta">
                                Plat: <strong>{{ $item->vehicle->license_plate ?? '-' }}</strong> &nbsp;|&nbsp; 
                                Durasi: <strong>{{ $item->total_days }} Hari</strong> 
                                ({{ \Carbon\Carbon::parse($item->start_date)->format('d/m/Y') }} — {{ \Carbon\Carbon::parse($item->end_date)->format('d/m/Y') }})
                            </div>
                            @if($item->addons && $item->addons->count() > 0)
                                <div style="margin-top: 6px; font-size: 11px; color: #D1D5DB;">
                                    <em>Layanan Tambahan:</em>
                                    @foreach($item->addons as $addon)
                                        <span style="display: inline-block; padding: 2px 6px; border-radius: 4px; background: rgba(255,255,255,0.06); margin-right: 4px;">
                                            {{ $addon->addon_name }} (Rp {{ number_format($addon->price, 0, ',', '.') }})
                                        </span>
                                    @endforeach
                                </div>
                            @endif
                        </div>
                    @endforeach
                @endif

                <!-- Rincian Finansial -->
                <div class="section-title">Rincian Finansial Sewa</div>
                @php
                    $grandTotal = (float) $rental->grand_total;
                    $dpPaid = (float) ($rental->payments->where('payment_type', 'dp')->where('status', 'verified')->sum('amount') ?: ($grandTotal * 0.3));
                    $balanceDue = max(0, $grandTotal - $dpPaid);
                @endphp
                <table class="financial-table">
                    <tr>
                        <td style="color: #9CA3AF;">Total Tagihan Sewa</td>
                        <td align="right" style="color: #F3F4F6; font-weight: 600;">Rp {{ number_format($grandTotal, 0, ',', '.') }}</td>
                    </tr>
                    <tr class="dp-row">
                        <td>Pembayaran DP 30% (Terverifikasi)</td>
                        <td align="right">- Rp {{ number_format($dpPaid, 0, ',', '.') }}</td>
                    </tr>
                    <tr class="balance-row">
                        <td>Sisa Pelunasan Wajib (70%)</td>
                        <td align="right">Rp {{ number_format($balanceDue, 0, ',', '.') }}</td>
                    </tr>
                </table>

                <!-- Panduan Serah Terima / BAST -->
                <div class="instructions-box">
                    <h4>Panduan Serah Terima Kendaraan (BAST):</h4>
                    <ul>
                        <li><strong>Identitas Asli:</strong> Wajib membawa dokumen fisik e-KTP dan SIM (SIM A / SIM C) asli yang masih berlaku saat serah terima unit di Atelier.</li>
                        <li><strong>Pelunasan 70%:</strong> Sisa tagihan pelunasan dapat diselesaikan melalui menu <em>Customer Dashboard &gt; Riwayat Sewa</em> sebelum atau saat proses serah terima armada fisik.</li>
                        <li><strong>Cetak Nota / BAST:</strong> Anda dapat mengunduh dan mencetak nota resmi PDF kapan saja melalui portal pelanggan.</li>
                    </ul>
                </div>
            </div>

            <!-- Footer -->
            <div class="footer">
                <strong>PT KendaraKu Bali Atelier</strong><br>
                Jl. Danau Tamblingan No. 88, Sanur, Denpasar Selatan, Bali 80228<br>
                Layanan Concierge 24/7: +62 812-3456-7890 &bull; Email: concierge@kendaraku.com<br>
                <span style="font-size: 10px; opacity: 0.6; margin-top: 8px; display: block;">
                    Surel ini dihasilkan secara otomatis oleh antrean sistem KendaraKu. Harap simpan surel ini sebagai bukti pemesanan yang sah.
                </span>
            </div>
        </div>
    </div>
</body>
</html>
