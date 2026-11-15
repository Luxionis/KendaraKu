# 🗄️ Database & Query Trace Forensics

## 1. N+1 Query Detection & Eager Loading Audits

In Laravel Eloquent applications, hidden query loops dramatically degrade throughput:

1. **Identifying the Pattern:**
   - When fetching $N$ records (e.g. 50 rentals), check if the application executes 1 query for the parent records plus $N$ individual queries for each child relationship (e.g. `items`, `vehicle`, `payments`).
2. **Forensic Fix:**
   - Replace lazy loading with explicit eager loading:
     ```php
     // Before (Causes N+1 Queries):
     $rentals = Rental::where('user_id', $user->id)->get();
     // foreach ($rentals as $rental) { $rental->items->each(...); }

     // After (Single Optimized Eager-Load):
     $rentals = Rental::where('user_id', $user->id)
         ->with(['items.vehicle.category', 'items.addons', 'payments'])
         ->latest()
         ->get();
     ```

---

## 2. Lock & Anti-Overlapping Concurrency Audits

When multiple customers attempt to book the same physical vehicle simultaneously:

1. **Pessimistic Locking Verification:**
   - Ensure critical availability checks and inventory deductions run inside `DB::transaction()` using `Vehicle::lockForUpdate()`.
2. **Date Range Collision Logic:**
   - Audit the date boundary math:
     ```sql
     WHERE start_date < ? AND end_date > ?
     ```
   - Verify that edge-case bookings (e.g. rental ending on day $X$ vs new rental starting on day $X$) are handled deterministically without overlapping slot corruption.
