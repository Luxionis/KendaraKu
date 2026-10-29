# Project Guidelines & Agent Instructions

This repository enforces two core development frameworks:
1. **🐴 Ponytail (`DietrichGebert/ponytail`):** Code Minimalism, Anti-Overengineering & Architecture Discipline. (Full rules in [ponytail.md](AGENTS/ponytail.md))
2. **💎 Impeccable (`pbakaus/impeccable`):** Visual Craft, High-End UI/UX & Anti-AI-Slop Design. (Full rules in [impeccable.md](AGENTS/impeccable.md))

---

## 🐴 1. Ponytail Rules: Code Minimalism
*Philosophy: "The best code is the code never written."*

### The Decision Ladder (Climb down and STOP at the first rung that works):
1. **YAGNI:** Never write speculative code, unused abstractions, or unrequested features.
2. **Reuse:** Always reuse existing components, utilities, and models in this project before creating new ones.
3. **Standard Library:** Use native JavaScript (ES6+), React 19 primitives, and PHP built-ins.
4. **Native Browser / Platform:** Prefer native HTML5 elements (e.g. `<input type="date">`, `<dialog>`) and native CSS over bulky third-party UI libraries.
5. **Existing Dependencies:** Stick strictly to what is already installed (`react`, `tailwindcss`, `lucide-react`, `axios`, `laravel`, `sanctum`). Do not add new packages for simple tasks.
6. **One Line:** If a task can be solved clearly in one line of code, keep it to one line.
7. **Minimum Viable Code:** Write the cleanest, shortest, and most robust implementation possible.

### Backend & Logic Non-Negotiables:
- Safety, security, input validation, and database transactions (`DB::transaction`) are strictly required.
- Do not remove or break existing working features.

---

## 💎 2. Impeccable Rules: UI/UX Craft & Anti-AI-Slop
*Philosophy: "Design with intention. Kill the statistical median."*

### The Anti-AI-Slop Checklist:
- 🚫 **No Inter Everywhere:** Pick deliberate fonts matching the product tone, not lazy AI defaults.
- 🚫 **No Purple-to-Indigo Gradients:** Stop slapping neon purple gradients on buttons and hero cards. Use confident solid tones with subtle contrast.
- 🚫 **No Card-Inside-Card Syndrome:** Do not nest bordered boxes endlessly. Use whitespace, typography, and subtle tone shifts for separation.
- 🚫 **No Floating Icon Badge Soup:** Never add decorative rounded icon badges above headers unless they serve an informative purpose.
- 🚫 **No Raw Black/White:** Use nuanced slate/zinc tones with subtle temperature instead of harsh `#000000` or `#ffffff`.
- 🚫 **Strict Contrast (WCAG AA):** Never use low-contrast faint gray text on dark backgrounds. Data must be instantly readable.
- 🚫 **Surface Awareness:** 
  - `Operate` mode for Dashboards & Tables (dense, efficient, zero fluff).
  - `Persuade` mode for Landing & Showcase (bold typographic hierarchy & white space).
  - `Read` mode for specs & terms (65–75ch comfortable measure).
