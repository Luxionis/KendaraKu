# 🚫 The Impeccable Anti-AI-Slop Checklist

When generating or refactoring UI components, **NEVER** fall into these AI defaults:

### 1. No "Inter Everywhere" Default
- Stop using generic default sans for every project without thinking. Choose intentional typography matching the product's voice (e.g. *Syne* for editorial luxury headers, *Space Grotesk* for technical precision, *Plus Jakarta Sans* for clean body text).

### 2. No Purple-to-Blue SaaS Gradients
- Do not put neon purple-to-indigo gradients on buttons, headers, or backgrounds. Use confident solid primary tones with subtle contrast (e.g. Crimson Red `#D90429`, Obsidian `#0B0C0E`).

### 3. No "Card-Inside-Card" Inception
- Avoid nesting borders within borders (`card` inside `card` inside `container`). Structure information using whitespace, typographic scale, subtle background contrast, or hairline dividers (`border-white/10`) instead of endless bordered boxes.

### 4. No Floating Icon Tile Soup
- Do not place a rounded-square icon badge above every heading just to fill space. Every icon must have communicative purpose.

### 5. No Pure `#000000` or Pure `#ffffff`
- Avoid raw harsh `#000000` or `#ffffff`. Use nuanced tinted tones:
  - Canvas / Background: `#0B0C0E` (Dark Luxury Obsidian)
  - Card / Surface: `#141416` (Deep Charcoal)
  - Borders: `rgba(255, 255, 255, 0.08)` to `rgba(255, 255, 255, 0.15)`
  - Primary Accent: `#D90429` (Racing Red / Atelier Crimson)

### 6. No Low-Contrast Gray-on-Dark Text
- Never sacrifice readability for "aesthetic minimalism". Body text and key data points must satisfy WCAG AA contrast (minimum 4.5:1). Avoid faint gray text (`text-zinc-600` or `text-gray-500`) on dark backgrounds for essential content. Use `#F5F5F7` for primary headings and `#CBD0DC` for body text.

### 7. No Uniform Grid Boredom
- Don't make every section an identical 3-column grid of equal-sized cards. Create visual rhythm: feature primary items, use asymmetric layouts where appropriate, and establish clear focal points.

---

## 🎯 The 4 Surface Modes

| Mode | Purpose / Surfaces | Design Behavior |
| :--- | :--- | :--- |
| **Operate** | Dashboard, Admin panels, Fleet tables, Booking forms, Checkout modals | **Earned Familiarity:** UI gets out of the way. Tight modular scale (1.125–1.2), high information density, clear status indicators, robust keyboard navigation, zero decorative noise. |
| **Persuade** | Hero section, Landing page, Fleet catalog highlights, Value proposition | **High Visual Commitment:** Bold typographic contrast, generous white space, strong hero imagery, clear call-to-actions, confident branding. |
| **Read** | Vehicle specs & details, Rental terms, Rental guidelines, FAQ | **Readability First:** Strict prose measure (65–75 characters per line), comfortable line height (`leading-relaxed`), clean hierarchy. |
| **Experience**| Vehicle detail modal, interactive booking timeline, live price calculator | **Micro-Craft:** Smooth micro-interactions, responsive state transitions, tactile feedback on user actions. |
