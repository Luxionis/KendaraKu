---
name: api-craft
description: >-
  Enforce modern Laravel REST API architecture standards: unified JSON envelopes,
  dedicated FormRequest validation with Indonesian error feedback, Eloquent API Resources,
  and strict HTTP status codes. Use whenever creating or refactoring backend endpoints.
---

# 🚀 API Craft: Laravel REST Standards
*Core Philosophy: "Consistent contracts, defensive validation, and predictable response envelopes."*

---

## ⚡ The Quick Rule of Thumb
1. **Unified JSON Response Envelope:**
   Always return consistent JSON structure across all controllers:
   ```json
   {
     "success": true,
     "message": "Operasi berhasil dilakukan.",
     "data": { ... }
   }
   ```
   For errors:
   ```json
   {
     "success": false,
     "message": "Validasi gagal.",
     "errors": { "field": ["Pesan error dalam bahasa Indonesia"] }
   }
   ```
2. **Dedicated FormRequest & Indonesian Messages:**
   Do not write `$request->validate()` inline inside controller methods. Prefer dedicated FormRequest classes with custom `messages()` in polite Indonesian:
   ```php
   public function messages(): array {
       return [
           'ktp_photo.required' => 'Foto KTP wajib diunggah.',
           'ktp_photo.mimes' => 'Format foto KTP harus berupa JPG atau JPEG.',
           'ktp_photo.max' => 'Ukuran foto KTP maksimal 5MB.',
       ];
   }
   ```
3. **Strict HTTP Status Codes:**
   - `200 OK`: Successful fetch or update.
   - `201 Created`: Successful resource creation (Register, Rental booking).
   - `400 Bad Request`: Business rule violation (e.g. vehicle already booked).
   - `401 Unauthorized`: Unauthenticated / missing Sanctum token.
   - `403 Forbidden`: Authenticated user lacks permission / illegal state (e.g. re-uploading verified KTP).
   - `404 Not Found`: Model not found.
   - `422 Unprocessable Content`: Validation failure.
   - `500 Internal Server Error`: Unexpected server exception.
4. **Data Isolation via API Resources:**
   Never return raw Eloquent models directly with `return response()->json($model)`. Always use Laravel API Resources (`JsonResource`) or explicit array projections to prevent leaking internal database columns (such as passwords, salt, internal timestamps, or raw storage paths).
5. **Database Transaction Guard:**
   Wrap multi-table writes, updates, and file manipulations in `DB::transaction()` to ensure atomicity.
