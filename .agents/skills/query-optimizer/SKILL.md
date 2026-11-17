---
name: query-optimizer
description: >-
  Eliminate Eloquent N+1 queries, enforce eager loading, subquery selects, selective
  column projections, and database index hygiene. Use whenever writing or reviewing
  Laravel queries in controllers, models, and repositories.
---

# 🏎️ Query Optimizer: Eloquent & SQL Performance
*Core Philosophy: "Never let a loop execute a database query. Fetch once, project selectively."*

---

## ⚡ The Quick Rule of Thumb

1. **Prevent Lazy Loading in Dev Environment:**
   Ensure `Model::preventLazyLoading(! app()->isProduction());` is respected in `AppServiceProvider.php` so unoptimized relationships throw exceptions immediately during development.

2. **Always Eager Load Relationships (`with` / `load`):**
   ```php
   // ❌ BAD: Triggers N+1 queries inside a loop
   $rentals = Rental::where('user_id', $userId)->get();
   // in Blade/React loop: $rental->vehicle->name -> 1 query per rental!

   // ✅ GOOD: 2 queries total regardless of rental count
   $rentals = Rental::with(['vehicle.category', 'payment'])
       ->where('user_id', $userId)
       ->latest()
       ->get();
   ```

3. **Use Subquery Selects Instead of Loading Full Collections:**
   When you only need a single aggregate or latest record from a relation:
   ```php
   // ✅ GOOD: Correlated subquery, zero extra relationship collection in memory
   $vehicles = Vehicle::query()
       ->withCount('rentals')
       ->withAvg('reviews', 'rating')
       ->get();
   ```

4. **Selective Columns (`SELECT *` is an Anti-Pattern):**
   Only select the columns required by the client contract. Always include foreign keys required for Eloquent relationship hydration:
   ```php
   $users = User::select(['id', 'name', 'email', 'kyc_status'])->paginate(15);
   ```

5. **Index Hygiene for Foreign Keys & Filter Columns:**
   Ensure any column used in `where()`, `orderBy()`, or `join()` has a database index defined in its migration (e.g., `user_id`, `vehicle_id`, `status`, `rental_date`).
