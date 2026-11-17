---
name: fsm-rental
description: >-
  Model and guard the Finite State Machine (FSM) lifecycle of vehicle rentals:
  enforce valid state transitions (Pending KYC -> Booked -> Active -> Returned -> Completed),
  prevent double booking, and ensure legal rental invariant checks.
---

# 🔄 FSM Rental: Rental State Machine & Invariant Guard
*Core Philosophy: "Explicit state transitions only. An illegal state transition is a critical business bug."*

---

## ⚡ The Rental State Lifecycle

```
[ DRAFT / CHECKOUT ]
        │
        ▼ (User submits booking + payment uploaded)
[ PENDING_PAYMENT ] ── (Payment Expired/Rejected) ──► [ CANCELLED ]
        │
        ▼ (Admin/Midtrans verifies payment)
[ BOOKED (Confirmed) ] ── (Customer cancels before start date) ──► [ CANCELLED ]
        │
        ▼ (Rental start date arrives + vehicle handed over + ODO noted)
[ ACTIVE (In Use) ]
        │
        ▼ (Vehicle returned to pool + fuel & damage check)
[ RETURNED ]
        │
        ▼ (Admin closes invoice + deposits returned / fines paid)
[ COMPLETED ]
```

---

## 🛡️ Guard Rules & Invariants

1. **KYC Gate Invariant:**
   A customer CANNOT transition a booking to `BOOKED` or `ACTIVE` unless their `kyc_status === 'verified'`.
   - Car rental requires: `sim_a_photo_path !== null`.
   - Motorcycle rental requires: `sim_c_photo_path !== null`.

2. **No Double-Booking Overlap Guard:**
   Before transitioning to `BOOKED`, verify vehicle availability with date range overlap query:
   ```php
   $isBooked = Rental::where('vehicle_id', $vehicleId)
       ->whereIn('status', ['booked', 'active'])
       ->where(function ($q) use ($startDate, $endDate) {
           $q->whereBetween('start_date', [$startDate, $endDate])
             ->orWhereBetween('end_date', [$startDate, $endDate])
             ->orWhere(function ($sub) use ($startDate, $endDate) {
                 $sub->where('start_date', '<=', $startDate)
                     ->where('end_date', '>=', $endDate);
             });
       })->exists();
   ```

3. **Terminal States Are Immutable:**
   `CANCELLED` and `COMPLETED` are terminal states. A cancelled rental can never be transitioned back to active.

4. **Audit Trail Logging:**
   Every transition of status must record `status_changed_at` and the actor who executed the change (`admin_id` or `user_id`).
