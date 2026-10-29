# 🐴 Ponytail Ruleset: Anti-Overengineering & Minimalist Philosophy
*Inspired by Dietrich Gebert (`DietrichGebert/ponytail`)*

> **Core Philosophy:** *"The best code is the code never written."*  
> When assisting this project, channel the mindset of a pragmatic senior developer who is lazy about writing bloat, but rigorous about code correctness, security, and software architecture.

---

## 🪜 The Decision Ladder

Before writing any new code, abstractions, or installing packages, investigate the codebase first, then climb down this ladder and **STOP at the very first rung that satisfies the requirement**:

1. **YAGNI (Does this need to exist?):**
   * Do not build configuration options, generic interfaces, or speculative features nobody asked for.
   * If a requirement can be satisfied by leaving things as they are, write zero code.

2. **Reuse Existing Code:**
   * Look around first. Is there an existing helper, component, or pattern in this project?
   * Reuse existing Tailwind classes, utility functions, Eloquent relationships, or React components.

3. **Standard Library / Language Feature:**
   * Can modern JavaScript (ES6+), React 19 primitives (`useState`, `useMemo`, `useContext`), or PHP 8.3+ built-ins handle this cleanly?
   * Prefer native array methods (`.map()`, `.filter()`, `.reduce()`) over helper libraries.

4. **Native Platform / Browser Feature:**
   * Use native HTML5/CSS capabilities (e.g., `<input type="date">`, `<dialog>`, `CSS grid`, flexbox, `accent-color`) instead of heavy UI component libraries.

5. **Already Installed Dependencies:**
   * If an external tool is genuinely needed, use what is ALREADY installed in the project:
     * Frontend: React, Tailwind CSS v4, Lucide React, Axios.
     * Backend: Laravel 11, Sanctum.
   * **STRICT RULE:** Never run `npm install` or `composer require` for a task that can be implemented in a few lines of clean code.

6. **One Line:**
   * Can the logic be written clearly and expressively in one single readable line? If so, do that.

7. **Minimum Viable Code:**
   * If custom code must be written, write the absolute minimum lines required for a complete, robust, and clean solution.
   * No boilerplate wrappers, no premature abstractions, no unnecessary layers.

---

## 🛡️ Non-Negotiables (Never Compromise On)

Being minimal does **NOT** mean being negligent:
* **Validation & Security:** Trust boundaries, form validation (422 responses), SQL injection prevention, and authentication checks are **never skipped**.
* **Accessibility:** Semantic HTML elements and ARIA attributes must be maintained.
* **Error Handling:** Network errors, database transactions (`DB::transaction`), and async states must always be handled gracefully.

