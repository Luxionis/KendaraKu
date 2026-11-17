---
name: web-quality
description: >-
  Enforce modern web performance and Core Web Vitals standards in React Vite applications:
  image compression and lazy loading, chunk size auditing, memoization for heavy re-renders,
  and layout shift (CLS) prevention.
---

# ⚡ Web Quality: Frontend Performance & Core Web Vitals
*Core Philosophy: "Speed is a luxury feature. High-resolution vehicle images must not destroy mobile page performance."*

---

## ⚡ The Performance Rules

1. **Lazy Loading Vehicle Fleet Images:**
   Never load 20+ vehicle catalog photos synchronously on initial page load:
   ```jsx
   <img
     src={vehicle.image_url}
     alt={`${vehicle.brand} ${vehicle.model}`}
     loading="lazy"
     decoding="async"
     className="w-full h-48 object-cover rounded-xl"
   />
   ```

2. **Prevent Cumulative Layout Shift (CLS):**
   Always specify explicit aspect ratios or width/height dimensions on images, skeleton loaders, and card banners so the browser reserves layout space before media arrives:
   ```jsx
   <div className="aspect-[16/10] w-full bg-[#141416] rounded-xl overflow-hidden">
     <img ... className="w-full h-full object-cover" />
   </div>
   ```

3. **Vite Dynamic Import for Admin & Heavy Modals:**
   Heavy administrative views or rarely visited sub-pages should be code-split using `React.lazy()`:
   ```jsx
   const AdminDashboard = React.lazy(() => import('./pages/AdminDashboard'));
   ```

4. **Memoize Complex Filters & Search:**
   When filtering vehicles by category, price slider, and availability, wrap the calculation in `useMemo`:
   ```jsx
   const filteredVehicles = useMemo(() => {
     return vehicles.filter(v => 
       (!selectedCategory || v.category_id === selectedCategory) &&
       v.price_per_day <= maxPrice
     );
   }, [vehicles, selectedCategory, maxPrice]);
   ```

5. **Bundle Size Audit:**
   Run `npm run build` and inspect the chunk size output. Keep individual chunk warnings under 500 kB.
