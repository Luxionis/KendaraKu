<?php

namespace App\Mail;

use App\Models\Rental;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

/*
 * =============================================================================
 * RENTAL APPROVED MAIL — KENDARAKU BALI ATELIER
 * =============================================================================
 * Mailable asynchronous yang dikirimkan via antrean Laravel (Laravel Queue)
 * kepada penyewa ketika pembayaran uang muka (DP 30%) berhasil diverifikasi
 * oleh kurator Administrator KendaraKu.
 * 
 * Mengimplementasikan kontrak ShouldQueue agar proses pengiriman email
 * berjalan non-blocking di latar belakang melalui queue worker.
 * =============================================================================
 */
class RentalApprovedMail extends Mailable implements ShouldQueue
{
    use Queueable, SerializesModels;

    /**
     * Create a new message instance.
     */
    public function __construct(public Rental $rental)
    {
    }

    /**
     * Get the message envelope.
     */
    public function envelope(): Envelope
    {
        return new Envelope(
            subject: "Konfirmasi Persetujuan Sewa Armada — KendaraKu [Booking: #{$this->rental->booking_code}]",
        );
    }

    /**
     * Get the message content definition.
     */
    public function content(): Content
    {
        return new Content(
            view: 'emails.rental_approved',
        );
    }

    /**
     * Get the attachments for the message.
     *
     * @return array<int, \Illuminate\Mail\Mailables\Attachment>
     */
    public function attachments(): array
    {
        return [];
    }
}
