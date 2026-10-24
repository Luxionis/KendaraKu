# 💎 Impeccable Ruleset: Frontend Craft & Anti-AI-Slop Design
*Inspired by Paul Bakaus (`pbakaus/impeccable`)*

> **Core Philosophy:** *"Design with intention. Kill the statistical median."*  
> AI coding assistants default to predictable, lazy aesthetic clichés (Inter font, purple gradients, nested cards, status-chip soup). Impeccable enforces world-class visual craft, typographic hierarchy, intentional color theory, and human-level design restraint.

---

## 🚫 The Anti-AI-Slop Checklist (Strict Don'ts)

When generating or refactoring UI components, **NEVER** fall into these AI defaults:

1. **No "Inter Everywhere" Default:**
   * Stop using generic default sans for every project without thinking. Choose intentional typography matching the product's voice (e.g. crisp geometric sans for modern rental, serif accents for luxury, clean grotesk for tech).
2. **No Purple-to-Blue SaaS Gradients:**
   * Do not put purple-to-indigo gradients on buttons, headers, or backgrounds unless explicitly requested. Use confident solid primary tones with subtle tonal depth.
3. **No "Card-Inside-Card" Inception:**
   * Avoid nesting borders within borders (`card` inside `card` inside `container`). Structure information using whitespace, typographic scale, subtle background contrast, or hairline dividers instead of endless bordered boxes.
4. **No Floating Icon Tile Soup:**
   * Do not place a rounded-square icon badge above every heading just to fill space. Every icon must have communicative purpose.
5. **No Pure `#000000` or Pure `#ffffff`:**
   * Avoid raw harsh `#000000` or `#ffffff`. Use nuanced tinted tones (e.g., slate/zinc neutrals with subtle warm or cool undertones) to give depth and realism.
6. **No Low-Contrast Gray-on-Dark Text:**
   * Never sacrifice readability for "aesthetic minimalism". Body text and key data points must satisfy WCAG AA contrast (minimum 4.5:1). Avoid faint gray text (`text-zinc-500` or `text-gray-400`) on dark backgrounds for essential content.
7. **No Uniform Grid Boredom:**
   * Don't make every section an identical 3-column grid of equal-sized cards. Create visual rhythm: feature primary items, use asymmetric layouts where appropriate, and establish clear focal points.

---

## 🎯 The 4 Surface Modes

Determine the context of the surface being designed and adapt the design behavior accordingly:

| Mode | Purpose / Surfaces | Design Behavior |
| :--- | :--- | :--- |
| **Operate** | Dashboard, Admin panels, Fleet tables, Booking forms, Checkout modals | **Earned Familiarity:** UI gets out of the way. Tight modular scale (1.125–1.2), high information density, clear status indicators, robust keyboard navigation, zero decorative noise. |
| **Persuade** | Hero section, Landing page, Fleet catalog highlights, Value proposition | **High Visual Commitment:** Bold typographic contrast, generous white space, strong hero imagery, clear call-to-actions, confident branding. |
| **Read** | Vehicle specs & details, Rental terms, Rental guidelines, FAQ | **Readability First:** Strict prose measure (65–75 characters per line), comfortable line height (`leading-relaxed`), clean hierarchy. |
| **Experience**| Vehicle detail modal, interactive booking timeline, live price calculator | **Micro-Craft:** Smooth micro-interactions, responsive state transitions, tactile feedback on user actions. |

---

## 🎨 Color Science & Systematic Tokens

1. **Perceptual Balance:**
   * Use structured semantic palettes: Primary (brand identity), Surface (backgrounds & elevation), Text (high/medium/low contrast), and State (success, error, warning, info).
2. **Chroma Restraint:**
   * Keep high chroma (vibrant color) reserved for interactive focus and key primary actions. Tone down background and secondary elements.
3. **Complete State Coverage:**
   * Every interactive element (button, input, select, card) must explicitly handle:
     * `default`
     * `hover`
     * `focus-visible` (accessible outline/ring)
     * `active`
     * `disabled` (with appropriate cursor & opacity)
     * `loading / skeleton`

---

## 🛠️ The Impeccable Action Vocabulary

Use these core actions during frontend development:

* **`distill`**: Strip away visual noise, unnecessary borders, decorative pills, and redundant containers down to the essentials.
* **`critique`**: Evaluate component hierarchy, contrast ratio, spacing rhythm, and cognitive load before writing code.
* **`shape`**: Structure layout with deliberate layout flow, clear primary CTA, and responsive breakpoints (`sm`, `md`, `lg`, `xl`).
* **`polish`**: The final 10% craft pass: fine-tune padding/gap alignment on an 8px grid, smooth transition durations (150–200ms), and crisp typography.
* **`harden`**: Verify edge cases: long text truncation, missing images (fallbacks), empty states, and mobile touch targets (min 44px).

