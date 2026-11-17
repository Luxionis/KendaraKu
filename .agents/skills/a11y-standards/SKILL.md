---
name: a11y-standards
description: >-
  Enforce WCAG 2.2 Level AA accessibility standards in React and Tailwind CSS:
  accessible modal dialogs (role="dialog", aria-modal="true"), keyboard focus trapping,
  explicit form input labels, screen-reader text, and non-color-dependent status badges.
---

# ♿ Accessibility Standards: WCAG 2.2 AA in React
*Core Philosophy: "Luxury design must be accessible. Dark themes require flawless contrast and keyboard navigability."*

---

## ⚡ Non-Negotiable Accessibility Rules

1. **Accessible Modals (Dialog Pattern):**
   Every modal (e.g. Reservation Modal, Confirmation Modal, KTP Lightbox) must include:
   - `role="dialog"` and `aria-modal="true"`.
   - `aria-labelledby="modal-title-id"` pointing to the modal heading.
   - `Escape` key listener to close the modal.
   - Initial focus placed on the first interactive element or close button.

2. **Form Controls & Labels:**
   - Every input, select, and textarea must have a `<label htmlFor="id">` or an explicit `aria-label`.
   - Never rely on `placeholder` alone as the only label (placeholders disappear upon typing and fail contrast checks).

3. **Visible Focus Rings (No `outline-none` Without Replacement):**
   Never use `outline-none` alone. Always supply a distinct, high-contrast focus ring:
   ```html
   className="focus:outline-none focus:ring-2 focus:ring-[#D90429] focus:ring-offset-2 focus:ring-offset-[#0B0C0E]"
   ```

4. **Multi-Sensory Status Badges (Never Color Alone):**
   Status badges (e.g. KYC Status: Pending, Verified, Rejected) must never rely purely on green/red background color. Always pair color with an icon and clear text:
   ```jsx
   {/* ✅ Accessible Status Badge */}
   <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
     <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
     <span>Terverifikasi</span>
   </span>
   ```

5. **Keyboard Navigable Tables & Actions:**
   Action buttons in tables must be native `<button>` elements (never `<div onClick={...}>`), ensuring they can be navigated via `Tab` and activated with `Enter` or `Space`.
