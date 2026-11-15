# 🔤 Typography Pairings & Color Contrast Intelligence

## 1. Intentional Font Pairings

| Role | Primary Font | Secondary / Accent | Personality & Purpose |
| :--- | :--- | :--- | :--- |
| **Luxury Automotive** *(Current)* | **Syne** (`font-display`) | **Space Grotesk** / Monospace | Avant-garde luxury combined with technical instrumentation. |
| **Clean Modernist** | **Plus Jakarta Sans** | **JetBrains Mono** | Corporate elegance, crystal-clear readability for tables and forms. |
| **Editorial Bold** | **Outfit** | **Inter** (Strictly Body Only) | High-impact headlines with understated functional body text. |

## 2. Text Measure & Line Height
- **Prose Measure:** Keep paragraph line lengths between 60 to 75 characters (`max-w-prose` / `max-w-xl`).
- **Heading Line Heights:** Use tight leading (`leading-tight` or `leading-none`) for large headlines to keep them cohesive.
- **Body Line Heights:** Use relaxed leading (`leading-relaxed`) for explanations, terms, and guidelines.

## 3. WCAG AA Contrast Compliance
- **Text on Obsidian (`#0B0C0E`):**
  - Primary text (`#F5F5F7`): Contrast ratio ~18:1 (Exceeds AAA).
  - Secondary text (`#CBD0DC`): Contrast ratio ~12:1 (Exceeds AAA).
  - Subtle text (`#9DA1AD`): Contrast ratio ~7.5:1 (Exceeds AA).
  - Accent Crimson (`#D90429`): Reserved for focused interactive elements and warning indicators.
- **Avoid:** Any text color with contrast ratio below 4.5:1 on background surfaces.
