# 🌐 Web & API Contract Forensics

## 1. Deconstructing Undocumented APIs & External Services

When integrating with external webhooks, payment gateways, or third-party APIs without comprehensive documentation:

1. **Capture Raw Payloads:**
   - Log the raw incoming HTTP request body (`$request->getContent()` or `request()->all()`) and headers before applying any validation or processing.
2. **Map Types & Nullability:**
   - Distinguish between optional vs mandatory fields.
   - Note whether identifiers are numeric integers or string UUIDs.
   - Verify timestamp formats (ISO-8601 `Y-m-d\TH:i:s.u\Z` vs Unix epoch integers).
3. **Reconstruct Type Contracts:**
   - Define minimal, clean TypeScript interfaces or PHP DTOs representing the verified payload structure.
   - Apply Ponytail minimalism: ignore unused fields that are not required by the business logic.

---

## 2. Frontend Bundle & Chunk Forensics (Vite / Rollup)

When analyzing production build outputs (`npm run build` $\rightarrow$ `dist/assets/`):

1. **Size Anomaly Detection:**
   - If an asset chunk exceeds 500 kB (e.g. `index-*.js`), inspect Rollup's chunk breakdown.
   - Identify heavy dependencies that can be dynamically imported via `React.lazy()` or removed in favor of native primitives.
2. **CSS Leak & Purge Inspection:**
   - Inspect the compiled stylesheet `dist/assets/*.css` to verify that Tailwind CSS classes are properly purged and that unused utility classes are not bloating the bundle.
3. **Asset Integrity & Path Resolution:**
   - Verify that image URLs and public assets resolve correctly under production build base paths (checking for broken relative paths vs absolute storage paths).
