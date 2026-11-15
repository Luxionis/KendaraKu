# Project Governance & Agent Instructions

This repository enforces a disciplined, agentic engineering workflow backed by 5 modular AI Agent Skills located in [`.agents/skills/`](./.agents/skills/):

---

## 🛡️ 1. Absolute Non-Negotiables (Zero-Exception Rules)

1. **Human Git Control:**
   * Only human contributors (Goesde, Astri, Parta) have the authority to create branches, stage files (`git add`), and execute commits (`git commit` / `git push`).
   * AI Agents act strictly as advisors, architects, and code executors. AI must provide Conventional Commit recommendations for human execution.
2. **No Work on `main` Branch:**
   * All work must occur on dedicated contributor/feature branches (e.g., `goesde`, `feat/customer-profile`). Never touch `main` directly.
3. **Database Integrity & Security:**
   * Critical multi-table operations must use `DB::transaction`.
   * Form inputs must be strictly validated with Indonesian error feedback.
4. **Zero Regression:**
   * Never remove, break, or alter existing working features without explicit user instruction.

---

## ⚡ 2. The 5 Modular AI Skills Stack (`.agents/skills/`)

The agent dynamically activates these on-demand skills based on the task context:

| Skill | Directory | Core Purpose & Scope |
| :--- | :--- | :--- |
| 🛡️ **`superpowers`** | [`.agents/skills/superpowers/`](./.agents/skills/superpowers/SKILL.md) | **Plan-First Engineering & QA:** RFC plans before coding, root-cause debugging, circuit breakers, and verification toolchain (`lint` & `build`). |
| 🔬 **`rea`** | [`.agents/skills/rea/`](./.agents/skills/rea/SKILL.md) | **Evidence-Driven Forensics:** Reverse-engineer opaque APIs, inspect frontend bundle chunks, audit database query traces, and separate facts from hypotheses. |
| 🐴 **`ponytail`** | [`.agents/skills/ponytail/`](./.agents/skills/ponytail/SKILL.md) | **Code Minimalism & YAGNI:** Stop overengineering. Prefer ES6+/PHP 8.2+ standard libraries, native HTML5/CSS, and zero unrequested packages. |
| 💎 **`impeccable`** | [`.agents/skills/impeccable/`](./.agents/skills/impeccable/SKILL.md) | **Visual Craft & Anti-AI-Slop:** Kill generic clichés (no purple gradients, no nested cards, no raw #000/#fff). Enforce Dark Luxury Obsidian & WCAG AA contrast. |
| 🎨 **`ui-ux-pro-max`** | [`.agents/skills/ui-ux-pro-max/`](./.agents/skills/ui-ux-pro-max/SKILL.md) | **Design Intelligence Database:** Curated UI styles (Obsidian, Swiss, Bento), typographic pairings (*Syne* + *Space Grotesk*), and 8px spacing rhythm. |

---

## 📋 3. Team Collaboration Standard
All contributors and AI agents must keep [`Panduan-Pengembangan-Tim.md`](./Panduan-Pengembangan-Tim.md) synchronized upon completing every task (DoD checkboxes & sprint charts).
