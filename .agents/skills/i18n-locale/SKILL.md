---
name: i18n-locale
description: >-
  Maintain bilingual (Indonesian / English) localization standards tailored for the Bali
  tourism vehicle rental context: centralized translation dictionaries, standard currency
  formatting (IDR / USD), and locale-aware date/time presentation.
---

# 🌐 i18n Locale: Bilingual Tourism Standards (ID/EN)
*Core Philosophy: "Bali is an international hub. Provide seamless bilingual clarity for both local residents and foreign travelers."*

---

## ⚡ The Localization Rules

1. **Centralized Translation Dictionary Pattern:**
   Avoid scattered ternary strings like `{isEnglish ? 'Rent Now' : 'Sewa Sekarang'}` across component JSX. Use a structured key dictionary:
   ```javascript
   // src/utils/i18n.js
   export const translations = {
     id: {
       rent_now: 'Sewa Sekarang',
       duration: 'Durasi Sewa',
       per_day: '/ hari',
       kyc_required: 'Verifikasi KTP Diperlukan',
       days_count: (n) => `${n} Hari`,
     },
     en: {
       rent_now: 'Rent Now',
       duration: 'Rental Duration',
       per_day: '/ day',
       kyc_required: 'ID Verification Required',
       days_count: (n) => `${n} ${n > 1 ? 'Days' : 'Day'}`,
     }
   };
   ```

2. **Standard Currency Formatting (`Intl.NumberFormat`):**
   Never concatenate strings manually (`"Rp " + price`). Always use native JavaScript `Intl`:
   ```javascript
   export const formatCurrency = (amount, locale = 'id-ID', currency = 'IDR') => {
     return new Intl.NumberFormat(locale, {
       style: 'currency',
       currency: currency,
       maximumFractionDigits: 0
     }).format(amount);
   };
   // Example: formatCurrency(350000) -> "Rp 350.000"
   ```

3. **Date & Time Formatting:**
   Format dates according to Indonesian and international norms using `Intl.DateTimeFormat`:
   ```javascript
   export const formatDate = (dateStr, locale = 'id-ID') => {
     return new Intl.DateTimeFormat(locale, {
       day: 'numeric',
       month: 'short',
       year: 'numeric'
     }).format(new Date(dateStr));
   };
   // Example: "2026-11-20" -> "20 Nov 2026"
   ```

4. **Zero Layout Shifts:**
   Ensure UI components accommodate string length variations between Indonesian and English (Indonesian text is typically 15-25% longer than English) without breaking card widths or button overflows.
