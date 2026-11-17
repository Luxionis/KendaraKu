---
name: e2e-playwright
description: >-
  Author and maintain browser-level End-to-End (E2E) test flows with Playwright:
  testing critical user journeys (Registration, KYC upload, vehicle reservation,
  and admin verification) with realistic user simulations.
---

# 🎭 E2E Playwright: End-to-End User Flow Automation
*Core Philosophy: "Test what the user experiences, not just what the API returns."*

---

## ⚡ Critical User Flows to Guard

1. **User Journey 1: Customer Onboarding & KYC Flow:**
   - User visits `/register`.
   - Fills out name, email, phone, password.
   - Uploads valid KTP photo via dropzone.
   - Submits form -> Asserts redirect to `/dashboard` with banner *"Status KYC: Menunggu Verifikasi"*.

2. **User Journey 2: Vehicle Rental Direct Reservation Flow:**
   - Logged-in verified user visits `/dashboard` fleet section.
   - Clicks *"Sewa Langsung"* on a vehicle card.
   - Fills reservation dates (Start Date, End Date).
   - Verifies total price calculation reacts live to date changes.
   - Submits reservation -> Asserts new booking appears in *"Riwayat Sewa"* with status `pending`.

3. **User Journey 3: Admin KYC Approval Flow:**
   - Admin logs into `/admin/dashboard`.
   - Navigates to *"Daftar Anggota / Verifikasi KYC"*.
   - Clicks KTP preview thumbnail -> Asserts lightbox modal opens with full-res image.
   - Clicks *"Setujui Verifikasi"* -> Asserts customer status badge updates to `verified`.

---

## 🛠️ Playwright Selector Best Practices
- Never use fragile CSS class selectors like `.bg-\[\#D90429\]`.
- Use accessible locators:
  - `page.getByRole('button', { name: 'Sewa Langsung' })`
  - `page.getByLabel('Tanggal Mulai')`
  - `page.getByTestId('kyc-status-badge')`
