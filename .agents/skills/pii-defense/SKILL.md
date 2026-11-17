---
name: pii-defense
description: >-
  Enforce strict Personally Identifiable Information (PII) protection, Indonesian UU PDP
  compliance, log sanitization, NIK masking, and secure file handling for KTP, SIM A, and SIM C.
  Use whenever handling user registration, KYC, and customer profile data.
---

# 🛡️ PII Defense: Identity & KYC Data Protection
*Core Philosophy: "User identity documents are radioactive material. Store securely, mask in output, never leak in logs."*

---

## ⚡ Non-Negotiable Security Rules

1. **Model `$hidden` Guard:**
   Always ensure raw sensitive database columns are protected in Eloquent models:
   ```php
   // In User.php
   protected $hidden = [
       'password',
       'remember_token',
       'ktp_photo_path',
       'sim_a_photo_path',
       'sim_c_photo_path',
   ];
   ```
   Only expose signed / controlled URLs via accessors (e.g. `ktp_photo_url`).

2. **Zero PII in Server Logs:**
   Never log entire request payloads containing identity files or NIK:
   ```php
   // ❌ CRITICAL SECURITY VULNERABILITY:
   Log::error('Registration failed: ' . json_encode($request->all()));

   // ✅ SAFE LOGGING:
   Log::error('Registration failed for email: ' . $request->input('email'), [
       'ip' => $request->ip(),
       'error' => $e->getMessage()
   ]);
   ```

3. **Masking NIK in API Responses:**
   If NIK must be displayed to the user in their profile dashboard, always mask the middle 8 digits:
   ```php
   // Input: 5103011508980001 -> Output: 5103********0001
   $maskedNik = substr($nik, 0, 4) . '********' . substr($nik, -4);
   ```

4. **KTP & SIM Immutability Guard:**
   Once a customer's KYC status is verified (`kyc_status === 'verified'`), any attempt to overwrite or re-upload KTP/SIM must be rejected with **HTTP 403 Forbidden**. Verified identity records are legally immutable without admin escalation.

5. **Garbage Cleanup on Failure:**
   If a file upload succeeds to disk but the subsequent database transaction fails, immediately delete the orphaned file from disk in the `catch` block to prevent accumulating unlinked PII images.
